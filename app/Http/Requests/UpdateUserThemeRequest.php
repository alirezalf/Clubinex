<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\ValidatesThemeSettings;
use Illuminate\Foundation\Http\FormRequest;

class UpdateUserThemeRequest extends FormRequest
{
    use ValidatesThemeSettings;

    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return $this->themeSettingsRules();
    }
}
