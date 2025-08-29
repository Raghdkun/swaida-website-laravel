<?php

namespace App\Http\Controllers;

use App\Http\Requests\ArticleRequest;
use App\Models\Article;
use App\Models\Category;
use App\Services\ArticleService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;


class ArticleController extends Controller
{
    protected $service;

    public function __construct(ArticleService $service)
    {
        $this->service = $service;
    }

    /**
     * Display a listing of articles with multilingual support
     */
    public function index(string $locale, Request $request)
    {
        $search = $request->get('search');
        $status = $request->get('status');
        $language = $request->get('language');
        $perPage = $request->get('per_page', 10);

        $query = Article::with(['category', 'user'])
            ->forLocale($locale);

        // Apply search filter
        if ($search) {
            $query->searchLocalized($search, $locale);
        }

        // Apply status filter
        if ($status) {
            $query->where('status', $status);
        }

        // Apply language filter
        if ($language) {
            $query->where('primary_language', $language);
        }

        // Order by localized title
        $query->orderByLocalizedTitle($locale);

        $articles = $query->paginate($perPage);

        // Add completion percentage and locale info to each article
        $articles->getCollection()->transform(function ($article) use ($locale) {
            $article->append(['completion_percentage_en', 'completion_percentage_ar']);
            $article->current_locale = $locale;
            $article->has_content_in_current_locale = $article->hasContentInLocale($locale);
            return $article;
        });

        return Inertia::render('Articles/Index', [
            'articles' => $articles,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'language' => $language,
                'locale' => $locale,
            ],
            'languages' => [
                'en' => 'English',
                'ar' => 'العربية'
            ],
            'statuses' => [
                'draft' => 'Draft',
                'published' => 'Published',
                'archived' => 'Archived'
            ]
        ]);
    }

    /**
     * Show the form for creating a new article
     */
    public function create(string $locale, Request $request)
    {
        $categories = Category::all();
        
        return Inertia::render('Articles/Create', [
            'categories' => $categories,
            'current_locale' => $locale,
            'available_locales' => ['en', 'ar'],
            'locale_names' => [
                'en' => 'English',
                'ar' => 'العربية'
            ]
        ]);
    }

    /**
     * Store a newly created article with multilingual support
     */
    public function store(string $locale, ArticleRequest $request)
    {
        Log::info('ArticleController@store: Starting article creation', [
            'locale' => $locale,
            'user_id' => auth()->id(),
            'request_data' => $request->all()
        ]);
        
        try {
            $data = $request->validated();
            Log::info('ArticleController@store: Validation passed', ['validated_data' => $data]);
            
            $data['user_id'] = auth()->id();
            
            // Set primary language if not provided
            if (!isset($data['primary_language'])) {
                $data['primary_language'] = $locale;
                Log::info('ArticleController@store: Set primary language to locale', ['primary_language' => $locale]);
            }

            Log::info('ArticleController@store: About to call service create', ['final_data' => $data]);
            $article = $this->service->create($data);
            Log::info('ArticleController@store: Article created successfully', ['article_id' => $article->id]);
            
            return redirect()
                ->route('dashboard.articles.index', ['locale' => $locale])
                ->with('success', __('Article created successfully'));
                
        } catch (\Exception $e) {
            Log::error('ArticleController@store: Error creating article', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'locale' => $locale,
                'user_id' => auth()->id()
            ]);
            
            return back()
                ->withInput()
                ->withErrors(['error' => 'Failed to create article: ' . $e->getMessage()]);
        }
    }

    /**
     * Display the specified article
     */
    public function show(string $locale, Article $article, Request $request)
    {
        
        $article->load(['category', 'user', 'tags']);
        $article->append(['completion_percentage_en', 'completion_percentage_ar']);
        
        return Inertia::render('Articles/Show', [
            'article' => $article,
            'current_locale' => $locale,
            'available_locales' => ['en', 'ar'],
            'locale_names' => [
                'en' => 'English',
                'ar' => 'العربية'
            ]
        ]);
    }

    /**
     * Show the form for editing the specified article
     */
    public function edit(string $locale, Article $article, Request $request)
    {
        $categories = Category::all();
        
        $article->load(['category', 'tags']);
        $article->append(['completion_percentage_en', 'completion_percentage_ar']);
        
        return Inertia::render('Articles/Edit', [
            'article' => $article,
            'categories' => $categories,
            'current_locale' => $locale,
            'available_locales' => ['en', 'ar'],
            'locale_names' => [
                'en' => 'English',
                'ar' => 'العربية'
            ]
        ]);
    }

    /**
     * Update the specified article with multilingual support
     */
    public function update(string $locale, ArticleRequest $request, Article $article)
    {
        $data = $request->validated();
        
        $this->service->update($article, $data);
        
        return redirect()
            ->route('dashboard.articles.index', ['locale' => $locale])
            ->with('success', __('Article updated successfully'));
    }

    /**
     * Remove the specified article from storage
     */
    public function destroy(string $locale, Article $article, Request $request)
    {
        $this->service->delete($article);
        
        return redirect()
            ->route('dashboard.articles.index', ['locale' => $locale])
            ->with('success', __('Article deleted successfully'));
    }

    /**
     * Duplicate an article for translation
     */
    public function duplicate(Article $article, Request $request)
    {
        $targetLocale = $request->get('target_locale');
        $sourceLocale = $request->get('source_locale', 'en');
        
        if (!in_array($targetLocale, ['en', 'ar']) || !in_array($sourceLocale, ['en', 'ar'])) {
            return back()->withErrors(['locale' => 'Invalid locale specified']);
        }
        
        $duplicatedArticle = $this->service->duplicateForTranslation($article, $sourceLocale, $targetLocale);
        
        return redirect()
            ->route('admin.articles.edit', ['article' => $duplicatedArticle->id, 'locale' => $targetLocale])
            ->with('success', __('Article duplicated for translation'));
    }

    /**
     * Bulk operations for articles
     */
    public function bulkAction(Request $request)
    {
        $request->validate([
            'action' => 'required|in:delete,publish,draft,archive',
            'article_ids' => 'required|array',
            'article_ids.*' => 'exists:articles,id'
        ]);
        
        $action = $request->get('action');
        $articleIds = $request->get('article_ids');
        
        $result = $this->service->bulkAction($action, $articleIds);
        
        $locale = $request->get('locale', app()->getLocale());
        
        return redirect()
            ->route('admin.articles.index', ['locale' => $locale])
            ->with('success', __('Bulk action completed successfully. :count articles affected.', ['count' => $result['affected_count']]));
    }

    /**
     * Get article statistics
     */
    public function statistics(Request $request)
    {
        $locale = $request->get('locale', app()->getLocale());
        
        $stats = $this->service->getStatistics($locale);
        
        return response()->json($stats);
    }

    /**
     * Preview article in specific locale
     */
    public function preview(Article $article, Request $request)
    {
        $locale = $request->get('locale', app()->getLocale());
        
        $article->load(['category', 'user', 'tags']);
        
        return Inertia::render('Articles/Preview', [
            'article' => $article,
            'locale' => $locale,
            'preview_url' => $article->getUrlForLocale($locale)
        ]);
    }
}
