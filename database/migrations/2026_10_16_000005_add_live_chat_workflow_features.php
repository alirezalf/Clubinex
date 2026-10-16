<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('live_chat_conversations', function (Blueprint $table) {
            $table->timestamp('first_response_at')->nullable();
            $table->timestamp('first_response_due_at')->nullable()->index();
            $table->timestamp('first_response_warning_at')->nullable();
            $table->timestamp('resolution_due_at')->nullable()->index();
            $table->timestamp('resolution_warning_at')->nullable();
        });

        Schema::table('live_chat_messages', function (Blueprint $table) {
            $table->boolean('is_internal')->default(false)->index();
        });
    }

    public function down(): void
    {
        Schema::table('live_chat_messages', function (Blueprint $table) {
            $table->dropColumn('is_internal');
        });

        Schema::table('live_chat_conversations', function (Blueprint $table) {
            $table->dropIndex(['first_response_due_at']);
            $table->dropIndex(['resolution_due_at']);
            $table->dropColumn([
                'first_response_at',
                'first_response_due_at',
                'first_response_warning_at',
                'resolution_due_at',
                'resolution_warning_at',
            ]);
        });
    }
};
