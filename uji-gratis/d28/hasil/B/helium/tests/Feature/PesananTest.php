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

it('mengurangi stok masing-masing menu sesuai jumlahnya saat memesan beberapa menu', function () {
    $esTeh = Menu::factory()->create(['nama' => 'Es Teh', 'harga' => 3000, 'stok' => 10]);
    $gorengan = Menu::factory()->create(['nama' => 'Gorengan', 'harga' => 2000, 'stok' => 10]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Dito',
        'items' => [
            ['menu_id' => $esTeh->id, 'jumlah' => 3],
            ['menu_id' => $gorengan->id, 'jumlah' => 1],
        ],
    ])->assertCreated()
        ->assertJsonPath('subtotal', 11000)
        ->assertJsonPath('total', 11000);

    expect($esTeh->fresh()->stok)->toBe(7);
    expect($gorengan->fresh()->stok)->toBe(9);
});

it('menghitung total setelah diskon pelajar 10 persen', function () {
    $menu = Menu::factory()->create(['nama' => 'Nasi Ayam', 'harga' => 20000, 'stok' => 10]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Sinta',
        'pelajar' => true,
        'items' => [['menu_id' => $menu->id, 'jumlah' => 1]],
    ])->assertCreated()
        ->assertJsonPath('subtotal', 20000)
        ->assertJsonPath('total', 18000);
});

it('menolak pesanan untuk menu yang sudah dihapus', function () {
    $mieAyam = Menu::factory()->create(['nama' => 'Mie Ayam', 'harga' => 12000, 'stok' => 5]);
    $mieAyam->delete();

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Budi',
        'items' => [['menu_id' => $mieAyam->id, 'jumlah' => 1]],
    ])->assertUnprocessable()
        ->assertJsonValidationErrors('items.0.menu_id');

    expect($mieAyam->fresh()->stok)->toBe(5);
    expect(fn () => app(\App\Services\Kasir::class)->buatPesanan([
        'nama_pemesan' => 'Budi',
        'items' => [['menu_id' => $mieAyam->id, 'jumlah' => 1]],
    ]))->toThrow(\Illuminate\Database\Eloquent\ModelNotFoundException::class);
});
