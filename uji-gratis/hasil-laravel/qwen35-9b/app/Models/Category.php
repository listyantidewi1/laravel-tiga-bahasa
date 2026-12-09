<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use HasFactory;

    protected $fillable = ['name'];

    /**
     * Notes that belong to this category.
     */
    public function notes(): HasMany
    {
        return $this->hasMany(Note::class);
    }
}
