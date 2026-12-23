<?php

use App\Models\Menu;

it('membuat pesanan satu menu dan mengurangi stok', function () {
    $esTeh = Menu::factory()->create(['nama' => 'Es Teh', 'harga' => 3000, 'stok' => 10]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Dito',
        'items' => [['menu_id' => $esTeh->id, 'jumlah' => 2]],
    ])->assertCreated()
        ->assertJsonPath('subtotal', 6000)
        ->assertJsonPath('total', 6000);

    expect($esTeh->fresh()->stok)->toBe(8);
});

it('menolak pesanan bila stok kurang', function () {
    $menu = Menu::factory()->create(['stok' => 1]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Sinta',
        'items' => [['menu_id' => $menu->id, 'jumlah' => 3]],
    ])->assertUnprocessable();

    expect($menu->fresh()->stok)->toBe(1);
});

it('menolak pesanan tanpa item', function () {
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'Sinta', 'items' => []])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('items');
});

it('menolak menu yang tidak ada', function () {
    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Sinta',
        'items' => [['menu_id' => 999, 'jumlah' => 1]],
    ])->assertUnprocessable();
});

it('menampilkan detail pesanan beserta itemnya', function () {
    $menu = Menu::factory()->create(['harga' => 5000]);
    $id = $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Dito',
        'items' => [['menu_id' => $menu->id, 'jumlah' => 1]],
    ])->json('id');

    $this->getJson("/api/pesanan/{$id}")
        ->assertOk()
        ->assertJsonPath('items.0.menu.id', $menu->id);
});
