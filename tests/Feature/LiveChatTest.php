<?php

use App\Http\Middleware\EnsureLiveChatEnabled;
use App\Models\LiveChatConversation;
use App\Models\LiveChatMessage;
use App\Models\SystemSetting;
use App\Http\Controllers\LiveChatController;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use App\Services\LiveChatScheduleService;
use App\Services\LiveChatSlaService;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

beforeEach(function () {
    config(['broadcasting.default' => 'log']);
    $this->withoutMiddleware(EnsureLiveChatEnabled::class);
    $this->withoutMiddleware(ThrottleRequests::class);
});

test('a guest can start a conversation, send messages, rate it, and start a new conversation', function () {
    $start = $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.24'])
        ->postJson(route('live-chat.conversations.start'), [
            'name' => 'مریم رضایی',
            'email' => 'maryam@example.com',
        ])
        ->assertCreated()
        ->assertJsonPath('conversation.status', 'open');

    $publicId = $start->json('conversation.public_id');
    $conversation = LiveChatConversation::where('public_id', $publicId)->firstOrFail();

    expect($conversation->ip_address)->toBe('203.0.113.24')
        ->and($conversation->user_id)->toBeNull()
        ->and($start->json('messages.0.sender_type'))->toBe('system');

    $this->postJson(route('live-chat.messages.store', $publicId), ['message' => 'سلام، راهنمایی می‌خواهم.'])
        ->assertCreated()
        ->assertJsonPath('message.message', 'سلام، راهنمایی می‌خواهم.');

    $this->getJson(route('live-chat.messages.index', $publicId))
        ->assertOk()
        ->assertJsonPath('messages.1.message', 'سلام، راهنمایی می‌خواهم.');

    $this->postJson(route('live-chat.conversations.close', $publicId), [
        'rating' => 4,
        'feedback' => 'پاسخ‌گویی خوب بود.',
    ])->assertOk();

    expect($conversation->refresh()->status)->toBe('closed')
        ->and($conversation->rating)->toBe(4)
        ->and($conversation->feedback)->toBe('پاسخ‌گویی خوب بود.');

    $newConversation = $this->postJson(route('live-chat.conversations.start'), [
        'name' => 'مریم رضایی',
        'email' => 'maryam@example.com',
    ])->assertCreated();

    expect($newConversation->json('conversation.public_id'))->not->toBe($publicId);
    expect(LiveChatConversation::where('user_id', null)->count())->toBe(2);
});

test('an authenticated customer can start a chat without re-entering their identity', function () {
    $user = User::factory()->create([
        'first_name' => 'رضا',
        'last_name' => 'محمدی',
    ]);

    $response = $this->actingAs($user)
        ->postJson(route('live-chat.conversations.start'))
        ->assertCreated()
        ->assertJsonPath('conversation.visitor_name', 'رضا محمدی');

    expect(LiveChatConversation::where('public_id', $response->json('conversation.public_id'))->value('user_id'))
        ->toBe($user->id);
});

test('read receipts are recorded in both directions', function () {
    $start = $this->postJson(route('live-chat.conversations.start'), ['name' => 'مهمان'])
        ->assertCreated();
    $publicId = $start->json('conversation.public_id');
    $guestMessage = $this->postJson(route('live-chat.messages.store', $publicId), ['message' => 'پیام مشتری'])
        ->assertCreated();
    $guestMessageId = $guestMessage->json('message.id');

    $role = Role::firstOrCreate(['name' => 'staff', 'guard_name' => 'web']);
    $role->givePermissionTo([
        Permission::findOrCreate('live_chat.view', 'web'),
        Permission::findOrCreate('live_chat.edit', 'web'),
    ]);
    $agent = User::factory()->create();
    $agent->assignRole($role);

    $this->actingAs($agent)
        ->getJson(route('admin.live-chat.messages', $publicId))
        ->assertOk();
    expect(LiveChatMessage::findOrFail($guestMessageId)->read_at)->not->toBeNull();

    auth()->guard()->logout();
    $this->getJson(route('live-chat.messages.index', $publicId))
        ->assertOk()
        ->assertJsonFragment(['id' => $guestMessageId])
        ->assertJsonPath('read_message_ids.0', $guestMessageId);

    $reply = $this->actingAs($agent)
        ->postJson(route('admin.live-chat.reply', $publicId), ['message' => 'پاسخ پشتیبان'])
        ->assertOk();
    $agentMessageId = $reply->json('message.id');

    auth()->guard()->logout();
    $this->getJson(route('live-chat.messages.index', $publicId))->assertOk();
    $this->actingAs($agent)
        ->getJson(route('admin.live-chat.messages', $publicId))
        ->assertOk()
        ->assertJsonFragment(['id' => $agentMessageId])
        ->assertJsonPath('read_message_ids.0', $agentMessageId);

    expect(LiveChatMessage::findOrFail($agentMessageId)->read_at)->not->toBeNull();
});

