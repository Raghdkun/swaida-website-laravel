<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Available Locales
    |--------------------------------------------------------------------------
    |
    | Define the locales that your application supports. These will be used
    | for locale detection and validation.
    |
    */
    'available_locales' => [
        'en' => [
            'name' => 'English',
            'native' => 'English',
            'flag' => '🇺🇸',
            'direction' => 'ltr',
        ],
        'es' => [
            'name' => 'Spanish',
            'native' => 'Español',
            'flag' => '🇪🇸',
            'direction' => 'ltr',
        ],
        'fr' => [
            'name' => 'French',
            'native' => 'Français',
            'flag' => '🇫🇷',
            'direction' => 'ltr',
        ],
        'de' => [
            'name' => 'German',
            'native' => 'Deutsch',
            'flag' => '🇩🇪',
            'direction' => 'ltr',
        ],
        'ar' => [
            'name' => 'Arabic',
            'native' => 'العربية',
            'flag' => '🇸🇦',
            'direction' => 'rtl',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Default Locale Detection Order
    |--------------------------------------------------------------------------
    |
    | Define the order in which locale detection methods are applied.
    | Available methods: url, query, user, session, browser, default
    |
    */
    'detection_order' => [
        'url',
        'query',
        'user',
        'session',
        'browser',
        'default',
    ],

    /*
    |--------------------------------------------------------------------------
    | URL Locale Handling
    |--------------------------------------------------------------------------
    |
    | Configure how locales are handled in URLs.
    |
    */
    'url' => [
        'enabled' => true,
        'segment' => 1, // Which URL segment contains the locale
        'hide_default' => true, // Hide default locale from URLs
        'redirect_default' => true, // Redirect /en/page to /page for default locale
    ],

    /*
    |--------------------------------------------------------------------------
    | Excluded Routes
    |--------------------------------------------------------------------------
    |
    | Routes that should not be localized. Use Laravel route patterns.
    |
    */
    'excluded_routes' => [
        'api/*',
        'admin/api/*',
        'webhooks/*',
        'health',
        'up',
        '_ignition/*',
        'telescope/*',
    ],

    /*
    |--------------------------------------------------------------------------
    | Cache Configuration
    |--------------------------------------------------------------------------
    |
    | Configure caching for translations to improve performance.
    |
    */
    'cache' => [
        'enabled' => true,
        'ttl' => 3600, // Cache TTL in seconds
        'prefix' => 'localization',
        'tags' => ['translations'],
    ],

    /*
    |--------------------------------------------------------------------------
    | Translation Sources
    |--------------------------------------------------------------------------
    |
    | Configure the priority and behavior of translation sources.
    |
    */
    'sources' => [
        'database' => [
            'enabled' => true,
            'priority' => 1, // Higher priority = checked first
        ],
        'static' => [
            'enabled' => true,
            'priority' => 2,
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Fallback Configuration
    |--------------------------------------------------------------------------
    |
    | Configure fallback behavior when translations are not found.
    |
    */
    'fallback' => [
        'enabled' => true,
        'locale' => 'en',
        'show_key' => true, // Show translation key if no translation found
        'log_missing' => true, // Log missing translations
    ],

    /*
    |--------------------------------------------------------------------------
    | Auto-Import Settings
    |--------------------------------------------------------------------------
    |
    | Configure automatic import of static translations to database.
    |
    */
    'auto_import' => [
        'enabled' => false,
        'on_missing' => true, // Import when translation is missing
        'overwrite' => false, // Overwrite existing database translations
    ],

    /*
    |--------------------------------------------------------------------------
    | Admin Interface
    |--------------------------------------------------------------------------
    |
    | Configure the admin interface for managing translations.
    |
    */
    'admin' => [
        'enabled' => true,
        'route_prefix' => 'admin/translations',
        'middleware' => ['web', 'auth'],
        'per_page' => 50,
    ],

    /*
    |--------------------------------------------------------------------------
    | Export/Import Settings
    |--------------------------------------------------------------------------
    |
    | Configure export and import functionality.
    |
    */
    'export' => [
        'formats' => ['php', 'json', 'csv', 'xlsx'],
        'include_metadata' => true,
    ],

    /*
    |--------------------------------------------------------------------------
    | Validation Rules
    |--------------------------------------------------------------------------
    |
    | Define validation rules for translation keys and values.
    |
    */
    'validation' => [
        'key' => [
            'max_length' => 255,
            'pattern' => '/^[a-zA-Z0-9._-]+$/',
        ],
        'value' => [
            'max_length' => 65535,
        ],
        'group' => [
            'max_length' => 100,
            'pattern' => '/^[a-zA-Z0-9_-]+$/',
        ],
    ],
];