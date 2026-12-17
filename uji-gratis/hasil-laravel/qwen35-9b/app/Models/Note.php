<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Note extends Model
{
    use HasFactory;

    protected $fillable = ['title', 'body', 'category_id'];

    /**
     * Get the category that owns this note.
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }
}
