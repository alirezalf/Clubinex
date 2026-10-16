<?php

use App\Models\LiveChatConversation;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('live-chat.{publicId}', function (?User $user, string $publicId): bool {
    $moduleEnabled = filter_var(
        SystemSetting::getValue('modules', 'enable_live_chat', false),
        FILTER_VALIDATE_BOOLEAN
    );
    $chatEnabled = filter_var(
        SystemSetting::getValue('live_chat', 'live_chat_enabled', true),
        FILTER_VALIDATE_BOOLEAN
    );
    if (! $moduleEnabled || ! $chatEnabled) {
        return false;
    }

    $conversation = LiveChatConversation::where('public_id', $publicId)->first();

    if (! $conversation) {
        return false;
    }

    if ($user) {
        if ($conversation->user_id === $user->id) {
            return true;
        }

        if (
            ! $user->can('live_chat.view')
            || ! $user->hasRole(['super-admin', 'admin', 'staff'])
        ) {
            return false;
        }

        $configuredAgents = SystemSetting::getValue('support', 'support_agents', []);
        if (is_string($configuredAgents)) {
            $configuredAgents = json_decode($configuredAgents, true);
        }
        $isAssignedAgent = $conversation->assigned_to === $user->id || $conversation->assigned_to === null;
        $departmentModuleEnabled = filter_var(
            SystemSetting::getValue('modules', 'enable_live_chat_departments', false),
            FILTER_VALIDATE_BOOLEAN
        );
        $isInDepartment = ! $departmentModuleEnabled
            || $conversation->assigned_to === $user->id
            || $conversation->department_id === null
            || ($conversation->department_id !== null && $user->liveChatDepartments()->whereKey($conversation->department_id)->exists());

        return $isAssignedAgent
            && $isInDepartment
            && (! is_array($configuredAgents) || count($configuredAgents) === 0
                || in_array($user->id, array_map('intval', $configuredAgents), true));
    }

    $guestKey = request()->session()->get('live_chat_guest_key');

    return $guestKey
        && $conversation->guest_key_hash
        && hash_equals($conversation->guest_key_hash, hash('sha256', $guestKey));
});
