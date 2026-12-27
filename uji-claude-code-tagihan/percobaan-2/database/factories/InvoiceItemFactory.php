<?php

namespace Database\Factories;

use App\Models\Invoice;
use App\Models\InvoiceItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<InvoiceItem>
 */
class InvoiceItemFactory extends Factory
{
    public function definition(): array
    {
        return [
            'invoice_id' => Invoice::factory(),
            'description' => fake()->randomElement([
                'Les Matematika (per sesi)',
                'Les Bahasa Inggris (per sesi)',
                'Les IPA (per sesi)',
                'Modul latihan soal',
                'Try out persiapan ujian',
            ]),
            'quantity' => fake()->numberBetween(1, 8),
            'unit_price' => fake()->randomElement([25000, 50000, 75000, 100000, 150000]),
        ];
    }
}
