<?php

namespace App\Services;

use App\Models\Translation;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Lang;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

class LocalizationService
{
    protected array $loadedTranslations = [];
    protected array $availableLocales = [];
    protected string $defaultLocale;
    protected string $fallbackLocale;
    protected TranslationCacheService $cacheService;
    
    public function __construct(TranslationCacheService $cacheService)
    {
        $this->cacheService = $cacheService;
        $this->defaultLocale = config('app.locale', 'en');
        $this->fallbackLocale = config('app.fallback_locale', 'en');
        $this->loadAvailableLocales();
    }

    /**
     * Get translation with intelligent fallback
     */
    public function get(
        string $key,
        array $replace = [],
        string $locale = null,
        string $group = null
    ): string {
        $locale = $locale ?? app()->getLocale();
        $originalKey = $key;
        
        // Parse key if it contains group (e.g., 'auth.login')
        if (!$group && Str::contains($key, '.')) {
            $parts = explode('.', $key, 2);
            $group = $parts[0];
            $key = $parts[1];
        }
        
        // Try database translation first
        $translation = $this->getFromDatabase($key, $locale, $group);
        
        // Fallback to static files if not found in database
        if ($translation === null) {
            $translation = $this->getFromStaticFiles($originalKey, $locale, $replace);
        }
        
        // Final fallback to key itself
        if ($translation === null) {
            $translation = $originalKey;
        }
        
        // Apply replacements
        return $this->applyReplacements($translation, $replace);
    }

    /**
     * Get translation from database with caching
     */
    protected function getFromDatabase(
        string $key,
        string $locale,
        string $group = null
    ): ?string {
        if ($group) {
            // Get cached group translations
            $groupTranslations = $this->cacheService->getGroupTranslations($group, $locale);
            
            if (isset($groupTranslations[$key])) {
                return $groupTranslations[$key];
            }
            
            // Try fallback locale if not found
            if ($locale !== $this->fallbackLocale) {
                $fallbackTranslations = $this->cacheService->getGroupTranslations($group, $this->fallbackLocale);
                if (isset($fallbackTranslations[$key])) {
                    return $fallbackTranslations[$key];
                }
            }
        } else {
            // Get all cached translations for locale
            $localeTranslations = $this->cacheService->getLocaleTranslations($locale);
            
            // Search through all groups
            foreach ($localeTranslations as $groupName => $translations) {
                if (isset($translations[$key])) {
                    return $translations[$key];
                }
            }
            
            // Try fallback locale if not found
            if ($locale !== $this->fallbackLocale) {
                $fallbackTranslations = $this->cacheService->getLocaleTranslations($this->fallbackLocale);
                foreach ($fallbackTranslations as $groupName => $translations) {
                    if (isset($translations[$key])) {
                        return $translations[$key];
                    }
                }
            }
        }
        
        return null;
    }

    /**
     * Get translation from static files
     */
    protected function getFromStaticFiles(
        string $key,
        string $locale,
        array $replace = []
    ): ?string {
        // Try current locale
        $translation = Lang::get($key, $replace, $locale);
        
        if ($translation !== $key) {
            return $translation;
        }
        
        // Try fallback locale if different
        if ($locale !== $this->fallbackLocale) {
            $translation = Lang::get($key, $replace, $this->fallbackLocale);
            
            if ($translation !== $key) {
                return $translation;
            }
        }
        
        return null;
    }

    /**
     * Get all translations for a group with caching
     */
    public function getGroup(
        string $group,
        string $locale = null
    ): array {
        $locale = $locale ?? app()->getLocale();
        
        // Get from cache first
        $dbTranslations = $this->cacheService->getGroupTranslations($group, $locale);
        
        // Get from static files
        $staticTranslations = $this->getStaticGroupTranslations($group, $locale);
        
        // Database translations take precedence
        return array_merge($staticTranslations, $dbTranslations);
    }

    /**
     * Get static group translations
     */
    protected function getStaticGroupTranslations(string $group, string $locale): array
    {
        $path = resource_path("lang/{$locale}/{$group}.php");
        
        if (File::exists($path)) {
            $translations = include $path;
            return $this->flattenTranslationArray($translations);
        }
        
        return [];
    }

