<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreYardPlacementRequest;
use App\Http\Requests\UpdateYardPlacementRequest;
use App\Models\Container;
use App\Models\YardPlacement;
use App\Services\TerminalYardService;

class YardPlacementController extends Controller
{
    public function __construct(private TerminalYardService $service) {}

    public function index()
    {
        $placements = YardPlacement::with(['container.vessel'])
            ->latest()
            ->paginate(15);

        return view('yard-placements.index', compact('placements'));
    }

    public function create()
    {
        // Dependency data: containers not currently in the yard
        $containers = Container::with('vessel')
            ->whereDoesntHave('yardPlacements', fn ($q) =>
                $q->whereIn('yard_status', YardPlacement::ACTIVE_STATUSES))
            ->orderBy('container_number')
            ->get();

        return view('yard-placements.create', compact('containers'));
    }

    public function store(StoreYardPlacementRequest $request)
    {
        $this->service->createPlacement($request->validated());

        return redirect()->route('yard-placements.index')
            ->with('success', 'Container placed in yard.');
    }

    public function update(UpdateYardPlacementRequest $request, $id)
    {
        $this->service->updatePlacement($id, $request->validated());

        return redirect()->route('yard-placements.index')
            ->with('success', 'Yard placement updated.');
    }
}
