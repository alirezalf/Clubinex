<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\LiveChatConversation;
use App\Models\LiveChatDepartment;
use App\Models\LiveChatMessage;
use App\Models\SystemSetting;
use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\User;
use App\Services\LiveChatMessageService;
use App\Services\LiveChatSlaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LiveChatController extends Controller
{
    public function index(Request $request, LiveChatSlaService $sla): Response
    {
        $status = $request->string('status', 'open')->toString();
        $search = trim($request->string('search')->toString());
        $filters = $request->validate([
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
            'department_id' => ['nullable', 'integer'],
        ]);
        $query = $this->visibleConversations()
            ->with(['user:id,first_name,last_name,mobile', 'assignedTo:id,first_name,last_name,avatar', 'department:id,name'])
            ->withCount(['messages' => fn ($messages) => $messages->where('is_internal', false)])
            ->latest('last_message_at');

        if ($status !== 'all') {
            $query->where('status', $status === 'closed' ? 'closed' : 'open');
        }

        if ($search !== '') {
            $query->where(function ($builder) use ($search) {
                $builder->where('visitor_name', 'like', "%{$search}%")
                    ->orWhere('visitor_email', 'like', "%{$search}%")
                    ->orWhere('ip_address', 'like', "%{$search}%")
                    ->orWhere('public_id', 'like', "%{$search}%");
            });
        }

        if (! empty($filters['from'])) {
            $query->whereDate('created_at', '>=', $filters['from']);
        }
        if (! empty($filters['to'])) {
            $query->whereDate('created_at', '<=', $filters['to']);
        }
        if (! empty($filters['department_id'])) {
            $query->where('department_id', $filters['department_id']);
        }

        return Inertia::render('Admin/LiveChat/Index', [
            'conversations' => $query->paginate(20)->withQueryString()->through(fn (LiveChatConversation $conversation) => [
                'id' => $conversation->id,
                'public_id' => $conversation->public_id,
                'visitor_name' => $conversation->visitor_name,
                'visitor_email' => $conversation->visitor_email,
                'ip_address' => $conversation->ip_address,
                'status' => $conversation->status,
                'messages_count' => $conversation->messages_count,
                'last_message_at' => $conversation->last_message_at?->toIso8601String(),
                'assigned_to' => $conversation->assigned_to,
                'assigned_agent' => $conversation->assignedTo,
                'department' => $conversation->department,
                'user' => $conversation->user,
                'sla' => $sla->metrics($conversation),
            ]),
            'filters' => [
                'status' => $status,
                'search' => $search,
                'from' => $filters['from'] ?? '',
                'to' => $filters['to'] ?? '',
                'department_id' => $filters['department_id'] ?? '',
            ],
            'departments' => $this->departments()->map(fn (LiveChatDepartment $department) => [
                'id' => $department->id,
                'name' => $department->name,
                'agent_ids' => $department->agents()->pluck('users.id'),
            ]),
            'agents' => $this->agents()->map(fn (User $agent) => [
                'id' => $agent->id,
                'name' => trim($agent->first_name.' '.$agent->last_name) ?: $agent->email,
            ]),
            'counts' => [
                'open' => $this->visibleConversations()->where('status', 'open')->count(),
                'closed' => $this->visibleConversations()->where('status', 'closed')->count(),
            ],
        ]);
    }

    public function show(Request $request, string $publicId, LiveChatSlaService $sla): Response
    {
        $canInternalNotes = $this->canUseInternalNotes($request);
        $conversation = $this->visibleConversations()
            ->with([
                'user:id,first_name,last_name,mobile,email',
                'assignedTo:id,first_name,last_name,avatar',
                'department:id,name',
                'messages.user:id,first_name,last_name,avatar',
                'ticket:id,live_chat_conversation_id',
            ])
            ->where('public_id', $publicId)
            ->firstOrFail();
        $conversation->messages()
            ->whereIn('sender_type', ['guest', 'user'])
            ->where('is_internal', false)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);
        $conversation->load('messages.user:id,first_name,last_name,avatar');

        return Inertia::render('Admin/LiveChat/Show', [
            'conversation' => $this->conversationPayload($conversation, $sla),
            'messages' => $conversation->messages
                ->filter(fn ($message) => $canInternalNotes || ! $message->is_internal)
                ->sortBy('id')
                ->map(fn ($message) => [
                    'id' => $message->id,
                    'sender_type' => $message->sender_type,
                    'message' => $message->message,
                    'attachment_name' => $message->attachment_name,
                    'attachment_url' => $message->attachment_path ? route('live-chat.attachments.show', $message) : null,
                    'attachment_mime' => $message->attachment_mime,
                    'read_at' => $message->read_at?->toIso8601String(),
                    'created_at' => $message->created_at->toIso8601String(),
                    'is_internal' => (bool) $message->is_internal,
                    'user' => $message->user,
                ])->values(),
            'agents' => $this->agents()->map(fn (User $agent) => [
                'id' => $agent->id,
                'name' => trim($agent->first_name.' '.$agent->last_name) ?: $agent->email,
            ]),
            'departments' => $this->departments()->map(fn (LiveChatDepartment $department) => [
                'id' => $department->id,
                'name' => $department->name,
                'agent_ids' => $department->agents()->pluck('users.id'),
            ]),
            'maxFileSizeMb' => (int) SystemSetting::getValue('live_chat', 'live_chat_max_file_size_mb', 10),
            'allowedExtensions' => $this->allowedExtensions(),
            'canInternalNotes' => $canInternalNotes,
            'savedReplies' => $this->savedReplies(),
        ]);
    }

    public function createTicket(Request $request, string $publicId): RedirectResponse
    {
        $ticket = DB::transaction(function () use ($request, $publicId): Ticket {
            $conversation = $this->visibleConversations()
                ->where('public_id', $publicId)
                ->lockForUpdate()
                ->firstOrFail();

            if ($conversation->ticket) {
                return $conversation->ticket;
            }

            $ticket = Ticket::create([
                'user_id' => $conversation->user_id,
                'assigned_to' => $conversation->assigned_to,
                'subject' => 'گفتگوی زنده: '.\Illuminate\Support\Str::limit($conversation->visitor_name, 180),
                'department' => $conversation->department?->name ?? 'support',
                'priority' => 'medium',
                'status' => 'open',
                'requester_name' => $conversation->visitor_name,
                'requester_email' => $conversation->visitor_email,
                'live_chat_conversation_id' => $conversation->id,
            ]);

            $senderNames = [
                'guest' => 'بازدیدکننده',
                'user' => 'کاربر',
                'agent' => 'پشتیبان',
                'system' => 'سیستم',
            ];
            $transcript = $conversation->messages()
                ->where('is_internal', false)
                ->orderBy('id')
                ->get()
                ->map(function ($message) use ($senderNames): string {
                    $lines = [
                        '['.$message->created_at->format('Y-m-d H:i').'] '.($senderNames[$message->sender_type] ?? $message->sender_type),
                    ];
                    if ($message->message) {
                        $lines[] = $message->message;
                    }
                    if ($message->attachment_name) {
                        $lines[] = '[پیوست: '.$message->attachment_name.']';
                    }

                    return implode("\n", $lines);
                })
                ->implode("\n\n");

            TicketMessage::create([
                'ticket_id' => $ticket->id,
                'user_id' => $request->user()->id,
                'message' => "این تیکت از گفتگوی زنده ایجاد شده است.\nشناسه گفتگو: {$conversation->public_id}\n\n{$transcript}",
            ]);

            return $ticket;
        });

        return redirect()
            ->route('admin.tickets.show', $ticket->id)
            ->with('message', 'تیکت با سابقهٔ گفتگو ایجاد شد.');
    }

    public function messages(Request $request, string $publicId, LiveChatSlaService $sla): JsonResponse
    {
        $conversation = $this->visibleConversations()->where('public_id', $publicId)->firstOrFail();
        $conversation->load('assignedTo:id,first_name,last_name,avatar');
        $conversation->messages()
            ->whereIn('sender_type', ['guest', 'user'])
            ->where('is_internal', false)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);
        $afterId = max(0, (int) $request->query('after', 0));

        return response()->json([
            'messages' => $conversation->messages()
                ->where('id', '>', $afterId)
                ->when(! $this->canUseInternalNotes($request), fn ($messages) => $messages->where('is_internal', false))
                ->with('user:id,first_name,last_name,avatar')
                ->orderBy('id')
                ->limit(100)
                ->get()
                ->map(fn ($message) => [
                    'id' => $message->id,
                    'sender_type' => $message->sender_type,
                    'message' => $message->message,
                    'attachment_name' => $message->attachment_name,
                    'attachment_url' => $message->attachment_path ? route('live-chat.attachments.show', $message) : null,
                    'attachment_mime' => $message->attachment_mime,
                    'read_at' => $message->read_at?->toIso8601String(),
                    'created_at' => $message->created_at->toIso8601String(),
                    'is_internal' => (bool) $message->is_internal,
                    'user' => $message->user,
                ]),
            'read_message_ids' => $conversation->messages()
                ->where('sender_type', 'agent')
                ->where('is_internal', false)
                ->where('user_id', $request->user()->id)
                ->whereNotNull('read_at')
                ->pluck('id'),
            'status' => $conversation->status,
            'rating' => $conversation->rating,
            'feedback' => $conversation->feedback,
            'rated_at' => $conversation->rated_at?->toIso8601String(),
            'department_id' => $conversation->department_id,
            'assigned_agent' => $this->assignedAgentPayload($conversation->assignedTo),
            'sla' => $sla->metrics($conversation),
        ]);
    }

    public function reply(Request $request, string $publicId, LiveChatMessageService $messages, LiveChatSlaService $sla): JsonResponse
    {
        $conversation = $this->visibleConversations()->where('public_id', $publicId)->firstOrFail();
        abort_if($conversation->status !== 'open', 409, 'این گفتگو بسته شده است.');
        $validated = $request->validate([
            'message' => ['nullable', 'string', 'max:5000', 'required_without:attachment'],
            'attachment' => [
                'nullable',
                'file',
                'max:'.(max(1, min(50, (int) SystemSetting::getValue('live_chat', 'live_chat_max_file_size_mb', 10))) * 1024),
                'mimes:'.implode(',', $this->allowedExtensions()),
                'required_without:message',
            ],
        ]);

        $message = $messages->send(
            $conversation,
            'agent',
            $request,
            $validated['message'] ?? null,
            $request->file('attachment')
        );
        $sla->recordFirstResponse($conversation);

        return response()->json([
            'status' => 'sent',
            'message' => $this->messagePayload($message->load('user:id,first_name,last_name,avatar')),
        ]);
    }

    public function note(Request $request, string $publicId, LiveChatMessageService $messages): JsonResponse
    {
        abort_unless($this->canUseInternalNotes($request), 403);
        $conversation = $this->visibleConversations()->where('public_id', $publicId)->firstOrFail();
        abort_if($conversation->status !== 'open', 409, 'این گفتگو بسته شده است.');
        $validated = $request->validate(['message' => ['required', 'string', 'max:5000']]);
        $message = $messages->send($conversation, 'agent', $request, $validated['message'], null, true);

        return response()->json([
            'status' => 'sent',
            'message' => $this->messagePayload($message->load('user:id,first_name,last_name,avatar')),
        ]);
    }

    public function assign(Request $request, string $publicId): RedirectResponse
    {
        $conversation = $this->visibleConversations()->where('public_id', $publicId)->firstOrFail();
        $validated = $request->validate([
            'department_id' => ['nullable', 'integer', Rule::in($this->departments()->pluck('id')->all())],
            'assigned_to' => ['nullable', 'integer'],
        ]);

        $departmentId = $this->departmentsEnabled() && array_key_exists('department_id', $validated)
            ? $validated['department_id']
            : $conversation->department_id;
        $allowedAgents = $this->agents($this->departmentsEnabled() ? $departmentId : null)->pluck('id')->all();
        abort_if(
            ! empty($validated['assigned_to']) && ! in_array((int) $validated['assigned_to'], $allowedAgents, true),
            422,
            'پاسخ‌گو عضو این دپارتمان نیست.'
        );
        $conversation->update([
            'department_id' => $departmentId,
            'assigned_to' => $validated['assigned_to'] ?? null,
        ]);

        return back()->with('message', 'پاسخ‌گو با موفقیت تغییر کرد.');
    }

    public function setStatus(Request $request, string $publicId, LiveChatSlaService $sla): RedirectResponse
    {
        $conversation = $this->visibleConversations()->where('public_id', $publicId)->firstOrFail();
        $validated = $request->validate(['status' => ['required', Rule::in(['open', 'closed'])]]);
        $reopened = $conversation->status === 'closed' && $validated['status'] === 'open';

        $conversation->update([
            'status' => $validated['status'],
            'closed_at' => $validated['status'] === 'closed' ? now() : null,
        ]);
        if ($reopened) {
            $sla->resetResolutionDeadline($conversation);
        }

        return back()->with('message', $validated['status'] === 'closed' ? 'گفتگو بسته شد.' : 'گفتگو دوباره باز شد.');
    }

    public function bulk(Request $request, LiveChatSlaService $sla): RedirectResponse
    {
        $agents = $this->agents()->pluck('id')->all();
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1', 'max:100'],
            'ids.*' => ['required', 'uuid'],
            'action' => ['required', Rule::in(['close', 'reopen', 'delete', 'assign'])],
            'department_id' => ['nullable', 'integer', Rule::in($this->departments()->pluck('id')->all())],
            'assigned_to' => ['nullable', 'integer', Rule::in($agents)],
        ]);
        if (! empty($validated['assigned_to']) && ! empty($validated['department_id'])) {
            abort_unless(
                in_array((int) $validated['assigned_to'], $this->agents((int) $validated['department_id'])->pluck('id')->all(), true),
                422,
                'پاسخ‌گو عضو این دپارتمان نیست.'
            );
        }
        $requiredPermission = $validated['action'] === 'delete' ? 'live_chat.delete' : 'live_chat.edit';
        abort_unless($request->user()->can($requiredPermission), 403);

        $conversations = $this->visibleConversations()
            ->whereIn('public_id', $validated['ids'])
            ->get();

        abort_if($conversations->count() !== count(array_unique($validated['ids'])), 404);

        DB::transaction(function () use ($conversations, $validated, $sla): void {
            foreach ($conversations as $conversation) {
                if ($validated['action'] === 'delete') {
                    $conversation->delete();

                    continue;
                }

                if ($validated['action'] === 'assign') {
                    $conversation->update([
                        'department_id' => $this->departmentsEnabled() && array_key_exists('department_id', $validated)
                            ? $validated['department_id']
                            : $conversation->department_id,
                        'assigned_to' => $validated['assigned_to'] ?? null,
                    ]);

                    continue;
                }

                $conversation->update([
                    'status' => $validated['action'] === 'close' ? 'closed' : 'open',
                    'closed_at' => $validated['action'] === 'close' ? now() : null,
                ]);
                if ($validated['action'] === 'reopen') {
                    $sla->resetResolutionDeadline($conversation);
                }
            }
        });

        return back()->with('message', 'عملیات گروهی روی گفتگوهای انتخاب‌شده انجام شد.');
    }

    public function destroy(string $publicId): RedirectResponse
    {
        $conversation = $this->visibleConversations()->where('public_id', $publicId)->firstOrFail();
        $conversation->delete();

        return redirect()->route('admin.live-chat.index')->with('message', 'گفتگو حذف شد.');
    }

    public function storeDepartment(Request $request): RedirectResponse
    {
        $validated = $this->validateDepartment($request);
        $department = LiveChatDepartment::create([
            'name' => $validated['name'],
            'slug' => 'team-'.\Illuminate\Support\Str::lower(\Illuminate\Support\Str::random(10)),
            'description' => $validated['description'] ?? null,
            'sort_order' => (int) LiveChatDepartment::max('sort_order') + 1,
        ]);
        $department->agents()->sync($validated['agent_ids']);

        return back()->with('message', 'دپارتمان جدید ایجاد شد.');
    }

    public function updateDepartment(Request $request, LiveChatDepartment $department): RedirectResponse
    {
        $validated = $this->validateDepartment($request);
        DB::transaction(function () use ($department, $validated): void {
            $removedAgentIds = $department->agents()
                ->whereNotIn('users.id', $validated['agent_ids'])
                ->pluck('users.id');
            $department->update([
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
            ]);
            $department->agents()->sync($validated['agent_ids']);
            if ($removedAgentIds->isNotEmpty()) {
                $department->conversations()->whereIn('assigned_to', $removedAgentIds)->update(['assigned_to' => null]);
            }
        });

        return back()->with('message', 'دپارتمان و اعضای آن به‌روز شد.');
    }

    public function destroyDepartment(LiveChatDepartment $department): RedirectResponse
    {
        $department->delete();

        return back()->with('message', 'دپارتمان حذف شد.');
    }

    private function validateDepartment(Request $request): array
    {
        $agentIds = $this->agents()->pluck('id')->all();

        return $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:255'],
            'agent_ids' => ['present', 'array'],
            'agent_ids.*' => ['integer', Rule::in($agentIds)],
        ]);
    }

    private function visibleConversations()
    {
        $query = LiveChatConversation::query();
        $user = request()->user();

        if ($user && ! $user->hasRole(['super-admin', 'admin'])) {
            $configured = SystemSetting::getValue('support', 'support_agents', []);
            if (is_string($configured)) {
                $configured = json_decode($configured, true);
            }
            if (is_array($configured) && count($configured) > 0 && ! in_array($user->id, array_map('intval', $configured), true)) {
                $query->whereRaw('1 = 0');

                return $query;
            }

            $departmentModuleEnabled = $this->departmentsEnabled();
            $departmentIds = $departmentModuleEnabled
                ? $user->liveChatDepartments()->pluck('live_chat_departments.id')->all()
                : [];
            $query->where(function ($builder) use ($user, $departmentIds, $departmentModuleEnabled) {
                $builder->where('assigned_to', $user->id);
                if ($departmentModuleEnabled) {
                    $builder->orWhere(function ($unassigned) use ($departmentIds) {
                        $unassigned->whereNull('assigned_to')
                            ->where(function ($departments) use ($departmentIds) {
                                $departments->whereNull('department_id');
                                if ($departmentIds) {
                                    $departments->orWhereIn('department_id', $departmentIds);
                                }
                            });
                    });
                } else {
                    $builder->orWhereNull('assigned_to');
                }
            });
        }

        return $query;
    }

    private function agents(?int $departmentId = null)
    {
        $configured = SystemSetting::getValue('support', 'support_agents', []);
        if (is_string($configured)) {
            $configured = json_decode($configured, true) ?: [];
        }

        $query = User::whereHas('roles', fn ($roles) => $roles->whereIn('name', ['super-admin', 'admin', 'staff']));

        if (is_array($configured) && count($configured) > 0) {
            $query->whereIn('id', $configured);
        }
        if ($departmentId) {
            $query->whereHas('liveChatDepartments', fn ($departments) => $departments->whereKey($departmentId));
        }

        return $query->orderBy('first_name')->orderBy('last_name')->get();
    }

    private function departments()
    {
        return $this->departmentsEnabled()
            ? LiveChatDepartment::where('is_active', true)->orderBy('sort_order')->orderBy('name')->get()
            : collect();
    }

    private function departmentsEnabled(): bool
    {
        return filter_var(
            SystemSetting::getValue('modules', 'enable_live_chat_departments', false),
            FILTER_VALIDATE_BOOLEAN
        );
    }

    private function conversationPayload(LiveChatConversation $conversation, LiveChatSlaService $sla): array
    {
        return [
            'id' => $conversation->id,
            'public_id' => $conversation->public_id,
            'visitor_name' => $conversation->visitor_name,
            'visitor_email' => $conversation->visitor_email,
            'user' => $conversation->user,
            'assigned_to' => $conversation->assigned_to,
            'assigned_agent' => $conversation->assignedTo,
            'department' => $conversation->department,
            'department_id' => $conversation->department_id,
            'ip_address' => $conversation->ip_address,
            'user_agent' => $conversation->user_agent,
            'status' => $conversation->status,
            'rating' => $conversation->rating,
            'feedback' => $conversation->feedback,
            'ticket_id' => $conversation->ticket?->id,
            'created_at' => $conversation->created_at->toIso8601String(),
            'sla' => $sla->metrics($conversation),
        ];
    }

    private function messagePayload(LiveChatMessage $message): array
    {
        return [
            'id' => $message->id,
            'sender_type' => $message->sender_type,
            'message' => $message->message,
            'attachment_name' => $message->attachment_name,
            'attachment_url' => $message->attachment_path ? route('live-chat.attachments.show', $message) : null,
            'attachment_mime' => $message->attachment_mime,
            'read_at' => $message->read_at?->toIso8601String(),
            'created_at' => $message->created_at->toIso8601String(),
            'is_internal' => (bool) $message->is_internal,
            'user' => $message->user,
        ];
    }

    private function canUseInternalNotes(Request $request): bool
    {
        return filter_var(
            SystemSetting::getValue('live_chat', 'live_chat_internal_notes_enabled', true),
            FILTER_VALIDATE_BOOLEAN
        ) && $request->user()->can('live_chat.internal_notes');
    }

    private function savedReplies(): array
    {
        $replies = SystemSetting::getValue('live_chat', 'live_chat_saved_replies', []);
        if (is_string($replies)) {
            $replies = json_decode($replies, true);
        }

        if (! is_array($replies)) {
            return [];
        }

        return array_values(array_filter($replies, fn ($reply) => is_array($reply)
            && is_string($reply['title'] ?? null)
            && is_string($reply['message'] ?? null)));
    }

    private function assignedAgentPayload(?User $agent): ?array
    {
        if (! $agent) {
            return null;
        }

        return [
            'first_name' => $agent->first_name,
            'last_name' => $agent->last_name,
            'avatar' => $agent->avatar,
        ];
    }

    private function allowedExtensions(): array
    {
        $configured = SystemSetting::getValue(
            'live_chat',
            'live_chat_allowed_extensions',
            'jpg,jpeg,png,webp,gif,pdf,txt,doc,docx,xls,xlsx'
        );
        $allowed = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'pdf', 'txt', 'doc', 'docx', 'xls', 'xlsx'];

        return array_values(array_intersect(
            $allowed,
            array_map('strtolower', array_map('trim', explode(',', (string) $configured)))
        ));
    }
}
