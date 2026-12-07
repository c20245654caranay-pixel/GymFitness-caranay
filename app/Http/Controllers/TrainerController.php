<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTrainerRequest;
use App\Http\Requests\UpdateTrainerRequest;
use App\Models\Trainer;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class TrainerController extends Controller
{
    public function index(): Response
    {
        $trainers = Trainer::query()
            ->withCount('trainingSessions')
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('gym/trainers/index', [
            'trainers' => $trainers,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('gym/trainers/form', [
            'trainer' => null,
        ]);
    }

    public function store(StoreTrainerRequest $request): RedirectResponse
    {
        Trainer::create($request->validated());

        return to_route('trainers.index')->with('success', 'Trainer created successfully.');
    }

    public function edit(int $id): Response
    {
        return Inertia::render('gym/trainers/form', [
            'trainer' => Trainer::query()->findOrFail($id),
        ]);
    }

    public function update(UpdateTrainerRequest $request, int $id): RedirectResponse
    {
        Trainer::query()->findOrFail($id)->update($request->validated());

        return to_route('trainers.index')->with('success', 'Trainer updated successfully.');
    }

    public function destroy(int $id): RedirectResponse
    {
        $trainer = Trainer::query()->withCount('trainingSessions')->findOrFail($id);

        if ($trainer->training_sessions_count > 0) {
            return back()->with('error', 'This trainer cannot be deleted while training sessions are assigned.');
        }

        $trainer->delete();

        return to_route('trainers.index')->with('success', 'Trainer deleted successfully.');
    }
}
