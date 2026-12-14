<?php

// ایجاد جدول قالب‌های اعلان
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notification_templates', function (Blueprint $table) {
            $table->id(); // شناسه قالب
            $table->string('event_name')->unique(); // نام رویداد
            $table->string('title_fa'); // عنوان فارسی
            $table->text('variables')->nullable(); // متغیرهای قالب

            $table->boolean('sms_active')->default(false); // فعال‌بودن پیامک
            $table->text('sms_pattern')->nullable(); // متن پیامک
            $table->string('sms_template_id')->nullable(); // شناسه قالب پیامک

            $table->boolean('email_active')->default(false); // فعال‌بودن ایمیل
            $table->string('email_subject')->nullable(); // موضوع ایمیل
            $table->text('email_body')->nullable(); // متن ایمیل

            $table->foreignId('email_theme_id')->nullable()->constrained('email_themes')->nullOnDelete(); // قالب ظاهری ایمیل

            $table->boolean('database_active')->default(true); // فعال‌بودن اعلان داخلی
            $table->text('database_message')->nullable(); // متن اعلان داخلی

            $table->timestamps(); // زمان ایجاد و ویرایش
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notification_templates');
    }
};
