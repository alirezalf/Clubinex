<?php

namespace App\Events;

use App\Models\LiveChatMessage;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class LiveChatMessageSent implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public LiveChatMessage $chatMessage)
    {
        $this->chatMessage->loadMissing('user:id,first_name,last_name,avatar');
    }

    public function broadcastOn(): array
    {
        return [new PrivateChannel('live-chat.'.$this->chatMessage->conversation->public_id)];
    }

    public function broadcastAs(): string
    {
        return 'message.sent';
    }

    public function broadcastWith(): array
    {
        return [
            'message' => [
                'id' => $this->chatMessage->id,
                'sender_type' => $this->chatMessage->sender_type,
                'message' => $this->chatMessage->message,
                'attachment_name' => $this->chatMessage->attachment_name,
                'attachment_url' => $this->chatMessage->attachment_path
                    ? route('live-chat.attachments.show', $this->chatMessage)
                    : null,
                'attachment_mime' => $this->chatMessage->attachment_mime,
                'read_at' => $this->chatMessage->read_at?->toIso8601String(),
                'created_at' => $this->chatMessage->created_at->toIso8601String(),
                'user' => $this->chatMessage->user,
            ],
        ];
    }
}
