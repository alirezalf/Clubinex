<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->foreignId('user_id')->nullable()->change();
            $table->string('requester_name', 120)->nullable();
            $table->string('requester_email')->nullable();
            $table->foreignId('live_chat_conversation_id')
                ->nullable()
                ->unique()
                ->constrained('live_chat_conversations')
                ->nullOnDelete();
        });

        foreach (['view', 'create', 'edit', 'delete'] as $action) {
            Permission::firstOrCreate([
                'name' => "live_chat.{$action}",
                'guard_name' => 'web',
            ]);
        }

        $superAdmin = Role::where('name', 'super-admin')->first();
        $admin = Role::where('name', 'admin')->first();
        $staff = Role::where('name', 'staff')->first();

        $allPermissions = Permission::whereIn('name', [
            'live_chat.view',
            'live_chat.create',
            'live_chat.edit',
            'live_chat.delete',
        ])->get();

        $superAdmin?->givePermissionTo($allPermissions);
        $admin?->givePermissionTo($allPermissions);
        $staff?->givePermissionTo($allPermissions->reject(
            fn (Permission $permission) => $permission->name === 'live_chat.delete'
        ));
        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }

    public function down(): void
    {
        if (DB::table('tickets')->whereNull('user_id')->exists()) {
            throw new RuntimeException('Cannot roll back chat ticket conversion while guest tickets exist.');
        }

        Schema::table('tickets', function (Blueprint $table) {
            $table->dropForeign(['live_chat_conversation_id']);
            $table->dropUnique(['live_chat_conversation_id']);
            $table->dropColumn(['live_chat_conversation_id', 'requester_name', 'requester_email']);
            $table->foreignId('user_id')->nullable(false)->change();
        });

        Permission::whereIn('name', [
            'live_chat.view',
            'live_chat.create',
            'live_chat.edit',
            'live_chat.delete',
        ])->get()->each->delete();
        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
};
