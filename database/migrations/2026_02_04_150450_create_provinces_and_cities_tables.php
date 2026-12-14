<?php

// ایجاد جدول استان‌ها و شهرها
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('provinces', function (Blueprint $table) {
            $table->id(); // شناسه استان
            $table->string('name'); // نام استان
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->timestamps(); // زمان ایجاد و ویرایش
        });

        Schema::create('cities', function (Blueprint $table) {
            $table->id(); // شناسه شهر
            $table->foreignId('province_id')->constrained('provinces')->onDelete('cascade'); // استان شهر
            $table->string('name'); // نام شهر
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->timestamps(); // زمان ایجاد و ویرایش
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cities');
        Schema::dropIfExists('provinces');
    }
};