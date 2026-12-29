<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\CollectionController;

// 1. PUBLIC ROUTES (Tanpa Login)
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

Route::get('/media', [MediaController::class, 'index']);
Route::get('/media/{media}', [MediaController::class, 'show']);

// 2. PROTECTED ROUTES (Wajib Login / Bearer Token JWT)
Route::middleware('auth:api')->group(function () {
    Route::prefix('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });

    // Koleksi Pengguna
    Route::post('/users/{user}/collection', [CollectionController::class, 'addMedia']);
    Route::get('/users/{user}/collection', [CollectionController::class, 'index']);
    Route::delete('/users/{user}/collection/{media}', [CollectionController::class, 'removeMedia']);

    // 3. CREATOR STUDIO ROUTES (Khusus role 'creator' + Upload File)
    Route::middleware('role:creator')->prefix('creator-studio')->group(function () {
        Route::get('/media', [MediaController::class, 'index']);
        Route::post('/media', [MediaController::class, 'store']);
        Route::match(['put', 'patch', 'post'], '/media/{media}', [MediaController::class, 'update']);
        Route::delete('/media/{media}', [MediaController::class, 'destroy']);
    });
});