<?php

namespace App\Http\Middleware;

use App\Services\LocalizationService;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Session;
use Symfony\Component\HttpFoundation\Response;

class LocaleMiddleware
{
    protected LocalizationService $localizationService;
    
    public function __construct(LocalizationService $localizationService)
    {
        $this->localizationService = $localizationService;
    }

    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $locale = $this->detectLocale($request);
        
        // Set the application locale
        App::setLocale($locale);
        
        // Store in session for persistence
        Session::put('locale', $locale);
        
        // Add locale to request for easy access
        $request->attributes->set('locale', $locale);
        
        return $next($request);
    }
    
    /**
     * Detect the appropriate locale for the request
     */
    protected function detectLocale(Request $request): string
    {
        $availableLocales = $this->localizationService->getAvailableLocales();
        $defaultLocale = config('app.locale', 'en');
        
        // 1. Check URL segment (highest priority)
        $urlLocale = $this->getLocaleFromUrl($request);
        if ($urlLocale && in_array($urlLocale, $availableLocales)) {
            return $urlLocale;
        }
        
        // 2. Check query parameter
        $queryLocale = $request->query('locale');
        if ($queryLocale && in_array($queryLocale, $availableLocales)) {
            return $queryLocale;
        }
        
        // 3. Check user preference (if authenticated)
        if ($request->user() && method_exists($request->user(), 'preferred_locale')) {
            $userLocale = $request->user()->preferred_locale;
            if ($userLocale && in_array($userLocale, $availableLocales)) {
                return $userLocale;
            }
        }
        
        // 4. Check session
        $sessionLocale = Session::get('locale');
        if ($sessionLocale && in_array($sessionLocale, $availableLocales)) {
            return $sessionLocale;
        }
        
        // 5. Check browser Accept-Language header
        $browserLocale = $this->getBrowserLocale($request, $availableLocales);
        if ($browserLocale) {
            return $browserLocale;
        }
        
        // 6. Fallback to default locale
        return $defaultLocale;
    }
    
    /**
     * Extract locale from URL segment
     */
    protected function getLocaleFromUrl(Request $request): ?string
    {
        // First check route parameter (for localized routes like {locale}/admin)
        $routeLocale = $request->route('locale');
        if ($routeLocale && preg_match('/^[a-z]{2}(-[A-Z]{2})?$/', $routeLocale)) {
            return $routeLocale;
        }
        
        // Fallback to URL segments
        $segments = $request->segments();
        
        // Check if first segment is a locale
        if (!empty($segments)) {
            $firstSegment = $segments[0];
            
            // Common locale patterns (2-letter, 2-letter with country)
            if (preg_match('/^[a-z]{2}(-[A-Z]{2})?$/', $firstSegment)) {
                return $firstSegment;
            }
        }
        
        return null;
    }
    
    /**
     * Get locale from browser Accept-Language header
     */
    protected function getBrowserLocale(Request $request, array $availableLocales): ?string
    {
        $acceptLanguage = $request->header('Accept-Language');
        
        if (!$acceptLanguage) {
            return null;
        }
        
        // Parse Accept-Language header
        $languages = [];
        $parts = explode(',', $acceptLanguage);
        
        foreach ($parts as $part) {
            $part = trim($part);
            $quality = 1.0;
            
            if (strpos($part, ';q=') !== false) {
                [$lang, $q] = explode(';q=', $part, 2);
                $quality = (float) $q;
            } else {
                $lang = $part;
            }
            
            $languages[$lang] = $quality;
        }
        
        // Sort by quality (preference)
        arsort($languages);
        
        // Find best match
        foreach ($languages as $lang => $quality) {
            // Exact match
            if (in_array($lang, $availableLocales)) {
                return $lang;
            }
            
            // Language without country code (e.g., 'en' from 'en-US')
            $langCode = substr($lang, 0, 2);
            if (in_array($langCode, $availableLocales)) {
                return $langCode;
            }
            
            // Find locale that starts with the language code
            foreach ($availableLocales as $availableLocale) {
                if (strpos($availableLocale, $langCode) === 0) {
                    return $availableLocale;
                }
            }
        }
        
        return null;
    }
    
    /**
     * Check if the current route should be localized
     */
    protected function shouldLocalizeRoute(Request $request): bool
    {
        $excludedRoutes = config('localization.excluded_routes', [
            'api/*',
            'admin/api/*',
            'webhooks/*',
        ]);
        
        foreach ($excludedRoutes as $pattern) {
            if ($request->is($pattern)) {
                return false;
            }
        }
        
        return true;
    }
}
