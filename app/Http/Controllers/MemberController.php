<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMemberRequest;
use App\Http\Requests\UpdateMemberRequest;
use App\Models\Member;
use App\Models\MembershipPlan;
use App\Services\GymService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class MemberController extends Controller
{
    public function __construct(private readonly GymService $gymService) {}

   public function index(): Response
{
    $members = Member::query()
        ->select([
            'id',
            'name',
            'membership_plan_id',
        ])
        ->with([
            'membershipPlan:id,name',
        ])
        ->orderBy('name')
        ->orderBy('id')
        ->paginate(15)
        ->withQueryString();

    return Inertia::render('gym/members/index', [
        'members' => $members,
    ]);
}

    public function create(): Response
    {
        return Inertia::render('gym/members/form', [
            'member' => null,
            'nextMemberCode' => $this->gymService->nextMemberCode(),
            'membershipPlans' => MembershipPlan::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'monthly_fee', 'duration_months']),
        ]);
    }
public function show(int $id): Response
{
    $member = Member::query()
        ->with([
            'membershipPlan:id,name,price',

            'trainingSessions' => function ($query) {
                $query
                    ->select([
                        'id',
                        'member_id',
                        'trainer_id',
                        'session_date',
                        'session_time',
                    ])
                    ->with([
                        'trainer:id,name,specialization'
                    ])
                    ->orderByDesc('session_date')
                    ->orderByDesc('session_time')
                    ->limit(10);
            },
        ])
        ->findOrFail($id);


        return Inertia::render('gym/members/customer', [
            'member' => $member,
        ]);
    }

    public function store(StoreMemberRequest $request): RedirectResponse
    {
        $this->gymService->createMember($request->validated());

        return to_route('members.index')->with('success', 'Member created successfully.');
    }

   public function edit(int $id): Response
{
    return Inertia::render('gym/members/form', [
        'member' => Member::query()
            ->findOrFail($id),

        'membershipPlans' => MembershipPlan::query()
        ->select(['id', 'name', 'monthly_fee', 'duration_months', 'is_active'])
            ->orderBy('name')
            ->get(),
    ]);
}

    public function update(UpdateMemberRequest $request, int $id): RedirectResponse
    {
        $this->gymService->updateMember($id, $request->validated());

        return to_route('members.index')->with('success', 'Member updated successfully.');
    }
}
