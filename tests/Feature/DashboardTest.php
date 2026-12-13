<?php

namespace Tests\Feature;

use App\Models\Member;
use App\Models\MembershipPlan;
use App\Models\SessionPayment;
use App\Models\Trainer;
use App\Models\TrainingSession;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $this->actingAs($user = User::factory()->create());

        $this->get('/dashboard')->assertOk();
    }

    public function test_legacy_admin_urls_redirect_to_gym_pages()
    {
        $this->actingAs(User::factory()->create());

        $this->get('/admin')->assertRedirect('/dashboard');
        $this->get('/admin/create')->assertRedirect('/members/create');
    }

    public function test_dashboard_displays_gym_statistics_and_upcoming_sessions()
    {
        Carbon::setTestNow('2026-11-09 10:00:00');

        try {
            $plan = MembershipPlan::query()->create([
                'name' => 'Monthly',
                'monthly_fee' => 50,
                'duration_months' => 1,
                'is_active' => true,
            ]);
            $member = Member::query()->create([
                'member_code' => 'M-001',
                'name' => 'Taylor Member',
                'email' => null,
                'phone' => null,
                'membership_plan_id' => $plan->id,
            ]);
            $trainer = Trainer::query()->create([
                'trainer_code' => 'T-001',
                'name' => 'Alex Trainer',
                'specialization' => 'Strength',
                'is_active' => true,
            ]);
            $session = TrainingSession::query()->create([
                'member_id' => $member->id,
                'trainer_id' => $trainer->id,
                'session_date' => '2026-11-09',
                'session_time' => '11:00',
                'duration_hours' => 1,
                'session_fee' => 25,
                'status' => 'confirmed',
            ]);
            SessionPayment::query()->create([
                'training_session_id' => $session->id,
                'amount' => 25,
                'paid_at' => Carbon::now(),
                'payment_method' => 'cash',
            ]);

            $this->actingAs(User::factory()->create())
                ->get('/dashboard')
                ->assertInertia(fn (Assert $page) => $page
                    ->component('dashboard')
                    ->where('stats.members', 1)
                    ->where('stats.activeMembers', 1)
                    ->where('stats.activePlans', 1)
                    ->where('stats.activeTrainers', 1)
                    ->where('stats.sessionsToday', 1)
                    ->where('stats.pendingSessions', 0)
                    ->where('stats.monthlyPayments', 25)
                    ->where('stats.confirmedSessions', 1)
                    ->where('stats.completedSessions', 0)
                    ->where('stats.cancelledSessions', 0)
                    ->where('stats.attendanceRate', 0)
                    ->has('weeklySessions', 7)
                    ->has('weeklyPayments', 7)
                    ->has('upcomingSessions', 1)
                    ->where('upcomingSessions.0.member.name', 'Taylor Member')
                    ->where('upcomingSessions.0.trainer.name', 'Alex Trainer'));
        } finally {
            Carbon::setTestNow();
        }
    }
}
