<?php

namespace App\Http\Middleware;

use App\Models\SystemSetting;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureLiveChatEnabled
{
    public function handle(Request $request, Closure $next): Response
    {
        $moduleEnabled = filter_var(
            SystemSetting::getValue('modules', 'enable_live_chat', false),
            FILTER_VALIDATE_BOOLEAN
        );
        $chatEnabled = filter_var(
            SystemSetting::getValue('live_chat', 'live_chat_enabled', true),
            FILTER_VALIDATE_BOOLEAN
        );

        abort_unless($moduleEnabled && $chatEnabled, 404);

        return $next($request);
    }
}
