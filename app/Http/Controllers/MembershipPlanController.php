<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMembershipPlanRequest;
use App\Http\Requests\UpdateMembershipPlanRequest;
use App\Models\MembershipPlan;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class MembershipPlanController extends Controller
{
    public function index(): Response
    {
        $plans = MembershipPlan::query()
            ->withCount('members')
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('gym/plans/index', [
            'plans' => $plans,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('gym/plans/form', [
            'plan' => null,
        ]);
    }

    public function store(StoreMembershipPlanRequest $request): RedirectResponse
    {
        MembershipPlan::create($request->validated());

        return to_route('membership-plans.index')->with('success', 'Membership plan created successfully.');
    }

    public function edit(int $id): Response
    {
        return Inertia::render('gym/plans/form', [
            'plan' => MembershipPlan::query()->findOrFail($id),
        ]);
    }

    public function update(UpdateMembershipPlanRequest $request, int $id): RedirectResponse
    {
        MembershipPlan::query()->findOrFail($id)->update($request->validated());

        return to_route('membership-plans.index')->with('success', 'Membership plan updated successfully.');
    }

    public function destroy(int $id): RedirectResponse
    {
        $plan = MembershipPlan::query()->withCount('members')->findOrFail($id);

        if ($plan->members_count > 0) {
            return back()->with('error', 'This plan cannot be deleted while members are assigned to it.');
        }

        $plan->delete();

        return to_route('membership-plans.index')->with('success', 'Membership plan deleted successfully.');
    }
}
