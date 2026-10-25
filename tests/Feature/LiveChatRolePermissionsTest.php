<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

test('live chat permissions are repaired for support roles that already exist', function () {
    foreach (['super-admin', 'admin', 'staff'] as $name) {
        Role::firstOrCreate(['name' => $name, 'guard_name' => 'web']);
    }

    $migration = require base_path('database/migrations/2026_10_16_000006_repair_live_chat_admin_permissions.php');
    $migration->up();

    $admin = Role::findByName('admin');
    $superAdmin = Role::findByName('super-admin');
    $staff = Role::findByName('staff');

    expect($admin->hasPermissionTo('live_chat.view'))->toBeTrue()
        ->and($admin->hasPermissionTo('live_chat.edit'))->toBeTrue()
        ->and($superAdmin->hasPermissionTo('live_chat.view'))->toBeTrue()
        ->and($staff->hasPermissionTo('live_chat.view'))->toBeTrue()
        ->and($staff->hasPermissionTo('live_chat.delete'))->toBeFalse();
});
