<?php

namespace App\Http\Controllers;

use App\Models\Container;
use App\Models\YardPlacement;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke()
    {
        $placements = YardPlacement::with('container.vessel')
            ->latest()
            ->paginate(10);

        return Inertia::render('dashboard', [
            'stats' => [
                'containers' => Container::count(),
                'in_yard' => YardPlacement::where('yard_status', 'in_yard')->count(),
                'on_hold' => YardPlacement::where('yard_status', 'on_hold')->count(),
                'demurrage' => (float) YardPlacement::sum('demurrage_fee'),
            ],
            'placements' => $placements,
        ]);
    }
}
