<?php

namespace App\Http\Controllers;

use App\Http\Requests\MediaRequest;
use App\Models\Media;
use App\Services\MediaService;
use Inertia\Inertia;

class MediaController extends Controller
{
    protected $service;

    public function __construct(MediaService $service)
    {
        $this->service = $service;
    }

    public function index()
    {
        $media = Media::with('user')->latest()->paginate(12);
        return Inertia::render('Media/Index', ['media' => $media]);
    }

    public function upload(MediaRequest $request)
    {
        $media = $this->service->upload(
            $request->file('file'),
            array_merge($request->validated(), ['user_id' => auth()->id()])
        );
        return redirect()->route('admin.media.index', ['locale' => app()->getLocale()])->with('success', 'Media uploaded');
    }

    public function destroy(Media $media)
    {
        $this->service->delete($media);
        return redirect()->route('admin.media.index', ['locale' => app()->getLocale()])->with('success', 'Media deleted');
    }
}
