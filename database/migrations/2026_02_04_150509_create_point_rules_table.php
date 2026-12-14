<?php
// ایجاد جدول قوانین امتیازدهی
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('point_rules', function (Blueprint $table) {
            $table->id(); // شناسه قانون
            $table->integer('points_required')->default(0); // حداقل امتیاز لازم
            $table->integer('stock')->default(0); // موجودی جایزه
            $table->string('action_code', 100)->unique(); // کد عملیات
            $table->string('title', 200); // عنوان قانون
            $table->text('description')->nullable(); // توضیحات قانون
            $table->integer('points'); // مقدار امتیاز
            $table->enum('type', ['one_time', 'repeatable', 'conditional']); // نوع قانون
            $table->json('conditions')->nullable(); // شرایط اجرا
            $table->unsignedInteger('max_per_user')->nullable(); // سقف دفعات برای کاربر
            $table->unsignedInteger('cooldown_minutes')->nullable(); // فاصله اجرای دوباره
            $table->unsignedInteger('max_per_day')->nullable(); // سقف دفعات روزانه
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->timestamp('valid_from')->nullable(); // شروع اعتبار
            $table->timestamp('valid_to')->nullable(); // پایان اعتبار
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم

            $table->index(['is_active', 'action_code']);     // ایندکس برای فیلتر قوانین فعال
            $table->index(['valid_from', 'valid_to']);       // ایندکس برای تاریخ اعتبار
            $table->index('type');                           // ایندکس برای فیلتر نوع
            $table->index('points');                         // ایندکس برای تحلیل امتیازات
        });
    }

    public function down(): void {
        Schema::dropIfExists('point_rules');
    }
};
