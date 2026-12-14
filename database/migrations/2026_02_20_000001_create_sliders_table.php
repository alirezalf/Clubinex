<?php

// ایجاد جدول اسلایدرها و اسلایدها
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sliders', function (Blueprint $table) {
            $table->id(); // شناسه اسلایدر
            $table->string('title'); // عنوان اسلایدر
            $table->string('location_key')->unique(); // محل نمایش
            $table->string('height_class')->default('h-64'); // ارتفاع اسلایدر
            $table->string('border_radius')->default('rounded-2xl'); // گردی گوشه‌ها
            $table->integer('interval')->default(5000); // فاصله جابه‌جایی
            $table->string('effect')->default('fade'); // جلوه جابه‌جایی
            $table->integer('slides_per_view')->default(1); // تعداد اسلایدهای نمایان
            $table->boolean('loop')->default(true); // تکرار اسلایدها
            $table->string('direction')->default('ltr'); // جهت نمایش
            $table->string('border_width')->default('0'); // ضخامت کادر
            $table->string('border_color')->default('#000000'); // رنگ کادر
            $table->integer('gap')->default(0); // فاصله اسلایدها
            $table->string('gap_color')->nullable(); // رنگ فاصله
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->timestamps(); // زمان ایجاد و ویرایش
        });

        Schema::create('slides', function (Blueprint $table) {
            $table->id(); // شناسه اسلاید
            $table->foreignId('slider_id')->constrained('sliders')->onDelete('cascade'); // اسلایدر مربوط
            $table->string('image_path')->nullable(); // مسیر تصویر
            $table->string('bg_color')->nullable(); // رنگ پس‌زمینه
            $table->string('bg_text')->nullable(); // نوشته پس‌زمینه
            $table->string('title')->nullable(); // عنوان اسلاید
            $table->text('description')->nullable(); // توضیحات اسلاید
            $table->string('button_text')->nullable(); // متن دکمه
            $table->string('button_link')->nullable(); // پیوند دکمه
            $table->string('content_position')->default('center-center'); // جایگاه محتوا
            $table->string('btn_relative_pos')->default('below'); // جایگاه دکمه
            $table->string('btn_pos_type')->default('relative'); // نوع جایگاه دکمه
            $table->string('btn_custom_pos')->nullable(); // جایگاه سفارشی دکمه
            $table->string('text_color')->default('text-white'); // رنگ نوشته
            $table->string('text_size')->default('text-3xl'); // اندازه نوشته
            $table->string('desc_color')->nullable(); // رنگ توضیحات
            $table->string('desc_size')->default('text-base'); // اندازه توضیحات
            $table->integer('gap_y')->default(10); // فاصله عمودی محتوا
            $table->string('button_color')->default('#ffffff'); // رنگ متن دکمه
            $table->string('button_bg_color')->default('#0284c7'); // رنگ پس‌زمینه دکمه
            $table->string('button_size')->default('md'); // اندازه دکمه
            $table->string('anim_speed')->default('normal'); // سرعت انیمیشن
            $table->string('text_anim_in')->default('fade-in-up'); // انیمیشن ورود نوشته
            $table->string('text_anim_out')->default('fade-out'); // انیمیشن خروج نوشته
            $table->string('btn_anim_in')->default('fade-in-up'); // انیمیشن ورود دکمه
            $table->string('btn_anim_out')->default('fade-out'); // انیمیشن خروج دکمه
            $table->string('text_position')->nullable(); // جایگاه قدیمی نوشته
            $table->string('animation_type')->nullable(); // نوع انیمیشن قدیمی
            $table->integer('order')->default(0); // ترتیب نمایش
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->timestamps(); // زمان ایجاد و ویرایش
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('slides');
        Schema::dropIfExists('sliders');
    }
};
