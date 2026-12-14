<?php

use App\Http\Middleware\EnsureLiveChatEnabled;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

test('live chat stays hidden unless its signed license module is granted', function () {
    SystemSetting::setValue('general', 'license_key', 'invalid-test-license');
    SystemSetting::setValue('modules', 'enable_live_chat', '1');

    $this->getJson(route('live-chat.config'))->assertNotFound();
});

test('live chat departments stay unavailable unless their signed license module is granted', function () {
    SystemSetting::setValue('general', 'license_key', 'invalid-test-license');
    SystemSetting::setValue('modules', 'enable_live_chat_departments', '1');
    $role = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
    $role->givePermissionTo([
        Permission::findOrCreate('live_chat.view', 'web'),
        Permission::findOrCreate('live_chat.edit', 'web'),
    ]);
    $admin = User::factory()->create();
    $admin->assignRole($role);

    $this->withoutMiddleware(EnsureLiveChatEnabled::class)
        ->actingAs($admin)
        ->post(route('admin.live-chat.departments.store'), [
            'name' => 'پشتیبانی فنی',
            'agent_ids' => [],
        ])
        ->assertNotFound();
});
