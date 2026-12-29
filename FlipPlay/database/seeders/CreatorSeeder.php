<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'creator@flipplay.com'],
            [
                'name' => 'FlipPlay Creator',
                'password' => Hash::make('creator123'),
                'role' => 'creator',
            ]
        );

        // Akun demo role "user" untuk keperluan Demo Modul 6.
        User::updateOrCreate(
            ['email' => 'user@flipplay.com'],
            [
                'name' => 'FlipPlay User',
                'password' => Hash::make('user123'),
                'role' => 'user',
            ]
        );
    }
}