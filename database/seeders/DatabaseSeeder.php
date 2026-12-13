<?php

namespace Database\Seeders;

use App\Models\MembershipPlan;
use App\Models\Member;
use App\Models\Trainer;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        MembershipPlan::query()->updateOrCreate(
            ['name' => 'Basic'],
            ['monthly_fee' => 999, 'duration_months' => 1, 'is_active' => true]
        );

        MembershipPlan::query()->updateOrCreate(
            ['name' => 'Standard'],
            ['monthly_fee' => 2499, 'duration_months' => 3, 'is_active' => true]
        );

        MembershipPlan::query()->updateOrCreate(
            ['name' => 'Premium'],
            ['monthly_fee' => 7999, 'duration_months' => 12, 'is_active' => true]
        );

        Trainer::query()->updateOrCreate(
            ['trainer_code' => 'T-STRENGTH'],
            ['name' => 'Alex Rivera', 'specialization' => 'Strength training', 'is_active' => true]
        );

        Trainer::query()->updateOrCreate(
            ['trainer_code' => 'T-CARDIO'],
            ['name' => 'Mia Santos', 'specialization' => 'Cardio and conditioning', 'is_active' => true]
        );

        Trainer::query()->updateOrCreate(
            ['trainer_code' => 'T-PERSONAL'],
            ['name' => 'Jordan Cruz', 'specialization' => 'Personal training', 'is_active' => true]
        );

        $basicPlan = MembershipPlan::query()->where('name', 'Basic')->first();
        if ($basicPlan) {
            Member::query()->updateOrCreate(
                ['member_code' => 'M-DEMO-001'],
                [
                    'name' => 'Demo Member',
                    'email' => 'demo.member@gymfitness.test',
                    'phone' => null,
                    'membership_plan_id' => $basicPlan->id,
                ]
            );

            Member::query()->updateOrCreate(
                ['member_code' => 'M-DEMO-002'],
                [
                    'name' => 'Juan Dela Cruz',
                    'email' => 'juan.delacruz@gymfitness.test',
                    'phone' => '09171234567',
                    'membership_plan_id' => $basicPlan->id,
                ]
            );

            Member::query()->updateOrCreate(
                ['member_code' => 'M-DEMO-003'],
                [
                    'name' => 'Maria Santos',
                    'email' => 'maria.santos@gymfitness.test',
                    'phone' => '09981234567',
                    'membership_plan_id' => $basicPlan->id,
                ]
            );

            Member::query()->updateOrCreate(
                ['member_code' => 'M-DEMO-004'],
                [
                    'name' => 'Carlo Reyes',
                    'email' => 'carlo.reyes@gymfitness.test',
                    'phone' => '09187654321',
                    'membership_plan_id' => $basicPlan->id,
                ]
            );
        }

        User::query()->updateOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'password' => Hash::make('password'),
            ]
        );

        $this->call(DemoTrainingSessionsSeeder::class);
    }
}
