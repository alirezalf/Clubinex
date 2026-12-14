<?php
// ایجاد جدول گزارش پیامک‌ها
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('sms_logs', function (Blueprint $table) {
            $table->id(); // شناسه گزارش
            $table->foreignId('user_id')->nullable()->constrained('users'); // کاربر دریافت‌کننده
            $table->string('mobile', 11); // شماره مقصد
            $table->text('message'); // متن پیامک
            $table->string('provider', 50)->nullable(); // سرویس پیامک
            $table->string('message_id', 100)->nullable(); // شناسه پیام
            $table->enum('status', ['pending', 'sent', 'delivered', 'failed'])->default('pending'); // وضعیت ارسال
            $table->string('error_message', 500)->nullable(); // پیام خطا
            $table->json('provider_response')->nullable(); // پاسخ سرویس
            $table->integer('cost')->nullable(); // هزینه ارسال
            $table->string('ip_address', 45)->nullable(); // نشانی آی‌پی
            $table->string('sms_type', 50)->default('otp'); // نوع پیامک
            $table->timestamp('sent_at')->nullable(); // زمان ارسال
            $table->timestamp('delivered_at')->nullable(); // زمان تحویل
            $table->timestamps(); // زمان ایجاد و ویرایش

            $table->index(['user_id', 'created_at']);
            $table->index(['mobile', 'status']);
            $table->index('sms_type');
            $table->index(['sent_at', 'delivered_at']);
            $table->index('created_at');
        });
    }

    public function down(): void {
        Schema::dropIfExists('sms_logs');
    }
};
