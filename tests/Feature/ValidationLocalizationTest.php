<?php

use Illuminate\Support\Facades\Validator;

test('validation messages and common field names are localized in Persian', function () {
    app()->setLocale('fa');

    $validator = Validator::make([], ['first_name' => ['required']]);

    expect($validator->errors()->first('first_name'))->toBe('وارد کردن نام الزامی است.');
});
