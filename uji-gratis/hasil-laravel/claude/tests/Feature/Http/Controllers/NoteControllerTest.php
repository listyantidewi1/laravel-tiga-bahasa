<?php

use App\Models\Category;
use App\Models\Note;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;

pest()->use(LazilyRefreshDatabase::class);

describe('index', function () {
    it('returns all notes when no category filter is given', function () {
        $categorizedNote = Note::factory()->for(Category::factory())->create();
        $uncategorizedNote = Note::factory()->create();

        $response = $this->getJson('/api/notes');

        $response->assertOk()
            ->assertJsonCount(2)
            ->assertJson([
                ['id' => $categorizedNote->id],
                ['id' => $uncategorizedNote->id],
            ]);
    });

    it('returns only the notes in the given category', function () {
        $work = Category::factory()->create();
        $workNote = Note::factory()->for($work)->create();
        Note::factory()->for(Category::factory())->create();
        Note::factory()->create();

        $response = $this->getJson("/api/notes?category={$work->id}");

        $response->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.id', $workNote->id)
            ->assertJsonPath('0.category_id', $work->id);
    });

    it('returns an empty list when the category does not exist', function () {
        Note::factory()->for(Category::factory())->create();

        $response = $this->getJson('/api/notes?category=999');

        $response->assertOk()
            ->assertExactJson([]);
    });

    it('returns 422 when the category filter is not an integer', function () {
        $response = $this->getJson('/api/notes?category=abc');

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['category' => 'The category field must be an integer.']);
    });
});

describe('store', function () {
    it('creates a note in the given category and returns 201', function () {
        $category = Category::factory()->create();

        $response = $this->postJson('/api/notes', [
            'title' => 'Groceries',
            'body' => 'Milk and eggs',
            'category_id' => $category->id,
        ]);

        $response->assertCreated()
            ->assertJsonPath('category_id', $category->id);
        $this->assertDatabaseHas('notes', [
            'id' => $response->json('id'),
            'title' => 'Groceries',
            'category_id' => $category->id,
        ]);
    });

    it('creates an uncategorized note when category_id is omitted or null', function (array $categoryInput) {
        $response = $this->postJson('/api/notes', [
            'title' => 'Groceries',
            'body' => 'Milk and eggs',
            ...$categoryInput,
        ]);

        $response->assertCreated();
        $this->assertDatabaseHas('notes', [
            'id' => $response->json('id'),
            'category_id' => null,
        ]);
    })->with([
        'omitted' => [[]],
        'null' => [['category_id' => null]],
    ]);

    it('returns 422 when category_id is invalid', function (mixed $categoryId, string $message) {
        $response = $this->postJson('/api/notes', [
            'title' => 'Groceries',
            'body' => 'Milk and eggs',
            'category_id' => $categoryId,
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['category_id' => $message]);
        $this->assertDatabaseEmpty('notes');
    })->with([
        'nonexistent category' => [999, 'The selected category id is invalid.'],
        'not an integer' => ['abc', 'The category id field must be an integer.'],
    ]);
});
