<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\App;

class Article extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'category_id',
        'title',
        'slug',
        'excerpt',
        'content',
        'status',
        'published_at',
        // Multilingual fields
        'title_en',
        'title_ar',
        'excerpt_en',
        'excerpt_ar',
        'content_en',
        'content_ar',
        'meta_title_en',
        'meta_title_ar',
        'meta_description_en',
        'meta_description_ar',
        'primary_language'
    ];

    protected $casts = [
        'published_at' => 'datetime',
    ];

    protected $appends = [
        'localized_title',
        'localized_excerpt',
        'localized_content',
        'localized_meta_title',
        'localized_meta_description',
        'available_languages',
        'completion_status',
        'completion_percentage_en',
        'completion_percentage_ar'
    ];

    // Article belongs to a User (author)
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // Article belongs to a Category
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    // Article has many tags (many-to-many)
    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class, 'article_tag');
    }

    // Article can have many media (polymorphic)
    public function media()
    {
        return $this->morphMany(Media::class, 'associated');
    }

    // ========================================
    // MULTILINGUAL ACCESSORS & MUTATORS
    // ========================================

    /**
     * Get localized title based on current locale
     */
    public function getLocalizedTitleAttribute(): ?string
    {
        $locale = App::getLocale();
        $field = "title_{$locale}";
        
        return $this->{$field} ?? $this->title ?? $this->getFallbackTitle();
    }



    /**
     * Get localized excerpt based on current locale
     */
    public function getLocalizedExcerptAttribute(): ?string
    {
        $locale = App::getLocale();
        $field = "excerpt_{$locale}";
        
        return $this->{$field} ?? $this->excerpt ?? $this->getFallbackExcerpt();
    }

    /**
     * Get localized content based on current locale
     */
    public function getLocalizedContentAttribute(): ?string
    {
        $locale = App::getLocale();
        $field = "content_{$locale}";
        
        return $this->{$field} ?? $this->content ?? $this->getFallbackContent();
    }

    /**
     * Get localized meta title based on current locale
     */
    public function getLocalizedMetaTitleAttribute(): ?string
    {
        $locale = App::getLocale();
        $field = "meta_title_{$locale}";
        
        return $this->{$field} ?? $this->getLocalizedTitleAttribute();
    }

    /**
     * Get localized meta description based on current locale
     */
    public function getLocalizedMetaDescriptionAttribute(): ?string
    {
        $locale = App::getLocale();
        $field = "meta_description_{$locale}";
        
        return $this->{$field} ?? $this->getLocalizedExcerptAttribute();
    }

    /**
     * Get available languages for this article
     */
    public function getAvailableLanguagesAttribute(): array
    {
        $languages = [];
        
        if ($this->title_en || $this->content_en) {
            $languages[] = 'en';
        }
        
        if ($this->title_ar || $this->content_ar) {
            $languages[] = 'ar';
        }
        
        // Fallback to primary language if no specific language content
        if (empty($languages)) {
            $languages[] = $this->primary_language ?? 'en';
        }
        
        return $languages;
    }

    /**
     * Get completion status for each language
     */
    public function getCompletionStatusAttribute(): array
    {
        return [
            'en' => [
                'title' => !empty($this->title_en),
                'content' => !empty($this->content_en),
                'excerpt' => !empty($this->excerpt_en),
                'meta_title' => !empty($this->meta_title_en),
                'meta_description' => !empty($this->meta_description_en),
                'percentage' => $this->calculateCompletionPercentage('en')
            ],
            'ar' => [
                'title' => !empty($this->title_ar),
                'content' => !empty($this->content_ar),
                'excerpt' => !empty($this->excerpt_ar),
                'meta_title' => !empty($this->meta_title_ar),
                'meta_description' => !empty($this->meta_description_ar),
                'percentage' => $this->calculateCompletionPercentage('ar')
            ]
        ];
    }

    /**
     * Get completion percentage for English content
     */
    public function getCompletionPercentageEnAttribute(): int
    {
        return $this->calculateCompletionPercentage('en');
    }

    /**
     * Get completion percentage for Arabic content
     */
    public function getCompletionPercentageArAttribute(): int
    {
        return $this->calculateCompletionPercentage('ar');
    }

    // ========================================
    // MUTATORS
    // ========================================

    /**
     * Auto-generate slug when English title is set
     */
    public function setTitleEnAttribute($value)
    {
        $this->attributes['title_en'] = $value;
        // Auto-generate slug from English title if slug is empty
        if ($value && empty($this->attributes['slug'])) {
            $this->attributes['slug'] = $this->generateAdvancedSlug($value);
        }
    }

    public function setTitleArAttribute($value)
    {
        $this->attributes['title_ar'] = $value;
    }

    // ========================================
    // HELPER METHODS
    // ========================================

    /**
     * Get fallback title from available languages
     */
    private function getFallbackTitle(): ?string
    {
        return $this->title_en ?? $this->title_ar ?? null;
    }

    /**
     * Get fallback excerpt from available languages
     */
    private function getFallbackExcerpt(): ?string
    {
        return $this->excerpt_en ?? $this->excerpt_ar ?? null;
    }

    /**
     * Get fallback content from available languages
     */
    private function getFallbackContent(): ?string
    {
        return $this->content_en ?? $this->content_ar ?? null;
    }

    /**
     * Generate advanced unique slug from title
     */
    private function generateAdvancedSlug(string $title): string
    {
        // Advanced slug generation with better handling
        $slug = Str::of($title)
            ->lower()
            ->ascii() // Convert to ASCII
            ->replaceMatches('/[^a-z0-9\s-]/', '') // Remove special characters
            ->replaceMatches('/\s+/', '-') // Replace spaces with hyphens
            ->replaceMatches('/-+/', '-') // Replace multiple hyphens with single
            ->trim('-') // Remove leading/trailing hyphens
            ->limit(100, '') // Limit length
            ->toString();
        
        // Ensure slug is not empty
        if (empty($slug)) {
            $slug = 'article-' . time();
        }
        
        return $this->ensureUniqueSlug($slug);
    }
    
    /**
     * Ensure slug is unique by appending numbers if needed
     */
    private function ensureUniqueSlug(string $baseSlug): string
    {
        $slug = $baseSlug;
        $counter = 1;
        
        while (static::where('slug', $slug)
                    ->where('id', '!=', $this->id ?? 0)
                    ->exists()) {
            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }
        
        return $slug;
    }

    /**
     * Calculate completion percentage for a language
     */
    private function calculateCompletionPercentage(string $locale): int
    {
        $fields = ['title', 'content', 'excerpt', 'meta_title', 'meta_description'];
        $completed = 0;
        
        foreach ($fields as $field) {
            if (!empty($this->{"{$field}_{$locale}"})) {
                $completed++;
            }
        }
        
        return round(($completed / count($fields)) * 100);
    }

    // ========================================
    // QUERY SCOPES
    // ========================================

    /**
     * Scope to filter by locale
     */
    public function scopeForLocale(Builder $query, string $locale): Builder
    {
        return $query->where(function ($q) use ($locale) {
            $q->whereNotNull("title_{$locale}")
              ->orWhereNotNull("content_{$locale}");
        });
    }

    /**
     * Scope to get published articles for a locale
     */
    public function scopePublishedForLocale(Builder $query, string $locale): Builder
    {
        return $query->where('status', 'published')
                    ->whereNotNull('published_at')
                    ->forLocale($locale);
    }

    /**
     * Scope to search in localized content
     */
    public function scopeSearchLocalized(Builder $query, string $search, string $locale = null): Builder
    {
        $locale = $locale ?? App::getLocale();
        
        return $query->where(function ($q) use ($search, $locale) {
            $q->where("title_{$locale}", 'like', "%{$search}%")
              ->orWhere("content_{$locale}", 'like', "%{$search}%")
              ->orWhere("excerpt_{$locale}", 'like', "%{$search}%");
        });
    }

    /**
     * Scope to order by localized title
     */
    public function scopeOrderByLocalizedTitle(Builder $query, string $locale = null, string $direction = 'asc'): Builder
    {
        $locale = $locale ?? App::getLocale();
        return $query->orderBy("title_{$locale}", $direction);
    }

    // ========================================
    // UTILITY METHODS
    // ========================================

    /**
     * Check if article has content in specific locale
     */
    public function hasContentInLocale(string $locale): bool
    {
        return !empty($this->{"title_{$locale}"}) && !empty($this->{"content_{$locale}"});
    }

    /**
     * Get the best available locale for this article
     */
    public function getBestLocale(string $preferredLocale = null): string
    {
        $preferredLocale = $preferredLocale ?? App::getLocale();
        
        if ($this->hasContentInLocale($preferredLocale)) {
            return $preferredLocale;
        }
        
        // Fallback to primary language
        if ($this->hasContentInLocale($this->primary_language)) {
            return $this->primary_language;
        }
        
        // Fallback to any available language
        $availableLanguages = $this->available_languages;
        return $availableLanguages[0] ?? 'en';
    }

    /**
     * Get article URL for specific locale
     */
    public function getUrlForLocale(string $locale): string
    {
        return route('articles.show', ['locale' => $locale, 'slug' => $this->slug]);
    }

    /**
     * Get the route key for the model.
     */
    public function getRouteKeyName(): string
    {
        return 'id';
    }
}
