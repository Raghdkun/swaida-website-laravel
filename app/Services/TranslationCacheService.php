<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use App\Models\Translation;

class TranslationCacheService
{
    /**
     * Cache key prefix for translations
     */
    const CACHE_PREFIX = 'translations';
    
    /**
     * Cache key for locale translations
     */
    const LOCALE_CACHE_KEY = self::CACHE_PREFIX . '.locale';
    
    /**
     * Cache key for group translations
     */
    const GROUP_CACHE_KEY = self::CACHE_PREFIX . '.group';
    
    /**
     * Cache key for all translations
     */
    const ALL_CACHE_KEY = self::CACHE_PREFIX . '.all';
    
    /**
     * Cache key for active groups
     */
    const GROUPS_CACHE_KEY = self::CACHE_PREFIX . '.groups';
    
    /**
     * Default cache TTL in seconds (24 hours)
     */
    const DEFAULT_TTL = 86400;
    
    /**
     * Get translations for a specific locale
     */
    public function getLocaleTranslations(string $locale): array
    {
        $cacheKey = $this->getLocaleCacheKey($locale);
        
        return Cache::remember($cacheKey, self::DEFAULT_TTL, function () use ($locale) {
            Log::info("Loading translations from database for locale: {$locale}");
            
            return Translation::where('locale', $locale)
                ->where('is_active', true)
                ->whereNotNull('group')
                ->get()
                ->groupBy('group')
                ->map(function ($translations) {
                    return $translations->pluck('value', 'key')->toArray();
                })
                ->toArray();
        });
    }
    
    /**
     * Get translations for a specific group and locale
     */
    public function getGroupTranslations(string $group, string $locale): array
    {
        $cacheKey = $this->getGroupCacheKey($group, $locale);
        
        return Cache::remember($cacheKey, self::DEFAULT_TTL, function () use ($group, $locale) {
            Log::info("Loading group translations from database: {$group}.{$locale}");
            
            return Translation::where('group', $group)
                ->where('locale', $locale)
                ->where('is_active', true)
                ->pluck('value', 'key')
                ->toArray();
        });
    }
    
    /**
     * Get all translations for all locales
     */
    public function getAllTranslations(): array
    {
        return Cache::remember(self::ALL_CACHE_KEY, self::DEFAULT_TTL, function () {
            Log::info('Loading all translations from database');
            
            return Translation::where('is_active', true)
                ->whereNotNull('group')
                ->get()
                ->groupBy(['locale', 'group'])
                ->map(function ($localeTranslations) {
                    return $localeTranslations->map(function ($groupTranslations) {
                        return $groupTranslations->pluck('value', 'key')->toArray();
                    })->toArray();
                })
                ->toArray();
        });
    }
    
    /**
     * Get active translation groups
     */
    public function getActiveGroups(): array
    {
        return Cache::remember(self::GROUPS_CACHE_KEY, self::DEFAULT_TTL, function () {
            Log::info('Loading active translation groups from database');
            
            return Translation::where('is_active', true)
                ->whereNotNull('group')
                ->distinct('group')
                ->orderBy('group')
                ->pluck('group')
                ->toArray();
        });
    }
    
    /**
     * Clear all translation caches
     */
    public function clearAll(): void
    {
        $this->clearByPattern(self::CACHE_PREFIX . '.*');
        Log::info('Cleared all translation caches');
    }
    
    /**
     * Clear cache for a specific locale
     */
    public function clearLocale(string $locale): void
    {
        $cacheKey = $this->getLocaleCacheKey($locale);
        Cache::forget($cacheKey);
        
        // Also clear group caches for this locale
        $this->clearByPattern(self::GROUP_CACHE_KEY . '.*.' . $locale);
        
        // Clear all translations cache as it contains this locale
        Cache::forget(self::ALL_CACHE_KEY);
        
        Log::info("Cleared translation cache for locale: {$locale}");
    }
    
    /**
     * Clear cache for a specific group
     */
    public function clearGroup(string $group): void
    {
        // Clear group caches for all locales
        $this->clearByPattern(self::GROUP_CACHE_KEY . '.' . $group . '.*');
        
        // Clear locale caches as they contain this group
        $this->clearByPattern(self::LOCALE_CACHE_KEY . '.*');
        
        // Clear all translations cache
        Cache::forget(self::ALL_CACHE_KEY);
        
        // Clear groups cache
        Cache::forget(self::GROUPS_CACHE_KEY);
        
        Log::info("Cleared translation cache for group: {$group}");
    }
    
