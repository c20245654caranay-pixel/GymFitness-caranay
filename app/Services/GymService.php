<?php

namespace App\Services;

use App\Models\Member;
use App\Models\Trainer;
use App\Models\TrainingSession;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Str;

class GymService
{
    public function nextMemberCode(): string
    {
        $highest = 0;

        Member::query()
            ->pluck('member_code')
            ->each(function (string $code) use (&$highest) {
                if (preg_match('/^M-(\d+)$/', $code, $matches)) {
                    $highest = max($highest, (int) $matches[1]);
                }
            });

        return 'M-'.str_pad((string) ($highest + 1), 3, '0', STR_PAD_LEFT);
    }

    public function nextTrainerCode(): string
    {
        $highest = 0;

        Trainer::query()
            ->pluck('trainer_code')
            ->each(function (string $code) use (&$highest) {
                if (preg_match('/^T-(\d+)$/', $code, $matches)) {
                    $highest = max($highest, (int) $matches[1]);
                }
            });

        return 'T-'.str_pad((string) ($highest + 1), 3, '0', STR_PAD_LEFT);
    }

    public function createMember(array $attributes): Member
    {
        return DB::transaction(fn () => Member::create($this->sanitizeMember($attributes)));
    }

    public function updateMember(int $id, array $attributes): Member
    {
        return DB::transaction(function () use ($id, $attributes) {
            $member = Member::query()->findOrFail($id);
            $member->update($this->sanitizeMember($attributes));

            return $member->refresh();
        });
    }

    public function createTrainingSession(array $attributes): TrainingSession
    {
        return DB::transaction(function () use ($attributes) {
            $trainer = Trainer::query()->lockForUpdate()->findOrFail($attributes['trainer_id']);
            $this->assertCanConfirm($attributes);
            $this->assertNoTrainerConflict($trainer, $attributes);

            return TrainingSession::create($this->sanitizeSession($attributes));
        });
    }

    public function updateTrainingSession(int $id, array $attributes): TrainingSession
    {
        return DB::transaction(function () use ($id, $attributes) {
            $session = TrainingSession::query()->findOrFail($id);
            $trainer = Trainer::query()->lockForUpdate()->findOrFail($attributes['trainer_id']);
            $this->assertCanConfirm($attributes);
            $this->assertNoTrainerConflict($trainer, $attributes, $session->id);
            $session->update($this->sanitizeSession($attributes));

            return $session->refresh();
        });
    }

    private function sanitizeMember(array $attributes): array
    {
        $attributes['member_code'] = trim(strip_tags($attributes['member_code']));
        $attributes['name'] = Str::title(trim(strip_tags($attributes['name'])));

        if ($attributes['name'] === '') {
            throw ValidationException::withMessages(['name' => 'Enter a name containing letters or numbers.']);
        }

        $attributes['email'] = isset($attributes['email'])
            ? strtolower(trim(strip_tags($attributes['email'])))
            : null;

        $phone = trim(strip_tags($attributes['phone'] ?? ''));
        if ($phone !== '') {
            $hasInternationalPrefix = str_starts_with($phone, '+');
            $digits = preg_replace('/\D/', '', $phone);
            $attributes['phone'] = ($hasInternationalPrefix ? '+' : '').$digits;
        } else {
            $attributes['phone'] = null;
        }

        return $attributes;
    }

    private function sanitizeSession(array $attributes): array
    {
        $attributes['session_time'] = trim(strip_tags($attributes['session_time']));
        $attributes['duration_hours'] = number_format((float) $attributes['duration_hours'], 2, '.', '');
        $attributes['session_fee'] = number_format((float) $attributes['session_fee'], 2, '.', '');

        return $attributes;
    }

    private function assertCanConfirm(array $attributes): void
{
    if ($attributes['status'] !== 'confirmed') {
        return;
    }

    $hasActivePlan = Member::query()
        ->whereKey($attributes['member_id'])
        ->whereHas('membershipPlan', function ($query) {
            $query->where('is_active', true);
        })
        ->exists();

    if (! $hasActivePlan) {
        throw ValidationException::withMessages([
            'member_id' => 'The member must have an active membership plan before confirming a session.',
        ]);
    }
}

    private function assertNoTrainerConflict(Trainer $trainer, array $attributes, ?int $exceptSessionId = null): void
    {
        $start = CarbonImmutable::parse($attributes['session_date'].' '.trim($attributes['session_time']));
        $end = $start->addMinutes((int) round((float) $attributes['duration_hours'] * 60));

        $query = $trainer->trainingSessions()
            ->whereDate('session_date', '>=', $start->subDay()->toDateString())
            ->whereDate('session_date', '<=', $start->addDay()->toDateString())
            ->where('status', '!=', 'cancelled');

        if ($exceptSessionId !== null) {
            $query->whereKeyNot($exceptSessionId);
        }

        $conflict = $query->get()->contains(function (TrainingSession $existing) use ($start, $end) {
            $existingStart = CarbonImmutable::parse($existing->session_date->toDateString().' '.$existing->session_time);
            $existingEnd = $existingStart->addMinutes((int) round((float) $existing->duration_hours * 60));

            return $start->lt($existingEnd) && $existingStart->lt($end);
        });

        if ($conflict) {
            throw ValidationException::withMessages([
                'trainer_id' => 'The trainer already has a session scheduled during that time.',
            ]);
        }
    }
}
