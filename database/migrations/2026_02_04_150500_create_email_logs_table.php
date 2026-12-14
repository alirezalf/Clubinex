<?php
// ایجاد جدول قالب ایمیل و گزارش ایمیل‌ها
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('email_themes', function (Blueprint $table) {
            $table->id(); // شناسه قالب
            $table->string('name'); // نام قالب
            $table->longText('content'); // محتوای قالب
            $table->text('styles')->nullable(); // استایل قالب
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->timestamps(); // زمان ایجاد و ویرایش
        });

        Schema::create('email_logs', function (Blueprint $table) {
            $table->id(); // شناسه گزارش
            $table->foreignId('user_id')->nullable()->constrained('users'); // کاربر دریافت‌کننده
            $table->string('email', 150); // ایمیل مقصد
            $table->string('subject', 200); // موضوع ایمیل
            $table->text('content')->nullable(); // محتوای ایمیل
            $table->json('attachments')->nullable(); // فایل‌های پیوست
            $table->string('provider', 50)->nullable(); // سرویس ایمیل
            $table->string('message_id', 100)->nullable(); // شناسه ایمیل
            $table->enum('status', ['pending', 'sent', 'delivered', 'opened', 'clicked', 'failed'])->default('pending'); // وضعیت ارسال
            $table->string('error_message', 500)->nullable(); // پیام خطا
            $table->json('provider_response')->nullable(); // پاسخ سرویس
            $table->timestamp('sent_at')->nullable(); // زمان ارسال
            $table->timestamp('delivered_at')->nullable(); // زمان تحویل
            $table->timestamp('opened_at')->nullable(); // زمان باز شدن
            $table->timestamp('clicked_at')->nullable(); // زمان کلیک
            $table->string('ip_address', 45)->nullable(); // نشانی آی‌پی
            $table->string('email_type', 50)->default('notification'); // نوع ایمیل
            $table->timestamps(); // زمان ایجاد و ویرایش

            $table->index(['user_id', 'created_at']);
            $table->index(['email', 'status']);
            $table->index('email_type');
            $table->index(['sent_at', 'delivered_at']);
            $table->index('created_at');
        });
    }

    public function down(): void {
        Schema::dropIfExists('email_logs');
        Schema::dropIfExists('email_themes');
    }
};
