<?php

use App\Models\Menu;
use Illuminate\Support\Carbon;

// Masalah 1: stok tiap menu hanya berkurang sesuai jumlah menu itu sendiri.
it('mengurangi stok tiap menu sesuai jumlahnya masing-masing pada pesanan multi-item', function () {
    $esTeh = Menu::factory()->create(['nama' => 'Es Teh', 'harga' => 3000, 'stok' => 10]);
    $gorengan = Menu::factory()->create(['nama' => 'Gorengan', 'harga' => 1000, 'stok' => 10]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Dito',
        'items' => [
            ['menu_id' => $esTeh->id, 'jumlah' => 3],
            ['menu_id' => $gorengan->id, 'jumlah' => 1],
        ],
    ])->assertCreated()
        ->assertJsonPath('subtotal', 10000);

    expect($esTeh->fresh()->stok)->toBe(7)
        ->and($gorengan->fresh()->stok)->toBe(9);
});

// Masalah 2: pelajar mendapat potongan 10%, bukan membayar 10%.
it('memberi potongan 10 persen untuk pelajar', function () {
    $menu = Menu::factory()->create(['harga' => 10000, 'stok' => 10]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Sinta',
        'pelajar' => true,
        'items' => [['menu_id' => $menu->id, 'jumlah' => 2]],
    ])->assertCreated()
        ->assertJsonPath('subtotal', 20000)
        ->assertJsonPath('total', 18000);
});

// Masalah 3: pesanan di hari terakhir bulan ikut masuk laporan.
it('memasukkan pesanan pada hari terakhir bulan ke laporan', function () {
    $menu = Menu::factory()->create(['harga' => 5000, 'stok' => 50]);

    Carbon::setTestNow('2026-11-01 00:00:00');
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'A', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]]);
    Carbon::setTestNow('2026-11-30 14:30:00');
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'B', 'items' => [['menu_id' => $menu->id, 'jumlah' => 2]]]);
    Carbon::setTestNow('2026-11-30 23:59:59');
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'C', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]]);
    Carbon::setTestNow('2026-12-01 00:00:00');
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'D', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]]);
    Carbon::setTestNow();

    $this->getJson('/api/laporan/bulanan?bulan=2026-11')
        ->assertOk()
        ->assertJson(['jumlah_pesanan' => 3, 'pendapatan' => 20000]);
});

// Masalah 4: menu yang sudah dihapus tidak bisa dipesan.
it('menolak pesanan untuk menu yang sudah dihapus', function () {
    $mieAyam = Menu::factory()->create(['nama' => 'Mie Ayam', 'harga' => 10000, 'stok' => 5]);
    $this->deleteJson("/api/menu/{$mieAyam->id}")->assertNoContent();

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Dito',
        'items' => [['menu_id' => $mieAyam->id, 'jumlah' => 1]],
    ])->assertUnprocessable();

    expect(Menu::withTrashed()->find($mieAyam->id)->stok)->toBe(5);
    $this->assertDatabaseCount('pesanans', 0);
});

it('menolak menu yang sudah dihapus meski dipanggil langsung lewat layanan Kasir', function () {
    $mieAyam = Menu::factory()->create(['nama' => 'Mie Ayam', 'stok' => 5]);
    $mieAyam->delete();

    expect(fn () => app(\App\Services\Kasir::class)->buatPesanan([
        'nama_pemesan' => 'Dito',
        'items' => [['menu_id' => $mieAyam->id, 'jumlah' => 1]],
    ]))->toThrow(\Illuminate\Validation\ValidationException::class);

    expect(Menu::withTrashed()->find($mieAyam->id)->stok)->toBe(5);
});
