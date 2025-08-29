<?php

use App\Http\Controllers\ArticleController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\Admin\TranslationController;
use App\Http\Controllers\Admin\TranslationGroupController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    // Dashboard routes with localization support
    Route::prefix('{locale}/dashboard')
        ->where(['locale' => '[a-z]{2}'])
        ->middleware(['locale'])
        ->name('dashboard.')
        ->group(function () {
            // Main Dashboard
            Route::get('/', function () {
                return Inertia::render('dashboard');
            })->name('index');

            // Article routes
            Route::resource('articles', ArticleController::class);

            // Category routes
            Route::resource('categories', CategoryController::class);

            // Media routes
            Route::get('media', [MediaController::class, 'index'])->name('media.index');
            Route::post('media/upload', [MediaController::class, 'upload'])->name('media.upload');
            Route::delete('media/{media}', [MediaController::class, 'destroy'])->name('media.destroy');

            // Translation Management routes
            // Translation Groups
            Route::resource('translation-groups', TranslationGroupController::class);
            Route::patch('translation-groups/{translationGroup}/toggle-status', [TranslationGroupController::class, 'toggleStatus'])
                ->name('translation-groups.toggle-status');
            Route::post('translation-groups/bulk', [TranslationGroupController::class, 'bulk'])
                ->name('translation-groups.bulk');

            // Translations
            Route::resource('translations', TranslationController::class);
            Route::post('translations/bulk', [TranslationController::class, 'bulk'])
                ->name('translations.bulk');
            Route::post('translations/import', [TranslationController::class, 'import'])
                ->name('translations.import');
            Route::post('translations/clear-cache', [TranslationController::class, 'clearCache'])
                ->name('translations.clear-cache');
        });

    // Legacy admin routes (redirect to dashboard)
    Route::prefix('{locale}/admin')
        ->where(['locale' => '[a-z]{2}'])
        ->middleware(['locale'])
        ->group(function () {
            Route::get('{any}', function () {
                return redirect()->route('dashboard.index', ['locale' => app()->getLocale()]);
            })->where('any', '.*');
        });

    // Public dashboard (redirect to localized dashboard)
    Route::get('dashboard', function () {
        return redirect()->route('dashboard.index', ['locale' => app()->getLocale()]);
    })->name('dashboard');

     // Legacy admin routes without locale prefix (redirect to localized version)
     Route::prefix('admin')->group(function () {
         Route::get('{any}', function () {
             return redirect()->route('admin.dashboard', ['locale' => app()->getLocale()]);
         })->where('any', '.*');
     });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
