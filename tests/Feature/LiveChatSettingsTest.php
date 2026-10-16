<?php

use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

test('admin settings save JSON encoded weekly hours and quick access items', function () {
    $admin = User::factory()->create();
    $admin->assignRole(Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']));

    $schedule = [
        'weekly' => [
            6 => ['enabled' => true, 'start' => '10:00', 'end' => '14:00'],
            5 => ['enabled' => false, 'start' => '09:00', 'end' => '17:00'],
        ],
        'holidays' => [
            ['date' => '2026-10-17', 'name' => 'روز استثنا', 'enabled' => false, 'start' => '09:00', 'end' => '17:00'],
        ],
    ];

    $response = $this->actingAs($admin)->post(route('admin.settings.update'), [
        'live_chat_hours_enabled' => '1',
        'live_chat_schedule' => json_encode($schedule),
        'quick_access_items' => json_encode([
            'dashboard',
            'live-chat',
            'categories',
            'notification-history',
            'reports-advanced',
            'settings-theme',
            'settings-quick-access',
        ]),
    ]);

    $response->assertRedirect();
    expect(SystemSetting::getValue('live_chat', 'live_chat_schedule'))->toEqual($schedule)
        ->and(SystemSetting::getValue('theme', 'quick_access_items'))->toEqual([
            'dashboard',
            'live-chat',
            'categories',
            'notification-history',
            'reports-advanced',
            'settings-theme',
            'settings-quick-access',
        ])
        ->and(SystemSetting::getValue('live_chat', 'live_chat_hours_enabled'))->toBe('1');
});

test('admin settings save configurable SLA, assignment, internal-note, and reply options', function () {
    $admin = User::factory()->create();
    $admin->assignRole(Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']));
    $savedReplies = [
        ['title' => 'ساعات کاری', 'message' => 'در ساعات کاری پاسخ‌گو هستیم.'],
    ];

    $this->actingAs($admin)->post(route('admin.settings.update'), [
        'live_chat_sla_enabled' => '1',
        'live_chat_sla_business_hours_only' => '0',
        'live_chat_sla_first_response_minutes' => '15',
        'live_chat_sla_resolution_hours' => '48',
        'live_chat_sla_warning_percent' => '75',
        'live_chat_auto_assignment_enabled' => '1',
        'live_chat_assignment_strategy' => 'round_robin',
        'live_chat_internal_notes_enabled' => '0',
        'live_chat_saved_replies' => json_encode($savedReplies),
    ])->assertRedirect();

    expect(SystemSetting::getValue('live_chat', 'live_chat_sla_first_response_minutes'))->toBe('15')
        ->and(SystemSetting::getValue('live_chat', 'live_chat_assignment_strategy'))->toBe('round_robin')
        ->and(SystemSetting::getValue('live_chat', 'live_chat_internal_notes_enabled'))->toBe('0')
        ->and(SystemSetting::getValue('live_chat', 'live_chat_saved_replies'))->toEqual($savedReplies);
});
