<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TranslationGroup;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TranslationGroupController extends Controller
{
    /**
     * Display a listing of translation groups.
     */
    public function index(Request $request): Response
    {
        $query = TranslationGroup::withCount('translations')
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('description', 'like', "%{$search}%")
                      ->orWhere('namespace', 'like', "%{$search}%");
                });
            })
            ->when($request->namespace, function ($query, $namespace) {
                $query->where('namespace', $namespace);
            })
            ->when($request->status, function ($query, $status) {
                if ($status === 'active') {
                    $query->where('is_active', true);
                } elseif ($status === 'inactive') {
                    $query->where('is_active', false);
                }
            })
            ->orderBy($request->sort ?? 'name')
            ->paginate($request->per_page ?? 25)
            ->withQueryString();

        // Get hierarchical tree structure for display
        $tree = TranslationGroup::getTree();
        
        // Get available namespaces
        $namespaces = TranslationGroup::distinct('namespace')
            ->whereNotNull('namespace')
            ->pluck('namespace')
            ->sort()
            ->values();

        return Inertia::render('dashboard/translation-groups/index', [
            'groups' => $query,
            'tree' => $tree,
            'namespaces' => $namespaces,
            'filters' => $request->only(['search', 'namespace', 'status', 'sort']),
            'stats' => [
                'total' => TranslationGroup::count(),
                'active' => TranslationGroup::where('is_active', true)->count(),
                'inactive' => TranslationGroup::where('is_active', false)->count(),
            ],
        ]);
    }

    /**
     * Show the form for creating a new translation group.
     */
    public function create(): Response
    {
        return Inertia::render('dashboard/translation-groups/create', [
            'parentGroups' => TranslationGroup::orderBy('name')->get(),
            'namespaces' => TranslationGroup::distinct('namespace')
                ->whereNotNull('namespace')
                ->pluck('namespace')
                ->sort()
                ->values(),
        ]);
    }

    /**
     * Store a newly created translation group.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:translation_groups,name',
            'description' => 'nullable|string|max:500',
            'namespace' => 'nullable|string|max:100',
            'parent_id' => 'nullable|exists:translation_groups,id',
            'is_active' => 'boolean',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        // Prevent circular references
        if ($validated['parent_id']) {
            $parent = TranslationGroup::find($validated['parent_id']);
            if ($parent && $parent->isDescendantOf($validated['parent_id'])) {
                return back()->withErrors([
                    'parent_id' => 'Cannot set a descendant as parent (circular reference).'
                ]);
            }
        }

        TranslationGroup::create($validated);

        return redirect()->route('admin.translation-groups.index')
            ->with('success', 'Translation group created successfully.');
    }

    /**
     * Display the specified translation group.
     */
    public function show(TranslationGroup $translationGroup): Response
    {
        $translationGroup->load(['parent', 'children', 'translations']);
        
        // Get translation statistics by locale
        $translationStats = $translationGroup->translations()
            ->selectRaw('locale, COUNT(*) as total, COUNT(CASE WHEN value IS NOT NULL AND value != "" THEN 1 END) as completed')
            ->groupBy('locale')
            ->get()
            ->keyBy('locale');

        return Inertia::render('dashboard/translation-groups/show', [
            'group' => $translationGroup,
            'translationStats' => $translationStats,
            'breadcrumb' => $translationGroup->getAncestors(),
        ]);
    }

    /**
     * Show the form for editing the specified translation group.
     */
    public function edit(TranslationGroup $translationGroup): Response
    {
        $translationGroup->load(['parent']);
        
        // Get potential parent groups (excluding self and descendants)
        $parentGroups = TranslationGroup::where('id', '!=', $translationGroup->id)
            ->whereNotIn('id', $translationGroup->getDescendantIds())
            ->orderBy('name')
            ->get();

        return Inertia::render('dashboard/translation-groups/edit', [
            'group' => $translationGroup,
            'parentGroups' => $parentGroups,
            'namespaces' => TranslationGroup::distinct('namespace')
                ->whereNotNull('namespace')
                ->pluck('namespace')
                ->sort()
                ->values(),
        ]);
    }

    /**
     * Update the specified translation group.
     */
    public function update(Request $request, TranslationGroup $translationGroup)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('translation_groups')->ignore($translationGroup->id),
            ],
            'description' => 'nullable|string|max:500',
            'namespace' => 'nullable|string|max:100',
            'parent_id' => [
                'nullable',
                'exists:translation_groups,id',
                Rule::notIn([$translationGroup->id]), // Cannot be parent of itself
            ],
            'is_active' => 'boolean',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        // Prevent circular references
        if ($validated['parent_id']) {
            $descendantIds = $translationGroup->getDescendantIds();
            if (in_array($validated['parent_id'], $descendantIds)) {
                return back()->withErrors([
                    'parent_id' => 'Cannot set a descendant as parent (circular reference).'
                ]);
            }
        }

        $translationGroup->update($validated);

        return redirect()->route('admin.translation-groups.index')
            ->with('success', 'Translation group updated successfully.');
    }

    /**
     * Remove the specified translation group.
     */
    public function destroy(TranslationGroup $translationGroup)
    {
        // Check if group has translations
        if ($translationGroup->translations()->exists()) {
            return back()->withErrors([
                'delete' => 'Cannot delete group that contains translations. Please move or delete translations first.'
            ]);
        }

        // Check if group has children
        if ($translationGroup->children()->exists()) {
            return back()->withErrors([
                'delete' => 'Cannot delete group that has child groups. Please move or delete child groups first.'
            ]);
        }

        $translationGroup->delete();

        return redirect()->route('admin.translation-groups.index')
            ->with('success', 'Translation group deleted successfully.');
    }

    /**
     * Toggle the active status of a translation group.
     */
    public function toggleStatus(TranslationGroup $translationGroup)
    {
        $translationGroup->update([
            'is_active' => !$translationGroup->is_active
        ]);

        $status = $translationGroup->is_active ? 'activated' : 'deactivated';
        
        return back()->with('success', "Translation group {$status} successfully.");
    }

    /**
     * Bulk operations for translation groups.
     */
    public function bulk(Request $request)
    {
        $validated = $request->validate([
            'action' => 'required|in:delete,activate,deactivate',
            'ids' => 'required|array',
            'ids.*' => 'exists:translation_groups,id',
        ]);

        $groups = TranslationGroup::whereIn('id', $validated['ids']);

        switch ($validated['action']) {
            case 'delete':
                // Check if any groups have translations or children
                $hasTranslations = $groups->whereHas('translations')->exists();
                $hasChildren = $groups->whereHas('children')->exists();
                
                if ($hasTranslations || $hasChildren) {
                    return back()->withErrors([
                        'bulk' => 'Cannot delete groups that contain translations or child groups.'
                    ]);
                }
                
                $count = $groups->count();
                $groups->delete();
                return back()->with('success', "Deleted {$count} translation groups.");

            case 'activate':
                $count = $groups->update(['is_active' => true]);
                return back()->with('success', "Activated {$count} translation groups.");

            case 'deactivate':
                $count = $groups->update(['is_active' => false]);
                return back()->with('success', "Deactivated {$count} translation groups.");
        }

        return back();
    }
}
