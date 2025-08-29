<?php

namespace App\Console\Commands;

use App\Services\LocalizationService;
use App\Services\TranslationCacheService;
use Illuminate\Console\Command;

class ClearTranslationCacheCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'translations:clear-cache 
                            {--locale=* : Clear cache for specific locales only}
                            {--group=* : Clear cache for specific groups only}
                            {--stats : Show cache statistics before clearing}
                            {--warm-up : Warm up cache after clearing}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Clear translation cache with optional filtering and warm-up';

    protected LocalizationService $localizationService;
    protected TranslationCacheService $cacheService;

    public function __construct(
        LocalizationService $localizationService,
        TranslationCacheService $cacheService
    ) {
        parent::__construct();
        $this->localizationService = $localizationService;
        $this->cacheService = $cacheService;
    }

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $locales = $this->option('locale');
        $groups = $this->option('group');
        $showStats = $this->option('stats');
        $warmUp = $this->option('warm-up');

        // Show cache statistics before clearing
        if ($showStats) {
            $this->displayCacheStats();
        }

        $this->info('Clearing translation cache...');

        $clearedCount = 0;

        // Clear specific locales if provided
        if ($locales) {
            foreach ($locales as $locale) {
                $this->line("Clearing cache for locale: {$locale}");
                $this->cacheService->clearLocale($locale);
                $clearedCount++;
            }
        }
        // Clear specific groups if provided
        elseif ($groups) {
            foreach ($groups as $group) {
                $this->line("Clearing cache for group: {$group}");
                $this->cacheService->clearGroup($group);
                $clearedCount++;
            }
        }
        // Clear all translation cache
        else {
            $this->line('Clearing all translation cache...');
            $this->cacheService->clearAll();
            $clearedCount = 1;
        }

        $this->info("Successfully cleared {$clearedCount} cache " . ($clearedCount === 1 ? 'entry' : 'entries') . '.');

        // Warm up cache if requested
        if ($warmUp) {
            $this->info('\nWarming up translation cache...');
            $this->warmUpCache($locales, $groups);
        }

        // Show final cache statistics
        if ($showStats) {
            $this->newLine();
            $this->info('Cache statistics after clearing:');
            $this->displayCacheStats();
        }

        return Command::SUCCESS;
    }

    /**
     * Display cache statistics
     */
    protected function displayCacheStats(): void
    {
        $stats = $this->cacheService->getStats();

        $this->info('=== TRANSLATION CACHE STATISTICS ===');

        $tableData = [
            ['All Translations Cached', $stats['all_translations_cached'] ? 'Yes' : 'No'],
            ['Groups Cache Active', $stats['groups_cached'] ? 'Yes' : 'No'],
            ['Cache Size', $this->formatBytes($stats['cache_size'])],
            ['Cached Locales', count($stats['cached_locales'])],
            ['Cached Groups', count($stats['cached_groups'])],
        ];

        if ($stats['last_updated']) {
            $tableData[] = ['Last Updated', $stats['last_updated']];
        }

        $this->table(['Metric', 'Value'], $tableData);
    }

    /**
     * Warm up translation cache
     */
    protected function warmUpCache(?array $locales, ?array $groups): void
    {
        $availableLocales = $locales ?: $this->localizationService->getAvailableLocales();
        $warmedCount = 0;

        foreach ($availableLocales as $locale) {
            $this->line("Warming up cache for locale: {$locale}");
            
            // Get available groups for this locale
            $availableGroups = $this->localizationService->getTranslationGroups($locale);
            
            // Filter groups if specified
            if ($groups) {
                $availableGroups = array_filter($availableGroups, function($group) use ($groups) {
                    return in_array($group['name'], $groups);
                });
            }

            foreach ($availableGroups as $groupData) {
                $group = $groupData['name'];
                $this->line("  Warming up group: {$group}");
                
                // This will cache the translations
                $translations = $this->cacheService->getTranslations($locale, $group);
                
                if (!empty($translations)) {
                    $warmedCount++;
                    $this->line("    Cached " . count($translations) . " translations");
                }
            }
        }

        $this->info("Successfully warmed up {$warmedCount} cache " . ($warmedCount === 1 ? 'entry' : 'entries') . '.');
    }

    /**
     * Format bytes to human readable format
     */
    protected function formatBytes(int $bytes, int $precision = 2): string
    {
        $units = ['B', 'KB', 'MB', 'GB', 'TB'];
        
        for ($i = 0; $bytes > 1024 && $i < count($units) - 1; $i++) {
            $bytes /= 1024;
        }
        
        return round($bytes, $precision) . ' ' . $units[$i];
    }
}
