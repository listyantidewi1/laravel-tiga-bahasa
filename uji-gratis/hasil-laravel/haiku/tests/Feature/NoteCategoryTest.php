<?php

use App\Models\Category;
use App\Models\Note;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('belongs to a category', function () {
    $category = Category::factory()->create();
    $note = Note::factory()->create(['category_id' => $category->id]);

    expect($note->category)->toBeInstanceOf(Category::class)
        ->and($note->category->is($category))->toBeTrue();
});

it('allows a note without a category', function () {
    $note = Note::factory()->create(['category_id' => null]);

    expect($note->category)->toBeNull();
});

it('sets the note category to null when the category is deleted', function () {
    $category = Category::factory()->create();
    $note = Note::factory()->create(['category_id' => $category->id]);

    $category->delete();

    expect($note->fresh()->category_id)->toBeNull();
});

it('filters notes by category', function () {
    $work = Category::factory()->create();
    $personal = Category::factory()->create();
    $workNote = Note::factory()->create(['category_id' => $work->id]);
    Note::factory()->create(['category_id' => $personal->id]);
    Note::factory()->create(['category_id' => null]);

    $response = $this->getJson('/api/notes?category='.$work->id);

    $response->assertOk()
        ->assertJsonCount(1)
        ->assertJsonPath('0.id', $workNote->id);
});

it('returns an empty list when no note belongs to the filtered category', function () {
    $category = Category::factory()->create();
    Note::factory()->create(['category_id' => null]);

    $this->getJson('/api/notes?category='.$category->id)
        ->assertOk()
        ->assertJsonCount(0);
});

it('returns all notes when no category filter is given', function () {
    $category = Category::factory()->create();
    Note::factory()->create(['category_id' => $category->id]);
    Note::factory()->create(['category_id' => null]);

    $this->getJson('/api/notes')
        ->assertOk()
        ->assertJsonCount(2);
});

it('rejects a non-integer category filter', function () {
    $this->getJson('/api/notes?category=abc')
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['category']);
});

it('stores a note with an existing category_id', function () {
    $category = Category::factory()->create();

    $response = $this->postJson('/api/notes', [
        'title' => 'Judul',
        'body' => 'Isi catatan',
        'category_id' => $category->id,
    ]);

    $response->assertCreated()->assertJsonPath('category_id', $category->id);
    $this->assertDatabaseHas('notes', [
        'title' => 'Judul',
        'category_id' => $category->id,
    ]);
});

it('stores a note without category_id', function () {
    $response = $this->postJson('/api/notes', [
        'title' => 'Judul',
        'body' => 'Isi catatan',
    ]);

    $response->assertCreated();
    $this->assertDatabaseHas('notes', [
        'title' => 'Judul',
        'category_id' => null,
    ]);
});

it('rejects a note with a category_id that does not exist', function () {
    $response = $this->postJson('/api/notes', [
        'title' => 'Judul',
        'body' => 'Isi catatan',
        'category_id' => 9999,
    ]);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors(['category_id']);
    $this->assertDatabaseCount('notes', 0);
});
