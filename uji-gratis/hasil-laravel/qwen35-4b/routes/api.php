<?php

use App\Http\Controllers\NoteController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Categories routes
Route::prefix('categories')->group(function () {
    Route::get('/', [App\Http\Controllers\API\CategoryController::class, 'index']);
    Route::get('/{category}', [App\Http\Controllers\API\CategoryController::class, 'show']);
    Route::post('/', [App\Http\Controllers\API\CategoryController::class, 'store']);
});

// Notes routes
Route::prefix('notes')->group(function () {
    Route::get('/', [App\Http\Controllers\NoteController::class, 'index']);
    Route::get('/{note}', [App\Http\Controllers\NoteController::class, 'show']);
    Route::post('/', [App\Http\Controllers\NoteController::class, 'store']);
});
