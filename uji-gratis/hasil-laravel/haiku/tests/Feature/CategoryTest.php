<?php

use App\Models\Category;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('lists all categories', function () {
    $categories = Category::factory()->count(3)->create();

    $response = $this->getJson('/api/categories');

    $response->assertOk()
        ->assertJsonCount(3)
        ->assertJsonFragment(['name' => $categories->first()->name]);
});

it('creates a category with a valid name', function () {
    $response = $this->postJson('/api/categories', ['name' => 'Pekerjaan']);

    $response->assertCreated()
        ->assertJsonPath('name', 'Pekerjaan');
    $this->assertDatabaseHas('categories', ['name' => 'Pekerjaan']);
});

it('requires a name when creating a category', function () {
    $response = $this->postJson('/api/categories', []);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors(['name']);
    $this->assertDatabaseCount('categories', 0);
});

it('requires the name to be a string', function () {
    $response = $this->postJson('/api/categories', ['name' => ['pekerjaan']]);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors(['name']);
});

it('accepts a category name of exactly 50 characters', function () {
    $name = str_repeat('a', 50);

    $response = $this->postJson('/api/categories', ['name' => $name]);

    $response->assertCreated();
    $this->assertDatabaseHas('categories', ['name' => $name]);
});

it('rejects a category name longer than 50 characters', function () {
    $response = $this->postJson('/api/categories', ['name' => str_repeat('a', 51)]);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors(['name']);
    $this->assertDatabaseCount('categories', 0);
});

it('rejects a duplicate category name', function () {
    Category::factory()->create(['name' => 'Pribadi']);

    $response = $this->postJson('/api/categories', ['name' => 'Pribadi']);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors(['name']);
    $this->assertDatabaseCount('categories', 1);
});

it('has many notes', function () {
    $category = Category::factory()->create();
    $category->notes()->createMany([
        ['title' => 'Satu', 'body' => 'Isi satu'],
        ['title' => 'Dua', 'body' => 'Isi dua'],
    ]);

    expect($category->notes)->toHaveCount(2)
        ->and($category->notes->first())->toBeInstanceOf(App\Models\Note::class);
});
