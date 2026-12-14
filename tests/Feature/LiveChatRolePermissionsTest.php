<?php

use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

test('live chat permissions are repaired for support roles that already exist', function () {
    foreach (['super-admin', 'admin', 'staff'] as $name) {
        Role::firstOrCreate(['name' => $name, 'guard_name' => 'web']);
    }

    (new RoleSeeder)->run();

    $admin = Role::findByName('admin');
    $superAdmin = Role::findByName('super-admin');
    $staff = Role::findByName('staff');

    expect($admin->hasPermissionTo('live_chat.view'))->toBeTrue()
        ->and($admin->hasPermissionTo('live_chat.edit'))->toBeTrue()
        ->and($superAdmin->hasPermissionTo('live_chat.view'))->toBeTrue()
        ->and($staff->hasPermissionTo('live_chat.view'))->toBeTrue()
        ->and($staff->hasPermissionTo('live_chat.delete'))->toBeFalse();
});
