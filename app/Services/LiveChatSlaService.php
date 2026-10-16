<?php

namespace App\Services;

use App\Models\LiveChatConversation;
use App\Models\SystemSetting;
use Illuminate\Support\Carbon;

class LiveChatSlaService
{
    public function initialize(LiveChatConversation $conversation, ?Carbon $startsAt = null): void
    {
        $startsAt ??= now(config('app.timezone'));
        $deadlines = $this->deadlines($startsAt);
        $conversation->update($deadlines);
    }

    public function recordFirstResponse(LiveChatConversation $conversation): void
    {
        if (! $this->enabled() || $conversation->first_response_at) {
            return;
        }

        $conversation->update(['first_response_at' => now(config('app.timezone'))]);
    }

    public function resetResolutionDeadline(LiveChatConversation $conversation): void
    {
        $deadlines = $this->deadlines(now(config('app.timezone')));
        $conversation->update([
            'resolution_due_at' => $deadlines['resolution_due_at'],
            'resolution_warning_at' => $deadlines['resolution_warning_at'],
        ]);
    }

    public function metrics(LiveChatConversation $conversation): array
    {
        $enabled = $this->enabled();
        if (! $enabled) {
            return ['enabled' => false];
        }

        if ($conversation->status === 'open'
            && ! $conversation->first_response_at
            && ! $conversation->first_response_due_at
            && ! $conversation->resolution_due_at
        ) {
            $this->initialize($conversation, $conversation->created_at);
        }

        $now = now(config('app.timezone'));
        $firstResponseStatus = $this->statusFor(
            $conversation->first_response_due_at,
            $conversation->first_response_warning_at,
            $conversation->first_response_at,
            $now,
            $conversation->status === 'closed'
        );
        $resolutionStatus = $this->statusFor(
            $conversation->resolution_due_at,
            $conversation->resolution_warning_at,
            null,
            $now
        );
        if ($conversation->status === 'closed') {
            if (! $conversation->resolution_due_at) {
                $resolutionStatus = 'paused';
            } elseif ($conversation->closed_at
                && $conversation->closed_at->lessThanOrEqualTo($conversation->resolution_due_at)
            ) {
                $resolutionStatus = 'met';
            } else {
                $resolutionStatus = 'overdue';
            }
        }

        return [
            'enabled' => true,
            'first_response_status' => $firstResponseStatus,
            'resolution_status' => $resolutionStatus,
            'first_response_due_at' => $conversation->first_response_due_at?->toIso8601String(),
            'first_response_at' => $conversation->first_response_at?->toIso8601String(),
            'resolution_due_at' => $conversation->resolution_due_at?->toIso8601String(),
        ];
    }

    public function enabled(): bool
    {
        return filter_var(SystemSetting::getValue('live_chat', 'live_chat_sla_enabled', true), FILTER_VALIDATE_BOOLEAN);
    }

    private function deadlines(Carbon $startsAt): array
    {
        if (! $this->enabled()) {
            return [
                'first_response_due_at' => null,
                'first_response_warning_at' => null,
                'resolution_due_at' => null,
                'resolution_warning_at' => null,
            ];
        }

        $businessHoursOnly = filter_var(
            SystemSetting::getValue('live_chat', 'live_chat_sla_business_hours_only', true),
            FILTER_VALIDATE_BOOLEAN
        );
        $firstResponseMinutes = max(1, min(10080, (int) SystemSetting::getValue('live_chat', 'live_chat_sla_first_response_minutes', 10)));
        $resolutionMinutes = max(60, min(43200, (int) SystemSetting::getValue('live_chat', 'live_chat_sla_resolution_hours', 24) * 60));
        $warningPercent = max(25, min(95, (int) SystemSetting::getValue('live_chat', 'live_chat_sla_warning_percent', 80)));
        $schedule = app(LiveChatScheduleService::class);

        $firstResponseDueAt = $businessHoursOnly
            ? $schedule->deadlineAfterMinutes($startsAt, $firstResponseMinutes)
            : $startsAt->copy()->addMinutes($firstResponseMinutes);
        $firstResponseWarningAt = $businessHoursOnly
            ? $schedule->deadlineAfterMinutes($startsAt, (int) ceil($firstResponseMinutes * $warningPercent / 100))
            : $startsAt->copy()->addMinutes((int) ceil($firstResponseMinutes * $warningPercent / 100));
        $resolutionDueAt = $businessHoursOnly
            ? $schedule->deadlineAfterMinutes($startsAt, $resolutionMinutes)
            : $startsAt->copy()->addMinutes($resolutionMinutes);
        $resolutionWarningAt = $businessHoursOnly
            ? $schedule->deadlineAfterMinutes($startsAt, (int) ceil($resolutionMinutes * $warningPercent / 100))
            : $startsAt->copy()->addMinutes((int) ceil($resolutionMinutes * $warningPercent / 100));

        return [
            'first_response_due_at' => $firstResponseDueAt,
            'first_response_warning_at' => $firstResponseWarningAt,
            'resolution_due_at' => $resolutionDueAt,
            'resolution_warning_at' => $resolutionWarningAt,
        ];
    }

    private function statusFor(mixed $dueAt, mixed $warningAt, mixed $completedAt, Carbon $now, bool $closedWithoutCompletion = false): string
    {
        if ($completedAt) {
            return 'met';
        }
        if ($closedWithoutCompletion) {
            return 'unanswered';
        }
        if (! $dueAt) {
            return 'paused';
        }
        if ($now->greaterThanOrEqualTo($dueAt)) {
            return 'overdue';
        }
        if ($warningAt && $now->greaterThanOrEqualTo($warningAt)) {
            return 'warning';
        }

        return 'on_track';
    }
}
