<?php

use App\Http\Controllers\ContainerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\YardPlacementController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::get('containers/export', [ContainerController::class, 'export'])->name('containers.export');
    Route::resource('containers', ContainerController::class)->except('show');
    Route::resource('yard-placements', YardPlacementController::class)->except('show');
    Route::patch('yard-placements/{yardPlacement}/status', [YardPlacementController::class, 'updateStatus'])
        ->name('yard-placements.status');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';