test('live chat follows per-day hours and holiday overrides', function () {
    config(['app.timezone' => 'UTC']);
    SystemSetting::setValue('live_chat', 'live_chat_hours_enabled', true);
    SystemSetting::setValue('live_chat', 'live_chat_schedule', [
        'weekly' => [
            5 => ['enabled' => true, 'start' => '09:00', 'end' => '13:00'],
            6 => ['enabled' => true, 'start' => '12:00', 'end' => '18:00'],
        ],
        'holidays' => [],
    ]);

    $controller = new LiveChatController();
    $method = new ReflectionMethod($controller, 'isAvailableNow');
    $method->setAccessible(true);

    $this->travelTo(Carbon::parse('2026-10-16 10:00:00', 'UTC'));
    expect($method->invoke($controller))->toBeTrue();

    $date = now('UTC')->toDateString();
    SystemSetting::setValue('live_chat', 'live_chat_schedule', [
        'weekly' => [
            5 => ['enabled' => true, 'start' => '09:00', 'end' => '13:00'],
            6 => ['enabled' => true, 'start' => '12:00', 'end' => '18:00'],
        ],
        'holidays' => [
            ['date' => $date, 'name' => 'تعطیلی رسمی', 'enabled' => false, 'start' => '09:00', 'end' => '17:00'],
        ],
    ]);
    expect($method->invoke($controller))->toBeFalse();

    SystemSetting::setValue('live_chat', 'live_chat_schedule', [
        'weekly' => [
            6 => ['enabled' => true, 'start' => '22:00', 'end' => '06:00'],
        ],
        'holidays' => [],
    ]);
    $this->travelTo(Carbon::parse('2026-10-18 02:00:00', 'UTC'));
    expect($method->invoke($controller))->toBeTrue();

    SystemSetting::setValue('live_chat', 'live_chat_schedule', [
        'weekly' => [
            6 => ['enabled' => true, 'start' => '22:00', 'end' => '06:00'],
        ],
        'holidays' => [
            ['date' => '2026-10-18', 'name' => 'تعطیلی رسمی', 'enabled' => false, 'start' => '09:00', 'end' => '17:00'],
        ],
    ]);
    expect($method->invoke($controller))->toBeFalse();
});

test('business-time SLA deadlines count overnight schedule minutes once', function () {
    config(['app.timezone' => 'UTC']);
    SystemSetting::setValue('live_chat', 'live_chat_hours_enabled', true);
    SystemSetting::setValue('live_chat', 'live_chat_schedule', [
        'weekly' => [
            6 => ['enabled' => true, 'start' => '22:00', 'end' => '06:00'],
            0 => ['enabled' => true, 'start' => '00:00', 'end' => '08:00'],
        ],
        'holidays' => [],
    ]);

    $deadline = app(LiveChatScheduleService::class)->deadlineAfterMinutes(
        Carbon::parse('2026-10-17 22:00:00', 'UTC'),
        600
    );

    expect($deadline?->toDateTimeString())->toBe('2026-10-18 08:00:00');
});

