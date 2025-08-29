<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Builder;

class TranslationGroup extends Model
{
    protected $fillable = [
        'name',
        'display_name',
        'description',
        'namespace',
        'parent_id',
        'sort_order',
        'is_active',
        'settings',
    ];

    protected $casts = [
        'settings' => 'array',
        'is_active' => 'boolean',
    ];

    /**
     * Relationship to translations
     */
    public function translations(): HasMany
    {
        return $this->hasMany(Translation::class, 'group', 'name');
    }

    /**
     * Parent group relationship
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(TranslationGroup::class, 'parent_id');
    }

    /**
     * Child groups relationship
     */
    public function children(): HasMany
    {
        return $this->hasMany(TranslationGroup::class, 'parent_id');
    }

    /**
     * All descendants (recursive)
     */
    public function descendants(): HasMany
    {
        return $this->children()->with('descendants');
    }

    /**
     * Scope for active groups
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope for root groups (no parent)
     */
    public function scopeRoot(Builder $query): Builder
    {
        return $query->whereNull('parent_id');
    }

    /**
     * Scope for specific namespace
     */
    public function scopeForNamespace(Builder $query, string $namespace): Builder
    {
        return $query->where('namespace', $namespace);
    }

    /**
     * Scope ordered by sort order
     */
    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order')->orderBy('display_name');
    }

    /**
     * Get full hierarchical name
     */
    public function getFullNameAttribute(): string
    {
        $names = collect([$this->name]);
        $parent = $this->parent;
        
        while ($parent) {
            $names->prepend($parent->name);
            $parent = $parent->parent;
        }
        
        return $names->implode('.');
    }

    /**
     * Get all translation keys for this group
     */
    public function getTranslationKeys(string $locale = null): array
    {
        $query = $this->translations()->active();
        
        if ($locale) {
            $query->forLocale($locale);
        }
        
        return $query->pluck('key')->unique()->toArray();
    }

    /**
     * Get translation count for this group
     */
    public function getTranslationCount(string $locale = null): int
    {
        $query = $this->translations()->active();
        
        if ($locale) {
            $query->forLocale($locale);
        }
        
        return $query->count();
    }

    /**
     * Check if group has translations
     */
    public function hasTranslations(string $locale = null): bool
    {
        return $this->getTranslationCount($locale) > 0;
    }

    /**
     * Get hierarchical tree structure
     */
    public static function getTree(string $namespace = null): array
    {
        $groups = static::active()
            ->when($namespace, fn($q) => $q->forNamespace($namespace))
            ->with(['children' => fn($q) => $q->ordered()])
            ->root()
            ->ordered()
            ->get();
        
        return $groups->map(function ($group) {
            return static::buildTreeNode($group);
        })->toArray();
    }

    /**
     * Build tree node recursively
     */
    private static function buildTreeNode(TranslationGroup $group): array
    {
        return [
            'id' => $group->id,
            'name' => $group->name,
            'display_name' => $group->display_name,
            'description' => $group->description,
            'namespace' => $group->namespace,
            'sort_order' => $group->sort_order,
            'translation_count' => $group->getTranslationCount(),
            'children' => $group->children->map(fn($child) => static::buildTreeNode($child))->toArray(),
        ];
    }
}
