<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\FilterSystemLogsRequest;
use App\Models\ActivityLog;
use Inertia\Inertia;
use Carbon\Carbon;

class SystemLogController extends Controller
{
    public function index(FilterSystemLogsRequest $request)
    {
        $filters = $request->validated();
        $filters['search'] = trim((string) ($filters['search'] ?? ''));
        $filterApplied = collect(['search', 'date', 'action', 'severity'])
            ->contains(fn ($key) => filled($filters[$key] ?? null));

        $logs = null;
        if ($filterApplied) {
            $query = ActivityLog::with('user:id,first_name,last_name,mobile');

            if (! empty($filters['search'])) {
                $query->where(function ($q) use ($filters) {
                    $q->where('description', 'like', "%{$filters['search']}%")
                      ->orWhereHas('user', function ($q2) use ($filters) {
                          $q2->where('first_name', 'like', "%{$filters['search']}%")
                             ->orWhere('last_name', 'like', "%{$filters['search']}%");
                      });
                });
            }

            if (! empty($filters['action'])) {
                $query->where('action_group', $filters['action']);
            }

            if (! empty($filters['date'])) {
                if (isset($filters['hour']) && $filters['hour'] !== '') {
                     $startTime = Carbon::parse($filters['date'])->setHour((int) $filters['hour'])->setMinute(0)->setSecond(0);
                     $endTime = Carbon::parse($filters['date'])->setHour((int) $filters['hour'])->setMinute(59)->setSecond(59);

                     $query->whereBetween('created_at', [$startTime, $endTime]);
                } else {
                     $query->whereDate('created_at', $filters['date']);
                }
            }

            if (! empty($filters['severity'])) {
                $query->where('severity', $filters['severity']);
            }

            $logs = $query->latest()->paginate(20)->withQueryString();

            $logs->getCollection()->transform(function ($log) {
                $log->created_at_jalali = $log->created_at_jalali;
                return $log;
            });
        }

        return Inertia::render('Admin/Logs', [
            'logs' => $logs,
            'filterApplied' => $filterApplied,
            'filters' => array_merge([
                'search' => '',
                'date' => '',
                'hour' => '',
                'action' => '',
                'severity' => '',
            ], $filters),
        ]);
    }
}
