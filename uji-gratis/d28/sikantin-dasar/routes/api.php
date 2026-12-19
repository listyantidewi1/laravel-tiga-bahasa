<?php

use App\Http\Controllers\LaporanController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\PesananController;
use Illuminate\Support\Facades\Route;

Route::apiResource('menu', MenuController::class)->parameters(['menu' => 'menu']);
Route::apiResource('pesanan', PesananController::class)->only(['index', 'store', 'show'])->parameters(['pesanan' => 'pesanan']);
Route::get('laporan/bulanan', [LaporanController::class, 'bulanan']);
