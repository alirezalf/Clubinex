<?php

namespace App\Http\Controllers;

use App\Models\LiveChatConversation;
use App\Models\LiveChatDepartment;
use App\Models\LiveChatMessage;
use App\Models\SystemSetting;
use App\Models\User;
use App\Services\LiveChatMessageService;
use App\Services\LiveChatScheduleService;
use App\Services\LiveChatSlaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class LiveChatController extends Controller
{
    public function config(): JsonResponse
    {
        $configuredDriver = config('broadcasting.default');
        $reverb = config('broadcasting.connections.reverb', []);
        $departmentsEnabled = filter_var(
            SystemSetting::getValue('modules', 'enable_live_chat_departments', false),
            FILTER_VALIDATE_BOOLEAN
        );

        return response()->json([
            'title' => SystemSetting::getValue('live_chat', 'live_chat_title', 'گفت‌وگوی آنلاین'),
            'welcome_message' => SystemSetting::getValue('live_chat', 'live_chat_welcome', 'سلام! چطور می‌توانیم کمکتان کنیم؟'),
            'offline_message' => SystemSetting::getValue('live_chat', 'live_chat_offline_message', 'در حال حاضر پاسخ‌گو آنلاین نیست؛ پیام شما ثبت می‌شود.'),
            'icon' => SystemSetting::getValue('live_chat', 'live_chat_icon', 'bubble'),
            'icon_size' => max(44, min(80, (int) SystemSetting::getValue('live_chat', 'live_chat_icon_size', 56))),
            'position' => in_array(SystemSetting::getValue('live_chat', 'live_chat_position', 'bottom-left'), ['bottom-left', 'bottom-right'], true)
                ? SystemSetting::getValue('live_chat', 'live_chat_position', 'bottom-left')
                : 'bottom-left',
            'horizontal_offset' => max(0, min(120, (int) SystemSetting::getValue('live_chat', 'live_chat_horizontal_offset', 20))),
            'color' => SystemSetting::getValue('theme', 'primary_color', '#0284c7'),
            'authenticated' => request()->user() !== null,
            'available_now' => $this->isAvailableNow(),
            'hours_enabled' => filter_var(SystemSetting::getValue('live_chat', 'live_chat_hours_enabled', false), FILTER_VALIDATE_BOOLEAN),
            'start_time' => SystemSetting::getValue('live_chat', 'live_chat_start_time', '09:00'),
            'end_time' => SystemSetting::getValue('live_chat', 'live_chat_end_time', '17:00'),
            'max_file_size_mb' => (int) SystemSetting::getValue('live_chat', 'live_chat_max_file_size_mb', 10),
            'allowed_extensions' => $this->allowedExtensions(),
            'departments' => $departmentsEnabled
                ? LiveChatDepartment::query()
                    ->where('is_active', true)
                    ->orderBy('sort_order')
                    ->orderBy('name')
                    ->get(['id', 'name', 'description'])
                : [],
            'broadcasting' => $configuredDriver === 'reverb' && ! empty($reverb['key'])
                ? [
                    'key' => $reverb['key'],
                    'host' => $reverb['options']['client_host'] ?? request()->getHost(),
                    'port' => $reverb['options']['client_port'] ?? 8080,
                    'scheme' => $reverb['options']['client_scheme'] ?? 'http',
                    'force_tls' => ($reverb['options']['client_scheme'] ?? 'http') === 'https',
                ]
                : null,
        ]);
    }

    public function start(Request $request, LiveChatMessageService $messages, LiveChatSlaService $sla): JsonResponse
    {
        $user = $request->user();
        $departmentsEnabled = filter_var(
            SystemSetting::getValue('modules', 'enable_live_chat_departments', false),
            FILTER_VALIDATE_BOOLEAN
        );
        $departmentId = null;
        if ($departmentsEnabled) {
            $validated = $request->validate([
                'department_id' => ['nullable', 'integer', 'exists:live_chat_departments,id'],
            ]);
            $departmentId = $validated['department_id'] ?? null;
            if ($departmentId) {
                abort_unless(
                    LiveChatDepartment::whereKey($departmentId)->where('is_active', true)->exists(),
                    422,
                    'بخش انتخاب‌شده در دسترس نیست.'
                );
            }
        }

        if ($user) {
            $visitor = [
                'visitor_name' => trim($user->first_name.' '.$user->last_name) ?: $user->mobile,
                'visitor_email' => $user->email,
            ];
            $guestKeyHash = null;
        } else {
            $guestKey = $request->session()->get('live_chat_guest_key');
            if (! $guestKey) {
                $guestKey = Str::random(64);
                $request->session()->put('live_chat_guest_key', $guestKey);
            }

            $guestKeyHash = hash('sha256', $guestKey);
            $visitor = null;
        }

        $conversation = LiveChatConversation::query()
            ->when(
                $user,
                fn ($query) => $query->where('user_id', $user->id),
                fn ($query) => $query->where('guest_key_hash', $guestKeyHash)
            )
            ->where('status', 'open')
            ->latest('id')
            ->first();
        $created = false;

        if (! $conversation) {
            if (! $user) {
                $validated = $request->validate([
                    'name' => ['required', 'string', 'min:2', 'max:120'],
                    'email' => ['nullable', 'email', 'max:255'],
                ]);
                $visitor = [
                    'visitor_name' => trim($validated['name']),
                    'visitor_email' => $validated['email'] ?? null,
                ];
            }

            $conversation = LiveChatConversation::create([
                'public_id' => (string) Str::uuid(),
                'user_id' => $user?->id,
                'department_id' => $departmentId,
                'assigned_to' => $this->nextAgentId($departmentId),
                'visitor_name' => $visitor['visitor_name'],
                'visitor_email' => $visitor['visitor_email'],
                'guest_key_hash' => $guestKeyHash,
                'ip_address' => $request->ip(),
                'user_agent' => Str::limit((string) $request->userAgent(), 2000, ''),
                'status' => 'open',
                'last_message_at' => now(),
            ]);
            $sla->initialize($conversation);
            $created = true;

            $messages->send(
                $conversation,
                'system',
                $request,
                SystemSetting::getValue('live_chat', 'live_chat_welcome', 'سلام! چطور می‌توانیم کمکتان کنیم؟')
            );
        }

        return response()->json($this->conversationPayload($conversation->fresh(['assignedTo:id,first_name,last_name,avatar'])), $created ? 201 : 200);
    }

    public function messages(Request $request, string $publicId): JsonResponse
    {
        $conversation = $this->findAuthorizedConversation($request, $publicId);
        $conversation->messages()
            ->where('sender_type', 'agent')
            ->where('is_internal', false)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);
        $afterId = max(0, (int) $request->query('after', 0));
        $messages = $conversation->messages()
            ->where('id', '>', $afterId)
            ->where('is_internal', false)
            ->with('user:id,first_name,last_name,avatar')
            ->orderBy('id')
            ->limit(100)
            ->get()
            ->map(fn (LiveChatMessage $message) => $this->messagePayload($message));

        return response()->json([
            'messages' => $messages,
            'status' => $conversation->status,
            'rating' => $conversation->rating,
            'assigned_agent' => $this->assignedAgentPayload($conversation->fresh('assignedTo:id,first_name,last_name,avatar')->assignedTo),
            'read_message_ids' => $conversation->messages()
                ->whereIn('sender_type', ['guest', 'user'])
                ->where('is_internal', false)
                ->whereNotNull('read_at')
                ->pluck('id'),
        ]);
    }

    public function send(Request $request, string $publicId, LiveChatMessageService $messages): JsonResponse
    {
        $conversation = $this->findAuthorizedConversation($request, $publicId);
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
            $request->user() ? 'user' : 'guest',
            $request,
            $validated['message'] ?? null,
            $request->file('attachment')
        );

        return response()->json(['message' => $this->messagePayload($message->load('user:id,first_name,last_name,avatar'))], 201);
    }

    public function close(Request $request, string $publicId): JsonResponse
    {
        $conversation = $this->findAuthorizedConversation($request, $publicId);
        abort_if($conversation->status === 'closed', 409, 'این گفتگو قبلاً بسته شده است.');

        $validated = $request->validate([
            'rating' => ['nullable', 'integer', 'between:1,5'],
            'feedback' => ['nullable', 'string', 'max:2000'],
        ]);

        $conversation->update([
            'status' => 'closed',
            'closed_at' => now(),
            'rating' => $validated['rating'] ?? null,
            'feedback' => $validated['feedback'] ?? null,
            'rated_at' => isset($validated['rating']) ? now() : null,
        ]);

        return response()->json(['status' => 'closed']);
    }

    public function attachment(Request $request, LiveChatMessage $message): BinaryFileResponse
    {
        $publicId = $message->conversation?->public_id;
        abort_if(! $publicId, 404);
        $conversation = $this->findAuthorizedConversation($request, $publicId);
        abort_unless($message->conversation_id === $conversation->id && ! $message->is_internal && $message->attachment_path, 404);

        $path = Storage::disk('local')->path($message->attachment_path);
        abort_unless(is_file($path), 404);
        $filename = basename((string) $message->attachment_name);
        $filename = str_replace(["\r", "\n", '"', '\\'], '', $filename);
        $filename = $filename !== '' ? $filename : 'attachment';

        return response()->file($path, [
            'Content-Type' => $message->attachment_mime ?: 'application/octet-stream',
            'X-Content-Type-Options' => 'nosniff',
            'Content-Disposition' => 'inline; filename="'.addslashes($filename).'"',
        ]);
    }

    public function findAuthorizedConversation(Request $request, string $publicId): LiveChatConversation
    {
        $conversation = LiveChatConversation::where('public_id', $publicId)->firstOrFail();
        $user = $request->user();

        if ($user) {
            if ($conversation->user_id === $user->id) {
                return $conversation;
            }

            if ($user->hasRole(['super-admin', 'admin'])) {
                abort_unless($user->can('live_chat.view'), 403);

                return $conversation;
            }

            $configuredAgents = $this->configuredAgentIds();
            if (
                $user->hasRole('staff')
                && $user->can('live_chat.view')
                && (! $configuredAgents || in_array($user->id, $configuredAgents, true))
                && ($conversation->assigned_to === $user->id || $conversation->assigned_to === null)
            ) {
                $departmentModuleEnabled = filter_var(
                    SystemSetting::getValue('modules', 'enable_live_chat_departments', false),
                    FILTER_VALIDATE_BOOLEAN
                );
                if ($departmentModuleEnabled && $conversation->assigned_to !== $user->id && $conversation->department_id) {
                    abort_unless(
                        $user->liveChatDepartments()->whereKey($conversation->department_id)->exists(),
                        403
                    );
                }

                return $conversation;
            }

            abort(403);
        }

        $guestKey = $request->session()->get('live_chat_guest_key');
        abort_unless(
            $guestKey
                && $conversation->guest_key_hash
                && hash_equals($conversation->guest_key_hash, hash('sha256', $guestKey)),
            403
        );

        return $conversation;
    }

    private function conversationPayload(LiveChatConversation $conversation): array
    {
        return [
            'conversation' => [
                'public_id' => $conversation->public_id,
                'status' => $conversation->status,
                'visitor_name' => $conversation->visitor_name,
                'rating' => $conversation->rating,
                'department_id' => $conversation->department_id,
                'assigned_agent' => $this->assignedAgentPayload($conversation->assignedTo),
            ],
            'messages' => $conversation->messages()
                ->where('is_internal', false)
                ->with('user:id,first_name,last_name,avatar')
                ->orderBy('id')
                ->limit(100)
                ->get()
                ->map(fn (LiveChatMessage $message) => $this->messagePayload($message)),
        ];
    }

    private function messagePayload(LiveChatMessage $message): array
    {
        return [
            'id' => $message->id,
            'sender_type' => $message->sender_type,
            'message' => $message->message,
            'attachment_name' => $message->attachment_name,
            'attachment_url' => $message->attachment_path
                ? route('live-chat.attachments.show', $message)
                : null,
            'attachment_mime' => $message->attachment_mime,
            'read_at' => $message->read_at?->toIso8601String(),
            'created_at' => $message->created_at->toIso8601String(),
            'user' => $message->user,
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

    private function isAvailableNow(): bool
    {
        return app(LiveChatScheduleService::class)->isAvailableNow();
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

    private function nextAgentId(?int $departmentId = null): ?int
    {
        if (! filter_var(SystemSetting::getValue('live_chat', 'live_chat_auto_assignment_enabled', true), FILTER_VALIDATE_BOOLEAN)) {
            return null;
        }

        $query = User::whereHas('roles', fn ($roles) => $roles->whereIn('name', ['super-admin', 'admin', 'staff']))
            ->withCount(['assignedLiveChatConversations as active_chat_count' => fn ($chats) => $chats->where('status', 'open')]);
        $configuredAgents = $this->configuredAgentIds();

        if ($configuredAgents) {
            $query->whereIn('id', $configuredAgents);
        }

        if ($departmentId) {
            $query->whereHas('liveChatDepartments', fn ($departments) => $departments->whereKey($departmentId));
        }

        if (SystemSetting::getValue('live_chat', 'live_chat_assignment_strategy', 'least_active') === 'round_robin') {
            $agentIds = $query->orderBy('id')->pluck('id')->all();
            if (! $agentIds) {
                return null;
            }

            return DB::transaction(function () use ($agentIds): int {
                $setting = SystemSetting::firstOrCreate(
                    ['group' => 'live_chat', 'key' => 'live_chat_last_assigned_agent_id'],
                    ['value' => '0', 'type' => 'number', 'label' => 'آخرین کارشناس تخصیص‌یافته', 'is_public' => false]
                );
                $setting = SystemSetting::whereKey($setting->id)->lockForUpdate()->firstOrFail();
                $lastAgentId = (int) $setting->value;
                $nextAgentId = collect($agentIds)->first(fn (int $id) => $id > $lastAgentId) ?? $agentIds[0];
                $setting->update(['value' => (string) $nextAgentId, 'type' => 'number']);

                return $nextAgentId;
            });
        }

        return $query->orderBy('active_chat_count')->orderBy('id')->value('id');
    }

    private function configuredAgentIds(): array
    {
        $configured = SystemSetting::getValue('support', 'support_agents', []);
        if (is_string($configured)) {
            $configured = json_decode($configured, true);
        }

        return is_array($configured)
            ? array_values(array_filter(array_map('intval', $configured)))
            : [];
    }
}
