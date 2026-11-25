<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTrainingSessionRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('session_time'))) {
            $this->merge(['session_time' => trim($this->input('session_time'))]);
        }
    }

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'member_id' => ['required', 'integer', 'exists:members,id'],
            'trainer_id' => ['required', 'integer', 'exists:trainers,id'],
            'session_date' => ['required', 'date_format:Y-m-d'],
            'session_time' => ['required', 'date_format:H:i'],
            'duration_hours' => ['required', 'numeric', 'min:0.25', 'max:12', 'multiple_of:0.25'],
            'session_fee' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'status' => ['required', 'in:pending,confirmed,completed,cancelled'],
        ];
    }

    public function messages(): array
    {
        return [
            'member_id.exists' => 'Select an existing member.',
            'trainer_id.exists' => 'Select an existing trainer.',
            'session_time.date_format' => 'Enter a session time in HH:MM format.',
            'duration_hours.multiple_of' => 'Session duration must be in 15-minute increments.',
            'status.in' => 'Select a valid session status.',
        ];
    }
}
