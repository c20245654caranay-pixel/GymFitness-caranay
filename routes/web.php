<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\TrainingSessionController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::get('members', [MemberController::class, 'index'])->name('members.index');
    Route::get('members/create', [MemberController::class, 'create'])->name('members.create');
    Route::post('members', [MemberController::class, 'store'])->name('members.store');
    Route::get('members/{id}', [MemberController::class, 'show'])->name('members.show');
    Route::get('members/{id}/edit', [MemberController::class, 'edit'])->name('members.edit');
    Route::put('members/{id}', [MemberController::class, 'update'])->name('members.update');

    Route::get('training-sessions', [TrainingSessionController::class, 'index'])->name('training-sessions.index');
    Route::get('training-sessions/create', [TrainingSessionController::class, 'create'])->name('training-sessions.create');
    Route::post('training-sessions', [TrainingSessionController::class, 'store'])->name('training-sessions.store');
    Route::get('training-sessions/{id}/edit', [TrainingSessionController::class, 'edit'])->name('training-sessions.edit');
    Route::put('training-sessions/{id}', [TrainingSessionController::class, 'update'])->name('training-sessions.update');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
