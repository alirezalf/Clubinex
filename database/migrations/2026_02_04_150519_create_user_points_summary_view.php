<?php
// ایجاد نمای خلاصه امتیاز کاربران در پایگاه داده
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void {
        // فقط در MySQL و MariaDB ساخته می‌شود.
        if (! in_array(DB::connection()->getDriverName(), ['mysql', 'mariadb'])) {
            return;
        }

        DB::statement("
            CREATE OR REPLACE VIEW user_points_summary AS
            SELECT 
                u.id as user_id, -- شناسه کاربر
                u.mobile, -- شماره موبایل
                CONCAT(u.first_name, ' ', u.last_name) as full_name, -- نام کامل
                u.club_id, -- شناسه باشگاه
                c.name as club_name, -- نام باشگاه
                c.slug as club_slug, -- نامک باشگاه
                
                COALESCE(SUM(CASE WHEN pt.type = 'earn' THEN pt.amount ELSE 0 END), 0) as total_earned, -- امتیازهای کسب‌شده
                COALESCE(SUM(CASE WHEN pt.type = 'spend' THEN ABS(pt.amount) ELSE 0 END), 0) as total_spent, -- امتیازهای مصرف‌شده
                COALESCE(SUM(CASE WHEN pt.type = 'expire' THEN ABS(pt.amount) ELSE 0 END), 0) as total_expired, -- امتیازهای منقضی
                COALESCE(SUM(CASE WHEN pt.type = 'adjust' THEN pt.amount ELSE 0 END), 0) as total_adjusted, -- امتیازهای اصلاح‌شده
                
                COALESCE(SUM(CASE 
                    WHEN pt.type = 'earn' AND (pt.expires_at IS NULL OR pt.expires_at > NOW()) THEN pt.amount 
                    WHEN pt.type IN ('spend', 'expire') THEN -ABS(pt.amount)
                    WHEN pt.type = 'adjust' THEN pt.amount
                    ELSE 0 
                END), 0) as current_balance, -- مانده فعلی
                
                COALESCE(SUM(CASE 
                    WHEN pt.type = 'earn' 
                    AND pt.expires_at IS NOT NULL 
                    AND pt.expires_at BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 30 DAY)
                    THEN pt.amount 
                    ELSE 0 
                END), 0) as expiring_soon, -- امتیازهای نزدیک انقضا
                
                COUNT(DISTINCT CASE WHEN pt.type = 'earn' THEN pt.id END) as total_earn_transactions, -- تعداد تراکنش‌های کسب
                COUNT(DISTINCT CASE WHEN pt.type = 'spend' THEN pt.id END) as total_spend_transactions, -- تعداد تراکنش‌های مصرف
                
                MAX(pt.created_at) as last_transaction_at, -- زمان آخرین تراکنش
                NOW() as calculated_at -- زمان محاسبه
                
            FROM users u
            LEFT JOIN clubs c ON u.club_id = c.id
            LEFT JOIN point_transactions pt ON u.id = pt.user_id
            WHERE u.deleted_at IS NULL
            GROUP BY u.id, u.mobile, u.first_name, u.last_name, u.club_id, c.name, c.slug
        ");
    }

    public function down(): void {
        DB::statement('DROP VIEW IF EXISTS user_points_summary');
    }
};
