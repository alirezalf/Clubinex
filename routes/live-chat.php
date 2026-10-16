<?php

use App\Http\Controllers\LiveChatController;
use Illuminate\Support\Facades\Route;

Route::middleware(['live-chat.enabled'])->prefix('live-chat')->name('live-chat.')->group(function () {
    Route::get('/config', [LiveChatController::class, 'config'])->name('config');
    Route::post('/conversations', [LiveChatController::class, 'start'])->middleware('throttle:5,1')->name('conversations.start');
    Route::get('/conversations/{publicId}/messages', [LiveChatController::class, 'messages'])->middleware('throttle:60,1')->name('messages.index');
    Route::post('/conversations/{publicId}/messages', [LiveChatController::class, 'send'])->middleware('throttle:20,1')->name('messages.store');
    Route::post('/conversations/{publicId}/close', [LiveChatController::class, 'close'])->name('conversations.close');
    Route::get('/attachments/{message}', [LiveChatController::class, 'attachment'])->name('attachments.show');
});
