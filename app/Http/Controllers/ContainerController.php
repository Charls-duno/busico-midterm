<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreContainerRequest;
use App\Http\Requests\UpdateContainerRequest;
use App\Models\Container;
use App\Models\ShippingLine;
use App\Models\Vessel;
use App\Services\TerminalYardService;
<<<<<<< HEAD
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
=======
use Illuminate\Http\Request;
use Inertia\Inertia;

class ContainerController extends Controller
{
    public function __construct(private TerminalYardService $service)
    {
    }

    public function index()
    {
        $containers = Container::with(['shippingLine', 'vessel', 'currentPlacement'])
            ->latest()
            ->paginate(10);
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a

        return Inertia::render('containers/index', ['containers' => $containers]);
    }

    public function create(): Response
    {
<<<<<<< HEAD
        return Inertia::render('containers/create');
=======
        return Inertia::render('containers/create', $this->lookups());
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
    }

    public function store(StoreContainerRequest $request): RedirectResponse
    {
        $this->yard->createContainer($request->validated());

<<<<<<< HEAD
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
=======
        return redirect()->route('dashboard')->with('success', 'Container added.');
    }

    public function edit(Container $container)
    {
        $container->load(['shippingLine', 'vessel']);

        return Inertia::render('containers/edit', $this->lookups() + [
            'container' => [
                'id' => $container->id,
                'container_id' => $container->container_id,
                'iso_code' => $container->iso_code,
                'shipping_line' => $container->shippingLine->name,
                'vessel_name' => $container->vessel->name,
                'cargo_description' => $container->cargo_description ?? '',
                'gross_weight_tons' => (string) $container->gross_weight_tons,
                'arrival_timestamp' => $container->arrival_timestamp->format('Y-m-d\TH:i'),
            ],
        ]);
    }

    public function update(UpdateContainerRequest $request, Container $container)
    {
        $this->service->updateContainer($container, $request->validated());

        return redirect()->route('dashboard')->with('success', 'Container updated.');
    }

    public function destroy(Container $container)
    {
        $this->service->deleteContainer($container);

        return redirect()->route('dashboard')->with('success', 'Container deleted.');
    }

    public function export(Request $request)
    {
        $filters = $this->service->normalizeFilters($request->only(['search', 'status', 'block']));

        return $this->service->exportCsv($filters);
    }

    private function lookups(): array
    {
        return [
            'shippingLines' => ShippingLine::orderBy('name')->pluck('name'),
            'vessels' => Vessel::orderBy('name')->pluck('name'),
        ];
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
    }

    public function destroy(int|string $container): RedirectResponse
    {
        $this->yard->deleteContainer($container);

        return back()->with('success', 'Container deleted.');
    }
}
