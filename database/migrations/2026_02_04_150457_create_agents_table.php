<?php
// ایجاد جدول نمایندگان
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('agents', function (Blueprint $table) {
            $table->id(); // شناسه نماینده
            $table->foreignId('user_id')->unique()->constrained('users'); // کاربر نماینده
            $table->string('agent_code', 20)->unique(); // کد نمایندگی
            $table->string('store_name')->nullable(); // نام فروشگاه
            $table->string('area', 100)->nullable(); // منطقه فعالیت
            $table->unsignedInteger('max_clients')->nullable(); // سقف مشتریان
            $table->decimal('commission_rate', 5, 2)->nullable(); // درصد کمیسیون
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->timestamp('verified_at')->nullable(); // زمان تأیید
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم
            
            $table->index(['agent_code', 'is_active']);
            $table->index('store_name');
            $table->index('area');
            $table->index('verified_at');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->foreign('agent_id')
                  ->references('id')
                  ->on('agents')
                  ->nullOnDelete(); // نماینده کاربر
        });
    }

    public function down(): void {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['agent_id']);
        });
        Schema::dropIfExists('agents');
    }
};