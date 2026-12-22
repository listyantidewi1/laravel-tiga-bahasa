<?php

namespace App\Http\Controllers;

use App\Models\Pesanan;
use App\Services\Kasir;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PesananController extends Controller
{
    public function __construct(private Kasir $kasir) {}

    public function index()
    {
        return Pesanan::with('items.menu')->latest()->paginate(20);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nama_pemesan' => 'required|string|max:60',
            'pelajar' => 'sometimes|boolean',
            'items' => 'required|array|min:1',
            'items.*.menu_id' => ['required', 'integer', Rule::exists('menus', 'id')->whereNull('deleted_at')],
            'items.*.jumlah' => 'required|integer|min:1|max:50',
        ]);

        return response()->json($this->kasir->buatPesanan($data), 201);
    }

    public function show(Pesanan $pesanan)
    {
        return $pesanan->load('items.menu');
    }
}
