<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreYardPlacementRequest;
use App\Http\Requests\UpdatePlacementStatusRequest;
use App\Http\Requests\UpdateYardPlacementRequest;
use App\Models\Container;
use App\Models\YardPlacement;
use App\Services\TerminalYardService;
<<<<<<< HEAD
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class YardPlacementController extends Controller
{
    public function __construct(private readonly TerminalYardService $yard)
    {
=======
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
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
    }

    public function index(): Response
    {
<<<<<<< HEAD
        $placements = YardPlacement::with('container.vessel')
            ->latest('id')
            ->paginate(config('terminal.per_page'));

        return Inertia::render('placements/index', ['placements' => $placements]);
=======
        return Inertia::render('yard-placements/create', [
            'containers' => Container::orderBy('container_id')->get(['id', 'container_id']),
        ]);
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
    }

    public function create(): Response
    {
<<<<<<< HEAD
        return Inertia::render('placements/create', [
            'containers' => Container::orderBy('container_number')->get(['id', 'container_number']),
            'statuses' => array_values(config('terminal.statuses')),
        ]);
    }

    public function store(StoreYardPlacementRequest $request): RedirectResponse
    {
        $this->yard->createPlacement($request->validated());

        return redirect()->route('dashboard')
            ->with('success', 'Yard placement created successfully.');
    }

    public function edit(int|string $placement): Response
    {
        return Inertia::render('placements/edit', [
            'placement' => YardPlacement::with('container')->findOrFail($placement),
            'statuses' => array_values(config('terminal.statuses')),
        ]);
    }

    public function update(UpdateYardPlacementRequest $request, int|string $id): RedirectResponse
    {
        $this->yard->updatePlacement($id, $request->validated());

        return redirect()->route('dashboard')
            ->with('success', 'Yard placement updated successfully.');
    }

    public function destroy(int|string $placement): RedirectResponse
    {
        $this->yard->deletePlacement($placement);

        return back()->with('success', 'Yard placement deleted.');
=======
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
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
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