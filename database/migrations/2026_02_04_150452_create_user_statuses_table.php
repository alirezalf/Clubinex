<?php
// ایجاد جدول وضعیت کاربران
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('user_statuses', function (Blueprint $table) {
            $table->id(); // شناسه وضعیت
            $table->string('name', 50); // نام وضعیت
            $table->string('slug', 50)->unique(); // نامک وضعیت
            $table->string('color', 20); // رنگ وضعیت
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->integer('order'); // ترتیب نمایش
            $table->text('description')->nullable(); // توضیحات وضعیت
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم
            
            $table->index(['is_active', 'order']);
            $table->index('slug');
        });
    }

    public function down(): void {
        Schema::dropIfExists('user_statuses');
    }
};