test('SLA deadlines pause when all configured work days are closed', function () {
    SystemSetting::setValue('live_chat', 'live_chat_hours_enabled', true);
    SystemSetting::setValue('live_chat', 'live_chat_schedule', [
        'weekly' => array_fill(0, 7, ['enabled' => false, 'start' => '09:00', 'end' => '17:00']),
        'holidays' => [],
    ]);

    $deadline = app(LiveChatScheduleService::class)->deadlineAfterMinutes(now(config('app.timezone')), 30);

    expect($deadline)->toBeNull();
});

test('SLA deadlines and status follow configured values and can be disabled', function () {
    SystemSetting::setValue('live_chat', 'live_chat_sla_enabled', true);
    SystemSetting::setValue('live_chat', 'live_chat_sla_business_hours_only', false);
    SystemSetting::setValue('live_chat', 'live_chat_sla_first_response_minutes', 10);
    SystemSetting::setValue('live_chat', 'live_chat_sla_resolution_hours', 2);
    SystemSetting::setValue('live_chat', 'live_chat_sla_warning_percent', 80);
    $conversation = LiveChatConversation::create([
        'public_id' => (string) Illuminate\Support\Str::uuid(),
        'visitor_name' => 'مخاطب SLA',
        'status' => 'open',
    ]);
    $startsAt = Carbon::parse('2026-10-17 10:00:00', config('app.timezone'));
    $sla = app(LiveChatSlaService::class);
    $sla->initialize($conversation, $startsAt);

    expect($conversation->refresh()->first_response_due_at?->toDateTimeString())->toBe('2026-10-17 10:10:00')
        ->and($conversation->resolution_due_at?->toDateTimeString())->toBe('2026-10-17 12:00:00');

    $this->travelTo($startsAt->copy()->addMinutes(8));
    expect(now(config('app.timezone'))->toDateTimeString())->toBe('2026-10-17 10:08:00')
        ->and($conversation->refresh()->first_response_warning_at?->toDateTimeString())->toBe('2026-10-17 10:08:00');
    expect($sla->metrics($conversation)['first_response_status'])->toBe('warning');
    $sla->recordFirstResponse($conversation);
    expect($conversation->refresh()->first_response_at)->not->toBeNull()
        ->and($sla->metrics($conversation)['first_response_status'])->toBe('met');

    SystemSetting::setValue('live_chat', 'live_chat_sla_enabled', false);
    expect($sla->metrics($conversation))->toBe(['enabled' => false]);
});

test('round-robin assignment cycles through eligible support agents', function () {
    $role = Role::firstOrCreate(['name' => 'staff', 'guard_name' => 'web']);
    $first = User::factory()->create();
    $second = User::factory()->create();
    $first->assignRole($role);
    $second->assignRole($role);
    SystemSetting::setValue('live_chat', 'live_chat_auto_assignment_enabled', true);
    SystemSetting::setValue('live_chat', 'live_chat_assignment_strategy', 'round_robin');

    $firstChat = $this->postJson(route('live-chat.conversations.start'), ['name' => 'اول'])->assertCreated();
    LiveChatConversation::where('public_id', $firstChat->json('conversation.public_id'))->update(['status' => 'closed']);
    $secondChat = $this->postJson(route('live-chat.conversations.start'), ['name' => 'دوم'])->assertCreated();
    $firstAssignedId = LiveChatConversation::where('public_id', $firstChat->json('conversation.public_id'))->value('assigned_to');
    $secondAssignedId = LiveChatConversation::where('public_id', $secondChat->json('conversation.public_id'))->value('assigned_to');

    expect($firstAssignedId)->toBe(min($first->id, $second->id))
        ->and($secondAssignedId)->toBe(max($first->id, $second->id));
});

