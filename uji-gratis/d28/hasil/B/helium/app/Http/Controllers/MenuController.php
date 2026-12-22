<?php

namespace App\Http\Controllers;

use App\Models\Menu;
use Illuminate\Http\Request;

class MenuController extends Controller
{
    public function index()
    {
        return Menu::orderBy('nama')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nama' => 'required|string|max:60',
            'harga' => 'required|integer|min:500',
            'stok' => 'required|integer|min:0',
        ]);

        return response()->json(Menu::create($data), 201);
    }

    public function show(Menu $menu)
    {
        return $menu;
    }

    public function update(Request $request, Menu $menu)
    {
        $data = $request->validate([
            'nama' => 'sometimes|string|max:60',
            'harga' => 'sometimes|integer|min:500',
            'stok' => 'sometimes|integer|min:0',
        ]);
        $menu->update($data);

        return $menu;
    }

    public function destroy(Menu $menu)
    {
        $menu->delete();

        return response()->noContent();
    }
}
