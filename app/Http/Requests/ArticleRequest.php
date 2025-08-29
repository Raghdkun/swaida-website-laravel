<?php
namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use App\Models\Article;

class ArticleRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true; // Update with auth logic if needed
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        $articleId = $this->route('article')?->id;
        
        $rules = [
            // Basic article fields
            'category_id' => 'required|exists:categories,id',
            'status' => 'required|in:draft,published,archived',
            'primary_language' => 'required|in:en,ar',
            'published_at' => 'nullable|date',
            
            // Single slug field
            'slug' => [
                'nullable',
                'string',
                'max:255',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('articles', 'slug')->ignore($articleId)
            ],
            
            // Tags
            'tags' => 'nullable|array',
            'tags.*' => 'string|max:50',
            
            // Featured image
            'featured_image' => 'nullable|string|max:500',
            'featured_image_alt' => 'nullable|string|max:255',
        ];
        
        // Add multilingual field rules
        foreach (['en', 'ar'] as $locale) {
            $rules = array_merge($rules, $this->getLocaleRules($locale, $articleId));
        }
        
        return $rules;
    }
    
    /**
     * Get validation rules for a specific locale
     */
    protected function getLocaleRules(string $locale, ?int $articleId = null): array
    {
        return [
            // Title validation
            "title_{$locale}" => [
                'nullable',
                'string',
                'max:255',
                'min:3'
            ],
            

            
            // Excerpt validation
            "excerpt_{$locale}" => [
                'nullable',
                'string',
                'max:500',
                'min:10'
            ],
            
            // Content validation
            "content_{$locale}" => [
                'nullable',
                'string',
                'min:50'
            ],
            
            // Meta title validation
            "meta_title_{$locale}" => [
                'nullable',
                'string',
                'max:60',
                'min:10'
            ],
            
            // Meta description validation
            "meta_description_{$locale}" => [
                'nullable',
                'string',
                'max:160',
                'min:50'
            ],
        ];
    }
    
    /**
     * Configure the validator instance.
     */
    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $this->validateAtLeastOneLanguage($validator);
            $this->validatePrimaryLanguageContent($validator);
            $this->validatePublishedArticleRequirements($validator);
        });
    }
    
    /**
     * Ensure at least one language has title and content
     */
    protected function validateAtLeastOneLanguage($validator): void
    {
        $hasContent = false;
        
        foreach (['en', 'ar'] as $locale) {
            $title = $this->input("title_{$locale}");
            $content = $this->input("content_{$locale}");
            
            if (!empty($title) && !empty($content)) {
                $hasContent = true;
                break;
            }
        }
        
        if (!$hasContent) {
            $validator->errors()->add(
                'content',
                'At least one language must have both title and content.'
            );
        }
    }
    
    /**
     * Validate that primary language has required content
     */
    protected function validatePrimaryLanguageContent($validator): void
    {
        $primaryLanguage = $this->input('primary_language');
        
        if ($primaryLanguage) {
            $title = $this->input("title_{$primaryLanguage}");
            $content = $this->input("content_{$primaryLanguage}");
            
            if (empty($title)) {
                $validator->errors()->add(
                    "title_{$primaryLanguage}",
                    "Title is required for the primary language ({$primaryLanguage})."
                );
            }
            
            if (empty($content)) {
                $validator->errors()->add(
                    "content_{$primaryLanguage}",
                    "Content is required for the primary language ({$primaryLanguage})."
                );
            }
        }
    }
    
    /**
     * Validate requirements for published articles
     */
    protected function validatePublishedArticleRequirements($validator): void
    {
        if ($this->input('status') === 'published') {
            $primaryLanguage = $this->input('primary_language');
            
            if ($primaryLanguage) {
                $requiredFields = [
                    "title_{$primaryLanguage}" => 'Title',
                    "content_{$primaryLanguage}" => 'Content',
                    "excerpt_{$primaryLanguage}" => 'Excerpt',
                ];
                
                foreach ($requiredFields as $field => $label) {
                    if (empty($this->input($field))) {
                        $validator->errors()->add(
                            $field,
                            "{$label} is required when publishing an article."
                        );
                    }
                }
            }
        }
    }
    
    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        $messages = [
            'category_id.required' => 'Please select a category for the article.',
            'category_id.exists' => 'The selected category does not exist.',
            'primary_language.required' => 'Please select a primary language for the article.',
            'primary_language.in' => 'Primary language must be either English or Arabic.',
            'status.required' => 'Please select a status for the article.',
            'status.in' => 'Status must be draft, published, or archived.',
            'tags.array' => 'Tags must be provided as an array.',
            'tags.*.string' => 'Each tag must be a string.',
            'tags.*.max' => 'Each tag cannot exceed 50 characters.',
        ];
        
        // Add locale-specific messages
        foreach (['en', 'ar'] as $locale) {
            $languageName = $locale === 'en' ? 'English' : 'Arabic';
            
            $messages = array_merge($messages, [
                "title_{$locale}.min" => "The {$languageName} title must be at least 3 characters.",
                "title_{$locale}.max" => "The {$languageName} title cannot exceed 255 characters.",
                "slug_{$locale}.regex" => "The {$languageName} slug format is invalid. Use only lowercase letters, numbers, and hyphens.",
                "slug_{$locale}.unique" => "The {$languageName} slug has already been taken.",
                "excerpt_{$locale}.min" => "The {$languageName} excerpt must be at least 10 characters.",
                "excerpt_{$locale}.max" => "The {$languageName} excerpt cannot exceed 500 characters.",
                "content_{$locale}.min" => "The {$languageName} content must be at least 50 characters.",
                "meta_title_{$locale}.min" => "The {$languageName} meta title must be at least 10 characters.",
                "meta_title_{$locale}.max" => "The {$languageName} meta title cannot exceed 60 characters.",
                "meta_description_{$locale}.min" => "The {$languageName} meta description must be at least 50 characters.",
                "meta_description_{$locale}.max" => "The {$languageName} meta description cannot exceed 160 characters.",
            ]);
        }
        
        return $messages;
    }
    
    /**
     * Get custom attributes for validator errors.
     */
    public function attributes(): array
    {
        $attributes = [
            'category_id' => 'category',
            'primary_language' => 'primary language',
            'published_at' => 'publication date',
            'featured_image' => 'featured image',
            'featured_image_alt' => 'featured image alt text',
        ];
        
        // Add locale-specific attributes
        foreach (['en', 'ar'] as $locale) {
            $languageName = $locale === 'en' ? 'English' : 'Arabic';
            
            $attributes = array_merge($attributes, [
                "title_{$locale}" => "{$languageName} title",
                "slug_{$locale}" => "{$languageName} slug",
                "excerpt_{$locale}" => "{$languageName} excerpt",
                "content_{$locale}" => "{$languageName} content",
                "meta_title_{$locale}" => "{$languageName} meta title",
                "meta_description_{$locale}" => "{$languageName} meta description",
            ]);
        }
        
        return $attributes;
    }
}
