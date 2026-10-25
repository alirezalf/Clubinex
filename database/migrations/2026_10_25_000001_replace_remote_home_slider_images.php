<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('slides')
            ->where('image_path', 'https://placehold.co/1920x800/1e293b/FFF?text=Welcome+To+Clubinex')
            ->update(['image_path' => '/images/sliders/welcome.svg']);

        DB::table('slides')
            ->where('image_path', 'https://placehold.co/1920x800/4f46e5/FFF?text=Win+Prizes')
            ->update(['image_path' => '/images/sliders/win-prizes.svg']);

        Cache::forget('home_main_slider');
    }

    public function down(): void
    {
        DB::table('slides')
            ->where('image_path', '/images/sliders/welcome.svg')
            ->update(['image_path' => 'https://placehold.co/1920x800/1e293b/FFF?text=Welcome+To+Clubinex']);

        DB::table('slides')
            ->where('image_path', '/images/sliders/win-prizes.svg')
            ->update(['image_path' => 'https://placehold.co/1920x800/4f46e5/FFF?text=Win+Prizes']);

        Cache::forget('home_main_slider');
    }
};
