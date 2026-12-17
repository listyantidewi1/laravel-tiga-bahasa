<?php

namespace App\Http\Controllers;

use App\Models\Note;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class NoteController extends Controller
{
    public function index(Request $request)
    {
        return Note::query()
            ->when($request->filled('category'), fn ($query) => $query->where('category_id', $request->query('category')))
            ->get();
    }

    public function show(Note $note) { return $note; }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|max:255',
            'body' => 'required',
            'category_id' => ['nullable', Rule::exists('categories', 'id')],
        ]);
        return Note::create($data);
    }
}
