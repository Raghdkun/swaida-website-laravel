<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class MediaRequest extends FormRequest
{
    public function authorize()
    {
        return true; // Add auth rules as necessary
    }

    public function rules()
    {
        return [
            'file' => 'required|file|mimes:jpeg,png,jpg,gif,mp4,mov,avi|max:20480', // max 20MB
            'file_type' => 'required|string',
            'associated_type' => 'required|string',
            'associated_id' => 'required|integer',
        ];
    }
}
