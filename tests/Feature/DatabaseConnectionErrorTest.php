<?php

use Illuminate\Support\Facades\Route;

test('database connection errors render the custom database error view', function () {
    Route::get('/__test/database-connection-error', function () {
        throw new PDOException('Connection refused', 2002);
    });

    $this->get('/__test/database-connection-error')
        ->assertServiceUnavailable()
        ->assertSee('ارتباط با سرور برقرار نشد')
        ->assertSee('تیم فنی در حال بررسی موضوع هستند')
        ->assertSee('DB_CONNECTION_REFUSED');
});
