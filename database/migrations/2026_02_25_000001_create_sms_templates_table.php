<?php

// ایجاد قالب‌های پیامک و اتصال آن‌ها به قالب اعلان
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('sms_templates', function (Blueprint $table) {
            $table->id(); // شناسه قالب
            $table->string('name'); // نام قالب
            $table->text('content')->nullable(); // متن قالب
            $table->string('provider_template_id')->nullable(); // شناسه قالب سرویس
            $table->timestamps(); // زمان ایجاد و ویرایش
        });

        Schema::table('notification_templates', function (Blueprint $table) {
            if (Schema::hasColumn('notification_templates', 'sms_template_id')) {
                $table->dropColumn('sms_template_id');
            }
        });

        Schema::table('notification_templates', function (Blueprint $table) {
            $table->foreignId('sms_template_id')->nullable()->constrained('sms_templates')->nullOnDelete(); // قالب پیامک
        });
    }

    public function down()
    {
        Schema::table('notification_templates', function (Blueprint $table) {
            $table->dropForeign(['sms_template_id']);
            $table->dropColumn('sms_template_id');
        });

        Schema::dropIfExists('sms_templates');
    }
};
