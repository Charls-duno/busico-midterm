<?php

use App\Http\Controllers\ContainerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\YardPlacementController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::resource('containers', ContainerController::class)
        ->only(['index', 'create', 'store', 'update']);

    Route::resource('yard-placements', YardPlacementController::class)
        ->only(['index', 'create', 'store', 'update']);
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';