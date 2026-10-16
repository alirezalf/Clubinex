<?php

namespace App\Http\Middleware;

use App\Models\SystemSetting;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureLiveChatDepartmentsEnabled
{
    public function handle(Request $request, Closure $next): Response
    {
        $enabled = filter_var(
            SystemSetting::getValue('modules', 'enable_live_chat_departments', false),
            FILTER_VALIDATE_BOOLEAN
        );

        abort_unless($enabled, 404);

        return $next($request);
    }
}