    /**
     * Flatten nested translation array using dot notation
     */
    protected function flattenTranslationArray(array $translations, string $prefix = ''): array
    {
        $flattened = [];
        
        foreach ($translations as $key => $value) {
            $fullKey = $prefix ? "{$prefix}.{$key}" : $key;
            
            if (is_array($value)) {
                $flattened = array_merge($flattened, $this->flattenTranslationArray($value, $fullKey));
            } else {
                $flattened[$fullKey] = $value;
            }
        }
        
        return $flattened;
    }

    /**
     * Set translation in database and clear cache
     */
    public function set(
        string $key,
        string $value,
        string $locale = null,
        string $group = null,
        array $metadata = []
    ): Translation {
        $locale = $locale ?? app()->getLocale();
        
        // Parse key if it contains group
        if (!$group && Str::contains($key, '.')) {
            $parts = explode('.', $key, 2);
            $group = $parts[0];
            $key = $parts[1];
        }
        
        $translation = Translation::updateOrCreate(
            [
                'locale' => $locale,
                'group' => $group,
                'key' => $key,
            ],
            [
                'value' => $value,
                'source' => 'dynamic',
                'metadata' => $metadata,
                'is_active' => true,
            ]
        );
        
        // Clear relevant caches
        if ($group) {
            $this->cacheService->clearTranslation($group, $locale);
        } else {
            $this->cacheService->clearLocale($locale);
        }
        
        return $translation;
    }

    /**
     * Import static translations to database
     */
    public function importStaticTranslations(
        string $locale = null,
        string $group = null
    ): int {
        $locale = $locale ?? $this->defaultLocale;
        $imported = 0;
        
        $langPath = resource_path("lang/{$locale}");
        
        if (!File::isDirectory($langPath)) {
            return 0;
        }
        
        $files = File::files($langPath);
        
        foreach ($files as $file) {
            $fileGroup = pathinfo($file->getFilename(), PATHINFO_FILENAME);
            
            if ($group && $fileGroup !== $group) {
                continue;
            }
            
            $translations = include $file->getPathname();
            
            if (is_array($translations)) {
                $imported += $this->importTranslationArray(
                    $translations,
                    $locale,
                    $fileGroup
                );
            }
        }
        
        return $imported;
    }

    /**
     * Import translation array recursively
     */
    protected function importTranslationArray(
        array $translations,
        string $locale,
        string $group,
        string $prefix = ''
    ): int {
        $imported = 0;
        
        foreach ($translations as $key => $value) {
            $fullKey = $prefix ? "{$prefix}.{$key}" : $key;
            
            if (is_array($value)) {
                $imported += $this->importTranslationArray(
                    $value,
                    $locale,
                    $group,
                    $fullKey
                );
            } else {
                Translation::updateOrCreate(
                    [
                        'locale' => $locale,
                        'group' => $group,
                        'key' => $fullKey,
                    ],
                    [
                        'value' => $value,
                        'source' => 'static',
                        'is_active' => true,
                    ]
                );
                $imported++;
            }
        }
        
        return $imported;
    }

    /**
     * Import a single static translation
     */
    public function importStaticTranslation(
        string $key,
        string $value,
        string $locale,
        string $group,
        bool $force = false
    ): array {
        $existing = Translation::where([
            'locale' => $locale,
            'group' => $group,
            'key' => $key,
        ])->first();
        
        if ($existing && !$force) {
            return ['action' => 'skipped', 'translation' => $existing];
        }
        
        $translation = Translation::updateOrCreate(
            [
                'locale' => $locale,
                'group' => $group,
                'key' => $key,
            ],
            [
                'value' => $value,
                'source' => 'static',
                'is_active' => true,
            ]
        );
        
        $action = $existing ? 'updated' : 'imported';
        
        return ['action' => $action, 'translation' => $translation];
    }

    /**
     * Export database translations to static files
     */
    public function exportToStaticFiles(
        string $locale = null,
        string $group = null
    ): bool {
        $locale = $locale ?? app()->getLocale();
        
        $query = Translation::active()->forLocale($locale);
        
        if ($group) {
            $query->forGroup($group);
        }
        
        $translations = $query->get()->groupBy('group');
        
        foreach ($translations as $groupName => $groupTranslations) {
            $this->exportGroupToFile($groupName, $groupTranslations, $locale);
        }
        
        return true;
    }

