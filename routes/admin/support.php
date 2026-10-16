<?php

use App\Http\Controllers\Admin\LiveChatController;
use App\Http\Controllers\Admin\NotificationController;
use App\Http\Controllers\Admin\NotificationSettingController;
use App\Http\Controllers\Admin\TicketController;
use Illuminate\Support\Facades\Route;

// --- Tickets ---
Route::get('/tickets', [TicketController::class, 'index'])->name('tickets.index');
Route::get('/tickets/{id}', [TicketController::class, 'show'])->name('tickets.show');
Route::post('/tickets/{id}/reply', [TicketController::class, 'reply'])->name('tickets.reply');
Route::post('/tickets/{id}/close', [TicketController::class, 'close'])->name('tickets.close');

// Live Chat
Route::middleware(['live-chat.enabled', 'permission:live_chat.view'])->prefix('live-chat')->name('live-chat.')->group(function () {
    Route::get('/', [LiveChatController::class, 'index'])->name('index');
    Route::post('/departments', [LiveChatController::class, 'storeDepartment'])
        ->middleware(['live-chat.departments.enabled', 'permission:live_chat.edit'])
        ->name('departments.store');
    Route::put('/departments/{department}', [LiveChatController::class, 'updateDepartment'])
        ->middleware(['live-chat.departments.enabled', 'permission:live_chat.edit'])
        ->name('departments.update');
    Route::delete('/departments/{department}', [LiveChatController::class, 'destroyDepartment'])
        ->middleware(['live-chat.departments.enabled', 'permission:live_chat.edit'])
        ->name('departments.destroy');
    Route::get('/{publicId}', [LiveChatController::class, 'show'])->name('show');
    Route::get('/{publicId}/messages', [LiveChatController::class, 'messages'])->middleware('throttle:60,1')->name('messages');
    Route::post('/{publicId}/reply', [LiveChatController::class, 'reply'])->middleware(['permission:live_chat.edit', 'throttle:30,1'])->name('reply');
    Route::post('/{publicId}/note', [LiveChatController::class, 'note'])->middleware(['permission:live_chat.internal_notes', 'throttle:30,1'])->name('note');
    Route::post('/{publicId}/assign', [LiveChatController::class, 'assign'])->middleware('permission:live_chat.edit')->name('assign');
    Route::post('/{publicId}/status', [LiveChatController::class, 'setStatus'])->middleware('permission:live_chat.edit')->name('status');
    Route::post('/{publicId}/ticket', [LiveChatController::class, 'createTicket'])->middleware(['permission:live_chat.create', 'throttle:10,1'])->name('ticket');
    Route::post('/bulk', [LiveChatController::class, 'bulk'])->name('bulk');
    Route::delete('/{publicId}', [LiveChatController::class, 'destroy'])->middleware('permission:live_chat.delete')->name('destroy');
});

// --- Notifications ---
Route::get('/notifications/send', [NotificationController::class, 'index'])->name('notifications.send');
Route::post('/notifications/send', [NotificationController::class, 'send'])->name('notifications.post');

// Settings (Super Admin / Admin)
Route::middleware(['role:super-admin|admin'])->group(function () {
    Route::post('/notification-templates', [NotificationSettingController::class, 'store'])->name('notification-templates.store');
    Route::post('/notification-templates/{id}', [NotificationSettingController::class, 'update'])->name('notification-templates.update');
    Route::delete('/notification-templates/{id}', [NotificationSettingController::class, 'destroy'])->name('notification-templates.destroy');
});
