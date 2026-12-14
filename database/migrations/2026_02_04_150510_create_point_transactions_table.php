<?php
// ایجاد جدول تراکنش‌های امتیاز
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('point_transactions', function (Blueprint $table) {
            $table->id(); // شناسه تراکنش
            $table->foreignId('user_id')->constrained('users'); // کاربر
            $table->enum('type', ['earn', 'spend', 'expire', 'adjust']); // نوع تراکنش
            $table->integer('amount'); // مقدار امتیاز
            $table->foreignId('point_rule_id')->nullable()->constrained('point_rules'); // قانون امتیاز
            $table->string('reference_type', 100)->nullable(); // نوع مرجع
            $table->unsignedBigInteger('reference_id')->nullable(); // شناسه مرجع
            $table->string('description', 500)->nullable(); // توضیحات تراکنش
            $table->integer('balance_after'); // مانده پس از تراکنش
            $table->timestamp('expires_at')->nullable(); // زمان انقضای امتیاز
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم
            
            $table->index(['user_id', 'type', 'created_at']);
            $table->index(['reference_type', 'reference_id']);
            $table->index(['expires_at', 'type']);
            $table->index('point_rule_id');
            $table->index('balance_after');
            
            $table->index(['type', 'created_at']);
        });
    }

    public function down(): void {
        Schema::dropIfExists('point_transactions');
    }
};