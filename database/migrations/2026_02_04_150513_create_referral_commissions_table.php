<?php
// ایجاد جدول کمیسیون‌های معرفی
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('referral_commissions', function (Blueprint $table) {
            $table->id(); // شناسه کمیسیون
            $table->foreignId('referral_network_id')->constrained('referral_network')->onDelete('cascade'); // معرفی مرتبط
            $table->unsignedTinyInteger('level'); // سطح کمیسیون
            $table->enum('commission_type', ['percentage', 'fixed']); // نوع کمیسیون
            $table->decimal('commission_value', 10, 2); // مقدار کمیسیون
            $table->unsignedInteger('earned_points'); // امتیاز کسب‌شده
            $table->foreignId('point_rule_id')->constrained('point_rules'); // قانون امتیاز
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم
            
            $table->index(['referral_network_id', 'level']);
            $table->index('commission_type');
            $table->index('earned_points');
            $table->index('point_rule_id');
        });
    }

    public function down(): void {
        Schema::dropIfExists('referral_commissions');
    }
};