<?php

require_once 'vendor/autoload.php';

$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Services\LocalizationService;
use Illuminate\Support\Facades\App;

// Test the localization service
$localizationService = App::make(LocalizationService::class);

echo "=== TESTING LOCALIZATION SYSTEM ===\n\n";

// Test getting a translation
echo "1. Testing translation retrieval:\n";
$translation = $localizationService->get('welcome', [], 'en', 'common');
echo "   en.common.welcome: {$translation}\n";

$translation = $localizationService->get('welcome', [], 'ar', 'common');
echo "   ar.common.welcome: {$translation}\n\n";

// Test getting available locales
echo "2. Available locales: " . implode(', ', $localizationService->getAvailableLocales()) . "\n\n";

// Test getting translation groups
echo "3. Translation groups for 'en': " . implode(', ', $localizationService->getTranslationGroups('en')) . "\n";
echo "   Translation groups for 'ar': " . implode(', ', $localizationService->getTranslationGroups('ar')) . "\n\n";

// Test statistics
echo "4. Translation statistics:\n";
$stats = $localizationService->getStatistics();
foreach ($stats as $key => $value) {
    echo "   {$key}: {$value}\n";
}

echo "\n=== TEST COMPLETED ===\n";