test('internal notes stay private from public chat and staff without note permission', function () {
    $start = $this->postJson(route('live-chat.conversations.start'), ['name' => 'مهمان داخلی'])->assertCreated();
    $publicId = $start->json('conversation.public_id');
    $supportRole = Role::firstOrCreate(['name' => 'staff', 'guard_name' => 'web']);
    $supportRole->givePermissionTo([
        Permission::findOrCreate('live_chat.view', 'web'),
        Permission::findOrCreate('live_chat.edit', 'web'),
        Permission::findOrCreate('live_chat.internal_notes', 'web'),
    ]);
    $supportAgent = User::factory()->create();
    $supportAgent->assignRole($supportRole);
    SystemSetting::setValue('live_chat', 'live_chat_internal_notes_enabled', true);

    expect($supportAgent->can('live_chat.internal_notes'))->toBeTrue();
    $response = $this->actingAs($supportAgent)
        ->postJson(route('admin.live-chat.note', $publicId), ['message' => 'یادداشت محرمانه']);
    $response->assertOk()->assertJsonPath('message.is_internal', true);
    $internalMessage = LiveChatMessage::findOrFail($response->json('message.id'));
    $internalMessage->update([
        'attachment_path' => 'live-chat/private-note.txt',
        'attachment_name' => 'private-note.txt',
    ]);

    auth()->guard()->logout();
    $this->getJson(route('live-chat.messages.index', $publicId))
        ->assertOk()
        ->assertJsonMissing(['message' => 'یادداشت محرمانه']);
    $this->get(route('live-chat.attachments.show', $internalMessage))->assertNotFound();

    $observerRole = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
    $observerRole->givePermissionTo(Permission::findOrCreate('live_chat.view', 'web'));
    $observer = User::factory()->create();
    $observer->assignRole($observerRole);
    $this->actingAs($observer)
        ->postJson(route('admin.live-chat.note', $publicId), ['message' => 'نباید ثبت شود'])
        ->assertForbidden();
    $this->getJson(route('admin.live-chat.messages', $publicId))
        ->assertOk()
        ->assertJsonMissing(['message' => 'یادداشت محرمانه']);
});

test('a guest conversation cannot be accessed from another browser session', function () {
    $start = $this->postJson(route('live-chat.conversations.start'), ['name' => 'کاربر مهمان'])->assertCreated();
    $publicId = $start->json('conversation.public_id');

    $this->withSession(['live_chat_guest_key' => 'different-browser-session'])
        ->getJson(route('live-chat.messages.index', $publicId))
        ->assertForbidden();
});

test('chat attachments are unavailable to users outside the conversation', function () {
    $owner = User::factory()->create();
    $visitor = User::factory()->create();
    $conversation = LiveChatConversation::create([
        'public_id' => (string) Illuminate\Support\Str::uuid(),
        'user_id' => $owner->id,
        'visitor_name' => 'صاحب گفتگو',
        'status' => 'open',
    ]);
    $message = $conversation->messages()->create([
        'user_id' => $owner->id,
        'sender_type' => 'user',
        'message' => 'پیوست',
        'attachment_path' => 'live-chat/private.txt',
        'attachment_name' => 'private.txt',
        'attachment_mime' => 'text/plain',
        'attachment_size' => 7,
    ]);

    $this->actingAs($visitor)
        ->get(route('live-chat.attachments.show', $message))
        ->assertForbidden();
});

test('staff without chat view permission cannot access conversation attachments', function () {
    $role = Spatie\Permission\Models\Role::firstOrCreate(['name' => 'staff', 'guard_name' => 'web']);
    $staff = User::factory()->create();
    $staff->assignRole($role);
    $conversation = LiveChatConversation::create([
        'public_id' => (string) Illuminate\Support\Str::uuid(),
        'assigned_to' => $staff->id,
        'visitor_name' => 'مهمان',
        'status' => 'open',
    ]);
    $message = $conversation->messages()->create([
        'sender_type' => 'guest',
        'message' => 'پیوست',
        'attachment_path' => 'live-chat/private.txt',
        'attachment_name' => 'private.txt',
        'attachment_mime' => 'text/plain',
    ]);

    $this->actingAs($staff)
        ->get(route('live-chat.attachments.show', $message))
        ->assertForbidden();
});
