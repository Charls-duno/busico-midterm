<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCustomerContainerRequest;
use App\Services\ReportService;
use App\Services\TerminalYardService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomerContainerController extends Controller
{
    public function __construct(
        private readonly TerminalYardService $yard,
        private readonly ReportService $reports,
    ) {
    }

    public function index(Request $request): Response
    {
        $this->yard->refreshActiveFees();

        return Inertia::render('customer/containers', $this->reports->customerContainers($request->user()->shipping_line));
    }

    public function store(StoreCustomerContainerRequest $request): RedirectResponse
    {
        $this->yard->createCustomerContainer($request->user()->shipping_line, $request->validated());

        return back()->with('success', 'Container added.');
    }

    public function destroy(Request $request, int|string $container): RedirectResponse
    {
        $this->yard->deleteCustomerContainer($request->user()->shipping_line, $container);

        return back()->with('success', 'Container removed.');
    }
}
