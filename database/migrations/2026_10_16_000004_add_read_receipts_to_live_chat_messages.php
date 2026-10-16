<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('live_chat_messages', function (Blueprint $table) {
            $table->timestamp('read_at')->nullable()->after('ip_address');
            $table->index(['conversation_id', 'sender_type', 'read_at']);
        });
    }

    public function down(): void
    {
        Schema::table('live_chat_messages', function (Blueprint $table) {
            $table->dropIndex(['conversation_id', 'sender_type', 'read_at']);
            $table->dropColumn('read_at');
        });
    }
};
