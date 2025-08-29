<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    use HasFactory;
    
    protected $fillable = [
        'name', 
        'description', 
        'name_en', 
        'name_ar', 
        'slug', 
        'slug_en', 
        'slug_ar', 
        'description_en', 
        'description_ar', 
        'primary_language', 
        'color', 
        'is_active'
    ];

    // Category has many articles
    public function articles(): HasMany
    {
        return $this->hasMany(Article::class);
    }
}
