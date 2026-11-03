<?php

namespace App\Services;

use App\Models\Container;
use App\Models\Vessel;
use App\Models\YardPlacement;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TerminalYardService
{
    private const FREE_DAYS = 5;
    private const TIER1_LIMIT = 10; // days 6-10
    private const TIER1_RATE = 50.00;
    private const TIER2_RATE = 100.00; // day 11+

    /* ---------------- Sanitization ---------------- */

    public function sanitizeContainerData(array $data): array
    {
        $clean = fn ($v) => trim(preg_replace('/\s+/', ' ', strip_tags((string) $v)));

        return [
            'container_number' => strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $data['container_number'])),
            'iso_code' => strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $data['iso_code'])),
            'vessel_name' => $clean($data['vessel_name']),
            'shipping_line' => $clean($data['shipping_line']),
            'cargo_description' => isset($data['cargo_description']) ? $clean($data['cargo_description']) : null,
            'gross_weight_tons' => round((float) $data['gross_weight_tons'], 2),
            'arrival_timestamp' => $data['arrival_timestamp'],
        ];
    }

    /* ---------------- Calculations ---------------- */

    public function calculateDwellDays(Container $container): int
    {
        return max(0, (int) $container->arrival_timestamp->diffInDays(now()));
    }

    public function calculateDemurrage(int $dwellDays): float
    {
        if ($dwellDays <= self::FREE_DAYS) {
            return 0.00;
        }

        $tier1Days = min($dwellDays, self::TIER1_LIMIT) - self::FREE_DAYS;
        $tier2Days = max(0, $dwellDays - self::TIER1_LIMIT);

        return round(($tier1Days * self::TIER1_RATE) + ($tier2Days * self::TIER2_RATE), 2);
    }

    /* ---------------- Containers ---------------- */

    public function createContainer(array $data): Container
    {
        $data = $this->sanitizeContainerData($data);

        return DB::transaction(function () use ($data) {
            $vessel = Vessel::firstOrCreate([
                'vessel_name' => $data['vessel_name'],
                'shipping_line' => $data['shipping_line'],
            ]);

            return Container::create([
                'container_number' => $data['container_number'],
                'iso_code' => $data['iso_code'],
                'vessel_id' => $vessel->id,
                'cargo_description' => $data['cargo_description'],
                'gross_weight_tons' => $data['gross_weight_tons'],
                'arrival_timestamp' => $data['arrival_timestamp'],
            ]);
        });
    }

    public function updateContainer(int|string $id, array $data): Container
    {
        $data = $this->sanitizeContainerData($data);

        return DB::transaction(function () use ($id, $data) {
            $container = Container::lockForUpdate()->findOrFail($id);

            $vessel = Vessel::firstOrCreate([
                'vessel_name' => $data['vessel_name'],
                'shipping_line' => $data['shipping_line'],
            ]);

            $container->update([
                'container_number' => $data['container_number'],
                'iso_code' => $data['iso_code'],
                'vessel_id' => $vessel->id,
                'cargo_description' => $data['cargo_description'],
                'gross_weight_tons' => $data['gross_weight_tons'],
                'arrival_timestamp' => $data['arrival_timestamp'],
            ]);

            // Arrival time may have changed, so refresh the active placement's fees
            $active = $container->yardPlacements()
                ->whereIn('yard_status', YardPlacement::ACTIVE_STATUSES)
                ->first();

            if ($active) {
                $this->refreshFees($active, $container->fresh());
            }

            return $container->fresh();
        });
    }

    /* ---------------- Yard Placements ---------------- */

    public function createPlacement(array $data): YardPlacement
    {
        $data['yard_block'] = strtoupper(trim($data['yard_block']));

        return DB::transaction(function () use ($data) {
            $container = Container::lockForUpdate()->findOrFail($data['container_id']);

            if (in_array($data['yard_status'], YardPlacement::ACTIVE_STATUSES)) {
                $this->assertContainerNotAlreadyPlaced($container->id);
                $this->assertSlotFree($data['yard_block'], $data['tier_level']);
            }

            $dwell = $this->calculateDwellDays($container);

            return YardPlacement::create([
                'container_id' => $container->id,
                'yard_block' => $data['yard_block'],
                'tier_level' => $data['tier_level'],
                'yard_status' => $data['yard_status'],
                'dwell_days' => $dwell,
                'demurrage_fee' => $this->calculateDemurrage($dwell),
                'released_at' => $this->isReleased($data['yard_status']) ? now() : null,
            ]);
        });
    }

    public function updatePlacement(int|string $id, array $data): YardPlacement
    {
        $data['yard_block'] = strtoupper(trim($data['yard_block']));

        return DB::transaction(function () use ($id, $data) {
            $placement = YardPlacement::with('container')->lockForUpdate()->findOrFail($id);

            if (in_array($data['yard_status'], YardPlacement::ACTIVE_STATUSES)) {
                $this->assertSlotFree($data['yard_block'], $data['tier_level'], $placement->id);
            }

            $placement->update([
                'yard_block' => $data['yard_block'],
                'tier_level' => $data['tier_level'],
                'yard_status' => $data['yard_status'],
                'released_at' => $this->isReleased($data['yard_status'])
                    ? ($placement->released_at ?? now())
                    : null,
            ]);

            $this->refreshFees($placement, $placement->container);

            return $placement->fresh();
        });
    }

    /* ---------------- Rule helpers ---------------- */

    private function refreshFees(YardPlacement $placement, Container $container): void
    {
        $dwell = $this->calculateDwellDays($container);

        $placement->update([
            'dwell_days' => $dwell,
            'demurrage_fee' => $this->calculateDemurrage($dwell),
        ]);
    }

    private function isReleased(string $status): bool
    {
        return in_array($status, ['loaded', 'gated_out']);
    }

    private function assertContainerNotAlreadyPlaced(int $containerId): void
    {
        $exists = YardPlacement::where('container_id', $containerId)
            ->whereIn('yard_status', YardPlacement::ACTIVE_STATUSES)
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'container_id' => 'This container already has an active yard placement.',
            ]);
        }
    }

    private function assertSlotFree(string $block, int $tier, ?int $ignoreId = null): void
    {
        $taken = YardPlacement::where('yard_block', $block)
            ->where('tier_level', $tier)
            ->whereIn('yard_status', YardPlacement::ACTIVE_STATUSES)
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->exists();

        if ($taken) {
            throw ValidationException::withMessages([
                'tier_level' => "Block {$block}, tier {$tier} is already occupied.",
            ]);
        }
    }
}
