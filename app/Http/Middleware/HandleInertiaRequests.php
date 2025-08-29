<?php

namespace App\Http\Middleware;

use App\Services\LocalizationService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    protected LocalizationService $localizationService;

    public function __construct(LocalizationService $localizationService)
    {
        $this->localizationService = $localizationService;
    }

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');
        
        $currentLocale = App::getLocale();
        $availableLocales = $this->localizationService->getAvailableLocales();
        
        // Get locale data for each available locale
        $localeData = [];
        foreach ($availableLocales as $locale) {
            $localeData[$locale] = [
                'name' => config("localization.locales.{$locale}.name", $locale),
                'native' => config("localization.locales.{$locale}.native", $locale),
                'flag' => config("localization.locales.{$locale}.flag", '🌐'),
                'direction' => config("localization.locales.{$locale}.direction", 'ltr'),
            ];
        }
        
        // Get common and dashboard translations for the current locale
        $commonTranslations = $this->localizationService->getGroup('common', $currentLocale);
        $dashboardTranslations = $this->localizationService->getGroup('dashboard', $currentLocale);
        
        // Merge translations with dashboard taking precedence
        $allTranslations = array_merge($commonTranslations, $dashboardTranslations);

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'localization' => [
                'locale' => $currentLocale,
                'availableLocales' => $availableLocales,
                'localeData' => $localeData,
                'translations' => $allTranslations,
                'fallbackLocale' => config('app.fallback_locale', 'en'),
                'direction' => config("localization.locales.{$currentLocale}.direction", 'ltr'),
            ],
        ];
    }
}
