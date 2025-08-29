# Laravel Localization System Guide

This guide explains how to use the comprehensive localization system implemented in this Laravel application.

## Overview

The localization system supports both database-driven and static file translations with intelligent caching, admin interface, and powerful CLI commands.

## Available Artisan Commands

### 1. Import Translations (`translations:import`)

Imports static translation files into the database.

```bash
# Import all translations for all locales
php artisan translations:import

# Import specific locale
php artisan translations:import --locale=en

# Import specific group
php artisan translations:import --group=common

# Import with force (overwrite existing)
php artisan translations:import --force

# Dry run (preview changes without applying)
php artisan translations:import --dry-run
```

**Options:**
- `--locale=LOCALE`: Import only specific locale(s)
- `--group=GROUP`: Import only specific group(s)
- `--force`: Overwrite existing translations
- `--dry-run`: Preview changes without applying them

### 2. Export Translations (`translations:export`)

Exports database translations to static files.

```bash
# Export all translations
php artisan translations:export

# Export specific locale
php artisan translations:export --locale=en

# Export specific group
php artisan translations:export --group=common

# Force overwrite existing files
php artisan translations:export --force
```

**Options:**
- `--locale=LOCALE`: Export only specific locale(s)
- `--group=GROUP`: Export only specific group(s)
- `--force`: Overwrite existing static files

### 3. Sync Translations (`translations:sync`)

Bidirectional synchronization between database and static files.

```bash
# Export from database to static files
php artisan translations:sync --direction=export --locale=en --group=common

# Import from static files to database
php artisan translations:sync --direction=import --locale=ar --group=common

# Force overwrite during sync
php artisan translations:sync --direction=export --force
```

**Options:**
- `--direction=DIRECTION`: `import` or `export`
- `--locale=LOCALE`: Sync specific locale(s)
- `--group=GROUP`: Sync specific group(s)
- `--force`: Force overwrite existing data

### 4. Clear Translation Cache (`translations:clear-cache`)

Manages translation caching with statistics.

```bash
# Clear all translation cache
php artisan translations:clear-cache

# Clear with statistics
php artisan translations:clear-cache --stats

# Clear specific locale cache
php artisan translations:clear-cache --locale=en

# Clear specific group cache
php artisan translations:clear-cache --group=common

# Warm up cache after clearing
php artisan translations:clear-cache --warm-up
```

**Options:**
- `--stats`: Show cache statistics before and after clearing
- `--locale=LOCALE`: Clear cache for specific locale(s)
- `--group=GROUP`: Clear cache for specific group(s)
- `--warm-up`: Warm up cache after clearing

## How the System Works

### Architecture Components

1. **LocalizationService**: Core service handling translation retrieval and management
2. **TranslationCacheService**: Redis-based caching layer for performance
3. **Translation Model**: Eloquent model for database translations
4. **LocaleMiddleware**: Automatic locale detection and setting
5. **Admin Interface**: Web-based translation management

### Translation Priority

The system follows this priority order:
1. **Database translations** (highest priority)
2. **Static file translations** (fallback)
3. **Translation key** (final fallback)

### Caching Strategy

- **Redis caching** with configurable TTL (default: 1 hour)
- **Automatic cache invalidation** when translations are updated
- **Cache warming** for improved performance
- **Statistics tracking** for cache efficiency monitoring

### Database Schema

The `translations` table includes:
- `locale`: Language code (e.g., 'en', 'ar')
- `group`: Translation group (e.g., 'common', 'auth')
- `key`: Translation key
- `value`: Translation value
- `source`: 'static' or 'dynamic'
- `metadata`: Additional data (JSON)
- `is_active`: Enable/disable translations

## Usage Examples

### Basic Translation Retrieval

```php
// Using the service
$localizationService = app(LocalizationService::class);
$translation = $localizationService->get('welcome', [], 'en', 'common');

// Using Laravel's trans() helper (fallback)
$translation = trans('common.welcome');
```

### Frontend Integration (React)

```tsx
// Using the translation hook
import { useTranslation } from '@/hooks/useTranslation';

function MyComponent() {
    const { t, locale, setLocale } = useTranslation();
    
    return (
        <div>
            <h1>{t('common.welcome')}</h1>
            <button onClick={() => setLocale('ar')}>
                Switch to Arabic
            </button>
        </div>
    );
}
```

### Setting Translations Programmatically

```php
$localizationService = app(LocalizationService::class);

// Set a new translation
$localizationService->set(
    'new_key',
    'New Value',
    'en',
    'common',
    ['created_by' => 'admin']
);
```

## Workflow Examples

### Initial Setup

1. **Create translation files** in `resources/lang/`:
   ```
   resources/lang/en/common.php
   resources/lang/ar/common.php
   ```

2. **Import to database**:
   ```bash
   php artisan translations:import
   ```

3. **Verify import**:
   ```bash
   php artisan translations:clear-cache --stats
   ```

### Development Workflow

1. **Add translations via admin interface** or programmatically
2. **Export to static files** for version control:
   ```bash
   php artisan translations:export --force
   ```
3. **Clear cache** after changes:
   ```bash
   php artisan translations:clear-cache --warm-up
   ```

### Production Deployment

1. **Import static files** to database:
   ```bash
   php artisan translations:import --force
   ```
2. **Warm up cache**:
   ```bash
   php artisan translations:clear-cache --warm-up
   ```

## Configuration

### Locale Configuration

Add to `config/app.php` or create `config/localization.php`:

```php
'locales' => [
    'en' => [
        'name' => 'English',
        'native' => 'English',
        'flag' => '🇺🇸',
        'direction' => 'ltr',
    ],
    'ar' => [
        'name' => 'Arabic',
        'native' => 'العربية',
        'flag' => '🇸🇦',
        'direction' => 'rtl',
    ],
],
```

### Cache Configuration

In `config/cache.php`, ensure Redis is configured:

```php
'default' => env('CACHE_DRIVER', 'redis'),
```

## Troubleshooting

### Common Issues

1. **"Call to undefined method" errors**:
   - Clear application cache: `php artisan cache:clear`
   - Clear config cache: `php artisan config:clear`

2. **Translations not updating**:
   - Clear translation cache: `php artisan translations:clear-cache`
   - Check database connection

3. **Performance issues**:
   - Enable Redis caching
   - Warm up cache: `php artisan translations:clear-cache --warm-up`
   - Check cache statistics: `php artisan translations:clear-cache --stats`

### Debug Commands

```bash
# Check translation statistics
php test_translations.php

# Verify cache status
php artisan translations:clear-cache --stats

# Test specific translation
php artisan tinker
>>> app(App\Services\LocalizationService::class)->get('welcome', [], 'en', 'common')
```

## Admin Interface

Access the translation management interface at:
- **URL**: `/admin/translations`
- **Features**: CRUD operations, bulk actions, filtering, statistics
- **Permissions**: Requires admin authentication

## API Endpoints

The system provides RESTful API endpoints:
- `GET /admin/translations` - List translations
- `POST /admin/translations` - Create translation
- `PUT /admin/translations/{id}` - Update translation
- `DELETE /admin/translations/{id}` - Delete translation

## Best Practices

1. **Use semantic keys**: `auth.login.title` instead of `login_title`
2. **Group related translations**: Keep related translations in the same group
3. **Regular exports**: Export database translations to static files for version control
4. **Cache management**: Clear cache after bulk changes
5. **Testing**: Test translations in all supported locales
6. **Fallbacks**: Always provide fallback translations in the default locale

This localization system provides a robust, scalable solution for multi-language applications with both developer-friendly CLI tools and user-friendly admin interfaces.