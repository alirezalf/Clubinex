<?php

// ایجاد جدول نشست‌های ورود کاربران
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary(); // شناسه نشست
            $table->foreignId('user_id')->nullable()->index(); // کاربر
            $table->string('ip_address', 45)->nullable(); // نشانی آی‌پی
            $table->text('user_agent')->nullable(); // مشخصات مرورگر
            $table->longText('payload'); // اطلاعات نشست
            $table->integer('last_activity')->index(); // زمان آخرین فعالیت
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sessions');
    }
};