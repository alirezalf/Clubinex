<?php

// ایجاد جدول جوایز و درخواست دریافت آن‌ها
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('rewards', function (Blueprint $table) {
            $table->id(); // شناسه جایزه
            $table->string('title', 200); // عنوان جایزه
            $table->text('description')->nullable(); // توضیحات جایزه
            $table->string('image')->nullable(); // تصویر جایزه
            $table->integer('points_cost'); // هزینه امتیازی
            $table->decimal('cash_cost', 15, 2)->default(0); // هزینه نقدی
            $table->enum('type', ['digital', 'physical', 'charge', 'discount_code']); // نوع جایزه
            $table->text('delivery_instructions')->nullable(); // راهنمای دریافت
            $table->integer('stock')->default(0); // موجودی
            $table->integer('limit_per_user')->nullable(); // سقف دریافت کاربر
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->foreignId('required_club_id')->nullable()->constrained('clubs'); // سطح لازم
            $table->timestamp('valid_until')->nullable(); // پایان اعتبار
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم

            $table->index(['is_active', 'points_cost']);
        });

        Schema::create('reward_redemptions', function (Blueprint $table) {
            $table->id(); // شناسه درخواست
            $table->foreignId('user_id')->constrained('users'); // کاربر درخواست‌دهنده
            $table->foreignId('reward_id')->nullable()->constrained('rewards'); // جایزه
            $table->unsignedBigInteger('lucky_wheel_spin_id')->nullable(); // چرخش گردونه
            $table->integer('points_spent'); // امتیاز مصرف‌شده
            $table->decimal('cash_spent', 15, 2)->default(0); // مبلغ پرداخت‌شده
            $table->enum('status', ['pending', 'processing', 'shipped', 'delivered', 'completed', 'rejected', 'converted'])->default('pending'); // وضعیت درخواست
            $table->foreignId('admin_id')->nullable()->constrained('users')->nullOnDelete(); // مدیر رسیدگی‌کننده
            $table->text('admin_note')->nullable(); // یادداشت مدیر
            $table->json('delivery_info')->nullable(); // اطلاعات تحویل
            $table->string('tracking_code')->nullable(); // کد رهگیری
            $table->timestamps(); // زمان ایجاد و ویرایش

            $table->index(['user_id', 'status']);
        });
    }

    public function down(): void {
        Schema::dropIfExists('reward_redemptions');
        Schema::dropIfExists('rewards');
    }
};
