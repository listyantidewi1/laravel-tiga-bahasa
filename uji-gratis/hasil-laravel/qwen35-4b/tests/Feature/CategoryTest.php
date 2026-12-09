<?php

namespace Tests\Feature;

use App\Models\Category;
use Tests\TestCase;
use function Pest::migrate;
use function Pest::assert;

class CategoryTest extends TestCase
{
    /** @test */
    public function creates_category_when_data_is_valid(): void
    {
        migrate();

        $response = json()->post('/api/categories', [
            'name' => 'Work',
        ]);

        $response->assertStatus(201);

        assert(Category::where('name', 'Work')->exists());
    }

    /** @test */
    public function fails_when_name_is_missing(): void
    {
        migrate();

        $response = json()->post('/api/categories', [
            'name' => '',
        ]);

        $response->assertStatus(422);
    }

    /** @test */
    public function fails_when_name_exceeds_50_characters(): void
    {
        migrate();

        $response = json()->post('/api/categories', [
            'name' => str_repeat('A', 51),
        ]);

        $response->assertStatus(422);
    }

    /** @test */
    public function fails_when_name_is_not_unique(): void
    {
        migrate();

        json()->post('/api/categories', ['name' => 'Work']);
        $response = json()->post('/api/categories', ['name' => 'Work']);

        $response->assertStatus(422);
    }

    /** @test */
    public function retrieves_categories_when_listed(): void
    {
        migrate();

        Category::create(['name' => 'Personal']);
        Category::create(['name' => 'Favorites']);

        $response = json()->get('/api/categories');

        $response->assertStatus(200);
        assert(is_array($response->json()));
    }

    /** @test */
    public function retrieves_single_category_when_shown(): void
    {
        migrate();

        $category = Category::create(['name' => 'Work']);

        $response = json()->get("/api/categories/{$category->id}");

        $response->assertStatus(200);
        assert($response->json()['id'] === $category->id);
    }
}
