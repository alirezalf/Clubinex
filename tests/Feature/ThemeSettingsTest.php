<?php

use App\Models\SystemSetting;
use App\Models\User;
use App\Services\ThemeService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

test('admin theme settings persist sidebar states and all card display controls', function () {
    $admin = User::factory()->create();
    $admin->assignRole(Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']));

    $this->actingAs($admin)->post(route('admin.settings.update'), [
        'primary_color' => '#6366f1',
        'sidebar_bg' => '#111827',
        'sidebar_text' => '#f9fafb',
        'sidebar_hover_bg' => 'rgba(255,255,255,0.12)',
        'sidebar_hover_text' => '#ffffff',
        'header_bg' => '#1f2937',
        'sidebar_texture' => 'grid',
        'radius_size' => '1rem',
        'card_style' => 'dark',
        'card_shadow' => 'lg',
        'card_opacity' => '0.9',
    ])->assertRedirect();

    expect(SystemSetting::getValue('theme', 'sidebar_hover_bg'))->toBe('rgba(255,255,255,0.12)')
        ->and(SystemSetting::getValue('theme', 'sidebar_hover_text'))->toBe('#ffffff')
        ->and(SystemSetting::getValue('theme', 'card_style'))->toBe('dark')
        ->and(SystemSetting::getValue('theme', 'card_shadow'))->toBe('lg')
        ->and(SystemSetting::getValue('theme', 'card_opacity'))->toBe('0.9');
});

test('invalid admin theme colors return Persian field validation errors', function () {
    app()->setLocale('fa');

    $admin = User::factory()->create();
    $admin->assignRole(Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']));

    $response = $this->actingAs($admin)->from(route('admin.settings', ['tab' => 'theme']))
        ->post(route('admin.settings.update'), ['primary_color' => 'blueish']);

    $response->assertSessionHasErrors('primary_color');
    expect(session('errors')->first('primary_color'))->toBe('قالب فیلد رنگ اصلی معتبر نیست.');
});

test('admin theme settings reject unsupported radius values', function () {
    $admin = User::factory()->create();
    $admin->assignRole(Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']));

    $this->actingAs($admin)->post(route('admin.settings.update'), [
        'radius_size' => '999rem',
    ])->assertSessionHasErrors('radius_size');
});

test('users can explicitly set a personal sidebar preference to false', function () {
    $user = User::factory()->create([
        'theme_preferences' => ['sidebar_collapsed' => true],
    ]);
    Cache::forget('global_settings_array');

    $this->actingAs($user)->post(route('user.theme.update'), [
        'sidebar_collapsed' => false,
    ])->assertRedirect();

    $user->refresh();

    expect($user->theme_preferences['sidebar_collapsed'])->toBeFalse()
        ->and(app(ThemeService::class)->getActiveTheme($user)['sidebar_collapsed'])->toBeFalse();
});

test('user theme settings reject invalid colors with Persian field errors', function () {
    app()->setLocale('fa');
    $user = User::factory()->create();

    $response = $this->actingAs($user)->from(route('profile'))
        ->post(route('user.theme.update'), ['sidebar_bg' => 'rgba(999, 0, 0, 1)']);

    $response->assertSessionHasErrors('sidebar_bg');
    expect(session('errors')->first('sidebar_bg'))->toBe('کد رنگ واردشده معتبر نیست.');
});
