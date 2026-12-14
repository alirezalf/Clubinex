<?php
// ایجاد جدول شبکه معرفی کاربران
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('referral_network', function (Blueprint $table) {
            $table->id(); // شناسه معرفی
            $table->foreignId('referrer_id')->constrained('users'); // معرف
            $table->foreignId('referred_id')->constrained('users')->unique(); // کاربر معرفی‌شده
            $table->unsignedTinyInteger('level')->default(1); // سطح معرفی
            $table->enum('status', ['pending', 'active', 'rejected'])->default('pending'); // وضعیت معرفی
            $table->timestamp('activated_at')->nullable(); // زمان فعال‌شدن معرفی
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم
            
            $table->unique(['referrer_id', 'referred_id']);
            $table->index(['referrer_id', 'level']);
            $table->index(['status', 'activated_at']);
            $table->index('referred_id');
        });
    }

    public function down(): void {
        Schema::dropIfExists('referral_network');
    }
};