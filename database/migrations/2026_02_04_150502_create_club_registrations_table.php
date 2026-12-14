<?php
// ایجاد جدول درخواست عضویت در باشگاه
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('club_registrations', function (Blueprint $table) {
            $table->id(); // شناسه درخواست
            $table->foreignId('user_id')->constrained('users'); // کاربر درخواست‌دهنده
            $table->foreignId('club_id')->constrained('clubs'); // باشگاه درخواستی
            $table->timestamp('requested_at')->useCurrent(); // زمان درخواست
            $table->timestamp('approved_at')->nullable(); // زمان تأیید
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending'); // وضعیت درخواست
            $table->foreignId('approved_by')->nullable()->constrained('users'); // مدیر تأییدکننده
            $table->text('notes')->nullable(); // یادداشت مدیر
            $table->timestamps(); // زمان ایجاد و ویرایش
            $table->softDeletes(); // زمان حذف نرم
            
            $table->unique(['user_id', 'club_id', 'status']);
            $table->index(['status', 'requested_at']);
            $table->index(['user_id', 'approved_at']);
            $table->index('approved_by');
        });
    }

    public function down(): void {
        Schema::dropIfExists('club_registrations');
    }
};