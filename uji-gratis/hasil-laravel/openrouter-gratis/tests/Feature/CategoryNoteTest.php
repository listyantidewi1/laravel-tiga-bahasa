<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Note;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryNoteTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test GET /api/categories endpoint.
     */
    public function test_get_categories_returns_all_categories(): void
    {
        $categories = Category::factory()->count(3)->create();

        $response = $this->get('/api/categories');

        $response->assertStatus(200)
            ->assertJsonCount(3)
            ->assertJson(function ($json) use ($categories) {
                return collect($json)->every(function ($item) use ($categories) {
                    return $categories->contains(fn ($category) => $category->name === $item['name']);
                });
            });
    }

    /**
     * Test POST /api/categories with valid data.
     */
    public function test_post_category_creates_category(): void
    {
        $response = $this->post('/api/categories', [
            'name' => 'Test Category',
        ]);

        $response->assertStatus(201)
            ->assertJson(['name' => 'Test Category']);
    }

    /**
     * Test POST /api/categories with validation - name required.
     */
    public function test_post_category_validation_requires_name(): void
    {
        $response = $this->post('/api/categories', [
            'name' => '',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors('name');
    }

    /**
     * Test POST /api/categories with validation - name string.
     */
    public function test_post_category_validation_name_is_string(): void
    {
        $response = $this->post('/api/categories', [
            'name' => 123,
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors('name');
    }

    /**
     * Test POST /api/categories with validation - name max 50.
     */
    public function test_post_category_validation_name_max_50(): void
    {
        $response = $this->post('/api/categories', [
            'name' => str_repeat('a', 51),
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors('name');
    }

    /**
     * Test POST /api/categories with validation - name unique.
     */
    public function test_post_category_validation_name_unique(): void
    {
        Category::factory()->create(['name' => 'Duplicate']);

        $response = $this->post('/api/categories', [
            'name' => 'Duplicate',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors('name');
    }

    /**
     * Test GET /api/notes endpoint without category filter.
     */
    public function test_get_notes_returns_all_notes(): void
    {
        Note::factory()->count(3)->create();

        $response = $this->get('/api/notes');

        $response->assertStatus(200)
            ->assertJsonCount(3);
    }

    /**
     * Test GET /api/notes with ?category=<id> filter.
     */
    public function test_get_notes_with_category_filter(): void
    {
        $category = Category::factory()->create();
        $notes = Note::factory()->count(3)->create(['category_id' => $category->id]);
        Note::factory()->count(2)->create();

        $response = $this->get('/api/notes?category=' . $category->id);

        $response->assertStatus(200)
            ->assertJsonCount(3)
            ->assertSee($notes[0]->title)
            ->assertSee($notes[1]->title)
            ->assertSee($notes[2]->title);
    }

    /**
     * Test GET /api/notes with ?category=<id> filter - no matching notes.
     */
    public function test_get_notes_with_category_filter_no_matches(): void
    {
        $category = Category::factory()->create();
        Note::factory()->count(3)->create();

        $response = $this->get('/api/notes?category=' . $category->id);

        $response->assertStatus(200)
            ->assertJsonCount(0);
    }

    /**
     * Test POST /api/notes with category_id.
     */
    public function test_post_note_with_category_id(): void
    {
        $category = Category::factory()->create();
        $response = $this->post('/api/notes', [
            'title' => 'Test Note',
            'body' => 'Note body',
            'category_id' => $category->id,
        ]);

        $response->assertStatus(201)
            ->assertJson(['title' => 'Test Note', 'category_id' => $category->id]);
    }

    /**
     * Test POST /api/notes without category_id.
     */
    public function test_post_note_without_category_id(): void
    {
        $response = $this->post('/api/notes', [
            'title' => 'Test Note',
            'body' => 'Note body',
        ]);

        $response->assertStatus(201)
            ->assertJson(['title' => 'Test Note']);
    }

    /**
     * Test POST /api/notes with invalid category_id.
     */
    public function test_post_note_with_invalid_category_id(): void
    {
        $response = $this->post('/api/notes', [
            'title' => 'Test Note',
            'body' => 'Note body',
            'category_id' => 9999,
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors('category_id');
    }

    /**
     * Test Note belongsTo Category relationship.
     */
    public function test_note_belongs_to_category(): void
    {
        $category = Category::factory()->create();
        $note = Note::factory()->create(['category_id' => $category->id]);

        $response = $this->get('/api/notes/' . $note->id);

        $response->assertStatus(200)
            ->assertJson(['category_id' => $category->id]);
    }
}