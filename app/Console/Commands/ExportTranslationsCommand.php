<?php

namespace App\Console\Commands;

use App\Services\LocalizationService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;

class ExportTranslationsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'translations:export 
                            {--locale=* : Specific locales to export (default: all)}
                            {--group=* : Specific groups to export (default: all)}
                            {--format=php : Export format (php, json)}
                            {--output= : Output directory (default: resources/lang)}
                            {--force : Overwrite existing files}
                            {--dry-run : Show what would be exported without actually exporting}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Export translations from database to static files';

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
        $format = $this->option('format');
        $outputDir = $this->option('output') ?: resource_path('lang');
        $force = $this->option('force');
        $dryRun = $this->option('dry-run');

        if (!in_array($format, ['php', 'json'])) {
            $this->error('Invalid format. Supported formats: php, json');
            return Command::FAILURE;
        }

        $this->info('Starting translation export...');
        
        if ($dryRun) {
            $this->warn('DRY RUN MODE - No files will be created');
        }

        $totalExported = 0;
        $totalSkipped = 0;

        foreach ($locales as $locale) {
            $this->info("Processing locale: {$locale}");
            
            $localeDir = "{$outputDir}/{$locale}";
            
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

                $filename = $this->getFilename($group, $format);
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
                    $content = $this->formatTranslations($translations, $format);
                    
                    File::put($filepath, $content);
                    $this->line("    Exported: {$filename} (" . count($translations) . " translations)");
                    $totalExported++;
                }
            }
        }

        $this->newLine();
        $this->info('Export completed!');
        $this->table(
            ['Action', 'Count'],
            [
                ['Exported', $totalExported],
                ['Skipped', $totalSkipped],
                ['Total Processed', $totalExported + $totalSkipped]
            ]
        );

        return Command::SUCCESS;
    }

    /**
     * Get filename based on group and format
     */
    protected function getFilename(string $group, string $format): string
    {
        return "{$group}.{$format}";
    }

    /**
     * Format translations based on the specified format
     */
    protected function formatTranslations(array $translations, string $format): string
    {
        switch ($format) {
            case 'json':
                return json_encode($translations, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
            
            case 'php':
            default:
                $export = var_export($translations, true);
                return "<?php\n\nreturn {$export};\n";
        }
    }
}
