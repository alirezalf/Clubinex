<?php

// ایجاد جدول‌های ذخیره‌سازی موقت برنامه
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cache', function (Blueprint $table) {
            $table->string('key')->primary(); // کلید داده
            $table->mediumText('value'); // مقدار داده
            $table->integer('expiration')->index(); // زمان انقضا
        });

        Schema::create('cache_locks', function (Blueprint $table) {
            $table->string('key')->primary(); // کلید قفل
            $table->string('owner'); // مالک قفل
            $table->integer('expiration')->index(); // زمان انقضای قفل
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cache');
        Schema::dropIfExists('cache_locks');
    }
};