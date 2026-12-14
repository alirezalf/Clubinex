<?php

// ایجاد جدول گفت‌وگوها، پیام‌ها و اتصال چت به تیکت‌ها
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('live_chat_conversations', function (Blueprint $table) {
            $table->id(); // شناسه گفت‌وگو
            $table->uuid('public_id')->unique(); // شناسه عمومی
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete(); // کاربر
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete(); // مسئول رسیدگی
            $table->string('visitor_name', 120); // نام مراجعه‌کننده
            $table->string('visitor_email')->nullable(); // ایمیل مراجعه‌کننده
            $table->string('guest_key_hash', 64)->nullable()->index(); // کلید مهمان
            $table->ipAddress('ip_address')->nullable(); // نشانی آی‌پی
            $table->text('user_agent')->nullable(); // مشخصات مرورگر
            $table->string('status', 16)->default('open')->index(); // وضعیت گفت‌وگو
            $table->unsignedTinyInteger('rating')->nullable(); // امتیاز رضایت
            $table->text('feedback')->nullable(); // بازخورد مراجعه‌کننده
            $table->timestamp('rated_at')->nullable(); // زمان امتیازدهی
            $table->timestamp('last_message_at')->nullable()->index(); // زمان آخرین پیام
            $table->timestamp('closed_at')->nullable(); // زمان بستن گفت‌وگو
            $table->timestamp('first_response_at')->nullable(); // زمان نخستین پاسخ
            $table->timestamp('first_response_due_at')->nullable()->index(); // مهلت نخستین پاسخ
            $table->timestamp('first_response_warning_at')->nullable(); // زمان هشدار نخستین پاسخ
            $table->timestamp('resolution_due_at')->nullable()->index(); // مهلت حل گفت‌وگو
            $table->timestamp('resolution_warning_at')->nullable(); // زمان هشدار حل گفت‌وگو
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم

            $table->index(['status', 'updated_at']);
            $table->index(['user_id', 'status']);
            $table->index(['assigned_to', 'status']);
        });

        Schema::create('live_chat_messages', function (Blueprint $table) {
            $table->id(); // شناسه پیام
            $table->foreignId('conversation_id')->constrained('live_chat_conversations')->cascadeOnDelete(); // گفت‌وگوی مربوط
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete(); // فرستنده پیام
            $table->string('sender_type', 16); // نوع فرستنده
            $table->text('message')->nullable(); // متن پیام
            $table->string('attachment_path')->nullable(); // مسیر پیوست
            $table->string('attachment_name')->nullable(); // نام پیوست
            $table->string('attachment_mime', 120)->nullable(); // نوع فایل پیوست
            $table->unsignedBigInteger('attachment_size')->nullable(); // اندازه پیوست
            $table->ipAddress('ip_address')->nullable(); // نشانی آی‌پی
            $table->timestamp('read_at')->nullable(); // زمان خواندن پیام
            $table->boolean('is_internal')->default(false)->index(); // پیام داخلی
            $table->timestamps(); // زمان ایجاد و ویرایش

            $table->index(['conversation_id', 'id']);
        });

        Schema::table('tickets', function (Blueprint $table) {
            $table->foreignId('user_id')->nullable()->change(); // کاربر تیکت، اختیاری برای مهمان
            $table->string('requester_name', 120)->nullable(); // نام درخواست‌دهنده
            $table->string('requester_email')->nullable(); // ایمیل درخواست‌دهنده
            $table->foreignId('live_chat_conversation_id')
                ->nullable()
                ->unique()
                ->constrained('live_chat_conversations')
                ->nullOnDelete(); // گفت‌وگوی چت مرتبط
        });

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
        if (DB::table('tickets')->whereNull('user_id')->exists()) {
            throw new \RuntimeException('Cannot roll back chat ticket conversion while guest tickets exist.');
        }

        Schema::table('tickets', function (Blueprint $table) {
            $table->dropForeign(['live_chat_conversation_id']);
            $table->dropUnique(['live_chat_conversation_id']);
            $table->dropColumn(['live_chat_conversation_id', 'requester_name', 'requester_email']);
            $table->foreignId('user_id')->nullable(false)->change(); // کاربر الزامی تیکت
        });

        Permission::whereIn('name', [
            'live_chat.view',
            'live_chat.create',
            'live_chat.edit',
            'live_chat.delete',
        ])->get()->each->delete();
        app(PermissionRegistrar::class)->forgetCachedPermissions();
        Cache::forget('modules_settings');

        Schema::dropIfExists('live_chat_messages');
        Schema::dropIfExists('live_chat_conversations');
    }
};
