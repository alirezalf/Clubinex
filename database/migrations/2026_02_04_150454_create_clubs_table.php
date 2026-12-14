<?php
// ایجاد جدول باشگاه‌ها و سطح‌های عضویت
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('clubs', function (Blueprint $table) {
            $table->id(); // شناسه باشگاه
            $table->string('name', 100); // نام باشگاه
            $table->string('slug', 100)->unique(); // نامک باشگاه
            $table->boolean('is_tier')->default(false); // نوع باشگاه
            $table->string('icon', 100)->nullable(); // آیکون باشگاه
            $table->string('image')->nullable(); // تصویر باشگاه
            $table->unsignedInteger('min_points')->default(0); // حداقل امتیاز عضویت
            $table->unsignedInteger('max_points')->nullable(); // حداکثر امتیاز عضویت
            $table->integer('joining_cost')->default(0); // هزینه عضویت
            $table->string('color', 20); // رنگ باشگاه
            $table->json('benefits')->nullable(); // مزایای باشگاه
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->boolean('upgrade_required')->default(false); // نیاز به تأیید ارتقا
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم
            
            $table->index(['is_active', 'min_points']);
            $table->index('slug');
        });
    }

    public function down(): void {
        Schema::dropIfExists('clubs');
    }
};