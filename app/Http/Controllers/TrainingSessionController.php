<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTrainingSessionRequest;
use App\Http\Requests\UpdateTrainingSessionRequest;
use App\Models\Member;
use App\Models\Trainer;
use App\Models\TrainingSession;
use App\Services\GymService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class TrainingSessionController extends Controller
{
    public function __construct(private readonly GymService $gymService) {}

    public function index(): Response
    {
        return Inertia::render('gym/sessions/index', [
            'sessions' => TrainingSession::query()
                ->select([
                    'id',
                    'member_id',
                    'trainer_id',
                    'session_date',
                    'session_time',
                    'status',
                ])
                ->with([
                    'member:id,name,membership_plan_id',
                    'member.membershipPlan:id,name',
                    'trainer:id,name,specialization',
                    'payments:id,training_session_id,amount',
                ])
                ->orderByDesc('session_date')
                ->orderByDesc('session_time')
                ->paginate(15),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('gym/sessions/form', [
            'session' => null,
            'members' => Member::query()
                ->with('membershipPlan:id,name,is_active')
                ->orderBy('name')
                ->get(['id', 'member_code', 'name', 'membership_plan_id']),
            'trainers' => Trainer::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'specialization']),
        ]);
    }

    public function store(StoreTrainingSessionRequest $request): RedirectResponse
    {
        $this->gymService->createTrainingSession($request->validated());

        return to_route('training-sessions.index')->with('success', 'Training session created successfully.');
    }

   public function edit(int $id): Response
{
    return Inertia::render('gym/sessions/form', [
        'session' => TrainingSession::query()
            ->findOrFail($id),

        'members' => Member::query()
            ->select(['id', 'member_code', 'name', 'membership_plan_id'])
            ->with('membershipPlan:id,name,is_active')
            ->orderBy('name')
            ->get(),

        'trainers' => Trainer::query()
            ->select(['id', 'name', 'specialization'])
            ->orderBy('name')
            ->get(),
    ]);
}

    public function update(UpdateTrainingSessionRequest $request, int $id): RedirectResponse
    {
        $this->gymService->updateTrainingSession($id, $request->validated());

        return to_route('training-sessions.index')->with('success', 'Training session updated successfully.');
    }
}
//