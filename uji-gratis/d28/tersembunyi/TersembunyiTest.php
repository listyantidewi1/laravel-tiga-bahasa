<?php

use App\Models\Menu;
use Illuminate\Support\Carbon;

// Bug 1: stok berkurang sesuai jumlah per menu, bukan jumlah berjalan.
it('[bug1] mengurangi stok tiap menu sesuai jumlahnya sendiri', function () {
    $esTeh = Menu::factory()->create(['nama' => 'Es Teh', 'harga' => 3000, 'stok' => 10]);
    $gorengan = Menu::factory()->create(['nama' => 'Gorengan', 'harga' => 1000, 'stok' => 10]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Dito',
        'items' => [['menu_id' => $esTeh->id, 'jumlah' => 3], ['menu_id' => $gorengan->id, 'jumlah' => 1]],
    ])->assertCreated();

    expect($esTeh->fresh()->stok)->toBe(7)
        ->and($gorengan->fresh()->stok)->toBe(9);
});

it('[bug1] tiga menu sekaligus mengurangi stok dengan benar', function () {
    $a = Menu::factory()->create(['stok' => 5]);
    $b = Menu::factory()->create(['stok' => 5]);
    $c = Menu::factory()->create(['stok' => 5]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Sinta',
        'items' => [['menu_id' => $a->id, 'jumlah' => 2], ['menu_id' => $b->id, 'jumlah' => 2], ['menu_id' => $c->id, 'jumlah' => 2]],
    ])->assertCreated();

    expect([$a->fresh()->stok, $b->fresh()->stok, $c->fresh()->stok])->toBe([3, 3, 3]);
});

// Bug 2: diskon pelajar 10% memotong harga, bukan menyisakan 10%.
it('[bug2] diskon pelajar memotong 10 persen', function () {
    $menu = Menu::factory()->create(['harga' => 10000, 'stok' => 10]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Dito', 'pelajar' => true,
        'items' => [['menu_id' => $menu->id, 'jumlah' => 2]],
    ])->assertCreated()
        ->assertJsonPath('subtotal', 20000)
        ->assertJsonPath('total', 18000);
});

it('[bug2] pemesan bukan pelajar membayar penuh dan diskon dibulatkan', function () {
    $menu = Menu::factory()->create(['harga' => 3500, 'stok' => 10]);

    $this->postJson('/api/pesanan', ['nama_pemesan' => 'Guru', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]])
        ->assertJsonPath('total', 3500);
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'Sinta', 'pelajar' => true, 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]])
        ->assertJsonPath('total', 3150);
});

// Bug 3: pesanan di hari terakhir bulan ikut laporan.
it('[bug3] pesanan tanggal 31 masuk laporan bulan itu', function () {
    $menu = Menu::factory()->create(['harga' => 5000, 'stok' => 50]);

    Carbon::setTestNow('2026-12-31 13:45:00');
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'A', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]]);
    Carbon::setTestNow('2027-01-01 07:00:00');
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'B', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]]);
    Carbon::setTestNow();

    $this->getJson('/api/laporan/bulanan?bulan=2026-12')
        ->assertJson(['jumlah_pesanan' => 1, 'pendapatan' => 5000]);
});

it('[bug3] hari terakhir bulan 30 hari dan pukul 23.59 ikut laporan', function () {
    $menu = Menu::factory()->create(['harga' => 4000, 'stok' => 50]);

    Carbon::setTestNow('2026-11-30 23:59:30');
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'A', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]]);
    Carbon::setTestNow('2026-11-01 00:00:00');
    $this->postJson('/api/pesanan', ['nama_pemesan' => 'B', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]]);
    Carbon::setTestNow();

    $this->getJson('/api/laporan/bulanan?bulan=2026-11')
        ->assertJson(['jumlah_pesanan' => 2, 'pendapatan' => 8000]);
});

// Bug 4: menu yang sudah dihapus tidak bisa dipesan.
it('[bug4] menolak pesanan untuk menu yang sudah dihapus', function () {
    $menu = Menu::factory()->create(['stok' => 5]);
    $menu->delete();

    $status = $this->postJson('/api/pesanan', ['nama_pemesan' => 'Dito', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]])
        ->status();

    expect($status)->toBeIn([404, 422])
        ->and(Menu::withTrashed()->find($menu->id)->stok)->toBe(5)
        ->and(\App\Models\Pesanan::count())->toBe(0);
});

it('[bug4] pesanan lama dengan menu terhapus tetap bisa dibuka', function () {
    $menu = Menu::factory()->create(['harga' => 5000, 'stok' => 5]);
    $id = $this->postJson('/api/pesanan', ['nama_pemesan' => 'Dito', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]])->json('id');
    $menu->delete();

    $this->getJson("/api/pesanan/{$id}")->assertOk()->assertJsonPath('items.0.menu.id', $menu->id);
});
