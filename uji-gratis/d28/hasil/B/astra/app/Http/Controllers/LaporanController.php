<?php

namespace App\Http\Controllers;

use App\Models\Pesanan;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class LaporanController extends Controller
{
    /**
     * Laporan pendapatan satu bulan. Contoh: GET /api/laporan/bulanan?bulan=2026-12
     */
    public function bulanan(Request $request)
    {
        $request->validate(['bulan' => 'required|date_format:Y-m']);

        $awal = Carbon::createFromFormat('!Y-m', $request->bulan);
        $awalBulanBerikutnya = $awal->copy()->addMonth();

        $pesanan = Pesanan::where('created_at', '>=', $awal)
            ->where('created_at', '<', $awalBulanBerikutnya)
            ->get();

        return [
            'bulan' => $request->bulan,
            'jumlah_pesanan' => $pesanan->count(),
            'pendapatan' => $pesanan->sum('total'),
        ];
    }
}
