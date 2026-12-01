<?php

namespace App\Http\Controllers;

use App\Models\ShippingLine;
use App\Models\Vessel;
use App\Services\TerminalYardService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke(Request $request, TerminalYardService $service)
    {
        $filters = $service->normalizeFilters($request->only(['search', 'status', 'block']));

        $containers = $service->containerQuery($filters)
            ->paginate(5)
            ->withQueryString()
            ->through(fn ($c) => $service->dashboardRow($c));

        return Inertia::render('dashboard', [
            'stats' => $service->dashboardStats(),
            'containers' => $containers,
            'history' => $service->recentMovements(10),
            'filters' => (object) array_filter($filters),
            'shippingLines' => ShippingLine::orderBy('name')->pluck('name'),
            'vessels' => Vessel::orderBy('name')->pluck('name'),
        ]);
    }
}