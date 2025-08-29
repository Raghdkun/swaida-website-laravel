<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Cache;
use Carbon\Carbon;

class Translation extends Model
{
    protected $fillable = [
        'locale',
        'group',
        'key',
        'value',
        'source',
        'translatable_id',
        'translatable_type',
        'metadata',
        'is_active',
        'last_used_at',
    ];

    protected $casts = [
        'metadata' => 'array',
        'is_active' => 'boolean',
        'last_used_at' => 'datetime',
    ];

    protected $dates = [
        'last_used_at',
    ];

    /**
     * Polymorphic relationship to any translatable model
     */
    public function translatable(): MorphTo
    {
        return $this->morphTo();
    }

    /**
     * Relationship to translation group
     */
    public function group(): BelongsTo
    {
        return $this->belongsTo(TranslationGroup::class, 'group', 'name');
    }



    /**
     * Scope for active translations
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope for specific locale
     */
    public function scopeForLocale(Builder $query, string $locale): Builder
    {
        return $query->where('locale', $locale);
    }

    /**
     * Scope for specific group
     */
    public function scopeForGroup(Builder $query, string $group): Builder
    {
        return $query->where('group', $group);
    }

    /**
     * Scope for specific source type
     */
    public function scopeForSource(Builder $query, string $source): Builder
    {
        return $query->where('source', $source);
    }

    /**
     * Scope for static translations
     */
    public function scopeStatic(Builder $query): Builder
    {
        return $query->where('source', 'static');
    }

    /**
     * Scope for dynamic translations
     */
    public function scopeDynamic(Builder $query): Builder
    {
        return $query->where('source', 'dynamic');
    }

    /**
     * Get translation by key with fallback
     */
    public static function getTranslation(
        string $key,
        string $locale = null,
        string $group = null,
        string $fallback = null
    ): ?string {
        $locale = $locale ?? app()->getLocale();
        $fallback = $fallback ?? config('app.fallback_locale');
        
        $cacheKey = "translation.{$locale}.{$group}.{$key}";
        
        return Cache::remember($cacheKey, 3600, function () use ($key, $locale, $group, $fallback) {
            // Try to get translation for requested locale
            $translation = static::active()
                ->forLocale($locale)
                ->when($group, fn($q) => $q->forGroup($group))
                ->where('key', $key)
                ->first();
            
            if ($translation) {
                $translation->updateLastUsed();
                return $translation->value;
            }
            
            // Fallback to default locale if different
            if ($locale !== $fallback) {
                $fallbackTranslation = static::active()
                    ->forLocale($fallback)
                    ->when($group, fn($q) => $q->forGroup($group))
                    ->where('key', $key)
                    ->first();
                
                if ($fallbackTranslation) {
                    return $fallbackTranslation->value;
                }
            }
            
            return null;
        });
    }

    /**
     * Get all translations for a locale and group
     */
    public static function getTranslationsForGroup(
        string $locale,
        string $group = null
    ): array {
        $cacheKey = "translations.{$locale}.{$group}";
        
        return Cache::remember($cacheKey, 3600, function () use ($locale, $group) {
            return static::active()
                ->forLocale($locale)
                ->when($group, fn($q) => $q->forGroup($group))
                ->pluck('value', 'key')
                ->toArray();
        });
    }

    /**
     * Update last used timestamp
     */
    public function updateLastUsed(): void
    {
        $this->update(['last_used_at' => Carbon::now()]);
    }

    /**
     * Clear translation cache
     */
    public static function clearCache(string $locale = null, string $group = null): void
    {
        if ($locale && $group) {
            Cache::forget("translations.{$locale}.{$group}");
        } elseif ($locale) {
            Cache::flush(); // More aggressive, but ensures all locale cache is cleared
        } else {
            Cache::flush();
        }
    }

    /**
     * Boot method to clear cache on model events
     */
    protected static function boot()
    {
        parent::boot();
        
        static::saved(function ($translation) {
            static::clearCache($translation->locale, $translation->group);
        });
        
        static::deleted(function ($translation) {
            static::clearCache($translation->locale, $translation->group);
        });
    }
}
