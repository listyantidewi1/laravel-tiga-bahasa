<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<\App\Models\Menu>
 */
class MenuFactory extends Factory
{
    public function definition(): array
    {
        return [
            'nama' => fake()->randomElement(['Es Teh', 'Nasi Goreng', 'Gorengan', 'Mie Ayam', 'Jus Jeruk']),
            'harga' => fake()->randomElement([3000, 5000, 8000, 10000, 12000]),
            'stok' => 20,
        ];
    }
}
