<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class LiveChatConversation extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'public_id',
        'user_id',
        'department_id',
        'assigned_to',
        'visitor_name',
        'visitor_email',
        'guest_key_hash',
        'ip_address',
        'user_agent',
        'status',
        'rating',
        'feedback',
        'rated_at',
        'last_message_at',
        'closed_at',
        'first_response_at',
        'first_response_due_at',
        'first_response_warning_at',
        'resolution_due_at',
        'resolution_warning_at',
    ];

    protected $hidden = ['guest_key_hash'];

    protected function casts(): array
    {
        return [
            'rated_at' => 'datetime',
            'last_message_at' => 'datetime',
            'closed_at' => 'datetime',
            'first_response_at' => 'datetime',
            'first_response_due_at' => 'datetime',
            'first_response_warning_at' => 'datetime',
            'resolution_due_at' => 'datetime',
            'resolution_warning_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(LiveChatDepartment::class, 'department_id');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(LiveChatMessage::class, 'conversation_id');
    }

    public function ticket(): HasOne
    {
        return $this->hasOne(Ticket::class);
    }
}
