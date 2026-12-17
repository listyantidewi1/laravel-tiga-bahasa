<?php

use App\Models\Category;
use App\Models\Note;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;

pest()->use(LazilyRefreshDatabase::class);

it('returns only the notes that belong to the category', function () {
    $category = Category::factory()->create();
    $categoryNotes = Note::factory()->count(2)->for($category)->create();
    Note::factory()->for(Category::factory())->create();
    Note::factory()->create();

    $notes = $category->notes;

    expect($notes->modelKeys())->toEqualCanonicalizing($categoryNotes->modelKeys());
});

it('rejects a duplicate name at the database level', function () {
    Category::factory()->create(['name' => 'Work']);

    expect(fn () => Category::factory()->create(['name' => 'Work']))
        ->toThrow(UniqueConstraintViolationException::class);
});

it('leaves its notes uncategorized when the category is deleted', function () {
    $category = Category::factory()->create();
    $note = Note::factory()->for($category)->create();

    $category->delete();

    $this->assertModelExists($note);
    expect($note->fresh()->category_id)->toBeNull();
});
