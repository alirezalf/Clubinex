<?php
// ایجاد جدول تنظیمات سامانه
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('system_settings', function (Blueprint $table) {
            $table->id(); // شناسه تنظیم
            $table->string('group', 50); // گروه تنظیم
            $table->string('key', 100); // کلید تنظیم
            $table->longText('value')->nullable(); // مقدار تنظیم
            $table->enum('type', ['string', 'number', 'boolean', 'array', 'object']); // نوع مقدار
            $table->string('label', 200); // عنوان نمایشی
            $table->text('description')->nullable(); // توضیحات تنظیم
            $table->boolean('is_public')->default(false); // نمایش عمومی
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم
            
            $table->unique(['group', 'key']);
            $table->index(['group', 'is_public']);
            $table->index('type');
            $table->index('is_public');
        });
    }

    public function down(): void {
        Schema::dropIfExists('system_settings');
    }
};