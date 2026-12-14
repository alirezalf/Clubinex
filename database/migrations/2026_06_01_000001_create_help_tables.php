<?php

// ایجاد جدول دسته‌بندی و مقاله‌های راهنما
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('help_categories', function (Blueprint $table) {
            $table->id(); // شناسه دسته
            $table->string('name'); // نام دسته
            $table->string('slug')->unique(); // نامک دسته
            $table->string('icon')->nullable(); // آیکون دسته
            $table->string('color')->default('text-blue-600'); // رنگ نوشته
            $table->string('bg')->default('bg-blue-100'); // رنگ پس‌زمینه
            $table->integer('sort_order')->default(0); // ترتیب نمایش
            $table->timestamps(); // زمان ایجاد و ویرایش
        });

        Schema::create('help_articles', function (Blueprint $table) {
            $table->id(); // شناسه مقاله
            $table->foreignId('help_category_id')->constrained()->cascadeOnDelete(); // دسته مقاله
            $table->string('title'); // عنوان مقاله
            $table->string('slug')->unique(); // نامک مقاله
            $table->text('content'); // محتوای مقاله
            $table->integer('sort_order')->default(0); // ترتیب نمایش
            $table->timestamps(); // زمان ایجاد و ویرایش
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('help_articles');
        Schema::dropIfExists('help_categories');
    }
};
