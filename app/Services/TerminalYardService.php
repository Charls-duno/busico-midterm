<?php

namespace App\Services;

use App\Models\Container;
use App\Models\ContainerMovement;
use App\Models\ShippingLine;
use App\Models\Vessel;
use App\Models\YardPlacement;
<<<<<<< HEAD
use Carbon\CarbonInterface;
=======
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TerminalYardService
{
<<<<<<< HEAD
    /* ---------------- Config (no hardcoded data) ---------------- */

    private function freeDays(): int { return config('terminal.free_days'); }
    private function tier1Limit(): int { return config('terminal.tier1_limit'); }
    private function tier1Rate(): float { return config('terminal.tier1_rate'); }
    private function tier2Rate(): float { return config('terminal.tier2_rate'); }
=======
    public const FREE_DAYS = 5;
    public const DAILY_RATE = 75.00;
    public const BLOCK_CAPACITY = 20;
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a

    /* ---------------- Sanitization ---------------- */

    public function sanitizeContainerId(string $value): string
    {
        return strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $value));
    }

    public function sanitizeIsoCode(string $value): string
    {
        return strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $value));
    }

    public function sanitizeText(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }
        $clean = trim(preg_replace('/\s+/', ' ', strip_tags($value)));

        return $clean === '' ? null : $clean;
    }

    /* ---------------- Calculations ---------------- */

<<<<<<< HEAD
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
=======
    /** @return array{0:int,1:float} [dwell_days, demurrage_fee] */
    public function calculateDemurrage(Carbon $arrival): array
    {
        $days = (int) floor(max(0, $arrival->diffInDays(now(), false)));
        $fee = max(0, $days - self::FREE_DAYS) * self::DAILY_RATE;

        return [$days, round($fee, 2)];
    }

    /* ---------------- Container ---------------- */
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a

    public function createContainer(array $data): Container
    {
        return DB::transaction(function () use ($data) {
            return Container::create($this->containerAttributes($data));
        });
    }

    public function updateContainer(Container $container, array $data): Container
    {
        return DB::transaction(function () use ($container, $data) {
            $container->update($this->containerAttributes($data));

<<<<<<< HEAD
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
=======
            foreach ($container->yardPlacements as $placement) {
                [$days, $fee] = $this->calculateDemurrage($container->arrival_timestamp);
                $placement->update(['dwell_days' => $days, 'demurrage_fee' => $fee]);
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
            }

            $container->delete();
        });
    }

    public function deleteContainer(Container $container): void
    {
        DB::transaction(fn () => $container->delete());
    }

    private function containerAttributes(array $data): array
    {
        $line = ShippingLine::firstOrCreate(['name' => $this->sanitizeText($data['shipping_line'])]);
        $vessel = Vessel::firstOrCreate(['name' => $this->sanitizeText($data['vessel_name'])]);

        return [
            'container_id' => $this->sanitizeContainerId($data['container_id']),
            'iso_code' => $this->sanitizeIsoCode($data['iso_code']),
            'shipping_line_id' => $line->id,
            'vessel_id' => $vessel->id,
            'cargo_description' => $this->sanitizeText($data['cargo_description'] ?? null),
            'gross_weight_tons' => $data['gross_weight_tons'],
            'arrival_timestamp' => Carbon::parse($data['arrival_timestamp']),
        ];
    }

    /* ---------------- Yard placement ---------------- */

    public function createPlacement(array $data): YardPlacement
    {
        return DB::transaction(function () use ($data) {
            $container = Container::findOrFail($data['container_id']);
            $block = strtoupper(trim($data['yard_block']));

<<<<<<< HEAD
            if (in_array($data['yard_status'], YardPlacement::ACTIVE_STATUSES)) {
                $this->assertContainerNotAlreadyPlaced($container->id);
                $this->assertSlotFree($data['yard_block'], $data['tier_level']);
            }

            $releasedAt = $this->isReleased($data['yard_status']) ? now() : null;
            $dwell = $this->calculateDwellDays($container, $releasedAt);
=======
            $this->assertPlacementRules($container->id, $block, $data['yard_status'], null);
            [$days, $fee] = $this->calculateDemurrage($container->arrival_timestamp);
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a

            return YardPlacement::create([
                'container_id' => $container->id,
                'yard_block' => $block,
                'tier_level' => $data['tier_level'],
                'yard_status' => $data['yard_status'],
<<<<<<< HEAD
                'dwell_days' => $dwell,
                'demurrage_fee' => $this->calculateDemurrage($dwell),
                'released_at' => $releasedAt,
=======
                'dwell_days' => $days,
                'demurrage_fee' => $fee,
                'placed_at' => now(),
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
            ]);
        });
    }

    public function updatePlacement(YardPlacement $placement, array $data): YardPlacement
    {
        return DB::transaction(function () use ($placement, $data) {
            $block = strtoupper(trim($data['yard_block']));
            $oldStatus = $placement->yard_status;

<<<<<<< HEAD
        return DB::transaction(function () use ($id, $data) {
            $placement = YardPlacement::with('container')->lockForUpdate()->findOrFail($id);

            if (in_array($data['yard_status'], YardPlacement::ACTIVE_STATUSES)) {
                $this->assertContainerNotAlreadyPlaced($placement->container_id, $placement->id);
                $this->assertSlotFree($data['yard_block'], $data['tier_level'], $placement->id);
            }
=======
            $this->assertPlacementRules($placement->container_id, $block, $data['yard_status'], $placement->id);
            [$days, $fee] = $this->calculateDemurrage($placement->container->arrival_timestamp);
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a

            $placement->update([
                'yard_block' => $block,
                'tier_level' => $data['tier_level'],
                'yard_status' => $data['yard_status'],
                'dwell_days' => $days,
                'demurrage_fee' => $fee,
            ]);

            // History: record every real status change (held / released / departed / returned).
            if ($oldStatus !== $data['yard_status']) {
                $this->logMovement($placement, $oldStatus, $data['yard_status']);
            }

            return $placement->fresh();
        });
    }

<<<<<<< HEAD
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
=======
    public function deletePlacement(YardPlacement $placement): void
    {
        DB::transaction(fn () => $placement->delete());
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
    }

    private function assertPlacementRules(int $containerId, string $block, string $status, ?int $ignoreId): void
    {
<<<<<<< HEAD
        return in_array($status, config('terminal.released_statuses'));
    }

    private function assertContainerNotAlreadyPlaced(int $containerId, ?int $ignoreId = null): void
    {
        $exists = YardPlacement::where('container_id', $containerId)
            ->whereIn('yard_status', YardPlacement::ACTIVE_STATUSES)
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->exists();
=======
        if ($status === 'departed') {
            return;
        }

        $active = YardPlacement::where('yard_status', '!=', 'departed')
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId));
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a

        if ((clone $active)->where('container_id', $containerId)->exists()) {
            throw ValidationException::withMessages([
                'container_id' => 'This container already has an active yard placement.',
            ]);
        }

        if ((clone $active)->where('yard_block', $block)->count() >= self::BLOCK_CAPACITY) {
            throw ValidationException::withMessages([
                'yard_block' => "Block {$block} is full (max " . self::BLOCK_CAPACITY . ' containers).',
            ]);
        }
    }

