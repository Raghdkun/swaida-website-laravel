<?php

require_once 'vendor/autoload.php';

$app = require_once 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Translation;

echo "Total translations: " . Translation::count() . "\n";
echo "Distinct groups: " . Translation::distinct('group')->count() . "\n";
echo "Groups: " . Translation::distinct()->pluck('group')->implode(', ') . "\n";