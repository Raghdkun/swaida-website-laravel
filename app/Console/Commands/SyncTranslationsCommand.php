<?php

namespace App\Console\Commands;

use App\Services\LocalizationService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;

class SyncTranslationsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'translations:sync 
                            {--locale=* : Specific locales to sync (default: all)}
                            {--group=* : Specific groups to sync (default: all)}
                            {--direction=both : Sync direction (import, export, both)}
                            {--force : Overwrite existing translations}
                            {--dry-run : Show what would be synced without actually syncing}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Synchronize translations between database and static files';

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
        $direction = $this->option('direction');
        $force = $this->option('force');
        $dryRun = $this->option('dry-run');

        if (!in_array($direction, ['import', 'export', 'both'])) {
            $this->error('Invalid direction. Supported directions: import, export, both');
            return Command::FAILURE;
        }

        $this->info('Starting translation synchronization...');
        
        if ($dryRun) {
            $this->warn('DRY RUN MODE - No changes will be made');
        }

        $results = [
            'import' => ['imported' => 0, 'updated' => 0, 'skipped' => 0],
            'export' => ['exported' => 0, 'skipped' => 0]
        ];

        // Import from static files to database
        if (in_array($direction, ['import', 'both'])) {
            $this->info('\n=== IMPORTING FROM STATIC FILES TO DATABASE ===');
            $importResults = $this->runImport($locales, $groups, $force, $dryRun);
            $results['import'] = $importResults;
        }

        // Export from database to static files
        if (in_array($direction, ['export', 'both'])) {
            $this->info('\n=== EXPORTING FROM DATABASE TO STATIC FILES ===');
            $exportResults = $this->runExport($locales, $groups, $force, $dryRun);
            $results['export'] = $exportResults;
        }

        $this->displaySummary($results, $direction);

        if (!$dryRun) {
            $this->info('\nClearing translation cache...');
            $this->localizationService->clearCache();
            $this->info('Cache cleared successfully.');
        }

        return Command::SUCCESS;
    }

    /**
     * Run import process
     */
    protected function runImport(array $locales, ?array $groups, bool $force, bool $dryRun): array
    {
        $totalImported = 0;
        $totalUpdated = 0;
        $totalSkipped = 0;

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
                $totalUpdated += $result['updated'];
                $totalSkipped += $result['skipped'];
                
                $this->line("    Imported: {$result['imported']}, Updated: {$result['updated']}, Skipped: {$result['skipped']}");
            }
        }

        return [
            'imported' => $totalImported,
            'updated' => $totalUpdated,
            'skipped' => $totalSkipped
        ];
    }

    /**
     * Run export process
     */
    protected function runExport(array $locales, ?array $groups, bool $force, bool $dryRun): array
    {
        $totalExported = 0;
        $totalSkipped = 0;

        foreach ($locales as $locale) {
            $this->info("Processing locale: {$locale}");
            
            $localeDir = resource_path("lang/{$locale}");
            
            if (!$dryRun && !File::exists($localeDir)) {
                File::makeDirectory($localeDir, 0755, true);
                $this->line("  Created directory: {$localeDir}");
            }

            // Get all groups for this locale
            $availableGroups = $this->localizationService->getTranslationGroups($locale);
            
            // Filter groups if specified
            if ($groups) {
                $availableGroups = array_filter($availableGroups, function($group) use ($groups) {
                    return in_array($group, $groups);
                });
            }

            foreach ($availableGroups as $group) {
                $this->line("  Processing group: {$group}");
                
                $translations = $this->localizationService->exportDatabaseTranslations($locale, $group);
                
                if (empty($translations)) {
                    $this->line("    No translations found for group: {$group}");
                    continue;
                }

                $filename = "{$group}.php";
                $filepath = "{$localeDir}/{$filename}";
                
                if (!$force && !$dryRun && File::exists($filepath)) {
                    $this->warn("    File exists, skipping: {$filename} (use --force to overwrite)");
                    $totalSkipped++;
                    continue;
                }

                if ($dryRun) {
                    $this->line("    Would export to: {$filepath}");
                    $this->line("    Translations count: " . count($translations));
                    $totalExported++;
                } else {
                    $export = var_export($translations, true);
                    $content = "<?php\n\nreturn {$export};\n";
                    
                    File::put($filepath, $content);
                    $this->line("    Exported: {$filename} (" . count($translations) . " translations)");
                    $totalExported++;
                }
            }
        }

        return [
            'exported' => $totalExported,
            'skipped' => $totalSkipped
        ];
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
        $updated = 0;
        $skipped = 0;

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
                $updated += $result['updated'];
                $skipped += $result['skipped'];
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
            'updated' => $updated,
            'skipped' => $skipped
        ];
    }

    /**
     * Display summary of sync results
     */
    protected function displaySummary(array $results, string $direction): void
    {
        $this->newLine();
        $this->info('=== SYNCHRONIZATION SUMMARY ===');
        
        $tableData = [];
        
        if (in_array($direction, ['import', 'both'])) {
            $tableData[] = ['IMPORT', 'Imported', $results['import']['imported']];
            $tableData[] = ['IMPORT', 'Updated', $results['import']['updated']];
            $tableData[] = ['IMPORT', 'Skipped', $results['import']['skipped']];
        }
        
        if (in_array($direction, ['export', 'both'])) {
            $tableData[] = ['EXPORT', 'Exported', $results['export']['exported']];
            $tableData[] = ['EXPORT', 'Skipped', $results['export']['skipped']];
        }
        
        $this->table(['Direction', 'Action', 'Count'], $tableData);
    }
}
