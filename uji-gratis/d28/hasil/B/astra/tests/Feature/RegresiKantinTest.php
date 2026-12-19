<?php

use App\Models\Menu;
use App\Models\Pesanan;
use Illuminate\Support\Carbon;

it('mengurangi stok setiap menu sesuai jumlahnya dalam satu pesanan', function () {
    $esTeh = Menu::factory()->create(['nama' => 'Es Teh', 'stok' => 10]);
    $gorengan = Menu::factory()->create(['nama' => 'Gorengan', 'stok' => 10]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Dito',
        'items' => [
            ['menu_id' => $esTeh->id, 'jumlah' => 3],
            ['menu_id' => $gorengan->id, 'jumlah' => 1],
        ],
    ])->assertCreated();

    expect($esTeh->fresh()->stok)->toBe(7)
        ->and($gorengan->fresh()->stok)->toBe(9);
});

it('mengurangi subtotal dengan diskon pelajar 10 persen', function () {
    $menu = Menu::factory()->create(['harga' => 10000]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Sinta',
        'pelajar' => true,
        'items' => [['menu_id' => $menu->id, 'jumlah' => 2]],
    ])->assertCreated()
        ->assertJsonPath('subtotal', 20000)
        ->assertJsonPath('total', 18000);
});

it('menghitung pesanan hingga akhir November tanpa memasukkan awal Desember', function () {
    $menu = Menu::factory()->create(['harga' => 5000]);
    $pesanan = [
        'nama_pemesan' => 'Dito',
        'items' => [['menu_id' => $menu->id, 'jumlah' => 1]],
    ];

    $this->travelTo(Carbon::parse('2026-11-30 23:59:59'));
    $this->postJson('/api/pesanan', $pesanan)->assertCreated();
    $this->travelTo(Carbon::parse('2026-12-01 00:00:00'));
    $pesanan['items'][0]['jumlah'] = 2;
    $this->postJson('/api/pesanan', $pesanan)->assertCreated();

    $this->getJson('/api/laporan/bulanan?bulan=2026-11')
        ->assertOk()
        ->assertJson(['jumlah_pesanan' => 1, 'pendapatan' => 5000]);
});

it('menolak menu yang sudah dihapus tanpa mencatat pesanan atau mengurangi stok', function () {
    $menu = Menu::factory()->create(['nama' => 'Mie Ayam', 'stok' => 5]);
    $this->deleteJson("/api/menu/{$menu->id}")->assertNoContent();

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Dito',
        'items' => [['menu_id' => $menu->id, 'jumlah' => 1]],
    ])->assertUnprocessable()
        ->assertJsonValidationErrors('items.0.menu_id');

    expect(Pesanan::count())->toBe(0)
        ->and($menu->fresh()->stok)->toBe(5);
});
