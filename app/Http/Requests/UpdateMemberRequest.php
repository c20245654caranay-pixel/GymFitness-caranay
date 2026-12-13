<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $memberId = $this->route('id');

        return [
            'member_code' => ['required', 'string', 'max:50', Rule::unique('members', 'member_code')->ignore($memberId)],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255', Rule::unique('members', 'email')->ignore($memberId)],
            'phone' => ['nullable', 'string', 'regex:/^\d{11}$/'],
            'membership_plan_id' => ['required', 'integer', 'exists:membership_plans,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'member_code.unique' => 'This member code is already in use.',
            'name.required' => 'Enter the member name.',
            'email.email' => 'Enter a valid email address.',
            'phone.regex' => 'Enter an 11-digit phone number.',
            'membership_plan_id.exists' => 'Select an existing membership plan.',
        ];
    }
}
