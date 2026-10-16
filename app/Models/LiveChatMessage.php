<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LiveChatMessage extends Model
{
    protected $fillable = [
        'conversation_id',
        'user_id',
        'sender_type',
        'message',
        'attachment_path',
        'attachment_name',
        'attachment_mime',
        'attachment_size',
        'ip_address',
        'read_at',
        'is_internal',
    ];

    protected $hidden = ['attachment_path', 'ip_address'];

    protected function casts(): array
    {
        return [
            'read_at' => 'datetime',
            'is_internal' => 'boolean',
        ];
    }

    public function conversation(): BelongsTo
    {
        return $this->belongsTo(LiveChatConversation::class, 'conversation_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
