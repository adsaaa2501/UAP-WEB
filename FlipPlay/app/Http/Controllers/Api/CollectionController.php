<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Media;
use Illuminate\Http\Request;
use App\Http\Resources\MediaResource;

class CollectionController extends Controller
{
    // Menambahkan media ke koleksi pengguna
    public function addMedia(Request $request, User $user)
    {
        $request->validate([
            'media_id' => 'required|exists:media,id',
        ]);

        $media = Media::findOrFail($request->media_id);

        if ($user->mediaCollection()->where('media_id', $media->id)->exists()) {
            return response()->json([
                'message' => 'Media sudah ada dalam koleksi pengguna.'
            ], 409);
        }

        $user->mediaCollection()->attach($media->id);

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi.',
            'data' => new MediaResource($media),
        ], 201);
    }

    // Menampilkan koleksi media pengguna
    public function index(User $user)
    {
        $media = $user->mediaCollection()->latest()->get();

        return MediaResource::collection($media);
    }

    // Menghapus media dari koleksi pengguna
    public function removeMedia(User $user, Media $media)
    {
        $deleted = $user->mediaCollection()->detach($media->id);

        if ($deleted === 0) {
            return response()->json([
                'message' => 'Media tidak ditemukan dalam koleksi pengguna.'
            ], 404);
        }

        return response()->json([
            'message' => 'Media berhasil dihapus dari koleksi.'
        ]);
    }
}
