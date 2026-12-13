<?php

namespace Tests\Feature;

use App\Models\Member;
use App\Models\MembershipPlan;
use App\Models\SessionPayment;
use App\Models\Trainer;
use App\Models\User;
use App\Services\GymService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class GymManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_member_creation_sanitizes_and_normalizes_member_details(): void
    {
        $this->actingAs(User::factory()->create());
        $plan = $this->createPlan();

        $this->post(route('members.store'), [
            'member_code' => ' M-100 ',
            'name' => '<b>jANE DOE</b>',
            'email' => ' JANE@example.com ',
            'phone' => '09171234567',
            'membership_plan_id' => $plan->id,
        ])->assertRedirect(route('members.index'));

        $this->assertDatabaseHas('members', [
            'member_code' => 'M-100',
            'name' => 'Jane Doe',
            'email' => 'jane@example.com',
            'phone' => '09171234567',
            'membership_plan_id' => $plan->id,
        ]);
    }

    public function test_member_creation_page_uses_the_next_sequential_member_code(): void
    {
        $this->actingAs(User::factory()->create());
        $plan = $this->createPlan();

        app(GymService::class)->createMember([
            'member_code' => 'M-007',
            'name' => 'Sequential Member',
            'email' => null,
            'phone' => null,
            'membership_plan_id' => $plan->id,
        ]);

        $this->get(route('members.create'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('gym/members/form')
                ->where('nextMemberCode', 'M-008'));
    }

    public function test_trainer_creation_page_uses_the_next_sequential_trainer_code(): void
    {
        $this->actingAs(User::factory()->create());
        Trainer::query()->create([
            'trainer_code' => 'T-007',
            'name' => 'Existing Trainer',
            'specialization' => 'Strength training',
            'is_active' => true,
        ]);

        $this->get(route('trainers.create'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('gym/trainers/form')
                ->where('nextTrainerCode', 'T-008'));
    }

    public function test_member_phone_must_contain_exactly_11_digits(): void
    {
        $this->actingAs(User::factory()->create());
        $plan = $this->createPlan();

        $this->post(route('members.store'), [
            'member_code' => 'M-101',
            'name' => 'Short Number',
            'email' => null,
            'phone' => '0917123456',
            'membership_plan_id' => $plan->id,
        ])->assertSessionHasErrors('phone');

        $this->post(route('members.store'), [
            'member_code' => 'M-102',
            'name' => 'Long Number',
            'email' => null,
            'phone' => '091712345678',
            'membership_plan_id' => $plan->id,
        ])->assertSessionHasErrors('phone');
    }

    public function test_member_can_be_updated_without_rejecting_its_existing_unique_values(): void
    {
        $plan = $this->createPlan();
        $member = $this->createMember($plan);
        $this->actingAs(User::factory()->create());

        $this->put(route('members.update', $member->id), [
            'member_code' => $member->member_code,
            'name' => '<i>mELISSA MEMBER</i>',
            'email' => null,
            'phone' => null,
            'membership_plan_id' => $plan->id,
        ])->assertRedirect(route('members.index'));

        $this->assertDatabaseHas('members', [
            'id' => $member->id,
            'name' => 'Melissa Member',
        ]);
    }

    public function test_confirmed_sessions_require_an_active_membership_plan(): void
    {
        $inactivePlan = $this->createPlan(['is_active' => false]);
        $member = $this->createMember($inactivePlan);
        $trainer = $this->createTrainer();
        $this->actingAs(User::factory()->create());

        $this->post(route('training-sessions.store'), $this->sessionData($member, $trainer, [
            'status' => 'confirmed',
        ]))->assertSessionHasErrors('member_id');

        $this->assertDatabaseCount('training_sessions', 0);
    }

    public function test_trainer_sessions_cannot_overlap_but_can_be_back_to_back(): void
    {
        $plan = $this->createPlan();
        $member = $this->createMember($plan);
        $trainer = $this->createTrainer();
        $service = app(GymService::class);
        $service->createTrainingSession($this->sessionData($member, $trainer, [
            'session_time' => '09:00',
            'status' => 'confirmed',
        ]));
        $this->actingAs(User::factory()->create());

        $this->post(route('training-sessions.store'), $this->sessionData($member, $trainer, [
            'session_time' => ' 10:00 ',
            'status' => 'confirmed',
        ]))->assertRedirect(route('training-sessions.index'));

        $this->post(route('training-sessions.store'), $this->sessionData($member, $trainer, [
            'session_time' => '09:30',
            'status' => 'pending',
        ]))->assertSessionHasErrors('trainer_id');

        $this->assertDatabaseCount('training_sessions', 2);
    }

    public function test_training_session_can_be_updated_without_conflicting_with_itself(): void
    {
        $plan = $this->createPlan();
        $member = $this->createMember($plan);
        $trainer = $this->createTrainer();
        $session = app(GymService::class)->createTrainingSession($this->sessionData($member, $trainer, [
            'status' => 'confirmed',
        ]));
        $this->actingAs(User::factory()->create());

        $this->put(route('training-sessions.update', $session->id), $this->sessionData($member, $trainer, [
            'status' => 'confirmed',
        ]))->assertRedirect(route('training-sessions.index'));

        $this->assertDatabaseHas('training_sessions', [
            'id' => $session->id,
            'session_time' => '09:00',
            'status' => 'confirmed',
        ]);
    }

    public function test_member_and_session_index_and_create_pages_are_available_to_authenticated_users(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get(route('membership-plans.index'))->assertInertia(
            fn (Assert $page) => $page->component('gym/plans/index')
        );
        $this->get(route('membership-plans.create'))->assertInertia(
            fn (Assert $page) => $page->component('gym/plans/form')
        );
        $this->get(route('members.index'))->assertInertia(
            fn (Assert $page) => $page->component('gym/members/index')
        );
        $this->get(route('members.create'))->assertInertia(
            fn (Assert $page) => $page->component('gym/members/form')
        );
        $this->get(route('training-sessions.index'))->assertInertia(
            fn (Assert $page) => $page->component('gym/sessions/index')
        );
        $this->get(route('training-sessions.create'))->assertInertia(
            fn (Assert $page) => $page->component('gym/sessions/form')
        );
    }

    public function test_member_index_pagination_moves_between_pages(): void
    {
        $plan = $this->createPlan();

        for ($i = 1; $i <= 16; $i++) {
            Member::query()->create([
                'member_code' => 'M-PAGINATION-'.$i,
                'name' => sprintf('Member %02d', $i),
                'email' => null,
                'phone' => null,
                'membership_plan_id' => $plan->id,
            ]);
        }

        $this->actingAs(User::factory()->create());

        $this->get(route('members.index', ['page' => 2]))->assertInertia(
            fn (Assert $page) => $page
                ->component('gym/members/index')
                ->where('members.current_page', 2)
                ->where('members.last_page', 2)
                ->has('members.data', 1)
        );
    }

    public function test_training_session_index_includes_payment_amounts(): void
    {
        $plan = $this->createPlan();
        $member = $this->createMember($plan);
        $trainer = $this->createTrainer();
        $session = app(GymService::class)->createTrainingSession($this->sessionData($member, $trainer));
        SessionPayment::query()->create([
            'training_session_id' => $session->id,
            'amount' => 25,
            'payment_method' => 'cash',
        ]);
        $this->actingAs(User::factory()->create());

        $this->get(route('training-sessions.index'))->assertInertia(
            fn (Assert $page) => $page
                ->component('gym/sessions/index')
                ->where('sessions.data.0.payments.0.amount', '25.00')
        );
    }

    private function createPlan(array $overrides = []): MembershipPlan
    {
        return MembershipPlan::query()->create(array_merge([
            'name' => 'Monthly',
            'monthly_fee' => 50,
            'duration_months' => 1,
            'is_active' => true,
        ], $overrides));
    }

    private function createMember(MembershipPlan $plan): Member
    {
        return app(GymService::class)->createMember([
            'member_code' => 'M-'.uniqid(),
            'name' => 'Taylor Member',
            'email' => null,
            'phone' => null,
            'membership_plan_id' => $plan->id,
        ]);
    }

    private function createTrainer(): Trainer
    {
        return Trainer::query()->create([
            'trainer_code' => 'T-'.uniqid(),
            'name' => 'Alex Trainer',
            'specialization' => 'Strength',
            'is_active' => true,
        ]);
    }

    private function sessionData(Member $member, Trainer $trainer, array $overrides = []): array
    {
        return array_merge([
            'member_id' => $member->id,
            'trainer_id' => $trainer->id,
            'session_date' => '2026-12-01',
            'session_time' => '09:00',
            'duration_hours' => 1,
            'session_fee' => 25,
            'status' => 'pending',
        ], $overrides);
    }
}
