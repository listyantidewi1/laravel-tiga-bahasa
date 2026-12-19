<?php

use App\Models\Menu;
use App\Models\Pesanan;
use App\Services\Kasir;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Carbon;

it('mengurangi stok tiap menu sesuai jumlah pesanannya saat memesan lebih dari satu menu', function () {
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

    expect($esTeh->fresh()->stok)->toBe(7)
        ->and($gorengan->fresh()->stok)->toBe(9);
});

it('memotong 10 persen dari subtotal untuk pesanan pelajar', function () {
    $menu = Menu::factory()->create(['nama' => 'Nasi Goreng', 'harga' => 10000, 'stok' => 10]);

    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Sinta',
        'pelajar' => true,
        'items' => [
            ['menu_id' => $menu->id, 'jumlah' => 2],
        ],
    ])->assertCreated()
        ->assertJsonPath('pelajar', true)
        ->assertJsonPath('subtotal', 20000)
        ->assertJsonPath('total', 18000);
});

it('menyertakan pesanan di hari terakhir bulan dalam laporan bulanan', function () {
    $menu = Menu::factory()->create(['harga' => 5000, 'stok' => 50]);

    try {
        Carbon::setTestNow('2026-10-31 23:59:59');
        $this->postJson('/api/pesanan', ['nama_pemesan' => 'Okt', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]])->assertCreated();

        Carbon::setTestNow('2026-11-01 00:00:00');
        $this->postJson('/api/pesanan', ['nama_pemesan' => 'NovAwal', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]])->assertCreated();

        Carbon::setTestNow('2026-11-30 14:30:00');
        $this->postJson('/api/pesanan', ['nama_pemesan' => 'NovSiang', 'items' => [['menu_id' => $menu->id, 'jumlah' => 2]]])->assertCreated();

        Carbon::setTestNow('2026-11-30 23:59:59');
        $this->postJson('/api/pesanan', ['nama_pemesan' => 'NovAkhir', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]])->assertCreated();

        Carbon::setTestNow('2026-12-01 00:00:00');
        $this->postJson('/api/pesanan', ['nama_pemesan' => 'Des', 'items' => [['menu_id' => $menu->id, 'jumlah' => 1]]])->assertCreated();

        // Sekaligus pastikan permintaan pada tanggal 31 tidak melompat ke bulan lain
        Carbon::setTestNow('2026-12-31 12:00:00');
        $this->getJson('/api/laporan/bulanan?bulan=2026-11')
            ->assertOk()
            ->assertJson([
                'bulan' => '2026-11',
                'jumlah_pesanan' => 3,
                'pendapatan' => 20000,
            ]);
    } finally {
        Carbon::setTestNow();
    }
});

it('menolak pesanan untuk menu yang sudah dihapus', function () {
    $mieAyam = Menu::factory()->create(['nama' => 'Mie Ayam', 'harga' => 10000, 'stok' => 15]);

    // Pesanan sebelum menu dihapus tetap tercatat
    $pesananLamaId = $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Budi',
        'items' => [['menu_id' => $mieAyam->id, 'jumlah' => 1]],
    ])->assertCreated()->json('id');

    $this->deleteJson("/api/menu/{$mieAyam->id}")->assertNoContent();

    // Memesan menu yang sudah dihapus lewat kasir harus ditolak
    $this->postJson('/api/pesanan', [
        'nama_pemesan' => 'Ani',
        'items' => [['menu_id' => $mieAyam->id, 'jumlah' => 1]],
    ])->assertUnprocessable()
        ->assertJsonValidationErrors('items.0.menu_id');

    expect(Pesanan::count())->toBe(1)
        ->and(Menu::withTrashed()->find($mieAyam->id)->stok)->toBe(14);

    // Lapisan layanan Kasir juga menolak menu yang sudah dihapus
    expect(fn () => app(Kasir::class)->buatPesanan([
        'nama_pemesan' => 'Ani',
        'items' => [['menu_id' => $mieAyam->id, 'jumlah' => 1]],
    ]))->toThrow(ModelNotFoundException::class);

    // Detail pesanan lama yang dibuat sebelum menu dihapus tetap menampilkan nama menu
    $this->getJson("/api/pesanan/{$pesananLamaId}")
        ->assertOk()
        ->assertJsonPath('items.0.menu.nama', 'Mie Ayam');
});
