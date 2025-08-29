<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Media extends Model
{
    protected $fillable = [
        'user_id',
        'file_path',
        'file_type',
    ];

    // Media belongs to a User
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Media polymorphic relation to associated model (Article, Comment, etc.)
    public function associated()
    {
        return $this->morphTo();
    }
}

