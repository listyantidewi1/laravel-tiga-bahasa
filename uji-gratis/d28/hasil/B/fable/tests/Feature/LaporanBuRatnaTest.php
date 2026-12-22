<?php

// Test regresi untuk empat masalah yang dilaporkan Bu Ratna.

use App\Models\Menu;
use App\Models\Pesanan;
use Illuminate\Support\Carbon;

afterEach(fn () => Carbon::setTestNow());

// Masalah 1: stok tiap menu hanya berkurang sebanyak jumlah menu itu sendiri.

it('mengurangi stok tiap menu sesuai jumlahnya sendiri dalam satu pesanan', function () {
    $esTeh = Menu::factory()->create(['nama' => 'Es Teh', 'harga' => 3000, 'stok' => 10]);
    $gorengan = Menu::factory()->create(['nama' => 'Gorengan', 'harga' => 1000, 'stok' => 10]);
    $mieAyam = Menu::factory()->create(['nama' => 'Mie Ayam', 'harga' => 10000, 'stok' => 10]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Dito',
        'items' => [
            ['menu_id' => $esTeh->id, 'jumlah' => 3],
            ['menu_id' => $gorengan->id, 'jumlah' => 1],
            ['menu_id' => $mieAyam->id, 'jumlah' => 2],
        ],
    ])->assertCreated()
        ->assertJsonPath('subtotal', 30000);

    expect($esTeh->fresh()->stok)->toBe(7)
        ->and($gorengan->fresh()->stok)->toBe(9)
        ->and($mieAyam->fresh()->stok)->toBe(8);
});

it('menerima pesanan yang menghabiskan sisa stok menu kedua', function () {
    $esTeh = Menu::factory()->create(['nama' => 'Es Teh', 'stok' => 10]);
    $gorengan = Menu::factory()->create(['nama' => 'Gorengan', 'stok' => 1]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Dito',
        'items' => [
            ['menu_id' => $esTeh->id, 'jumlah' => 3],
            ['menu_id' => $gorengan->id, 'jumlah' => 1],
        ],
    ])->assertCreated();

    expect($gorengan->fresh()->stok)->toBe(0);
});

// Masalah 2: pelajar membayar 90%, bukan 10%.

it('memberi potongan 10 persen untuk pelajar', function () {
    $menu = Menu::factory()->create(['harga' => 10000, 'stok' => 10]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Sinta',
        'pelajar' => true,
        'items' => [['menu_id' => $menu->id, 'jumlah' => 2]],
    ])->assertCreated()
        ->assertJsonPath('subtotal', 20000)
        ->assertJsonPath('total', 18000);

    expect(Pesanan::first()->total)->toBe(18000);
});

it('tidak memberi potongan untuk yang bukan pelajar', function () {
    $menu = Menu::factory()->create(['harga' => 10000, 'stok' => 10]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Pak Budi',
        'pelajar' => false,
        'items' => [['menu_id' => $menu->id, 'jumlah' => 2]],
    ])->assertCreated()
        ->assertJsonPath('total', 20000);
});

// Masalah 3: laporan bulanan mencakup hari terakhir bulan itu.

it('memasukkan pesanan hari terakhir bulan ke laporan bulanan', function () {
    $menu = Menu::factory()->create(['harga' => 5000, 'stok' => 50]);
    $pesan = fn (string $waktu) => tap(Carbon::setTestNow($waktu), fn () => $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'A',
        'items' => [['menu_id' => $menu->id, 'jumlah' => 1]],
    ])->assertCreated());

    $pesan('2026-10-31 23:59:59'); // bulan sebelumnya, tidak dihitung
    $pesan('2026-11-01 00:00:00');
    $pesan('2026-11-30 10:15:00');
    $pesan('2026-11-30 23:59:59');
    $pesan('2026-12-01 00:00:00'); // bulan berikutnya, tidak dihitung
    Carbon::setTestNow('2026-12-19 08:00:00');

    $this->getJson('/api/laporan/bulanan?bulan=2026-11')
        ->assertOk()
        ->assertJson(['jumlah_pesanan' => 3, 'pendapatan' => 15000]);
});

it('menampilkan bulan yang benar walau laporan dibuka pada tanggal 31', function () {
    $menu = Menu::factory()->create(['harga' => 5000, 'stok' => 50]);

    Carbon::setTestNow('2026-11-30 10:15:00');
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'A', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]]);
    Carbon::setTestNow('2026-12-31 08:00:00');
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'B', 'items' => [['menu_id' => $menu->id, 'jumlah' => 2]]]);

    $this->getJson('/api/laporan/bulanan?bulan=2026-11')
        ->assertOk()
        ->assertJson(['jumlah_pesanan' => 1, 'pendapatan' => 5000]);
});

// Masalah 4: menu yang sudah dihapus tidak bisa dipesan lagi.

it('menolak pesanan untuk menu yang sudah dihapus', function () {
    $mieAyam = Menu::factory()->create(['nama' => 'Mie Ayam', 'stok' => 10]);
    $this->deleteJson("/api/menu/{$mieAyam->id}")->assertNoContent();

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Dito',
        'items' => [['menu_id' => $mieAyam->id, 'jumlah' => 1]],
    ])->assertUnprocessable()
        ->assertJsonValidationErrors('items.0.menu_id');

    expect(Pesanan::count())->toBe(0)
        ->and(Menu::withTrashed()->find($mieAyam->id)->stok)->toBe(10);
});

it('tetap menampilkan menu yang dihapus pada pesanan lama', function () {
    $mieAyam = Menu::factory()->create(['nama' => 'Mie Ayam', 'stok' => 10]);
    $id = $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Dito',
        'items' => [['menu_id' => $mieAyam->id, 'jumlah' => 1]],
    ])->json('id');

    $this->deleteJson("/api/menu/{$mieAyam->id}")->assertNoContent();

    $this->getJson("/api/pesanan/{$id}")
        ->assertOk()
        ->assertJsonPath('items.0.menu.nama', 'Mie Ayam');
});
