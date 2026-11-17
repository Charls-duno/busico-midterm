<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreYardPlacementRequest;
use App\Http\Requests\UpdatePlacementStatusRequest;
use App\Http\Requests\UpdateYardPlacementRequest;
use App\Models\Container;
use App\Models\YardPlacement;
use App\Services\TerminalYardService;
use Inertia\Inertia;

class YardPlacementController extends Controller
{
    public function __construct(private TerminalYardService $service)
    {
    }

    public function index()
    {
        $placements = YardPlacement::with(['container.vessel', 'container.shippingLine'])
            ->latest()
            ->paginate(10);

        return Inertia::render('yard-placements/index', ['placements' => $placements]);
    }

    public function create()
    {
        return Inertia::render('yard-placements/create', [
            'containers' => Container::orderBy('container_id')->get(['id', 'container_id']),
        ]);
    }

    public function store(StoreYardPlacementRequest $request)
    {
        $this->service->createPlacement($request->validated());

        return redirect()->route('yard-placements.index')->with('success', 'Yard placement added.');
    }

    public function edit(YardPlacement $yardPlacement)
    {
        $yardPlacement->load('container');

        return Inertia::render('yard-placements/edit', [
            'placement' => [
                'id' => $yardPlacement->id,
                'container_id' => $yardPlacement->container->container_id,
                'yard_block' => $yardPlacement->yard_block,
                'tier_level' => (string) $yardPlacement->tier_level,
                'yard_status' => $yardPlacement->yard_status,
            ],
        ]);
    }

    public function update(UpdateYardPlacementRequest $request, int $id)
    {
        $placement = YardPlacement::findOrFail($id);
        $this->service->updatePlacement($placement, $request->validated());

        return redirect()->route('yard-placements.index')->with('success', 'Yard placement updated.');
    }

    public function updateStatus(UpdatePlacementStatusRequest $request, YardPlacement $yardPlacement)
    {
        $this->service->changeStatus($yardPlacement, $request->validated('yard_status'));

        return back()->with('success', 'Status updated.');
    }

    public function destroy(YardPlacement $yardPlacement)
    {
        $this->service->deletePlacement($yardPlacement);

        return redirect()->route('yard-placements.index')->with('success', 'Yard placement deleted.');
    }
}