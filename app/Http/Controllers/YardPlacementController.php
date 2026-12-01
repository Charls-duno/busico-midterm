<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreYardPlacementRequest;
use App\Http\Requests\UpdateYardPlacementRequest;
use App\Models\Container;
use App\Models\YardPlacement;
use App\Services\TerminalYardService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class YardPlacementController extends Controller
{
    public function __construct(private readonly TerminalYardService $yard)
    {
    }

    public function index(): Response
    {
        $placements = YardPlacement::with('container.vessel')
            ->latest('id')
            ->paginate(config('terminal.per_page'));

        return Inertia::render('placements/index', ['placements' => $placements]);
    }

    public function create(): Response
    {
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
    }
}
