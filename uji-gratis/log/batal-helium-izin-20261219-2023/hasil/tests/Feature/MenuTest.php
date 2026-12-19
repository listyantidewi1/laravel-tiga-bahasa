<?php

use App\Models\Menu;

it('menampilkan daftar menu urut nama', function () {
    Menu::factory()->create(['nama' => 'Nasi Goreng']);
    Menu::factory()->create(['nama' => 'Es Teh']);

    $this->getJson('/api/menu')
        ->assertOk()
        ->assertJsonPath('0.nama', 'Es Teh')
        ->assertJsonPath('1.nama', 'Nasi Goreng');
});

it('menambah menu baru', function () {
    $this->postJson('/api/menu', ['nama' => 'Mie Ayam', 'harga' => 10000, 'stok' => 15])
        ->assertCreated()
        ->assertJsonPath('nama', 'Mie Ayam');

    expect(Menu::count())->toBe(1);
});

it('menolak harga di bawah 500 rupiah', function () {
    $this->postJson('/api/menu', ['nama' => 'Permen', 'harga' => 100, 'stok' => 5])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('harga');
});

it('mengubah stok menu', function () {
    $menu = Menu::factory()->create(['stok' => 3]);

    $this->patchJson("/api/menu/{$menu->id}", ['stok' => 30])->assertOk();

    expect($menu->fresh()->stok)->toBe(30);
});

it('menghapus menu dari daftar', function () {
    $menu = Menu::factory()->create();

    $this->deleteJson("/api/menu/{$menu->id}")->assertNoContent();

    $this->getJson('/api/menu')->assertOk()->assertJsonCount(0);
});
