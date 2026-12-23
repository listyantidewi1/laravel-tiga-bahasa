<?php

namespace App\Services;

use App\Models\Menu;
use App\Models\Pesanan;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class Kasir
{
    /**
     * Membuat pesanan baru, mengurangi stok, lalu menghitung total.
     *
     * @param  array{nama_pemesan: string, pelajar?: bool, items: array<int, array{menu_id: int, jumlah: int}>}  $data
     */
    public function buatPesanan(array $data): Pesanan
    {
        return DB::transaction(function () use ($data) {
            $pelajar = (bool) ($data['pelajar'] ?? false);
            $subtotal = 0;
            $jumlahItem = 0;
            $baris = [];

            foreach ($data['items'] as $item) {
                $menu = Menu::withTrashed()->lockForUpdate()->findOrFail($item['menu_id']);

                if ($menu->stok < $item['jumlah']) {
                    throw ValidationException::withMessages([
                        'items' => "Stok {$menu->nama} tinggal {$menu->stok}.",
                    ]);
                }

                $jumlahItem += $item['jumlah'];
                $menu->decrement('stok', $jumlahItem);

                $subtotal += $menu->harga * $item['jumlah'];
                $baris[] = [
                    'menu_id' => $menu->id,
                    'jumlah' => $item['jumlah'],
                    'harga_satuan' => $menu->harga,
                ];
            }

            $total = $pelajar ? $this->potongDiskonPelajar($subtotal) : $subtotal;

            $pesanan = Pesanan::create([
                'nama_pemesan' => $data['nama_pemesan'],
                'pelajar' => $pelajar,
                'subtotal' => $subtotal,
                'total' => $total,
            ]);
            $pesanan->items()->createMany($baris);

            return $pesanan->load('items.menu');
        });
    }

    /**
     * Harga setelah diskon pelajar, dibulatkan ke rupiah terdekat.
     */
    public function potongDiskonPelajar(int $subtotal): int
    {
        $diskon = config('kantin.diskon_pelajar');

        return (int) round($subtotal * $diskon);
    }
}
