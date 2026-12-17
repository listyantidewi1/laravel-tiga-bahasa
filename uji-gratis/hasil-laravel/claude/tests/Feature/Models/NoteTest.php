<?php

use App\Models\Category;
use App\Models\Note;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;

pest()->use(LazilyRefreshDatabase::class);

it('belongs to its category', function () {
    $category = Category::factory()->create();
    $note = Note::factory()->for($category)->create();

    $noteCategory = $note->category;

    expect($noteCategory->is($category))->toBeTrue();
});

it('has no category when category_id is null', function () {
    $note = Note::factory()->create();

    $noteCategory = $note->category;

    expect($noteCategory)->toBeNull();
});

it('rejects a category_id that does not exist at the database level', function () {
    expect(fn () => Note::factory()->create(['category_id' => 999]))
        ->toThrow(QueryException::class);
});
