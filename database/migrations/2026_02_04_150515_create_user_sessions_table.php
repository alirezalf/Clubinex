<?php
// ایجاد جدول نشست‌های فعالیت کاربران
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('user_sessions', function (Blueprint $table) {
            $table->id(); // شناسه نشست
            $table->foreignId('user_id')->constrained('users'); // کاربر
            $table->enum('session_type', ['club_visit', 'dashboard', 'product_view']); // نوع نشست
            $table->string('page_url', 500); // نشانی صفحه
            $table->timestamp('started_at')->useCurrent(); // زمان شروع
            $table->timestamp('ended_at')->nullable(); // زمان پایان
            $table->unsignedInteger('duration_seconds')->default(0); // مدت نشست
            $table->string('ip_address', 45); // نشانی آی‌پی
            $table->text('user_agent')->nullable(); // مشخصات مرورگر
            $table->timestamps(); // زمان ایجاد و ویرایش
            
            $table->index(['user_id', 'session_type']);
            $table->index(['started_at', 'ended_at']);
            $table->index('duration_seconds');
            $table->index('ip_address');
            $table->index('page_url');
        });
    }

    public function down(): void {
        Schema::dropIfExists('user_sessions');
    }
};