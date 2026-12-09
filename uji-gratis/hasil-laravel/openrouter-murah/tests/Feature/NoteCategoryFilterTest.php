<?php

use App\Models\Category;
use App\Models\Note;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('menampilkan semua catatan tanpa parameter category', function () {
    $category = Category::create(['name' => 'Kerja']);

    Note::create(['title' => 'Catatan kerja', 'body' => 'Isi', 'category_id' => $category->id]);
    Note::create(['title' => 'Catatan tanpa kategori', 'body' => 'Isi']);

    $response = $this->getJson('/api/notes');

    $response->assertStatus(200);
    $response->assertJsonCount(2);
});

test('menyaring catatan berdasarkan parameter category', function () {
    $category = Category::create(['name' => 'Kerja']);
    $kategoriLain = Category::create(['name' => 'Pribadi']);

    Note::create(['title' => 'Catatan kerja', 'body' => 'Isi', 'category_id' => $category->id]);
    Note::create(['title' => 'Catatan pribadi', 'body' => 'Isi', 'category_id' => $kategoriLain->id]);
    Note::create(['title' => 'Catatan tanpa kategori', 'body' => 'Isi']);

    $response = $this->getJson('/api/notes?category='.$category->id);

    $response->assertStatus(200);
    $response->assertJsonCount(1);
    $response->assertJsonFragment(['title' => 'Catatan kerja']);
});

test('membuat catatan dengan category_id yang valid', function () {
    $category = Category::create(['name' => 'Kerja']);

    $response = $this->postJson('/api/notes', [
        'title' => 'Catatan baru',
        'body' => 'Isi catatan',
        'category_id' => $category->id,
    ]);

    $response->assertStatus(201);
    $response->assertJsonFragment(['title' => 'Catatan baru', 'category_id' => $category->id]);
    $this->assertDatabaseHas('notes', [
        'title' => 'Catatan baru',
        'category_id' => $category->id,
    ]);
});

test('membuat catatan tanpa category_id', function () {
    $response = $this->postJson('/api/notes', [
        'title' => 'Catatan baru',
        'body' => 'Isi catatan',
    ]);

    $response->assertStatus(201);
    $this->assertDatabaseHas('notes', [
        'title' => 'Catatan baru',
        'category_id' => null,
    ]);
});

test('category_id yang tidak ada di tabel categories ditolak', function () {
    $response = $this->postJson('/api/notes', [
        'title' => 'Catatan baru',
        'body' => 'Isi catatan',
        'category_id' => 999,
    ]);

    $response->assertStatus(422);
    $response->assertJsonValidationErrors('category_id');
});