    /**
     * Clear cache for a specific translation
     */
    public function clearTranslation(string $group, string $locale): void
    {
        $groupCacheKey = $this->getGroupCacheKey($group, $locale);
        Cache::forget($groupCacheKey);
        
        $localeCacheKey = $this->getLocaleCacheKey($locale);
        Cache::forget($localeCacheKey);
        
        Cache::forget(self::ALL_CACHE_KEY);
        
        Log::info("Cleared translation cache for: {$group}.{$locale}");
    }
    
    /**
     * Warm up cache for a specific locale
     */
    public function warmUpLocale(string $locale): void
    {
        $this->getLocaleTranslations($locale);
        Log::info("Warmed up translation cache for locale: {$locale}");
    }
    
    /**
     * Warm up cache for all active locales
     */
    public function warmUpAll(array $locales): void
    {
        foreach ($locales as $locale) {
            $this->warmUpLocale($locale);
        }
        
        // Also warm up groups cache
        $this->getActiveGroups();
        
        Log::info('Warmed up translation cache for all locales');
    }
    
    /**
     * Get cache statistics
     */
    public function getStats(): array
    {
        $stats = [
            'cached_locales' => [],
            'cached_groups' => [],
            'cache_size' => 0,
            'last_updated' => null,
        ];
        
        // This is a simplified version - in production you might want to use
        // Redis or another cache driver that supports pattern matching
        try {
            $allCached = Cache::has(self::ALL_CACHE_KEY);
            $groupsCached = Cache::has(self::GROUPS_CACHE_KEY);
            
            $stats['all_translations_cached'] = $allCached;
            $stats['groups_cached'] = $groupsCached;
            
            // You could extend this to check specific locale/group caches
            // if your cache driver supports pattern matching
            
        } catch (\Exception $e) {
            Log::warning('Failed to get cache stats: ' . $e->getMessage());
        }
        
        return $stats;
    }
    
    /**
     * Get cache key for locale translations
     */
    private function getLocaleCacheKey(string $locale): string
    {
        return self::LOCALE_CACHE_KEY . '.' . $locale;
    }
    
    /**
     * Get cache key for group translations
     */
    private function getGroupCacheKey(string $group, string $locale): string
    {
        return self::GROUP_CACHE_KEY . '.' . $group . '.' . $locale;
    }
    
    /**
     * Clear cache entries by pattern (simplified version)
     */
    private function clearByPattern(string $pattern): void
    {
        // This is a simplified implementation
        // In production, you might want to use Redis with SCAN or similar
        // For now, we'll clear the main caches that we know about
        
        if (str_contains($pattern, self::LOCALE_CACHE_KEY)) {
            // Clear known locale caches - you might want to track these
            $commonLocales = ['en', 'ar', 'fr', 'es', 'de'];
            foreach ($commonLocales as $locale) {
                Cache::forget($this->getLocaleCacheKey($locale));
            }
        }
        
        if (str_contains($pattern, self::GROUP_CACHE_KEY)) {
            // Clear known group caches - you might want to track these
            $activeGroups = $this->getActiveGroups();
            $commonLocales = ['en', 'ar', 'fr', 'es', 'de'];
            
            foreach ($activeGroups as $group) {
                foreach ($commonLocales as $locale) {
                    Cache::forget($this->getGroupCacheKey($group, $locale));
                }
            }
        }
        
        // Always clear the main caches
        Cache::forget(self::ALL_CACHE_KEY);
        Cache::forget(self::GROUPS_CACHE_KEY);
    }
    
    /**
     * Check if translations are cached for a locale
     */
    public function isCached(string $locale): bool
    {
        return Cache::has($this->getLocaleCacheKey($locale));
    }
    
    /**
     * Check if group translations are cached
     */
    public function isGroupCached(string $group, string $locale): bool
    {
        return Cache::has($this->getGroupCacheKey($group, $locale));
    }
    
    /**
     * Get cache TTL for debugging
     */
    public function getCacheTtl(): int
    {
        return self::DEFAULT_TTL;
    }
    
    /**
     * Force refresh cache for a locale
     */
    public function refreshLocale(string $locale): array
    {
        $this->clearLocale($locale);
        return $this->getLocaleTranslations($locale);
    }
    
    /**
     * Force refresh cache for a group
     */
    public function refreshGroup(string $group, string $locale): array
    {
        $cacheKey = $this->getGroupCacheKey($group, $locale);
        Cache::forget($cacheKey);
        return $this->getGroupTranslations($group, $locale);
    }
}