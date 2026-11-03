<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreContainerRequest;
use App\Http\Requests\UpdateContainerRequest;
use App\Models\Container;
use App\Services\TerminalYardService;

class ContainerController extends Controller
{
    public function __construct(private TerminalYardService $service) {}

    public function index()
    {
        $containers = Container::with(['vessel', 'currentPlacement'])
            ->latest('arrival_timestamp')
            ->paginate(15);

        return view('containers.index', compact('containers'));
    }

    public function create()
    {
        return view('containers.create');
    }

    public function store(StoreContainerRequest $request)
    {
        $this->service->createContainer($request->validated());

        return redirect()->route('containers.index')
            ->with('success', 'Container registered successfully.');
    }

    public function update(UpdateContainerRequest $request, $id)
    {
        $this->service->updateContainer($id, $request->validated());

        return redirect()->route('containers.index')
            ->with('success', 'Container updated successfully.');
    }
}