<?php

namespace App\Services;

use App\Models\Container;
use App\Models\Vessel;
use App\Models\YardPlacement;
use Carbon\Carbon;
use Illuminate\Pagination\LengthAwarePaginator;

class ReportService
{
    public function __construct(private readonly TerminalYardService $yard)
    {
    }

    public function sanitizeFilters(array $input): array
    {
        $clean = fn ($v) => is_string($v) && trim($v) !== '' ? trim(strip_tags($v)) : null;

        return [
            'status' => $clean($input['status'] ?? null),
            'from' => $clean($input['from'] ?? null),
            'to' => $clean($input['to'] ?? null),
        ];
    }

    public function summary(): array
    {
        $byStatus = YardPlacement::query()
            ->selectRaw('yard_status, COUNT(*) as total')
            ->groupBy('yard_status')
            ->pluck('total', 'yard_status');

        return [
            'containers' => Container::count(),
            'in_yard' => (int) ($byStatus[config('terminal.statuses.in_yard')] ?? 0),
            'on_hold' => (int) ($byStatus[config('terminal.statuses.on_hold')] ?? 0),
            'released' => YardPlacement::whereIn('yard_status', config('terminal.released_statuses'))->count(),
            'demurrage' => (float) YardPlacement::sum('demurrage_fee'),
        ];
    }

    public function containerActivity(array $filters): LengthAwarePaginator
    {
        return Container::with(['vessel', 'yardPlacements'])
            ->when($filters['status'], fn ($q, $s) =>
                $q->whereHas('yardPlacements', fn ($p) => $p->where('yard_status', $s)))
            ->when($filters['from'], fn ($q, $d) => $q->whereDate('arrival_timestamp', '>=', $d))
            ->when($filters['to'], fn ($q, $d) => $q->whereDate('arrival_timestamp', '<=', $d))
            ->orderByDesc('arrival_timestamp')
            ->paginate(config('terminal.per_page'))
            ->withQueryString()
            ->through(function (Container $c) {
                $placement = $c->yardPlacements->sortByDesc('id')->first();

                return [
                    'id' => $c->id,
                    'container' => $c->container_number,
                    'iso' => $c->iso_code,
                    'cargo' => $c->cargo_description,
                    'weight' => $c->gross_weight_tons !== null ? (float) $c->gross_weight_tons : null,
                    'vessel' => $c->vessel?->vessel_name,
                    'line' => $c->vessel?->shipping_line,
                    'block' => $placement?->yard_block,
                    'tier' => $placement?->tier_level,
                    'status' => $placement?->yard_status,
                    'placement_id' => $placement?->id,
                    'dwell' => $placement ? (int) $placement->dwell_days : $this->yard->calculateDwellDays($c),
                    'demurrage' => $placement ? (float) $placement->demurrage_fee : $this->yard->calculateDemurrage($this->yard->calculateDwellDays($c)),
                    'arrived' => $c->arrival_timestamp ? Carbon::parse($c->arrival_timestamp)->format('Y-m-d H:i') : null,
                    'released' => $placement?->released_at ? Carbon::parse($placement->released_at)->format('Y-m-d H:i') : null,
                ];
            });
    }

    public function yardOccupancy(): array
    {
        $capacity = config('terminal.block_capacity');

        return YardPlacement::query()
            ->selectRaw('yard_block, COUNT(*) as occupied')
            ->whereIn('yard_status', YardPlacement::ACTIVE_STATUSES)
            ->groupBy('yard_block')
            ->orderBy('yard_block')
            ->get()
            ->map(fn ($r) => [
                'block' => $r->yard_block,
                'occupied' => (int) $r->occupied,
                'capacity' => $capacity,
                'percent' => round(((int) $r->occupied / $capacity) * 100, 1),
            ])->all();
    }

    /** Every placement with its dwell time and fee, highest fee first. */
    public function demurrage(): array
    {
        $free = (int) config('terminal.free_days');

        $rows = YardPlacement::with('container.vessel')
            ->orderByDesc('demurrage_fee')
            ->orderByDesc('dwell_days')
            ->get()
            ->map(fn (YardPlacement $p) => [
                'id' => $p->id,
                'container' => $p->container?->container_number,
                'vessel' => $p->container?->vessel?->vessel_name,
                'status' => $p->yard_status,
                'dwell' => (int) $p->dwell_days,
                'free_left' => max(0, $free - (int) $p->dwell_days),
                'fee' => (float) $p->demurrage_fee,
            ]);

        return ['rows' => $rows->values()->all(), 'total' => (float) $rows->sum('fee'), 'free_days' => $free];
    }

    /** Full placement history (active and released), newest first. */
    public function history(): LengthAwarePaginator
    {
        return YardPlacement::with('container.vessel')
            ->latest('updated_at')
            ->paginate(config('terminal.per_page'))
            ->through(fn (YardPlacement $p) => [
                'id' => $p->id,
                'container' => $p->container?->container_number,
                'vessel' => $p->container?->vessel?->vessel_name,
                'block' => $p->yard_block,
                'tier' => $p->tier_level,
                'status' => $p->yard_status,
                'placed' => $p->created_at?->format('Y-m-d H:i'),
                'released' => $p->released_at?->format('Y-m-d H:i'),
                'dwell' => (int) $p->dwell_days,
                'fee' => (float) $p->demurrage_fee,
            ]);
    }

