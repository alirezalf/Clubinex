<?php

use App\Services\SMS\Drivers\SmsIrDriver;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

test('sms provider logs mask recipients and omit message contents and raw responses', function () {
    Log::spy();
    Http::fake([
        'api.sms.ir/v1/send/bulk' => Http::response([
            'status' => 102,
            'message' => 'Insufficient credit',
        ], 400),
        'api.sms.ir/v1/send/verify' => Http::response([
            'status' => 102,
            'message' => 'Insufficient credit',
        ], 400),
    ]);

    $mobile = '09120000001';
    $message = 'Private customer message';
    $driver = new SmsIrDriver('test-api-key', '123', 'Code', '30002108016378');

    expect($driver->sendBulk($mobile, $message))->toBeFalse()
        ->and($driver->sendVerifyWithParams($mobile, 123, [
            ['name' => 'Code', 'value' => '123456'],
        ]))->toBeFalse();

    Log::shouldHaveReceived('info')
        ->with('SMSIR RAW RESPONSE', Mockery::on(function (array $context) use ($message) {
            return $context['request']['mobile'] === '091******01'
                && ! isset($context['request']['message'])
                && ! isset($context['response_body'])
                && $context['provider_status'] === 102
                && ! str_contains(json_encode($context), $message);
        }))
        ->once();

    Log::shouldHaveReceived('info')
        ->with('SMSIR Verify Response', Mockery::on(function (array $context) {
            return $context['request']['mobile'] === '091******01'
                && ! isset($context['request']['parameters'])
                && ! isset($context['response_body'])
                && $context['provider_status'] === 102;
        }))
        ->once();
});
