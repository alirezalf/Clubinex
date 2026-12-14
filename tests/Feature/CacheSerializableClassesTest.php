<?php

use App\Models\Club;
use App\Models\HelpArticle;
use App\Models\HelpCategory;
use App\Models\Slide;
use App\Models\Slider;
use App\Models\SystemSetting;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Spatie\Permission\Models\Permission;

it('restores allowed models and collections from the database cache', function () {
    $slider = Slider::create([
        'title' => 'Cache test',
        'location_key' => 'cache_test',
    ]);

    Slide::create([
        'slider_id' => $slider->id,
        'title' => 'Cache test slide',
        'is_active' => true,
    ]);

    $category = HelpCategory::create([
        'name' => 'Cache test',
        'slug' => 'cache-test',
    ]);

    HelpArticle::create([
        'help_category_id' => $category->id,
        'title' => 'Cache test article',
        'slug' => 'cache-test-article',
        'content' => 'Cache test content',
    ]);

    $club = Club::create([
        'name' => 'Cache test club',
        'slug' => 'cache-test-club',
        'color' => '#000000',
    ]);

    $setting = SystemSetting::setValue('cache_test', 'cache_test', 'value');
    $permission = Permission::create([
        'name' => 'cache_test.view',
        'guard_name' => 'web',
    ]);

    $value = [
        'slider' => Slider::with('activeSlides')->findOrFail($slider->id),
        'categories' => HelpCategory::with('articles')->get(),
        'club' => $club,
        'setting' => $setting,
        'permissions' => Permission::all()->groupBy('guard_name'),
    ];

    Cache::store('database')->put('laravel13:cache-serialization-test', $value, 60);
    $restored = Cache::store('database')->get('laravel13:cache-serialization-test');

    expect($restored['slider'])->toBeInstanceOf(Slider::class)
        ->and($restored['slider']->activeSlides)->toBeInstanceOf(EloquentCollection::class)
        ->and($restored['slider']->activeSlides->first())->toBeInstanceOf(Slide::class)
        ->and($restored['categories'])->toBeInstanceOf(EloquentCollection::class)
        ->and($restored['categories']->first()->articles->first())->toBeInstanceOf(HelpArticle::class)
        ->and($restored['club'])->toBeInstanceOf(Club::class)
        ->and($restored['setting'])->toBeInstanceOf(SystemSetting::class)
        ->and($restored['permissions'])->toBeInstanceOf(Collection::class)
        ->and($restored['permissions']->first()->first())->toBeInstanceOf(Permission::class)
        ->and($permission->exists)->toBeTrue();
});
