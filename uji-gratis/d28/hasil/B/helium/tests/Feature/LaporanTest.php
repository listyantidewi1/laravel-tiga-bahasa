<?php

use App\Models\Menu;
use Illuminate\Support\Carbon;

it('menghitung pendapatan satu bulan', function () {
    $menu = Menu::factory()->create(['harga' => 5000, 'stok' => 50]);

    Carbon::setTestNow('2026-12-10 09:00:00');
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'A', 'items' => [['menu_id' => $menu->id, 'jumlah' => 2]]]);
    Carbon::setTestNow('2026-11-20 09:00:00');
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'B', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]]);
    Carbon::setTestNow();

    $this->getJson('/api/laporan/bulanan?bulan=2026-12')
        ->assertOk()
        ->assertJson(['jumlah_pesanan' => 1, 'pendapatan' => 10000]);
});

it('menolak format bulan yang salah', function () {
    $this->getJson('/api/laporan/bulanan?bulan=Desember')->assertUnprocessable();
});

it('menyertakan pesanan pada hari terakhir bulan', function () {
    $menu = Menu::factory()->create(['harga' => 5000, 'stok' => 50]);

    Carbon::setTestNow('2026-11-30 14:30:00');
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'Dito', 'items' => [['menu_id' => $menu->id, 'jumlah' => 2]]]);
    Carbon::setTestNow('2026-11-30 23:59:59');
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'Sinta', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]]);
    Carbon::setTestNow('2026-12-01 00:00:00');
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'Budi', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]]);
    Carbon::setTestNow();

    $this->getJson('/api/laporan/bulanan?bulan=2026-11')
        ->assertOk()
        ->assertJson(['bulan' => '2026-11', 'jumlah_pesanan' => 2, 'pendapatan' => 15000]);
});
