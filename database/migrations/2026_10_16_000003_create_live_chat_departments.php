<?php

// ایجاد بخش‌های پشتیبانی چت زنده
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('live_chat_departments', function (Blueprint $table) {
            $table->id(); // شناسه بخش
            $table->string('name', 100); // نام بخش
            $table->string('slug')->unique(); // نامک بخش
            $table->string('description', 255)->nullable(); // توضیحات بخش
            $table->unsignedSmallInteger('sort_order')->default(0); // ترتیب نمایش
            $table->boolean('is_active')->default(true); // وضعیت فعالیت
            $table->timestamps(); // زمان ایجاد و ویرایش
        });

        Schema::create('live_chat_department_user', function (Blueprint $table) {
            $table->foreignId('department_id')->constrained('live_chat_departments')->cascadeOnDelete(); // بخش کاربر
            $table->foreignId('user_id')->constrained()->cascadeOnDelete(); // کاربر بخش
            $table->primary(['department_id', 'user_id']);
        });

        Schema::table('live_chat_conversations', function (Blueprint $table) {
            $table->foreignId('department_id')
                ->nullable()
                ->after('user_id')
                ->constrained('live_chat_departments')
                ->nullOnDelete(); // بخش گفت‌وگو
            $table->index(['department_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::table('live_chat_conversations', function (Blueprint $table) {
            $table->dropForeign(['department_id']);
            $table->dropIndex(['department_id', 'status']);
            $table->dropColumn('department_id');
        });

        Schema::dropIfExists('live_chat_department_user');
        Schema::dropIfExists('live_chat_departments');
    }
};
