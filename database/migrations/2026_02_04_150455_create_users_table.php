<?php
// ایجاد جدول کاربران و عضویت در باشگاه‌ها
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('users', function (Blueprint $table) {
            $table->id(); // شناسه کاربر
            $table->string('mobile', 11)->unique(); // شماره موبایل
            $table->string('otp', 6)->nullable(); // کد یک‌بارمصرف
            $table->timestamp('otp_verified_at')->nullable(); // زمان تأیید موبایل

            $table->string('username', 50)->nullable()->unique(); // نام کاربری
            $table->string('password')->nullable(); // رمز عبور
            $table->integer('current_points')->default(0); // امتیاز فعلی
            $table->timestamp('password_set_at')->nullable(); // زمان تعیین رمز عبور

            $table->text('two_factor_secret')->nullable(); // کلید ورود دومرحله‌ای
            $table->text('two_factor_recovery_codes')->nullable(); // کدهای بازیابی
            $table->timestamp('two_factor_confirmed_at')->nullable(); // زمان تأیید ورود دومرحله‌ای
            $table->timestamp('email_verified_at')->nullable(); // زمان تأیید ایمیل

            $table->boolean('profile_completed')->default(false); // تکمیل پروفایل

            $table->string('first_name', 50)->nullable(); // نام
            $table->string('last_name', 50)->nullable(); // نام خانوادگی
            $table->string('national_code', 10)->nullable()->unique(); // کد ملی
            $table->date('birth_date')->nullable(); // تاریخ تولد

            $table->enum('gender', ['male', 'female', 'other'])->nullable(); // جنسیت

            $table->enum('marital_status', ['single', 'married', 'divorced', 'widowed'])->nullable(); // وضعیت تأهل
            $table->string('job', 100)->nullable(); // شغل

            $table->foreignId('province_id')->nullable()->constrained('provinces')->nullOnDelete(); // استان
            $table->foreignId('city_id')->nullable()->constrained('cities')->nullOnDelete(); // شهر

            $table->string('postal_code', 10)->nullable(); // کد پستی
            $table->text('address')->nullable(); // نشانی

            $table->string('email', 100)->nullable()->unique(); // ایمیل
            $table->string('avatar', 255)->nullable(); // تصویر کاربر

            $table->foreignId('status_id')->constrained('user_statuses'); // وضعیت کاربر
            $table->foreignId('club_id')->nullable()->constrained('clubs'); // باشگاه کاربر
            $table->string('referral_code', 20)->nullable()->unique(); // کد دعوت
            $table->foreignId('referred_by')->nullable()->constrained('users'); // معرف کاربر

            $table->unsignedBigInteger('agent_id')->nullable(); // نماینده مرتبط

            $table->timestamp('last_login_at')->nullable(); // زمان آخرین ورود
            $table->rememberToken(); // توکن ماندگاری ورود

            $table->json('theme_preferences')->nullable(); // تنظیمات پوسته
            $table->json('dashboard_preferences')->nullable(); // تنظیمات پیشخوان

            $table->json('tags')->nullable(); // برچسب‌های کاربر

            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم

            $table->index(['mobile', 'deleted_at']);
            $table->index(['status_id', 'club_id']);
            $table->index(['province_id', 'city_id']);
            $table->index('gender');

            $table->index(['last_name', 'first_name']);
            $table->index('created_at');
        });

        Schema::create('club_user', function (Blueprint $table) {
            $table->id(); // شناسه عضویت
            $table->foreignId('user_id')->constrained()->onDelete('cascade'); // کاربر
            $table->foreignId('club_id')->constrained()->onDelete('cascade'); // باشگاه
            $table->timestamp('joined_at')->useCurrent(); // زمان عضویت
            $table->boolean('is_active')->default(true); // وضعیت عضویت

            $table->unique(['user_id', 'club_id']);
        });
    }

    public function down(): void {
        Schema::dropIfExists('club_user');
        Schema::dropIfExists('users');
    }
};
