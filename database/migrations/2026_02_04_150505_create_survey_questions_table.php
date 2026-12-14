<?php
// ایجاد جدول پرسش‌های مسابقه و نظرسنجی
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('survey_questions', function (Blueprint $table) {
            $table->id(); // شناسه پرسش
            $table->foreignId('survey_id')->constrained('surveys')->onDelete('cascade'); // مسابقه مربوط
            $table->text('question'); // متن پرسش
            $table->enum('type', ['multiple_choice', 'text', 'number', 'rating']); // نوع پرسش
            $table->json('options')->nullable(); // گزینه‌های پرسش
            $table->json('correct_answer')->nullable(); // پاسخ درست
            $table->unsignedInteger('points')->default(0); // امتیاز پرسش
            $table->boolean('is_required')->default(false); // اجباری بودن پاسخ
            $table->unsignedInteger('order'); // ترتیب نمایش
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم
            
            $table->index(['survey_id', 'order']);           // ایندکس برای مرتب‌سازی
            $table->index('type');                           // ایندکس برای فیلتر نوع
            $table->index('is_required');                    // ایندکس برای سوالات اجباری
        });
    }

    public function down(): void {
        Schema::dropIfExists('survey_questions');
    }
};