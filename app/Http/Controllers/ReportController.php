<?php

namespace App\Http\Controllers;

use App\Services\ReportService;
use App\Services\TerminalYardService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function __construct(
        private readonly ReportService $reports,
        private readonly TerminalYardService $yard,
    ) {
    }

    public function index(Request $request): Response
    {
        $this->yard->refreshActiveFees();

        $user = $request->user();

        if ($user->role !== 'admin') {
            return Inertia::render('customer-dashboard', $this->reports->customerDashboard($user->shipping_line));
        }

        $filters = $this->reports->sanitizeFilters($request->only(['status', 'from', 'to']));

        return Inertia::render('dashboard', [
            'summary' => $this->reports->summary(),
            'activity' => $this->reports->containerActivity($filters),
            'statuses' => [config('terminal.statuses.in_yard'), config('terminal.statuses.departed')],
            'filters' => $filters,
        ]);
    }

    public function history(): Response
    {
        return Inertia::render('history', ['history' => $this->reports->history()]);
    }

    public function vessels(): Response
    {
        return Inertia::render('vessels', ['vessels' => $this->reports->vessels()]);
    }

    public function occupancy(): Response
    {
        return Inertia::render('reports/occupancy', ['blocks' => $this->reports->yardOccupancy()]);
    }

    public function demurrage(): Response
    {
        $this->yard->refreshActiveFees();

        return Inertia::render('reports/demurrage', $this->reports->demurrage());
    }
}
