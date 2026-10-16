<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class FilterSystemLogsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'search' => ['sometimes', 'nullable', 'string', 'max:100'],
            'action' => ['sometimes', 'nullable', Rule::in([
                'user', 'point', 'survey', 'club', 'referral', 'wheel', 'system',
                'reward', 'product', 'sms', 'email', 'agent', 'ticket',
            ])],
            'date' => ['sometimes', 'nullable', 'date_format:Y-m-d'],
            'hour' => ['sometimes', 'nullable', 'integer', 'between:0,23'],
            'severity' => ['sometimes', 'nullable', Rule::in(['info', 'warning', 'error', 'critical'])],
        ];
    }
}
