<?php
// ایجاد جدول ارسال گروهی اعلان‌ها
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notification_broadcasts', function (Blueprint $table) {
            $table->id(); // شناسه ارسال
            $table->foreignId('admin_id')->constrained('users'); // مدیر ارسال‌کننده
            $table->string('title'); // عنوان اعلان
            $table->text('message'); // متن اعلان
            $table->string('target_type'); // نوع دریافت‌کننده
            $table->unsignedBigInteger('target_id')->nullable(); // شناسه گروه دریافت‌کننده
            $table->json('recipient_ids')->nullable(); // شناسه دریافت‌کنندگان
            $table->json('channels'); // کانال‌های ارسال
            $table->integer('recipient_count')->default(0); // تعداد دریافت‌کنندگان
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->foreignId('email_theme_id')->nullable()->constrained('email_themes')->nullOnDelete(); // قالب ایمیل
            $table->foreignId('sms_template_id')->nullable()->constrained('sms_templates')->nullOnDelete(); // قالب پیامک
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notification_broadcasts');
    }
};
