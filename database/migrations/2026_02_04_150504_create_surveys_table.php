<?php
// ایجاد جدول مسابقه‌ها و نظرسنجی‌ها
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('surveys', function (Blueprint $table) {
            $table->id(); // شناسه مسابقه
            $table->string('title', 200); // عنوان مسابقه
            $table->string('slug', 200)->unique(); // نامک مسابقه
            $table->text('description')->nullable(); // توضیحات مسابقه
            $table->enum('type', ['quiz', 'poll', 'form']); // نوع مسابقه
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->boolean('is_public')->default(true); // وضعیت نمایش عمومی
            $table->timestamp('starts_at')->nullable(); // زمان شروع
            $table->timestamp('ends_at')->nullable(); // زمان پایان
            $table->unsignedInteger('max_attempts')->nullable(); // سقف دفعات شرکت
            $table->integer('duration_minutes')->nullable()->comment('مدت زمان آزمون به دقیقه'); // مدت آزمون
            
            $table->foreignId('required_club_id')->nullable()->constrained('clubs'); // سطح لازم برای شرکت
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم
            
            $table->index(['is_active', 'type']);            // ایندکس برای فیلتر
            $table->index(['starts_at', 'ends_at']);         // ایندکس برای تاریخ‌ها
            $table->index('required_club_id');               // ایندکس برای سطح مورد نیاز
            $table->index('slug');                           // ایندکس برای جستجو
        });
    }

    public function down(): void {
        Schema::dropIfExists('surveys');
    }
};