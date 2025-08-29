<?php

namespace App\Console\Commands;

use App\Services\LocalizationService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;

class ImportTranslationsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'translations:import 
                            {--locale=* : Specific locales to import (default: all)}
                            {--group=* : Specific groups to import (default: all)}
                            {--force : Overwrite existing translations}
                            {--dry-run : Show what would be imported without actually importing}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Import translations from static files to database';

    protected LocalizationService $localizationService;

    public function __construct(LocalizationService $localizationService)
    {
        parent::__construct();
        $this->localizationService = $localizationService;
    }

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $locales = $this->option('locale') ?: $this->localizationService->getAvailableLocales();
        $groups = $this->option('group');
        $force = $this->option('force');
        $dryRun = $this->option('dry-run');

        $this->info('Starting translation import...');
        
        if ($dryRun) {
            $this->warn('DRY RUN MODE - No changes will be made');
        }

        $totalImported = 0;
        $totalSkipped = 0;
        $totalUpdated = 0;

        foreach ($locales as $locale) {
            $this->info("Processing locale: {$locale}");
            
            $langPath = resource_path("lang/{$locale}");
            
            if (!File::exists($langPath)) {
                $this->warn("Language directory not found: {$langPath}");
                continue;
            }

            $files = File::files($langPath);
            
            foreach ($files as $file) {
                $group = pathinfo($file->getFilename(), PATHINFO_FILENAME);
                
                // Skip if specific groups are requested and this isn't one of them
                if ($groups && !in_array($group, $groups)) {
                    continue;
                }

                $this->line("  Processing group: {$group}");
                
                $translations = include $file->getPathname();
                
                if (!is_array($translations)) {
                    $this->warn("    Invalid translation file format: {$file->getFilename()}");
                    continue;
                }

                $result = $this->importTranslationsArray(
                    $translations, 
                    $locale, 
                    $group, 
                    $force, 
                    $dryRun
                );
                
                $totalImported += $result['imported'];
                $totalSkipped += $result['skipped'];
                $totalUpdated += $result['updated'];
                
                $this->line("    Imported: {$result['imported']}, Updated: {$result['updated']}, Skipped: {$result['skipped']}");
            }
        }

        $this->newLine();
        $this->info('Import completed!');
        $this->table(
            ['Action', 'Count'],
            [
                ['Imported', $totalImported],
                ['Updated', $totalUpdated],
                ['Skipped', $totalSkipped],
                ['Total Processed', $totalImported + $totalUpdated + $totalSkipped]
            ]
        );

        if (!$dryRun) {
            $this->info('Clearing translation cache...');
            $this->localizationService->clearCache();
            $this->info('Cache cleared successfully.');
        }

        return Command::SUCCESS;
    }

    /**
     * Import translations array recursively
     */
    protected function importTranslationsArray(
        array $translations, 
        string $locale, 
        string $group, 
        bool $force = false, 
        bool $dryRun = false,
        string $prefix = ''
    ): array {
        $imported = 0;
        $skipped = 0;
        $updated = 0;

        foreach ($translations as $key => $value) {
            $fullKey = $prefix ? "{$prefix}.{$key}" : $key;
            
            if (is_array($value)) {
                // Recursive call for nested arrays
                $result = $this->importTranslationsArray(
                    $value, 
                    $locale, 
                    $group, 
                    $force, 
                    $dryRun, 
                    $fullKey
                );
                
                $imported += $result['imported'];
                $skipped += $result['skipped'];
                $updated += $result['updated'];
            } else {
                if ($dryRun) {
                    $this->line("      Would import: {$group}.{$fullKey} = {$value}");
                    $imported++;
                } else {
                    $result = $this->localizationService->importStaticTranslation(
                        $fullKey,
                        $value,
                        $locale,
                        $group,
                        $force
                    );
                    
                    if ($result['action'] === 'imported') {
                        $imported++;
                    } elseif ($result['action'] === 'updated') {
                        $updated++;
                    } else {
                        $skipped++;
                    }
                }
            }
        }

        return [
            'imported' => $imported,
            'skipped' => $skipped,
            'updated' => $updated
        ];
    }
}
