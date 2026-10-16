<?php

namespace App\Http\Requests\Concerns;

use Closure;
use Illuminate\Validation\Rule;

trait ValidatesThemeSettings
{
    protected function themeSettingsRules(): array
    {
        $color = static function (string $attribute, mixed $value, Closure $fail): void {
            $channel = '(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])';
            $alpha = '(?:0(?:\\.\\d+)?|1(?:\\.0+)?|\\.\\d+)';
            $pattern = '/^(?:#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?|rgba?\\(\\s*'.$channel.'\\s*,\\s*'.$channel.'\\s*,\\s*'.$channel.'(?:\\s*,\\s*'.$alpha.')?\\s*\\))$/';

            if (! is_string($value) || ! preg_match($pattern, $value)) {
                $fail(__('validation.color'));
            }
        };

        return [
            'primary_color' => ['sometimes', 'required', 'regex:/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/'],
            'sidebar_bg' => ['sometimes', 'required', $color],
            'sidebar_text' => ['sometimes', 'required', $color],
            'sidebar_hover_bg' => ['sometimes', 'required', $color],
            'sidebar_hover_text' => ['sometimes', 'required', $color],
            'header_bg' => ['sometimes', 'required', $color],
            'sidebar_texture' => ['sometimes', 'required', Rule::in(['none', 'dots', 'lines', 'grid', 'hex', 'waves', 'sea', 'sunset', 'space', 'forest'])],
            'radius_size' => ['sometimes', 'required', Rule::in(['0rem', '0.25rem', '0.5rem', '0.75rem', '1rem', '1.25rem', '1.5rem'])],
            'card_style' => ['sometimes', 'required', Rule::in(['default', 'glass', 'flat', 'dark'])],
            'card_shadow' => ['sometimes', 'required', Rule::in(['none', 'sm', 'md', 'lg', 'xl'])],
            'card_opacity' => ['sometimes', 'required', 'numeric', 'between:0.5,1'],
            'sidebar_collapsed' => ['sometimes', 'boolean'],
        ];
    }
}
