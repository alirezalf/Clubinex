<?php

// ایجاد جدول درخواست‌های پشتیبانی و پیام‌های آن
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tickets', function (Blueprint $table) {
            $table->id(); // شناسه درخواست
            $table->foreignId('user_id')->constrained('users'); // کاربر درخواست‌دهنده
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete(); // مسئول رسیدگی
            $table->string('subject'); // موضوع درخواست
            $table->string('department')->default('support'); // بخش پشتیبانی
            $table->enum('priority', ['low', 'medium', 'high'])->default('medium'); // اولویت درخواست
            $table->enum('status', ['open', 'pending', 'answered', 'customer_reply', 'closed'])->default('open'); // وضعیت درخواست
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم

            $table->index('status');
            $table->index('created_at');
        });

        Schema::create('ticket_messages', function (Blueprint $table) {
            $table->id(); // شناسه پیام
            $table->foreignId('ticket_id')->constrained('tickets')->onDelete('cascade'); // درخواست مرتبط
            $table->foreignId('user_id')->constrained('users'); // فرستنده پیام
            $table->text('message'); // متن پیام
            $table->string('attachment')->nullable(); // فایل پیوست
            $table->timestamps(); // زمان ایجاد و ویرایش
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ticket_messages');
        Schema::dropIfExists('tickets');
    }
};
