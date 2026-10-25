<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Concerns\ValidatesThemeSettings;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSettingsRequest extends FormRequest
{
    use ValidatesThemeSettings;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        foreach (['support_agents', 'live_chat_schedule', 'quick_access_items', 'live_chat_saved_replies'] as $key) {
            $value = $this->input($key);
            if (! is_string($value)) {
                continue;
            }

            $decoded = json_decode($value, true);
            if (is_array($decoded)) {
                $this->merge([$key => $decoded]);
            }
        }
    }

    public function rules(): array
    {
        return [
            ...$this->themeSettingsRules(),
            'live_chat_enabled' => ['sometimes', 'boolean'],
            'live_chat_title' => ['sometimes', 'required', 'string', 'max:80'],
            'live_chat_welcome' => ['sometimes', 'required', 'string', 'max:500'],
            'live_chat_offline_message' => ['sometimes', 'required', 'string', 'max:500'],
            'live_chat_icon' => ['sometimes', 'required', 'in:bubble,headset,sparkles'],
            'live_chat_icon_size' => ['sometimes', 'required', 'integer', 'between:44,80'],
            'live_chat_position' => ['sometimes', 'required', Rule::in(['bottom-left', 'bottom-right'])],
            'live_chat_horizontal_offset' => ['sometimes', 'required', 'integer', 'between:0,120'],
            'live_chat_hours_enabled' => ['sometimes', 'boolean'],
            'live_chat_start_time' => ['sometimes', 'required', 'date_format:H:i'],
            'live_chat_end_time' => ['sometimes', 'required', 'date_format:H:i'],
            'live_chat_available_days' => ['sometimes', 'required', 'regex:/^[0-6](?:,[0-6])*$/'],
            'live_chat_schedule' => ['sometimes', 'array'],
            'live_chat_schedule.weekly' => ['required_with:live_chat_schedule', 'array'],
            'live_chat_schedule.weekly.*.enabled' => ['required', 'boolean'],
            'live_chat_schedule.weekly.*.start' => ['required', 'date_format:H:i'],
            'live_chat_schedule.weekly.*.end' => ['required', 'date_format:H:i'],
            'live_chat_schedule.holidays' => ['sometimes', 'array', 'max:100'],
            'live_chat_schedule.holidays.*.date' => ['required', 'date_format:Y-m-d'],
            'live_chat_schedule.holidays.*.name' => ['nullable', 'string', 'max:100'],
            'live_chat_schedule.holidays.*.enabled' => ['required', 'boolean'],
            'live_chat_schedule.holidays.*.start' => ['nullable', 'date_format:H:i'],
            'live_chat_schedule.holidays.*.end' => ['nullable', 'date_format:H:i'],
            'live_chat_sla_enabled' => ['sometimes', 'boolean'],
            'live_chat_sla_business_hours_only' => ['sometimes', 'boolean'],
            'live_chat_sla_first_response_minutes' => ['sometimes', 'required', 'integer', 'between:1,10080'],
            'live_chat_sla_resolution_hours' => ['sometimes', 'required', 'integer', 'between:1,720'],
            'live_chat_sla_warning_percent' => ['sometimes', 'required', 'integer', 'between:25,95'],
            'live_chat_auto_assignment_enabled' => ['sometimes', 'boolean'],
            'live_chat_assignment_strategy' => ['sometimes', 'required', Rule::in(['least_active', 'round_robin'])],
            'live_chat_internal_notes_enabled' => ['sometimes', 'boolean'],
            'live_chat_saved_replies' => ['sometimes', 'array', 'max:50'],
            'live_chat_saved_replies.*.title' => ['required', 'string', 'max:80'],
            'live_chat_saved_replies.*.message' => ['required', 'string', 'max:2000'],
            'live_chat_max_file_size_mb' => ['sometimes', 'required', 'integer', 'between:1,50'],
            'live_chat_allowed_extensions' => ['sometimes', 'required', 'regex:/^(?:jpg|jpeg|png|webp|gif|pdf|txt|doc|docx|xls|xlsx)(?:,(?:jpg|jpeg|png|webp|gif|pdf|txt|doc|docx|xls|xlsx))*$/i'],
            'support_agents' => ['sometimes', 'array'],
            'support_agents.*' => ['integer', 'exists:users,id'],
            'quick_access_items' => ['sometimes', 'array', 'max:20'],
            'quick_access_items.*' => ['string', Rule::in([
                'dashboard', 'users', 'roles', 'categories', 'tickets', 'live-chat',
                'products', 'product-requests', 'rewards', 'redemptions', 'club-settings',
                'lucky-wheel', 'surveys', 'reports', 'report-transactions', 'report-orders', 'report-users',
                'report-products', 'report-surveys', 'reports-advanced', 'notifications', 'notification-history',
                'settings', 'settings-general', 'settings-modules', 'settings-theme', 'settings-quick-access', 'settings-login',
                'settings-security', 'settings-payment', 'settings-sms',
                'settings-email', 'settings-support', 'settings-live-chat',
                'settings-wordpress', 'settings-system-tools', 'settings-events',
                'logs', 'sliders',
            ])],
        ];
    }
}
