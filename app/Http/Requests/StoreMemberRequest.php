<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'member_code' => ['required', 'string', 'max:50', Rule::unique('members', 'member_code')],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255', Rule::unique('members', 'email')],
            'phone' => ['nullable', 'string', 'max:32'],
            'membership_plan_id' => ['required', 'integer', 'exists:membership_plans,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'member_code.unique' => 'This member code is already in use.',
            'name.required' => 'Enter the member name.',
            'email.email' => 'Enter a valid email address.',
            'membership_plan_id.exists' => 'Select an existing membership plan.',
        ];
    }
}
