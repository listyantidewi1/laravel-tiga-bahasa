<?php

use App\Models\Category;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('menampilkan daftar kategori', function () {
    Category::create(['name' => 'Kerja']);
    Category::create(['name' => 'Pribadi']);

    $response = $this->getJson('/api/categories');

    $response->assertStatus(200);
    $response->assertJsonCount(2);
    $response->assertJsonFragment(['name' => 'Kerja']);
    $response->assertJsonFragment(['name' => 'Pribadi']);
});

test('membuat kategori dengan data valid', function () {
    $response = $this->postJson('/api/categories', ['name' => 'Belanja']);

    $response->assertStatus(201);
    $response->assertJsonFragment(['name' => 'Belanja']);
    $this->assertDatabaseHas('categories', ['name' => 'Belanja']);
});

test('nama kategori wajib diisi', function () {
    $response = $this->postJson('/api/categories', []);

    $response->assertStatus(422);
    $response->assertJsonValidationErrors('name');
});

test('nama kategori harus berupa string', function () {
    $response = $this->postJson('/api/categories', ['name' => 12345]);

    $response->assertStatus(422);
    $response->assertJsonValidationErrors('name');
});

test('nama kategori maksimal 50 karakter', function () {
    $response = $this->postJson('/api/categories', ['name' => str_repeat('a', 51)]);

    $response->assertStatus(422);
    $response->assertJsonValidationErrors('name');
});

test('nama kategori harus unik', function () {
    Category::create(['name' => 'Kerja']);

    $response = $this->postJson('/api/categories', ['name' => 'Kerja']);

    $response->assertStatus(422);
    $response->assertJsonValidationErrors('name');
});
