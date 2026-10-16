<?php

namespace App\Services;

use App\Events\LiveChatMessageSent;
use App\Models\LiveChatConversation;
use App\Models\LiveChatMessage;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;

class LiveChatMessageService
{
    public function send(
        LiveChatConversation $conversation,
        string $senderType,
        Request $request,
        ?string $text,
        ?UploadedFile $attachment = null,
        bool $isInternal = false
    ): LiveChatMessage {
        $path = $attachment?->store('live-chat/'.$conversation->id, 'local');

        $message = $conversation->messages()->create([
            'user_id' => $request->user()?->id,
            'sender_type' => $senderType,
            'message' => $text,
            'attachment_path' => $path,
            'attachment_name' => $attachment?->getClientOriginalName(),
            'attachment_mime' => $attachment?->getMimeType(),
            'attachment_size' => $attachment?->getSize(),
            'ip_address' => $request->ip(),
            'is_internal' => $isInternal,
        ]);

        $conversation->update(['last_message_at' => $message->created_at]);

        $message->load('user:id,first_name,last_name,avatar', 'conversation:id,public_id');
        if (! $isInternal) {
            try {
                broadcast(new LiveChatMessageSent($message));
            } catch (\Throwable $exception) {
                Log::warning('Live chat message was stored but realtime delivery failed.', [
                    'conversation_id' => $conversation->id,
                    'message_id' => $message->id,
                    'exception' => $exception->getMessage(),
                ]);
            }
        }

        return $message;
    }
}