    /**
     * Export group translations to file
     */
    protected function exportGroupToFile(
        string $group,
        $translations,
        string $locale
    ): void {
        $langPath = resource_path("lang/{$locale}");
        
        if (!File::isDirectory($langPath)) {
            File::makeDirectory($langPath, 0755, true);
        }
        
        $array = [];
        
        foreach ($translations as $translation) {
            Arr::set($array, $translation->key, $translation->value);
        }
        
        $content = "<?php\n\nreturn " . var_export($array, true) . ";\n";
        
        File::put("{$langPath}/{$group}.php", $content);
    }

    /**
     * Get available locales
     */
    public function getAvailableLocales(): array
    {
        return $this->availableLocales;
    }

    /**
     * Load available locales from directories and database
     */
    protected function loadAvailableLocales(): void
    {
        $locales = collect();
        
        // Get from lang directories
        $langPath = resource_path('lang');
        if (File::isDirectory($langPath)) {
            $directories = File::directories($langPath);
            foreach ($directories as $dir) {
                $locales->push(basename($dir));
            }
        }
        
        // Get from database
        $dbLocales = Translation::distinct('locale')->pluck('locale');
        $locales = $locales->merge($dbLocales);
        
        $this->availableLocales = $locales->unique()->sort()->values()->toArray();
    }

    /**
     * Apply replacements to translation
     */
    protected function applyReplacements(string $translation, array $replace): string
    {
        if (empty($replace)) {
            return $translation;
        }
        
        foreach ($replace as $key => $value) {
            $translation = str_replace(
                [":$key", ":" . strtoupper($key), ":" . ucfirst($key)],
                [$value, strtoupper($value), ucfirst($value)],
                $translation
            );
        }
        
        return $translation;
    }

    /**
     * Clear all translation caches
     */
    public function clearCache(): void
    {
        $this->cacheService->clearAll();
        Translation::clearCache();
    }
    
    /**
     * Clear cache for specific locale
     */
    public function clearLocaleCache(string $locale): void
    {
        $this->cacheService->clearLocale($locale);
    }
    
    /**
     * Clear cache for specific group
     */
    public function clearGroupCache(string $group): void
    {
        $this->cacheService->clearGroup($group);
    }
    
    /**
     * Warm up cache for all locales
     */
    public function warmUpCache(): void
    {
        $this->cacheService->warmUpAll($this->availableLocales);
    }
    
    /**
     * Get cache statistics
     */
    public function getCacheStats(): array
    {
        return $this->cacheService->getStats();
    }

    /**
     * Get translation groups for a specific locale
     */
    public function getTranslationGroups(string $locale = null): array
    {
        $query = Translation::select('group')
            ->where('is_active', true)
            ->whereNotNull('group');
        
        if ($locale) {
            $query->where('locale', $locale);
        }
        
        return $query->distinct()->orderBy('group')->pluck('group')->toArray();
    }

    /**
     * Export database translations for a specific locale and group
     */
    public function exportDatabaseTranslations(string $locale, string $group): array
    {
        $translations = Translation::where('locale', $locale)
            ->where('group', $group)
            ->where('is_active', true)
            ->orderBy('key')
            ->get();

        $result = [];
        foreach ($translations as $translation) {
            $result[$translation->key] = $translation->value;
        }

        return $result;
    }

    /**
     * Get translation statistics
     */
    public function getStatistics(): array
    {
        return [
            'total_translations' => Translation::count(),
            'active_translations' => Translation::active()->count(),
            'static_translations' => Translation::static()->count(),
            'dynamic_translations' => Translation::dynamic()->count(),
            'available_locales' => count($this->availableLocales),
            'translation_groups' => Translation::distinct('group')->whereNotNull('group')->count(),
        ];
    }

    /**
     * Get translations for a specific group and locale
     * Delegates to the Translation model's static method
     */
    public function getTranslationsForGroup(string $locale, string $group = null): array
    {
        return Translation::getTranslationsForGroup($locale, $group);
    }
}