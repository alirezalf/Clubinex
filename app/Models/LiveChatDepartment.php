<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LiveChatDepartment extends Model
{
    protected $fillable = ['name', 'slug', 'description', 'sort_order', 'is_active'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function agents(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'live_chat_department_user', 'department_id', 'user_id');
    }

    public function conversations(): HasMany
    {
        return $this->hasMany(LiveChatConversation::class, 'department_id');
    }
}
