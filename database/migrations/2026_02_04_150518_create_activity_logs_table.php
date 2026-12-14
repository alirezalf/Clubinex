<?php
// ایجاد جدول گزارش فعالیت‌ها
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id(); // شناسه گزارش
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete(); // کاربر انجام‌دهنده
            $table->foreignId('admin_id')->nullable()->constrained('users')->nullOnDelete(); // مدیر انجام‌دهنده
            $table->string('action', 100); // نوع فعالیت

            $table->enum('action_group', [
                'user', 'point', 'survey', 'club', 'referral', 'wheel', 'system',
                'reward', 'product', 'sms', 'email', 'agent', 'ticket'
            ]); // گروه فعالیت

            $table->text('description'); // شرح فعالیت
            $table->string('model_type', 100)->nullable(); // نوع مدل مرتبط
            $table->unsignedBigInteger('model_id')->nullable(); // شناسه مدل مرتبط
            $table->json('old_values')->nullable(); // مقادیر پیشین
            $table->json('new_values')->nullable(); // مقادیر جدید
            $table->string('ip_address', 45)->nullable(); // نشانی آی‌پی
            $table->text('user_agent')->nullable(); // مشخصات مرورگر
            $table->string('location', 100)->nullable(); // موقعیت جغرافیایی
            $table->enum('device_type', ['web', 'mobile', 'tablet', 'unknown'])->default('unknown'); // نوع دستگاه
            $table->enum('severity', ['info', 'warning', 'error', 'critical'])->default('info'); // اهمیت فعالیت
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم

            $table->index(['user_id', 'action_group', 'created_at']);
            $table->index(['action', 'created_at']);
            $table->index(['model_type', 'model_id']);
            $table->index('severity');
            $table->index('device_type');
            $table->index('ip_address');
            $table->index('created_at');
        });
    }

    public function down(): void {
        Schema::dropIfExists('activity_logs');
    }
};
