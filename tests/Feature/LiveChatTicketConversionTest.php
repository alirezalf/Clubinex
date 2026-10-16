<?php

use App\Http\Middleware\EnsureLiveChatEnabled;
use App\Models\LiveChatConversation;
use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

uses(RefreshDatabase::class);

test('a support agent can convert a guest conversation to one ticket with its transcript', function () {
    $role = Role::firstOrCreate(['name' => 'staff', 'guard_name' => 'web']);
    $role->givePermissionTo([
        Permission::findOrCreate('live_chat.view', 'web'),
        Permission::findOrCreate('live_chat.create', 'web'),
    ]);
    $agent = User::factory()->create();
    $agent->assignRole($role);
    $conversation = LiveChatConversation::create([
        'public_id' => (string) Str::uuid(),
        'visitor_name' => 'مریم رضایی',
        'visitor_email' => 'maryam@example.com',
        'status' => 'closed',
    ]);
    $conversation->messages()->create([
        'sender_type' => 'guest',
        'message' => 'برای سفارش کمک می‌خواهم.',
    ]);
    $conversation->messages()->create([
        'sender_type' => 'agent',
        'message' => 'حتماً بررسی می‌کنم.',
        'user_id' => $agent->id,
        'attachment_name' => 'invoice.pdf',
    ]);
    $conversation->messages()->create([
        'sender_type' => 'agent',
        'message' => 'یادداشت فقط برای تیم',
        'user_id' => $agent->id,
        'is_internal' => true,
    ]);

    $this->withoutMiddleware(EnsureLiveChatEnabled::class)
        ->actingAs($agent)
        ->post(route('admin.live-chat.ticket', $conversation->public_id))
        ->assertRedirect();

    $ticket = Ticket::where('live_chat_conversation_id', $conversation->id)->firstOrFail();
    $message = TicketMessage::where('ticket_id', $ticket->id)->firstOrFail();

    expect($ticket->user_id)->toBeNull()
        ->and($ticket->requester_name)->toBe('مریم رضایی')
        ->and($ticket->requester_email)->toBe('maryam@example.com')
        ->and($message->message)->toContain('برای سفارش کمک می‌خواهم.')
        ->and($message->message)->toContain('invoice.pdf')
        ->and($message->message)->not->toContain('یادداشت فقط برای تیم');

    $this->post(route('admin.live-chat.ticket', $conversation->public_id))
        ->assertRedirect(route('admin.tickets.show', $ticket->id));

    expect(Ticket::where('live_chat_conversation_id', $conversation->id)->count())->toBe(1);
});
