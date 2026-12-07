<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMembershipPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255', Rule::unique('membership_plans', 'name')],
            'monthly_fee' => ['required', 'numeric', 'min:0', 'max:9999999999'],
            'duration_months' => ['required', 'integer', 'min:1', 'max:120'],
            'is_active' => ['required', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.unique' => 'A membership plan with this name already exists.',
            'monthly_fee.min' => 'The monthly fee cannot be negative.',
            'duration_months.min' => 'The duration must be at least one month.',
        ];
    }
}
