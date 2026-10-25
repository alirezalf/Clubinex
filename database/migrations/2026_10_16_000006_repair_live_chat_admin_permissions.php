<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    public function up(): void
    {
        foreach (['view', 'create', 'edit', 'delete'] as $action) {
            Permission::firstOrCreate([
                'name' => "live_chat.{$action}",
                'guard_name' => 'web',
            ]);
        }

        $permissions = Permission::where('guard_name', 'web')
            ->whereIn('name', ['live_chat.view', 'live_chat.create', 'live_chat.edit', 'live_chat.delete'])
            ->pluck('id', 'name');
        $roles = DB::table('roles')
            ->where('guard_name', 'web')
            ->whereIn('name', ['super-admin', 'admin', 'staff'])
            ->get(['id', 'name']);

        foreach ($roles as $role) {
            foreach ($permissions as $name => $permissionId) {
                if ($role->name === 'staff' && $name === 'live_chat.delete') {
                    continue;
                }

                DB::table('role_has_permissions')->insertOrIgnore([
                    'permission_id' => $permissionId,
                    'role_id' => $role->id,
                ]);
            }
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();
        Cache::forget('modules_settings');
    }

    public function down(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
};
