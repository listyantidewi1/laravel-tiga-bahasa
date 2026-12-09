<?php

namespace App\Http\Controllers;

use App\Models\Note;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;

class NoteController extends Controller
{
    /**
     * List notes, optionally filtered by the `category` query parameter.
     *
     * @return Collection<int, Note>
     */
    public function index(Request $request): Collection
    {
        $request->validate([
            'category' => 'nullable|integer',
        ]);

        return Note::query()
            ->when(
                $request->filled('category'),
                fn (Builder $query) => $query->where('category_id', $request->integer('category')),
            )
            ->get();
    }

    public function show(Note $note)
    {
        return $note;
    }

    /**
     * Create a new note, optionally assigned to an existing category.
     */
    public function store(Request $request): Note
    {
        $data = $request->validate([
            'title' => 'required|max:255',
            'body' => 'required',
            'category_id' => 'nullable|integer|exists:categories,id',
        ]);

        return Note::create($data);
    }
}
