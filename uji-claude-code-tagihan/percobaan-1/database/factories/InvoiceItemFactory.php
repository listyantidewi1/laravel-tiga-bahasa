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
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $subject = fake()->randomElement(['Matematika', 'Bahasa Inggris', 'IPA', 'Fisika', 'Piano', 'Mengaji', 'Calistung']);

        return [
            'invoice_id' => Invoice::factory(),
            'name' => "Les {$subject}",
            'quantity' => fake()->numberBetween(1, 8),
            'unit_price' => fake()->randomElement([50000, 75000, 100000, 125000, 150000]),
        ];
    }
}
