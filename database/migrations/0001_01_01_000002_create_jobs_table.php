<?php

// ایجاد جدول‌های صف، دسته‌های صف و خطاهای صف
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jobs', function (Blueprint $table) {
            $table->id(); // شناسه کار
            $table->string('queue')->index(); // نام صف
            $table->longText('payload'); // اطلاعات کار
            $table->unsignedTinyInteger('attempts'); // تعداد تلاش
            $table->unsignedInteger('reserved_at')->nullable(); // زمان رزرو
            $table->unsignedInteger('available_at'); // زمان آماده‌سازی
            $table->unsignedInteger('created_at'); // زمان ایجاد
        });

        Schema::create('job_batches', function (Blueprint $table) {
            $table->string('id')->primary(); // شناسه دسته
            $table->string('name'); // نام دسته
            $table->integer('total_jobs'); // تعداد کل کارها
            $table->integer('pending_jobs'); // تعداد کارهای در انتظار
            $table->integer('failed_jobs'); // تعداد کارهای ناموفق
            $table->longText('failed_job_ids'); // شناسه کارهای ناموفق
            $table->mediumText('options')->nullable(); // تنظیمات دسته
            $table->integer('cancelled_at')->nullable(); // زمان لغو
            $table->integer('created_at'); // زمان ایجاد
            $table->integer('finished_at')->nullable(); // زمان پایان
        });

        Schema::create('failed_jobs', function (Blueprint $table) {
            $table->id(); // شناسه خطا
            $table->string('uuid')->unique(); // شناسه یکتا
            $table->text('connection'); // اتصال صف
            $table->text('queue'); // نام صف
            $table->longText('payload'); // اطلاعات کار
            $table->longText('exception'); // جزئیات خطا
            $table->timestamp('failed_at')->useCurrent(); // زمان خطا
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('jobs');
        Schema::dropIfExists('job_batches');
        Schema::dropIfExists('failed_jobs');
    }
};