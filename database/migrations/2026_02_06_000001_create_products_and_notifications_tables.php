<?php

// ایجاد جدول محصولات، درخواست ثبت محصول و اعلان‌ها
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id(); // شناسه دسته
            $table->foreignId('parent_id')->nullable()->constrained('categories')->nullOnDelete(); // دسته والد
            $table->unsignedBigInteger('wp_id')->nullable()->index(); // شناسه وردپرس
            $table->string('title'); // نام دسته
            $table->string('slug')->unique(); // نامک دسته
            $table->string('icon')->nullable(); // آیکون دسته
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id(); // شناسه محصول
            $table->unsignedBigInteger('wp_id')->nullable()->index(); // شناسه وردپرس
            $table->foreignId('category_id')->nullable()->constrained('categories')->onDelete('set null'); // دسته محصول
            $table->string('title'); // نام محصول
            $table->string('model_name')->nullable(); // مدل محصول
            $table->string('brand')->nullable(); // برند محصول
            $table->text('description')->nullable(); // توضیحات محصول
            $table->string('image')->nullable(); // تصویر محصول
            $table->integer('points_value')->default(0); // امتیاز ثبت محصول
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم
        });

        Schema::create('product_serials', function (Blueprint $table) {
            $table->id(); // شناسه سریال
            $table->foreignId('product_id')->constrained('products')->onDelete('cascade'); // محصول مربوط
            $table->string('serial_code')->unique(); // کد سریال
            $table->boolean('is_used')->default(false); // وضعیت استفاده
            $table->foreignId('used_by')->nullable()->constrained('users'); // کاربر استفاده‌کننده
            $table->timestamp('used_at')->nullable(); // زمان استفاده
            $table->timestamps(); // زمان ایجاد و ویرایش
        });

        Schema::create('product_registrations', function (Blueprint $table) {
            $table->id(); // شناسه درخواست
            $table->foreignId('user_id')->constrained('users'); // کاربر درخواست‌دهنده

            $table->string('product_name'); // نام محصول
            $table->string('product_model'); // مدل محصول
            $table->string('product_brand')->nullable(); // برند محصول
            $table->string('serial_code'); // کد سریال
            $table->foreignId('category_id')->nullable()->constrained('categories'); // دسته محصول

            $table->string('product_image')->nullable(); // تصویر محصول
            $table->string('invoice_image')->nullable(); // تصویر فاکتور

            $table->enum('customer_type', ['owner', 'other'])->default('owner'); // نوع خریدار
            $table->string('customer_mobile')->nullable(); // موبایل خریدار

            $table->enum('seller_type', ['none', 'owner', 'other'])->default('none'); // نوع فروشنده
            $table->string('seller_mobile')->nullable(); // موبایل فروشنده

            $table->enum('introducer_type', ['none', 'owner', 'other'])->default('none'); // نوع معرف
            $table->string('introducer_mobile')->nullable(); // موبایل معرف

            $table->enum('warranty_status', ['no_guarantee', 'request_activation', 'already_active'])->default('request_activation'); // وضعیت ضمانت

            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending'); // وضعیت درخواست
            $table->text('admin_note')->nullable(); // یادداشت مدیر
            $table->foreignId('admin_id')->nullable()->constrained('users'); // مدیر رسیدگی‌کننده

            $table->timestamps(); // زمان ایجاد و ویرایش
        });

        Schema::create('notifications', function (Blueprint $table) {
            $table->uuid('id')->primary(); // شناسه اعلان
            $table->string('type'); // نوع اعلان
            $table->morphs('notifiable'); // دریافت‌کننده اعلان
            $table->text('data'); // محتوای اعلان
            $table->timestamp('read_at')->nullable(); // زمان خواندن
            $table->timestamps(); // زمان ایجاد و ویرایش
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('product_registrations');
        Schema::dropIfExists('product_serials');
        Schema::dropIfExists('products');
        Schema::dropIfExists('categories');
    }
};