    /** Vessels with container counts for monitoring. */
    public function vessels(): LengthAwarePaginator
    {
        return Vessel::with('containers.yardPlacements')
            ->orderBy('vessel_name')
            ->paginate(config('terminal.per_page'))
            ->through(function (Vessel $v) {
                $placements = $v->containers->flatMap(fn ($c) => $c->yardPlacements);

                return [
                    'id' => $v->id,
                    'vessel' => $v->vessel_name,
                    'line' => $v->shipping_line,
                    'containers' => $v->containers->count(),
                    'in_yard' => $placements->whereIn('yard_status', YardPlacement::ACTIVE_STATUSES)->count(),
                    'departed' => $placements->whereIn('yard_status', config('terminal.released_statuses'))->count(),
                    'demurrage' => (float) $placements->sum('demurrage_fee'),
                ];
            });
    }

    /** Customer view: only the containers of the customer's shipping line. */
    public function customerDashboard(?string $line): array
    {
        $free = (int) config('terminal.free_days');
        $warnAt = 2;

        $rates = [
            'free_days' => $free,
            'tier1_limit' => (int) config('terminal.tier1_limit'),
            'tier1_rate' => (float) config('terminal.tier1_rate'),
            'tier2_rate' => (float) config('terminal.tier2_rate'),
        ];

        $empty = ['containers' => 0, 'in_yard' => 0, 'released' => 0, 'accruing' => 0, 'soon' => 0, 'fee' => 0.0];

        if (! $line) {
            return ['line' => null, 'rates' => $rates, 'rows' => [], 'vessels' => [], 'summary' => $empty];
        }

        $rows = Container::with(['vessel', 'yardPlacements'])
            ->whereHas('vessel', fn ($q) => $q->where('shipping_line', $line))
            ->orderByDesc('arrival_timestamp')
            ->get()
            ->map(function (Container $c) use ($free, $warnAt) {
                $p = $c->yardPlacements->sortByDesc('id')->first();
                $dwell = $p ? (int) $p->dwell_days : $this->yard->calculateDwellDays($c);
                $status = $p?->yard_status;
                $released = $status && in_array($status, config('terminal.released_statuses'));
                $fee = $p ? (float) $p->demurrage_fee : $this->yard->calculateDemurrage($dwell);
                $left = max(0, $free - $dwell);

                return [
                    'id' => $c->id,
                    'container' => $c->container_number,
                    'iso' => $c->iso_code,
                    'vessel' => $c->vessel?->vessel_name,
                    'block' => $p?->yard_block,
                    'tier' => $p?->tier_level,
                    'status' => $status,
                    'dwell' => $dwell,
                    'free_left' => $left,
                    'fee' => $fee,
                    'alert' => $released ? null : ($fee > 0 ? 'accruing' : ($left <= $warnAt ? 'soon' : null)),
                    'arrived' => $c->arrival_timestamp?->format('Y-m-d H:i'),
                ];
            });

        $vessels = $rows->groupBy('vessel')->map(fn ($g, $name) => [
            'vessel' => $name,
            'containers' => $g->count(),
            'in_yard' => $g->whereIn('status', YardPlacement::ACTIVE_STATUSES)->count(),
            'fee' => (float) $g->sum('fee'),
        ])->values()->all();

        return [
            'line' => $line,
            'rates' => $rates,
            'rows' => $rows->values()->all(),
            'vessels' => $vessels,
            'summary' => [
                'containers' => $rows->count(),
                'in_yard' => $rows->whereIn('status', YardPlacement::ACTIVE_STATUSES)->count(),
                'released' => $rows->whereIn('status', config('terminal.released_statuses'))->count(),
                'accruing' => $rows->where('alert', 'accruing')->count(),
                'soon' => $rows->where('alert', 'soon')->count(),
                'fee' => (float) $rows->sum('fee'),
            ],
        ];
    }

    /** Customer "My containers" page: own containers, planned stay and estimated fee. */
    public function customerContainers(?string $line): array
    {
        $rates = [
            'free_days' => (int) config('terminal.free_days'),
            'tier1_limit' => (int) config('terminal.tier1_limit'),
            'tier1_rate' => (float) config('terminal.tier1_rate'),
            'tier2_rate' => (float) config('terminal.tier2_rate'),
        ];

        if (! $line) {
            return ['line' => null, 'rates' => $rates, 'vessels' => [], 'rows' => []];
        }

        $rows = Container::with(['vessel', 'yardPlacements'])
            ->whereHas('vessel', fn ($q) => $q->where('shipping_line', $line))
            ->orderByDesc('arrival_timestamp')
            ->get()
            ->map(function (Container $c) {
                $p = $c->yardPlacements->sortByDesc('id')->first();
                $dwell = $p ? (int) $p->dwell_days : $this->yard->calculateDwellDays($c);
                $planned = $c->expected_dwell_days;

                return [
                    'id' => $c->id,
                    'container' => $c->container_number,
                    'iso' => $c->iso_code,
                    'vessel' => $c->vessel?->vessel_name,
                    'status' => $p?->yard_status,
                    'arrived' => $c->arrival_timestamp?->format('Y-m-d H:i'),
                    'dwell' => $dwell,
                    'fee' => $p ? (float) $p->demurrage_fee : $this->yard->calculateDemurrage($dwell),
                    'planned' => $planned === null ? null : (int) $planned,
                    'estimate' => $planned === null ? null : $this->yard->calculateDemurrage((int) $planned),
                    'can_delete' => ! $p || ! in_array($p->yard_status, YardPlacement::ACTIVE_STATUSES),
                ];
            });

        return [
            'line' => $line,
            'rates' => $rates,
            'vessels' => Vessel::where('shipping_line', $line)->orderBy('vessel_name')->pluck('vessel_name')->all(),
            'rows' => $rows->values()->all(),
        ];
    }
}
