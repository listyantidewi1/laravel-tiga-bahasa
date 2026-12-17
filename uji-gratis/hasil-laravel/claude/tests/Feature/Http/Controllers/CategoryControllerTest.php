<?php

use App\Models\Category;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;

pest()->use(LazilyRefreshDatabase::class);

describe('index', function () {
    it('returns all categories', function () {
        $work = Category::factory()->create(['name' => 'Work']);
        $personal = Category::factory()->create(['name' => 'Personal']);

        $response = $this->getJson('/api/categories');

        $response->assertOk()
            ->assertJsonCount(2)
            ->assertJson([
                ['id' => $work->id, 'name' => 'Work'],
                ['id' => $personal->id, 'name' => 'Personal'],
            ]);
    });
});

describe('store', function () {
    it('creates a category and returns 201', function () {
        $response = $this->postJson('/api/categories', ['name' => 'Work']);

        $response->assertCreated()
            ->assertJsonPath('name', 'Work');
        $this->assertDatabaseHas('categories', [
            'id' => $response->json('id'),
            'name' => 'Work',
        ]);
    });

    it('accepts a name of exactly 50 characters', function () {
        $name = str_repeat('a', 50);

        $response = $this->postJson('/api/categories', ['name' => $name]);

        $response->assertCreated();
        $this->assertDatabaseHas('categories', ['name' => $name]);
    });

    it('returns 422 when the name is invalid', function (array $payload, string $message) {
        $response = $this->postJson('/api/categories', $payload);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['name' => $message]);
        $this->assertDatabaseEmpty('categories');
    })->with([
        'missing' => [[], 'The name field is required.'],
        'not a string' => [['name' => 12345], 'The name field must be a string.'],
        'longer than 50 characters' => [['name' => str_repeat('a', 51)], 'The name field must not be greater than 50 characters.'],
    ]);

    it('returns 422 when the name is already taken', function () {
        Category::factory()->create(['name' => 'Work']);

        $response = $this->postJson('/api/categories', ['name' => 'Work']);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['name' => 'The name has already been taken.']);
        $this->assertDatabaseCount('categories', 1);
    });
});
