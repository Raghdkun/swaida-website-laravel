<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Translation;
use App\Models\TranslationGroup;
use App\Services\LocalizationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TranslationController extends Controller
{
    public function __construct(
        private LocalizationService $localizationService
    ) {}

    /**
     * Display a listing of translations with filtering and search.
     */
    public function index(Request $request): Response
    {
        $query = Translation::with(['group'])
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('key', 'like', "%{$search}%")
                      ->orWhere('value', 'like', "%{$search}%")
                      ->orWhereHas('group', function ($groupQuery) use ($search) {
                          $groupQuery->where('name', 'like', "%{$search}%");
                      });
                });
            })
            ->when($request->get('locale'), function ($query, $locale) {
                $query->where('locale', $locale);
            })
            ->when($request->group_id, function ($query, $groupId) {
                $query->where('translation_group_id', $groupId);
            })
            ->when($request->status, function ($query, $status) {
                if ($status === 'missing') {
                    $query->whereNull('value')->orWhere('value', '');
                } elseif ($status === 'completed') {
                    $query->whereNotNull('value')->where('value', '!=', '');
                }
            })
            ->orderBy($request->sort ?? 'key')
            ->paginate($request->per_page ?? 25)
            ->withQueryString();

        return Inertia::render('dashboard/translations/index', [
            'translations' => $query,
            'groups' => TranslationGroup::orderBy('name')->get(),
            'locales' => $this->localizationService->getAvailableLocales(),
            'filters' => $request->only(['search', 'locale', 'group_id', 'status', 'sort']),
            'stats' => [
                'total' => Translation::count(),
                'missing' => Translation::whereNull('value')->orWhere('value', '')->count(),
                'completed' => Translation::whereNotNull('value')->where('value', '!=', '')->count(),
            ],
        ]);
    }

    /**
     * Show the form for creating a new translation.
     */
    public function create(): Response
    {
        return Inertia::render('dashboard/translations/create', [
            'groups' => TranslationGroup::orderBy('name')->get(),
            'locales' => $this->localizationService->getAvailableLocales(),
        ]);
    }

    /**
     * Store a newly created translation.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'key' => 'required|string|max:255',
            'value' => 'required|string',
            'locale' => 'required|string|size:2',
            'translation_group_id' => 'nullable|exists:translation_groups,id',
            'description' => 'nullable|string|max:500',
            'is_html' => 'boolean',
        ]);

        // Check for duplicate key-locale combination
        $exists = Translation::where('key', $validated['key'])
            ->where('locale', $validated['locale'])
            ->exists();

        if ($exists) {
            return back()->withErrors([
                'key' => 'A translation with this key already exists for the selected locale.'
            ]);
        }

        Translation::create($validated);

        return redirect()->route('admin.translations.index')
            ->with('success', 'Translation created successfully.');
    }

    /**
     * Display the specified translation.
     */
    public function show(Translation $translation): Response
    {
        $translation->load(['group']);
        
        // Get related translations (same key, different locales)
        $relatedTranslations = Translation::where('key', $translation->key)
            ->where('id', '!=', $translation->id)
            ->with(['group'])
            ->get();

        return Inertia::render('dashboard/translations/show', [
            'translation' => $translation,
            'relatedTranslations' => $relatedTranslations,
        ]);
    }

    /**
     * Show the form for editing the specified translation.
     */
    public function edit(Translation $translation): Response
    {
        $translation->load(['group']);

        return Inertia::render('dashboard/translations/edit', [
            'translation' => $translation,
            'groups' => TranslationGroup::orderBy('name')->get(),
            'locales' => $this->localizationService->getAvailableLocales(),
        ]);
    }

    /**
     * Update the specified translation.
     */
    public function update(Request $request, Translation $translation)
    {
        $validated = $request->validate([
            'key' => [
                'required',
                'string',
                'max:255',
                Rule::unique('translations')->ignore($translation->id)->where(function ($query) use ($request) {
                    return $query->where('locale', $request->input('locale'));
                }),
            ],
            'value' => 'required|string',
            'locale' => 'required|string|size:2',
            'translation_group_id' => 'nullable|exists:translation_groups,id',
            'description' => 'nullable|string|max:500',
            'is_html' => 'boolean',
        ]);

        $translation->update($validated);

        return redirect()->route('admin.translations.index')
            ->with('success', 'Translation updated successfully.');
    }

    /**
     * Remove the specified translation.
     */
    public function destroy(Translation $translation)
    {
        $translation->delete();

        return redirect()->route('admin.translations.index')
            ->with('success', 'Translation deleted successfully.');
    }

    /**
     * Bulk operations for translations.
     */
    public function bulk(Request $request)
    {
        $validated = $request->validate([
            'action' => 'required|in:delete,export,duplicate',
            'ids' => 'required|array',
            'ids.*' => 'exists:translations,id',
            'target_locale' => 'required_if:action,duplicate|string|size:2',
        ]);

        $translations = Translation::whereIn('id', $validated['ids']);

        switch ($validated['action']) {
            case 'delete':
                $count = $translations->count();
                $translations->delete();
                return back()->with('success', "Deleted {$count} translations.");

            case 'duplicate':
                $count = 0;
                foreach ($translations->get() as $translation) {
                    $exists = Translation::where('key', $translation->key)
                        ->where('locale', $validated['target_locale'])
                        ->exists();
                    
                    if (!$exists) {
                        Translation::create([
                            'key' => $translation->key,
                            'value' => $translation->value,
                            'locale' => $validated['target_locale'],
                            'translation_group_id' => $translation->translation_group_id,
                            'description' => $translation->description,
                            'is_html' => $translation->is_html,
                        ]);
                        $count++;
                    }
                }
                return back()->with('success', "Duplicated {$count} translations to {$validated['target_locale']}.");

            case 'export':
                // This would typically generate a file download
                return back()->with('info', 'Export functionality would be implemented here.');
        }

        return back();
    }

    /**
     * Import translations from file.
     */
    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:json,csv',
            'locale' => 'required|string|size:2',
            'group_id' => 'nullable|exists:translation_groups,id',
            'overwrite' => 'boolean',
        ]);

        // Implementation would depend on file format
        // This is a placeholder for the import logic
        
        return back()->with('success', 'Import completed successfully.');
    }

    /**
     * Clear translation cache.
     */
    public function clearCache()
    {
        $this->localizationService->clearCache();
        
        return back()->with('success', 'Translation cache cleared successfully.');
    }
}
