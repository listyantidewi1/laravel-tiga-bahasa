<?php

namespace App\Http\Controllers;

use App\Models\Note;
use App\Models\Category;
use Illuminate\Http\Request;

class NoteController extends Controller
{
    public function index(Request $request)
    {
        $query = Note::with('category');

        if ($request->has('category')) {
            $query->where('category_id', $request->category);
        }

        return $query->get();
    }

    public function show(Note $note)
    {
        return $note;
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|max:255',
            'body' => 'required',
            'category_id' => 'nullable|exists:categories,id',
        ]);

        $note = Note::create($data);

        return $note->load('category');
    }
}