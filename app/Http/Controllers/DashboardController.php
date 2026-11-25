<?php

namespace App\Http\Controllers;

use App\Models\Member;
use App\Models\MembershipPlan;
use App\Models\SessionPayment;
use App\Models\Trainer;
use App\Models\TrainingSession;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $now = Carbon::now();
        $confirmedSessions = TrainingSession::query()->where('status', 'confirmed')->count();
        $completedSessions = TrainingSession::query()->where('status', 'completed')->count();
        $cancelledSessions = TrainingSession::query()->where('status', 'cancelled')->count();
        $attendanceEligibleSessions = $confirmedSessions + $completedSessions;

        $weeklySessions = collect(range(6, 0))->map(function (int $daysAgo) use ($now) {
            $date = $now->copy()->subDays($daysAgo);

            return [
                'label' => $date->format('D'),
                'count' => TrainingSession::query()->whereDate('session_date', $date->toDateString())->count(),
            ];
        })->values();

        $weeklyPayments = collect(range(6, 0))->map(function (int $daysAgo) use ($now) {
            $date = $now->copy()->subDays($daysAgo);

            return [
                'label' => $date->format('D'),
                'amount' => (float) SessionPayment::query()
                    ->whereDate('paid_at', $date->toDateString())
                    ->sum('amount'),
            ];
        })->values();

        return Inertia::render('dashboard', [
            'stats' => [
                'members' => Member::query()->count(),
                'activeMembers' => Member::query()->whereHas('membershipPlan', fn (Builder $query) => $query->where('is_active', true))->count(),
                'activePlans' => MembershipPlan::query()->where('is_active', true)->count(),
                'activeTrainers' => Trainer::query()->where('is_active', true)->count(),
                'sessionsToday' => TrainingSession::query()->whereDate('session_date', $now->toDateString())->where('status', '!=', 'cancelled')->count(),
                'pendingSessions' => TrainingSession::query()->where('status', 'pending')->count(),
                'confirmedSessions' => $confirmedSessions,
                'completedSessions' => $completedSessions,
                'cancelledSessions' => $cancelledSessions,
                'attendanceRate' => $attendanceEligibleSessions > 0
                    ? (int) round(($completedSessions / $attendanceEligibleSessions) * 100)
                    : 0,
                'monthlyPayments' => (float) SessionPayment::query()
                    ->whereBetween('paid_at', [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()])
                    ->sum('amount'),
            ],
            'weeklySessions' => $weeklySessions,
            'weeklyPayments' => $weeklyPayments,
            'upcomingSessions' => TrainingSession::query()
                ->with(['member:id,name,member_code', 'trainer:id,name,specialization'])
                ->where('status', '!=', 'cancelled')
                ->where(function (Builder $query) use ($now) {
                    $query->whereDate('session_date', '>', $now->toDateString())
                        ->orWhere(function (Builder $today) use ($now) {
                            $today->whereDate('session_date', $now->toDateString())
                                ->where('session_time', '>=', $now->format('H:i:s'));
                        });
                })
                ->orderBy('session_date')
                ->orderBy('session_time')
                ->limit(5)
                ->get(['id', 'member_id', 'trainer_id', 'session_date', 'session_time', 'duration_hours', 'status']),
        ]);
    }
}
