<?php

use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

test('activity logs are not loaded until a filter is applied', function () {
    $admin = User::factory()->create();
    $admin->assignRole(Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']));
    ActivityLog::create([
        'user_id' => $admin->id,
        'action' => 'user.login',
        'action_group' => 'user',
        'description' => 'ورود موفق',
        'severity' => 'info',
    ]);

    $this->actingAs($admin)
        ->get(route('admin.logs'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Logs')
            ->where('logs', null)
            ->where('filterApplied', false));
});

test('admin activity logs filter by severity in the single system log page', function () {
    $admin = User::factory()->create();
    $admin->assignRole(Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']));

    ActivityLog::create([
        'user_id' => $admin->id,
        'action' => 'user.updated',
        'action_group' => 'user',
        'description' => 'اطلاعات کاربر ویرایش شد',
        'severity' => 'error',
    ]);
    ActivityLog::create([
        'user_id' => $admin->id,
        'action' => 'user.login',
        'action_group' => 'user',
        'description' => 'ورود موفق',
        'severity' => 'info',
    ]);

    $this->actingAs($admin)
        ->get(route('admin.logs', ['action' => 'user', 'severity' => 'error']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Logs')
            ->where('logs.total', 1)
            ->where('logs.data.0.severity', 'error')
            ->where('filterApplied', true)
            ->where('filters.action', 'user')
            ->where('filters.severity', 'error'));
});

test('admin activity log filters reject invalid dates and severity values', function () {
    $admin = User::factory()->create();
    $admin->assignRole(Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']));

    $this->actingAs($admin)
        ->get(route('admin.logs', ['date' => 'not-a-date', 'severity' => 'fatal']))
        ->assertSessionHasErrors(['date', 'severity']);
});
