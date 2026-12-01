<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreContainerRequest;
use App\Http\Requests\UpdateContainerRequest;
use App\Models\Container;
use App\Services\TerminalYardService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ContainerController extends Controller
{
    public function __construct(private readonly TerminalYardService $yard)
    {
    }

    public function index(): Response
    {
        $containers = Container::with(['vessel', 'yardPlacements'])
            ->latest('arrival_timestamp')
            ->paginate(config('terminal.per_page'));

        return Inertia::render('containers/index', ['containers' => $containers]);
    }

    public function create(): Response
    {
        return Inertia::render('containers/create');
    }

    public function store(StoreContainerRequest $request): RedirectResponse
    {
        $this->yard->createContainer($request->validated());

        return redirect()->route('dashboard')
            ->with('success', 'Container registered successfully.');
    }

    public function edit(int|string $container): Response
    {
        return Inertia::render('containers/edit', [
            'container' => Container::with('vessel')->findOrFail($container),
        ]);
    }

    public function update(UpdateContainerRequest $request, int|string $id): RedirectResponse
    {
        $this->yard->updateContainer($id, $request->validated());

        return redirect()->route('dashboard')
            ->with('success', 'Container updated successfully.');
    }

    public function destroy(int|string $container): RedirectResponse
    {
        $this->yard->deleteContainer($container);

        return back()->with('success', 'Container deleted.');
    }
}
