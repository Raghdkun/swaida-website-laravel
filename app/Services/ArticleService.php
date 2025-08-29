<?php

namespace App\Services;

use App\Models\Article;
use App\Models\Tag;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Carbon\Carbon;

class ArticleService
{
    /**
     * Create a new article with multilingual support
     */
    public function create(array $data): Article
    {
        Log::info('ArticleService@create: Starting article creation', ['input_data' => $data]);
        
        try {
            Log::info('ArticleService@create: About to validate multilingual data');
            $this->validateMultilingualData($data);
            Log::info('ArticleService@create: Multilingual data validation passed');
            
            Log::info('ArticleService@create: Starting database transaction');
            DB::beginTransaction();
            
            // Process single slug generation from English title
            Log::info('ArticleService@create: Processing single slug');
            $data = $this->processSingleSlug($data);
            Log::info('ArticleService@create: Slug processed', ['data_with_slug' => $data]);
            
            // Set default values
            Log::info('ArticleService@create: Setting default values');
            $data = $this->setDefaultValues($data);
            Log::info('ArticleService@create: Default values set', ['final_data' => $data]);
            
            Log::info('ArticleService@create: About to create Article model');
            $article = Article::create($data);
            Log::info('ArticleService@create: Article model created', ['article_id' => $article->id]);
            
            // Sync tags if provided
            if (!empty($data['tags'])) {
                Log::info('ArticleService@create: Syncing tags', ['tags' => $data['tags']]);
                $tagIds = $this->syncTags($data['tags']);
                $article->tags()->sync($tagIds);
                Log::info('ArticleService@create: Tags synced', ['tag_ids' => $tagIds]);
            }
            
            // Clear relevant caches
            Log::info('ArticleService@create: Clearing article caches');
            $this->clearArticleCaches();
            
            Log::info('ArticleService@create: Committing transaction');
            DB::commit();
            
            $freshArticle = $article->fresh(['category', 'user', 'tags']);
            Log::info('ArticleService@create: Article creation completed successfully', ['final_article_id' => $freshArticle->id]);
            
            return $freshArticle;
        } catch (\Exception $e) {
            Log::error('ArticleService@create: Error during article creation', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'input_data' => $data
            ]);
            
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Update an existing article with multilingual support
     */
    public function update(Article $article, array $data): Article
    {
        $this->validateMultilingualData($data, $article->id);
        
        DB::beginTransaction();
        
        try {
            // Process single slug generation from English title
            $data = $this->processSingleSlug($data, $article);
            
            $article->update($data);
            
            // Sync tags if provided
            if (isset($data['tags'])) {
                $tagIds = $this->syncTags($data['tags']);
                $article->tags()->sync($tagIds);
            }
            
            // Clear relevant caches
            $this->clearArticleCaches();
            
            DB::commit();
            
            return $article->fresh(['category', 'user', 'tags']);
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Delete an article
     */
    public function delete(Article $article): bool
    {
        DB::beginTransaction();
        
        try {
            // Detach tags
            $article->tags()->detach();
            
            $result = $article->delete();
            
            // Clear relevant caches
            $this->clearArticleCaches();
            
            DB::commit();
            
            return $result;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Duplicate an article for translation
     */
    public function duplicateForTranslation(Article $article, string $sourceLocale, string $targetLocale): Article
    {
        DB::beginTransaction();
        
        try {
            $data = $article->toArray();
            
            // Remove ID and timestamps
            unset($data['id'], $data['created_at'], $data['updated_at']);
            
            // Copy content from source locale to target locale
            $data["title_{$targetLocale}"] = $data["title_{$sourceLocale}"] ?? null;
            $data["excerpt_{$targetLocale}"] = $data["excerpt_{$sourceLocale}"] ?? null;
            $data["content_{$targetLocale}"] = $data["content_{$sourceLocale}"] ?? null;
            $data["meta_title_{$targetLocale}"] = $data["meta_title_{$sourceLocale}"] ?? null;
            $data["meta_description_{$targetLocale}"] = $data["meta_description_{$sourceLocale}"] ?? null;
            
            // Set primary language to target locale
            $data['primary_language'] = $targetLocale;
            $data['status'] = 'draft'; // New translation starts as draft
            
            $newArticle = $this->create($data);
            
            // Copy tags
            $newArticle->tags()->sync($article->tags->pluck('id')->toArray());
            
            DB::commit();
            
            return $newArticle;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Perform bulk actions on articles
     */
    public function bulkAction(string $action, array $articleIds): array
    {
        $articles = Article::whereIn('id', $articleIds);
        $affectedCount = 0;
        
        DB::beginTransaction();
        
        try {
            switch ($action) {
                case 'delete':
                    $affectedCount = $articles->count();
                    $articles->each(function ($article) {
                        $this->delete($article);
                    });
                    break;
                    
                case 'publish':
                    $affectedCount = $articles->update([
                        'status' => 'published',
                        'published_at' => now()
                    ]);
                    break;
                    
                case 'draft':
                    $affectedCount = $articles->update([
                        'status' => 'draft',
                        'published_at' => null
                    ]);
                    break;
                    
                case 'archive':
                    $affectedCount = $articles->update([
                        'status' => 'archived'
                    ]);
                    break;
                    
                default:
                    throw new \InvalidArgumentException("Invalid bulk action: {$action}");
            }
            
            $this->clearArticleCaches();
            
            DB::commit();
            
            return ['affected_count' => $affectedCount];
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Get article statistics for a specific locale
     */
    public function getStatistics(string $locale = 'en'): array
    {
        $cacheKey = "article_stats_{$locale}";
        
        return Cache::remember($cacheKey, 3600, function () use ($locale) {
            $total = Article::count();
            $published = Article::where('status', 'published')->count();
            $draft = Article::where('status', 'draft')->count();
            $archived = Article::where('status', 'archived')->count();
            
            // Locale-specific stats
            $withContentInLocale = Article::whereNotNull("title_{$locale}")
                ->whereNotNull("content_{$locale}")
                ->count();
                
            $completeInLocale = Article::whereNotNull("title_{$locale}")
                ->whereNotNull("content_{$locale}")
                ->whereNotNull("excerpt_{$locale}")
                ->whereNotNull("meta_title_{$locale}")
                ->whereNotNull("meta_description_{$locale}")
                ->count();
            
            $primaryLanguageStats = Article::selectRaw('primary_language, COUNT(*) as count')
                ->groupBy('primary_language')
                ->pluck('count', 'primary_language')
                ->toArray();
            
            return [
                'total' => $total,
                'published' => $published,
                'draft' => $draft,
                'archived' => $archived,
                'with_content_in_locale' => $withContentInLocale,
                'complete_in_locale' => $completeInLocale,
                'completion_percentage' => $total > 0 ? round(($completeInLocale / $total) * 100, 2) : 0,
                'primary_language_distribution' => $primaryLanguageStats,
                'locale' => $locale
            ];
        });
    }

    /**
     * Validate multilingual data
     */
    protected function validateMultilingualData(array $data, ?int $excludeId = null): void
    {
        $rules = [
            'primary_language' => 'required|in:en,ar',
            'status' => 'required|in:draft,published,archived',
            'category_id' => 'required|exists:categories,id',
        ];
        
        // Add single slug validation
        $rules['slug'] = [
            'nullable',
            'string',
            'max:100',
            'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
            function ($attribute, $value, $fail) use ($excludeId) {
                if ($value && Article::where('slug', $value)
                    ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
                    ->exists()) {
                    $fail("The {$attribute} has already been taken.");
                }
            }
        ];
        
        // Add locale-specific validation rules
        foreach (['en', 'ar'] as $locale) {
            $rules["title_{$locale}"] = 'nullable|string|max:255';
            $rules["excerpt_{$locale}"] = 'nullable|string|max:500';
            $rules["content_{$locale}"] = 'nullable|string';
            $rules["meta_title_{$locale}"] = 'nullable|string|max:60';
            $rules["meta_description_{$locale}"] = 'nullable|string|max:160';
        }
        
        // Ensure at least one language has title and content
        $validator = Validator::make($data, $rules);
        
        $validator->after(function ($validator) use ($data) {
            $hasContent = false;
            foreach (['en', 'ar'] as $locale) {
                if (!empty($data["title_{$locale}"]) && !empty($data["content_{$locale}"])) {
                    $hasContent = true;
                    break;
                }
            }
            
            if (!$hasContent) {
                $validator->errors()->add('content', 'At least one language must have both title and content.');
            }
        });
        
        if ($validator->fails()) {
            throw new ValidationException($validator);
        }
    }

    /**
     * Process single slug generation from English title
     */
    protected function processSingleSlug(array $data, ?Article $article = null): array
    {
        // Auto-generate slug from English title if slug is empty and English title exists
        if (!empty($data['title_en']) && empty($data['slug'])) {
            $data['slug'] = $this->generateAdvancedSlug($data['title_en'], $article?->id);
        }
        
        return $data;
    }

    /**
     * Generate advanced unique slug from title
     */
    protected function generateAdvancedSlug(string $title, ?int $excludeId = null): string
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
        
        return $this->ensureUniqueSlug($slug, $excludeId);
    }
    
    /**
     * Ensure slug is unique by appending numbers if needed
     */
    protected function ensureUniqueSlug(string $baseSlug, ?int $excludeId = null): string
    {
        $slug = $baseSlug;
        $counter = 1;
        
        while (Article::where('slug', $slug)
            ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
            ->exists()) {
            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }
        
        return $slug;
    }

    /**
     * Set default values for new articles
     */
    protected function setDefaultValues(array $data): array
    {
        $data['status'] = $data['status'] ?? 'draft';
        $data['primary_language'] = $data['primary_language'] ?? app()->getLocale();
        
        if (empty($data['published_at']) && $data['status'] === 'published') {
            $data['published_at'] = now();
        }
        
        return $data;
    }

    /**
     * Sync tags and return their IDs
     */
    protected function syncTags(array $tags): array
    {
        $tagIds = [];
        
        foreach ($tags as $tagName) {
            if (is_string($tagName)) {
                $tag = Tag::firstOrCreate(['name' => trim($tagName)]);
                $tagIds[] = $tag->id;
            } elseif (is_array($tagName) && isset($tagName['name'])) {
                $tag = Tag::firstOrCreate(['name' => trim($tagName['name'])]);
                $tagIds[] = $tag->id;
            }
        }
        
        return array_unique($tagIds);
    }

    /**
     * Clear article-related caches
     */
    protected function clearArticleCaches(): void
    {
        Cache::forget('article_stats_en');
        Cache::forget('article_stats_ar');
        
        // Clear other article-related caches if any
        // Use cache driver-agnostic approach
        try {
            // Only use Redis methods if Redis is the cache driver
            if (config('cache.default') === 'redis') {
                $cacheKeys = Cache::getRedis()->keys('articles_*');
                if ($cacheKeys) {
                    Cache::getRedis()->del($cacheKeys);
                }
            } else {
                // For other cache drivers, manually clear known cache keys
                $knownCacheKeys = [
                    'articles_list_en',
                    'articles_list_ar',
                    'articles_featured_en',
                    'articles_featured_ar',
                    'articles_recent_en',
                    'articles_recent_ar',
                ];
                
                foreach ($knownCacheKeys as $key) {
                    Cache::forget($key);
                }
            }
        } catch (\Exception $e) {
            // Log the error but don't fail the operation
            \Log::warning('Failed to clear article caches: ' . $e->getMessage());
        }
    }
}
