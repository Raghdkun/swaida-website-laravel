<?php
namespace App\Http\Controllers;

use App\Http\Requests\CategoryRequest;
use App\Models\Category;
use App\Services\CategoryService;
use Inertia\Inertia;

class CategoryController extends Controller
{
    protected $service;

    public function __construct(CategoryService $service)
    {
        $this->service = $service;
    }

    public function index()
    {
        $categories = Category::paginate(15);
        return Inertia::render('Categories/Index', ['categories' => $categories]);
    }

    public function create()
    {
        return Inertia::render('Categories/Create');
    }

    public function store(CategoryRequest $request)
    {
        $this->service->create($request->validated());
        return redirect()->route('admin.categories.index', ['locale' => app()->getLocale()])->with('success', 'Category created');
    }

    public function edit(Category $category)
    {
        return Inertia::render('Categories/Edit', ['category' => $category]);
    }

    public function update(CategoryRequest $request, Category $category)
    {
        $this->service->update($category, $request->validated());
        return redirect()->route('admin.categories.index', ['locale' => app()->getLocale()])->with('success', 'Category updated');
    }

    public function destroy(Category $category)
    {
        $this->service->delete($category);
        return redirect()->route('admin.categories.index', ['locale' => app()->getLocale()])->with('success', 'Category deleted');
    }
}
