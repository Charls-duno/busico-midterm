<?php

namespace App\Services;

use App\Models\Container;
use App\Models\Vessel;
use App\Models\YardPlacement;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TerminalYardService
{
    /* ---------------- Config (no hardcoded data) ---------------- */

    private function freeDays(): int { return config('terminal.free_days'); }
    private function tier1Limit(): int { return config('terminal.tier1_limit'); }
    private function tier1Rate(): float { return config('terminal.tier1_rate'); }
    private function tier2Rate(): float { return config('terminal.tier2_rate'); }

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

    /** Days from arrival until $until (release time) or now if still in the yard. */
    public function calculateDwellDays(Container $container, ?CarbonInterface $until = null): int
    {
        return max(0, (int) $container->arrival_timestamp->diffInDays($until ?? now()));
    }

    public function calculateDemurrage(int $dwellDays): float
    {
        if ($dwellDays <= $this->freeDays()) {
            return 0.00;
        }

        $tier1Days = min($dwellDays, $this->tier1Limit()) - $this->freeDays();
        $tier2Days = max(0, $dwellDays - $this->tier1Limit());

        return round(($tier1Days * $this->tier1Rate()) + ($tier2Days * $this->tier2Rate()), 2);
    }

    /** Recalculate dwell and demurrage for every container still in the yard. */
    public function refreshActiveFees(): void
    {
        DB::transaction(function () {
            YardPlacement::with('container')
                ->whereIn('yard_status', YardPlacement::ACTIVE_STATUSES)
                ->get()
                ->each(fn (YardPlacement $p) => $this->refreshFees($p, $p->container));
        });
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

            // Arrival time may have changed, so refresh the fees of all its placements
            $fresh = $container->fresh();
            $fresh->yardPlacements->each(fn (YardPlacement $p) => $this->refreshFees($p, $fresh));

            return $fresh;
        });
    }

    public function deleteContainer(int|string $id): void
    {
        DB::transaction(function () use ($id) {
            $container = Container::lockForUpdate()->findOrFail($id);

            $hasActive = $container->yardPlacements()
                ->whereIn('yard_status', YardPlacement::ACTIVE_STATUSES)
                ->exists();

            if ($hasActive) {
                throw ValidationException::withMessages([
                    'container' => 'Release this container from the yard before deleting it.',
                ]);
            }

            $container->delete();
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

            $releasedAt = $this->isReleased($data['yard_status']) ? now() : null;
            $dwell = $this->calculateDwellDays($container, $releasedAt);

            return YardPlacement::create([
                'container_id' => $container->id,
                'yard_block' => $data['yard_block'],
                'tier_level' => $data['tier_level'],
                'yard_status' => $data['yard_status'],
                'dwell_days' => $dwell,
                'demurrage_fee' => $this->calculateDemurrage($dwell),
                'released_at' => $releasedAt,
            ]);
        });
    }

    public function updatePlacement(int|string $id, array $data): YardPlacement
    {
        $data['yard_block'] = strtoupper(trim($data['yard_block']));

        return DB::transaction(function () use ($id, $data) {
            $placement = YardPlacement::with('container')->lockForUpdate()->findOrFail($id);

            if (in_array($data['yard_status'], YardPlacement::ACTIVE_STATUSES)) {
                $this->assertContainerNotAlreadyPlaced($placement->container_id, $placement->id);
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

    public function deletePlacement(int|string $id): void
    {
        DB::transaction(function () use ($id) {
            YardPlacement::lockForUpdate()->findOrFail($id)->delete();
        });
    }

    /* ---------------- Rule helpers ---------------- */

    private function refreshFees(YardPlacement $placement, Container $container): void
    {
        $dwell = $this->calculateDwellDays($container, $placement->released_at);

        $placement->update([
            'dwell_days' => $dwell,
            'demurrage_fee' => $this->calculateDemurrage($dwell),
        ]);
    }

    private function isReleased(string $status): bool
    {
        return in_array($status, config('terminal.released_statuses'));
    }

    private function assertContainerNotAlreadyPlaced(int $containerId, ?int $ignoreId = null): void
    {
        $exists = YardPlacement::where('container_id', $containerId)
            ->whereIn('yard_status', YardPlacement::ACTIVE_STATUSES)
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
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

    /* ---------------- Customer self-service ---------------- */

    public function createCustomerContainer(string $shippingLine, array $data): Container
    {
        return DB::transaction(function () use ($shippingLine, $data) {
            $container = $this->createContainer($data + ['shipping_line' => $shippingLine]);

            $planned = $data['expected_dwell_days'] ?? null;

            $container->forceFill([
                'expected_dwell_days' => ($planned === null || $planned === '') ? null : (int) $planned,
            ])->save();

            return $container;
        });
    }

    public function deleteCustomerContainer(?string $shippingLine, int|string $id): void
    {
        $owned = Container::whereKey($id)
            ->whereHas('vessel', fn ($q) => $q->where('shipping_line', $shippingLine))
            ->exists();

        abort_unless($owned, 403);

        $this->deleteContainer($id);
    }
}
