<?php

use App\Http\Controllers\ContainerController;
use App\Http\Controllers\CustomerContainerController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\YardPlacementController;
use App\Http\Middleware\EnsureRole;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => Inertia::render('welcome'))->name('home');

<<<<<<< HEAD
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [ReportController::class, 'index'])->name('dashboard');

    Route::middleware(EnsureRole::class.':customer')->prefix('my')->name('my.')->group(function () {
        Route::get('containers', [CustomerContainerController::class, 'index'])->name('containers.index');
        Route::post('containers', [CustomerContainerController::class, 'store'])->name('containers.store');
        Route::delete('containers/{container}', [CustomerContainerController::class, 'destroy'])->name('containers.destroy');
    });

    Route::middleware(EnsureRole::class.':admin')->group(function () {
        Route::get('history', [ReportController::class, 'history'])->name('history');
        Route::get('vessels', [ReportController::class, 'vessels'])->name('vessels');

        Route::resource('containers', ContainerController::class)->except(['show']);
        Route::resource('placements', YardPlacementController::class)->except(['show']);

        Route::prefix('reports')->name('reports.')->group(function () {
            Route::get('/occupancy', [ReportController::class, 'occupancy'])->name('occupancy');
            Route::get('/demurrage', [ReportController::class, 'demurrage'])->name('demurrage');
        });
    });
=======
Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::get('containers/export', [ContainerController::class, 'export'])->name('containers.export');
    Route::resource('containers', ContainerController::class)->except('show');
    Route::resource('yard-placements', YardPlacementController::class)->except('show');
    Route::patch('yard-placements/{yardPlacement}/status', [YardPlacementController::class, 'updateStatus'])
        ->name('yard-placements.status');
>>>>>>> d51ebba6aeccfc3e392624c3dd51cebdf4b6775a
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
