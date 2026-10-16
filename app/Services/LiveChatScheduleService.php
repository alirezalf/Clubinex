<?php

namespace App\Services;

use App\Models\SystemSetting;
use Illuminate\Support\Carbon;

class LiveChatScheduleService
{
    public function isAvailableNow(): bool
    {
        if (! $this->hoursEnabled()) {
            return true;
        }

        $now = now(config('app.timezone'));

        foreach ($this->intervalsForDay($now->copy()->startOfDay()) as [$start, $end]) {
            if ($now->betweenIncluded($start, $end)) {
                return true;
            }
        }

        return false;
    }

    public function deadlineAfterMinutes(Carbon $startsAt, int $minutes): ?Carbon
    {
        if (! $this->hoursEnabled()) {
            return $startsAt->copy()->addMinutes($minutes);
        }

        if (! $this->hasAnyScheduledWork($startsAt)) {
            return null;
        }

        $remaining = max(1, $minutes);
        $cursor = $startsAt->copy();
        $timezone = $startsAt->getTimezone();

        for ($dayOffset = 0; $dayOffset < 3650; $dayOffset++) {
            foreach ($this->intervalsForDay($cursor->copy()->startOfDay()) as [$start, $end]) {
                if ($end->lessThanOrEqualTo($cursor)) {
                    continue;
                }

                $begin = $cursor->greaterThan($start) ? $cursor->copy() : $start;
                $availableMinutes = intdiv($end->getTimestamp() - $begin->getTimestamp(), 60);
                if ($availableMinutes <= 0) {
                    continue;
                }

                if ($remaining <= $availableMinutes) {
                    return $begin->addMinutes($remaining);
                }

                $remaining -= $availableMinutes;
            }

            $cursor = $cursor->copy()->startOfDay()->addDay()->setTimezone($timezone);
        }

        return null;
    }

    private function intervalsForDay(Carbon $day): array
    {
        if (! $this->hoursEnabled()) {
            return [[$day->copy(), $day->copy()->addDay()]];
        }

        $schedule = $this->schedule();
        $holidays = $this->holidaySchedules($schedule);
        $date = $day->toDateString();

        if (array_key_exists($date, $holidays)) {
            $intervals = $this->scheduleIntervals($holidays[$date], $day);
        } else {
            $todaySchedule = $this->weeklySchedule($schedule, $day);
            $intervals = $this->scheduleIntervals($todaySchedule, $day);
            $yesterday = $day->copy()->subDay();
            $yesterdaySchedule = $holidays[$yesterday->toDateString()] ?? $this->weeklySchedule($schedule, $yesterday);

            foreach ($this->scheduleIntervals($yesterdaySchedule, $yesterday) as [$start, $end]) {
                if ($end->greaterThan($day) && $start->lessThan($day->copy()->addDay())) {
                    $intervals[] = [$start, $end];
                }
            }
        }

        $dayEnd = $day->copy()->addDay();
        $intervals = array_values(array_filter(array_map(
            function (array $interval) use ($day, $dayEnd): ?array {
                [$start, $end] = $interval;
                $start = $start->greaterThan($day) ? $start : $day->copy();
                $end = $end->lessThan($dayEnd) ? $end : $dayEnd->copy();

                return $end->greaterThan($start) ? [$start, $end] : null;
            },
            $intervals
        )));

        usort($intervals, fn (array $left, array $right) => $left[0]->getTimestamp() <=> $right[0]->getTimestamp());

        $merged = [];
        foreach ($intervals as [$start, $end]) {
            $lastIndex = count($merged) - 1;
            if ($lastIndex >= 0 && $start->lessThanOrEqualTo($merged[$lastIndex][1])) {
                if ($end->greaterThan($merged[$lastIndex][1])) {
                    $merged[$lastIndex][1] = $end;
                }

                continue;
            }
            $merged[] = [$start, $end];
        }

        return $merged;
    }

    private function scheduleIntervals(mixed $entry, Carbon $day): array
    {
        if (! is_array($entry) || ! filter_var($entry['enabled'] ?? false, FILTER_VALIDATE_BOOLEAN)) {
            return [];
        }

        $start = $entry['start'] ?? null;
        $end = $entry['end'] ?? null;
        if (! is_string($start) || ! is_string($end)
            || ! preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $start)
            || ! preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $end)
        ) {
            return [];
        }

        $startAt = $day->copy()->setTimeFromTimeString($start);
        $endAt = $day->copy()->setTimeFromTimeString($end);

        if ($start === $end) {
            return [[$day->copy(), $day->copy()->addDay()]];
        }

        if ($start > $end) {
            $endAt->addDay();
        }

        return [[$startAt, $endAt]];
    }

    private function weeklySchedule(array $schedule, Carbon $day): ?array
    {
        if (isset($schedule['weekly']) && is_array($schedule['weekly'])) {
            return $schedule['weekly'][$day->dayOfWeek] ?? null;
        }

        $days = array_map(
            'intval',
            explode(',', (string) SystemSetting::getValue('live_chat', 'live_chat_available_days', '0,1,2,3,4,5,6'))
        );
        $start = (string) SystemSetting::getValue('live_chat', 'live_chat_start_time', '09:00');
        $end = (string) SystemSetting::getValue('live_chat', 'live_chat_end_time', '17:00');
        if (! preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $start)
            || ! preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $end)
        ) {
            return null;
        }

        return [
            'enabled' => in_array($day->dayOfWeek, $days, true),
            'start' => $start,
            'end' => $end,
        ];
    }

    private function holidaySchedules(array $schedule): array
    {
        $holidays = [];
        foreach (($schedule['holidays'] ?? []) as $holiday) {
            if (is_array($holiday) && ! empty($holiday['date'])) {
                $holidays[$holiday['date']] = $holiday;
            }
        }

        return $holidays;
    }

    private function hasAnyScheduledWork(Carbon $startsAt): bool
    {
        $schedule = $this->schedule();
        $firstDay = $startsAt->copy()->startOfDay();
        for ($dayOffset = 0; $dayOffset < 7; $dayOffset++) {
            $day = $firstDay->copy()->addDays($dayOffset);
            if ($this->scheduleIntervals($this->weeklySchedule($schedule, $day), $day)) {
                return true;
            }
        }

        $lastDate = $startsAt->copy()->addDays(3650)->toDateString();
        foreach ($this->holidaySchedules($schedule) as $date => $holiday) {
            if (! is_string($date) || $date < $startsAt->toDateString() || $date > $lastDate
                || ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
                continue;
            }

            $day = Carbon::parse($date, $startsAt->getTimezone());
            if ($this->scheduleIntervals($holiday, $day)) {
                return true;
            }
        }

        return false;
    }

    private function schedule(): array
    {
        $schedule = SystemSetting::getValue('live_chat', 'live_chat_schedule', []);
        if (is_string($schedule)) {
            $schedule = json_decode($schedule, true) ?: [];
        }

        return is_array($schedule) ? $schedule : [];
    }

    private function hoursEnabled(): bool
    {
        return filter_var(
            SystemSetting::getValue('live_chat', 'live_chat_hours_enabled', false),
            FILTER_VALIDATE_BOOLEAN
        );
    }
}
