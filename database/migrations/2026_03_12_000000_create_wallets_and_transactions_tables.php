<?php

// ایجاد کیف پول، تراکنش‌ها و درخواست‌های برداشت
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
        Schema::create('wallets', function (Blueprint $table) {
            $table->id(); // شناسه کیف پول
            $table->foreignId('user_id')->constrained()->cascadeOnDelete(); // کاربر
            $table->decimal('balance', 15, 2)->default(0); // موجودی
            $table->timestamps(); // زمان ایجاد و ویرایش
        });

        Schema::create('wallet_transactions', function (Blueprint $table) {
            $table->id(); // شناسه تراکنش
            $table->foreignId('wallet_id')->constrained()->cascadeOnDelete(); // کیف پول
            $table->decimal('amount', 15, 2); // مبلغ
            $table->enum('type', ['deposit', 'withdrawal', 'purchase']); // نوع تراکنش
            $table->string('status')->default('pending'); // وضعیت تراکنش
            $table->string('reference_id')->nullable(); // شناسه پرداخت
            $table->string('description')->nullable(); // توضیحات تراکنش
            $table->timestamps(); // زمان ایجاد و ویرایش

            $table->index('type');
            $table->index('status');
            $table->index('created_at');
        });

         Schema::create('wallet_withdrawals', function (Blueprint $table) {
            $table->id(); // شناسه درخواست برداشت
            $table->foreignId('user_id')->constrained()->cascadeOnDelete(); // کاربر
            $table->foreignId('wallet_id')->constrained()->cascadeOnDelete(); // کیف پول
            $table->foreignId('wallet_transaction_id')
                ->nullable()
                ->constrained('wallet_transactions')
                ->nullOnDelete(); // تراکنش مرتبط
            $table->decimal('amount', 15, 2); // مبلغ برداشت
            $table->string('bank_name')->nullable(); // نام بانک
            $table->string('iban_number')->nullable(); // شماره شبا
            $table->string('card_number')->nullable(); // شماره کارت
            $table->string('account_holder')->nullable(); // صاحب حساب
            $table->string('status')->default('pending'); // وضعیت درخواست
            $table->text('admin_note')->nullable(); // یادداشت مدیر
            $table->timestamps(); // زمان ایجاد و ویرایش

            $table->index('status');
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('wallet_withdrawals');
        Schema::dropIfExists('wallet_transactions');
        Schema::dropIfExists('wallets');
    }
};
