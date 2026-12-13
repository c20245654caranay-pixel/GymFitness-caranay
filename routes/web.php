<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\MembershipPlanController;
use App\Http\Controllers\TrainingSessionController;
use App\Http\Controllers\TrainerController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::redirect('admin', 'dashboard');
    Route::redirect('admin/create', 'members/create');

    Route::get('members', [MemberController::class, 'index'])->name('members.index');
    Route::get('members/create', [MemberController::class, 'create'])->name('members.create');
    Route::post('members', [MemberController::class, 'store'])->name('members.store');
    Route::get('members/{id}', [MemberController::class, 'show'])->name('members.show');
    Route::get('members/{id}/edit', [MemberController::class, 'edit'])->name('members.edit');
    Route::put('members/{id}', [MemberController::class, 'update'])->name('members.update');

    Route::get('membership-plans', [MembershipPlanController::class, 'index'])->name('membership-plans.index');
    Route::get('membership-plans/create', [MembershipPlanController::class, 'create'])->name('membership-plans.create');
    Route::post('membership-plans', [MembershipPlanController::class, 'store'])->name('membership-plans.store');
    Route::get('membership-plans/{id}/edit', [MembershipPlanController::class, 'edit'])->name('membership-plans.edit');
    Route::put('membership-plans/{id}', [MembershipPlanController::class, 'update'])->name('membership-plans.update');
    Route::delete('membership-plans/{id}', [MembershipPlanController::class, 'destroy'])->name('membership-plans.destroy');

    Route::get('training-sessions', [TrainingSessionController::class, 'index'])->name('training-sessions.index');
    Route::get('training-sessions/create', [TrainingSessionController::class, 'create'])->name('training-sessions.create');
    Route::post('training-sessions', [TrainingSessionController::class, 'store'])->name('training-sessions.store');
    Route::get('training-sessions/{id}/edit', [TrainingSessionController::class, 'edit'])->name('training-sessions.edit');
    Route::put('training-sessions/{id}', [TrainingSessionController::class, 'update'])->name('training-sessions.update');

    Route::get('trainers', [TrainerController::class, 'index'])->name('trainers.index');
    Route::get('trainers/create', [TrainerController::class, 'create'])->name('trainers.create');
    Route::post('trainers', [TrainerController::class, 'store'])->name('trainers.store');
    Route::get('trainers/{id}/edit', [TrainerController::class, 'edit'])->name('trainers.edit');
    Route::put('trainers/{id}', [TrainerController::class, 'update'])->name('trainers.update');
    Route::delete('trainers/{id}', [TrainerController::class, 'destroy'])->name('trainers.destroy');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