<<<<<<< HEAD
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
=======
    /* ---------------- Movement history ---------------- */

    private function logMovement(YardPlacement $placement, string $from, string $to): void
    {
        ContainerMovement::create([
            'container_id' => $placement->container_id,
            'action' => $this->movementAction($from, $to),
            'from_status' => $from,
            'to_status' => $to,
            'yard_block' => $placement->yard_block,
            'tier_level' => $placement->tier_level,
        ]);
    }

    private function movementAction(string $from, string $to): string
    {
        return match (true) {
            $to === 'departed' => 'departed',
            $to === 'on_hold' => 'held',
            $from === 'on_hold' && $to === 'in_yard' => 'released',
            default => 'returned',
        };
    }

    public function recentMovements(int $limit = 10): array
    {
        return ContainerMovement::with('container:id,container_id')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit($limit)
            ->get()
            ->map(fn ($m) => [
                'id' => $m->id,
                'container_id' => $m->container?->container_id ?? '—',
                'action' => $m->action,
                'location' => $m->yard_block . '-T' . $m->tier_level,
                'at' => $m->created_at->format('Y-m-d H:i'),
            ])
            ->all();
    }

    /* ---------------- Dashboard ---------------- */

    public function dashboardStats(): array
    {
        return [
            'containers' => Container::count(),
            'in_yard' => YardPlacement::where('yard_status', 'in_yard')->count(),
            'on_hold' => YardPlacement::where('yard_status', 'on_hold')->count(),
            'total_demurrage' => (float) YardPlacement::sum('demurrage_fee'),
        ];
    }

    /* ---------------- Search / filter ---------------- */

    public function normalizeFilters(array $input): array
    {
        $str = fn (string $key) => is_string($input[$key] ?? null) ? $input[$key] : null;

        $status = $str('status');
        $block = $this->sanitizeText($str('block'));

        return [
            'search' => $this->sanitizeText($str('search')),
            'status' => in_array($status, YardPlacement::STATUSES, true) ? $status : null,
            'block' => $block ? strtoupper($block) : null,
        ];
    }

    public function containerQuery(array $filters): Builder
    {
        return Container::query()
            ->with(['shippingLine', 'vessel', 'currentPlacement'])
            ->when($filters['search'] ?? null, function ($query, $search) {
                $like = "%{$search}%";
                $query->where(function ($q) use ($like) {
                    $q->where('container_id', 'like', $like)
                        ->orWhere('iso_code', 'like', $like)
                        ->orWhere('cargo_description', 'like', $like)
                        ->orWhereHas('vessel', fn ($v) => $v->where('name', 'like', $like))
                        ->orWhereHas('shippingLine', fn ($s) => $s->where('name', 'like', $like));
                });
            })
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->whereHas(
                'currentPlacement', fn ($p) => $p->where('yard_status', $status)
            ))
            ->when($filters['block'] ?? null, fn ($query, $block) => $query->whereHas(
                'currentPlacement', fn ($p) => $p->where('yard_block', $block)
            ))
            ->latest();
    }

    /* ---------------- Overdue / live charges ---------------- */

    /** @return array{0:int,1:int,2:float} [dwell_days, overdue_days, demurrage_fee] */
    public function liveCharges(Container $container): array
    {
        $placement = $container->currentPlacement;

        if (! $placement) {
            return [0, 0, 0.0];
        }

        if ($placement->yard_status === 'departed') {
            return [(int) $placement->dwell_days, 0, (float) $placement->demurrage_fee];
        }

        [$days, $fee] = $this->calculateDemurrage($container->arrival_timestamp);

        return [$days, max(0, $days - self::FREE_DAYS), (float) $fee];
    }

    public function dashboardRow(Container $c): array
    {
        [$dwell, $overdue, $fee] = $this->liveCharges($c);

        return [
            'id' => $c->id,
            'container_id' => $c->container_id,
            'iso_code' => $c->iso_code,
            'shipping_line' => $c->shippingLine->name,
            'vessel_name' => $c->vessel->name,
            'cargo_description' => $c->cargo_description ?? '',
            'gross_weight_tons' => (string) $c->gross_weight_tons,
            'arrival_timestamp' => $c->arrival_timestamp->format('Y-m-d\TH:i'),
            'location' => $c->currentPlacement
                ? $c->currentPlacement->yard_block . '-T' . $c->currentPlacement->tier_level
                : null,
            'status' => $c->currentPlacement?->yard_status,
            'placement_id' => $c->currentPlacement?->id,
            'dwell_days' => $dwell,
            'overdue_days' => $overdue,
            'demurrage_fee' => $fee,
        ];
    }

    /* ---------------- Quick status change ---------------- */

    public function changeStatus(YardPlacement $placement, string $status): YardPlacement
    {
        return $this->updatePlacement($placement, [
            'yard_block' => $placement->yard_block,
            'tier_level' => $placement->tier_level,
            'yard_status' => $status,
        ]);
    }

    /* ---------------- CSV export ---------------- */

    public function exportCsv(array $filters): StreamedResponse
    {
        $filename = 'containers-' . now()->format('Y-m-d_His') . '.csv';
        $rows = $this->containerQuery($filters)->get();

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");

            $write = fn (array $row) => fputcsv($out, array_map([$this, 'csvSafe'], $row), ',', '"', '\\');

            $write([
                'Container ID', 'ISO Code', 'Shipping Line', 'Vessel', 'Cargo', 'Weight (t)',
                'Arrival', 'Block', 'Tier', 'Status', 'Dwell Days', 'Overdue Days', 'Demurrage Fee',
            ]);

            foreach ($rows as $c) {
                [$dwell, $overdue, $fee] = $this->liveCharges($c);
                $p = $c->currentPlacement;

                $write([
                    $c->container_id,
                    $c->iso_code,
                    $c->shippingLine->name,
                    $c->vessel->name,
                    $c->cargo_description,
                    $c->gross_weight_tons,
                    $c->arrival_timestamp->format('Y-m-d H:i'),
                    $p?->yard_block,
                    $p?->tier_level,
                    $p?->yard_status,
                    $dwell,
                    $overdue,
                    number_format($fee, 2, '.', ''),
                ]);
            }

            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function csvSafe(mixed $value): string
    {
        $text = (string) $value;

        return preg_match('/^[=+\-@\t\r]/', $text) ? "'" . $text : $text;
    }
}
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
