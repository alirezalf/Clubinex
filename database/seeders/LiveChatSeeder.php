<?php

namespace Database\Seeders;

use App\Models\SystemSetting;
use Illuminate\Database\Seeder;

class LiveChatSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            ['group' => 'modules', 'key' => 'enable_live_chat', 'value' => '1', 'label' => 'ماژول گفت‌وگوی آنلاین'],
            ['group' => 'modules', 'key' => 'enable_live_chat_departments', 'value' => '1', 'label' => 'ماژول دپارتمان‌های گفت‌وگوی زنده'],
            ['group' => 'live_chat', 'key' => 'live_chat_enabled', 'value' => '1', 'label' => 'فعال‌سازی گفت‌وگوی آنلاین'],
            ['group' => 'live_chat', 'key' => 'live_chat_title', 'value' => 'گفت‌وگوی آنلاین', 'label' => 'عنوان پنجرهٔ چت'],
            ['group' => 'live_chat', 'key' => 'live_chat_welcome', 'value' => 'سلام! چطور می‌توانیم کمکتان کنیم؟', 'label' => 'پیام آغاز گفتگو'],
            ['group' => 'live_chat', 'key' => 'live_chat_offline_message', 'value' => 'در حال حاضر پاسخ‌گو آنلاین نیست؛ پیام شما ثبت می‌شود.', 'label' => 'پیام زمان نبود پاسخ‌گو'],
            ['group' => 'live_chat', 'key' => 'live_chat_icon', 'value' => 'bubble', 'label' => 'آیکن دکمهٔ چت'],
            ['group' => 'live_chat', 'key' => 'live_chat_icon_size', 'value' => '56', 'label' => 'اندازهٔ آیکن چت'],
            ['group' => 'live_chat', 'key' => 'live_chat_position', 'value' => 'bottom-left', 'label' => 'جایگاه آیکن چت'],
            ['group' => 'live_chat', 'key' => 'live_chat_horizontal_offset', 'value' => '20', 'label' => 'فاصلهٔ افقی آیکن چت'],
            ['group' => 'live_chat', 'key' => 'live_chat_hours_enabled', 'value' => '0', 'label' => 'فعال‌سازی ساعات پاسخ‌گویی'],
            ['group' => 'live_chat', 'key' => 'live_chat_start_time', 'value' => '09:00', 'label' => 'شروع ساعات پاسخ‌گویی'],
            ['group' => 'live_chat', 'key' => 'live_chat_end_time', 'value' => '17:00', 'label' => 'پایان ساعات پاسخ‌گویی'],
            ['group' => 'live_chat', 'key' => 'live_chat_available_days', 'value' => '0,1,2,3,4,5,6', 'label' => 'روزهای پاسخ‌گویی'],
            ['group' => 'live_chat', 'key' => 'live_chat_max_file_size_mb', 'value' => '10', 'label' => 'حداکثر حجم فایل (مگابایت)'],
            ['group' => 'live_chat', 'key' => 'live_chat_allowed_extensions', 'value' => 'jpg,jpeg,png,webp,gif,pdf,txt,doc,docx,xls,xlsx', 'label' => 'پسوندهای مجاز فایل'],
            ['group' => 'live_chat', 'key' => 'live_chat_sla_enabled', 'value' => '1', 'label' => 'فعال‌سازی SLA گفت‌وگو'],
            ['group' => 'live_chat', 'key' => 'live_chat_sla_business_hours_only', 'value' => '1', 'label' => 'محاسبه SLA فقط در ساعات کاری'],
            ['group' => 'live_chat', 'key' => 'live_chat_sla_first_response_minutes', 'value' => '10', 'label' => 'مهلت اولین پاسخ (دقیقه)'],
            ['group' => 'live_chat', 'key' => 'live_chat_sla_resolution_hours', 'value' => '24', 'label' => 'مهلت حل گفتگو (ساعت)'],
            ['group' => 'live_chat', 'key' => 'live_chat_sla_warning_percent', 'value' => '80', 'label' => 'درصد هشدار SLA'],
            ['group' => 'live_chat', 'key' => 'live_chat_auto_assignment_enabled', 'value' => '1', 'label' => 'تخصیص خودکار گفتگو'],
            ['group' => 'live_chat', 'key' => 'live_chat_assignment_strategy', 'value' => 'least_active', 'label' => 'روش تخصیص خودکار'],
            ['group' => 'live_chat', 'key' => 'live_chat_last_assigned_agent_id', 'value' => '0', 'label' => 'آخرین کارشناس تخصیص‌یافته'],
            ['group' => 'live_chat', 'key' => 'live_chat_internal_notes_enabled', 'value' => '1', 'label' => 'فعال‌سازی یادداشت داخلی'],
            ['group' => 'live_chat', 'key' => 'live_chat_saved_replies', 'value' => '[]', 'label' => 'پاسخ‌های آمادهٔ گفت‌وگو'],
        ];

        foreach ($settings as $setting) {
            SystemSetting::firstOrCreate(
                ['group' => $setting['group'], 'key' => $setting['key']],
                [
                    'value' => $setting['value'],
                    'type' => 'string',
                    'is_public' => false,
                    'label' => $setting['label'],
                ]
            );
        }
    }
}
