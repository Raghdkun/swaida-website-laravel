<?php


namespace App\Services;

use App\Models\Media;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class MediaService
{
    public function upload(UploadedFile $file, array $data): Media
    {
        $filePath = $file->store('media_files', 'public');

        $media = new Media();
        $media->user_id = $data['user_id'];
        $media->file_path = $filePath;
        $media->file_type = $data['file_type'];
        $media->associated_type = $data['associated_type'];
        $media->associated_id = $data['associated_id'];
        $media->save();

        return $media;
    }

    public function delete(Media $media): bool
    {
        Storage::disk('public')->delete($media->file_path);
        return $media->delete();
    }
}
