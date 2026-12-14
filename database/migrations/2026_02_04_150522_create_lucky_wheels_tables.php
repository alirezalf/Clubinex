<?php

// ایجاد جدول گردونه‌ها، جایزه‌ها و چرخش‌ها
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('lucky_wheels', function (Blueprint $table) {
            $table->id(); // شناسه گردونه
            $table->string('title'); // عنوان گردونه
            $table->text('description')->nullable(); // توضیحات گردونه
            $table->integer('cost_per_spin')->default(0); // هزینه هر چرخش
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->timestamp('start_at')->nullable(); // زمان شروع
            $table->timestamp('end_at')->nullable(); // زمان پایان
            $table->foreignId('required_club_id')->nullable()->constrained('clubs'); // سطح لازم
            $table->timestamps(); // زمان ایجاد و ویرایش
        });

        Schema::create('lucky_wheel_prizes', function (Blueprint $table) {
            $table->id(); // شناسه جایزه
            $table->foreignId('lucky_wheel_id')->constrained('lucky_wheels')->onDelete('cascade'); // گردونه
            $table->string('title'); // عنوان جایزه
            $table->string('icon')->nullable(); // آیکون جایزه
            $table->string('color')->default('#ffffff'); // رنگ پس‌زمینه
            $table->string('text_color')->default('#000000'); // رنگ نوشته
            $table->integer('font_size')->default(12); // اندازه نوشته
            $table->enum('text_orientation', ['horizontal', 'vertical'])->default('horizontal'); // جهت نوشته
            $table->enum('type', ['points', 'item', 'empty', 'retry']); // نوع جایزه
            $table->integer('value')->default(0); // مقدار جایزه
            $table->integer('probability')->default(0); // احتمال برنده‌شدن
            $table->integer('stock')->nullable(); // موجودی جایزه
            $table->integer('daily_limit')->nullable(); // سقف روزانه
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم
        });

        Schema::create('lucky_wheel_spins', function (Blueprint $table) {
            $table->id(); // شناسه چرخش
            $table->foreignId('user_id')->constrained('users'); // کاربر
            $table->foreignId('lucky_wheel_id')->constrained('lucky_wheels'); // گردونه
            $table->foreignId('prize_id')->nullable()->constrained('lucky_wheel_prizes'); // جایزه
            $table->integer('cost_paid')->default(0); // هزینه پرداخت‌شده
            $table->boolean('is_win')->default(false); // برنده‌شدن
            $table->timestamps(); // زمان ایجاد و ویرایش
        });

        Schema::table('reward_redemptions', function (Blueprint $table) {
            $table->foreign('lucky_wheel_spin_id')
                  ->references('id')
                  ->on('lucky_wheel_spins')
                  ->nullOnDelete(); // چرخش مرتبط
        });
    }

    public function down(): void {
        // حذف کلید خارجی قبل از حذف جدول‌ها
        if (Schema::hasTable('reward_redemptions')) {
            Schema::table('reward_redemptions', function (Blueprint $table) {
                $table->dropForeign(['lucky_wheel_spin_id']);
            });
        }

        Schema::dropIfExists('lucky_wheel_spins');
        Schema::dropIfExists('lucky_wheel_prizes');
        Schema::dropIfExists('lucky_wheels');
    }
};
