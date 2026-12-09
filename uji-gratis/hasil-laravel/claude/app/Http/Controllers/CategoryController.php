<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    /**
     * List all categories.
     *
     * @return Collection<int, Category>
     */
    public function index(): Collection
    {
        return Category::all();
    }

    /**
     * Create a new category.
     */
    public function store(Request $request): Category
    {
        $data = $request->validate([
            'name' => 'required|string|max:50|unique:categories,name',
        ]);

        return Category::create($data);
    }
}
