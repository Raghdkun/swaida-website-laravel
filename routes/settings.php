<?php

use App\Http\Controllers\Settings\PasswordController;
use App\Http\Controllers\Settings\ProfileController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware(['auth', 'verified'])->group(function () {
    // Settings routes with localization support
    Route::prefix('{locale}/settings')
        ->where(['locale' => '[a-z]{2}'])
        ->middleware(['locale'])
        ->name('settings.')
        ->group(function () {
            Route::redirect('/', function () {
                return redirect()->route('settings.profile.edit', ['locale' => app()->getLocale()]);
            });

            Route::get('profile', [ProfileController::class, 'edit'])->name('profile.edit');
            Route::patch('profile', [ProfileController::class, 'update'])->name('profile.update');
            Route::delete('profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

            Route::get('password', [PasswordController::class, 'edit'])->name('password.edit');

            Route::put('password', [PasswordController::class, 'update'])
                ->middleware('throttle:6,1')
                ->name('password.update');

            Route::get('appearance', function () {
                return Inertia::render('settings/appearance');
            })->name('appearance');
        });

    // Legacy settings routes (redirect to localized settings)
    Route::get('settings', function () {
        return redirect()->route('settings.profile.edit', ['locale' => app()->getLocale()]);
    })->name('settings');
});
