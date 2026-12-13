<?php

namespace Database\Seeders;

use App\Models\Member;
use App\Models\MembershipPlan;
use App\Models\Trainer;
use App\Models\TrainingSession;
use Illuminate\Database\Seeder;

class DemoTrainingSessionsSeeder extends Seeder
{
    public function run(): void
    {
        $plan = MembershipPlan::query()->firstOrCreate(
            ['name' => 'Sample Plan'],
            ['monthly_fee' => 999, 'duration_months' => 1, 'is_active' => true]
        );

        $member = Member::query()->firstOrCreate(
            ['member_code' => 'M-DEMO-SESSION'],
            [
                'name' => 'Sample Member',
                'email' => null,
                'phone' => null,
                'membership_plan_id' => $plan->id,
            ]
        );

        $trainer = Trainer::query()->firstOrCreate(
            ['trainer_code' => 'T-DEMO-SESSION'],
            [
                'name' => 'Sample Trainer',
                'specialization' => 'Strength training',
                'is_active' => true,
            ]
        );

        TrainingSession::query()->updateOrCreate(
            [
                'member_id' => $member->id,
                'trainer_id' => $trainer->id,
                'session_time' => '09:00:00',
            ],
            [
                'session_date' => now()->addDay()->toDateString(),
                'duration_hours' => 1,
                'session_fee' => 500,
                'status' => 'pending',
            ]
        );
    }
}
