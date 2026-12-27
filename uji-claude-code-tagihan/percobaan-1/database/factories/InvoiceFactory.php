<?php

namespace Database\Factories;

use App\Enums\InvoiceStatus;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Invoice>
 */
class InvoiceFactory extends Factory
{
    /**
     * The invoice belongs to the same tutor as its client.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'client_id' => Client::factory(),
            'user_id' => fn (array $attributes): int => Client::findOrFail($attributes['client_id'])->user_id,
            'due_date' => fake()->dateTimeBetween('-2 weeks', '+4 weeks'),
            'status' => InvoiceStatus::Draft,
            'notes' => null,
        ];
    }

    public function sent(): static
    {
        return $this->state(fn (): array => [
            'status' => InvoiceStatus::Sent,
            'sent_at' => now()->subDays(fake()->numberBetween(1, 10)),
        ]);
    }

    public function paid(): static
    {
        return $this->state(fn (): array => [
            'status' => InvoiceStatus::Paid,
            'sent_at' => now()->subDays(fake()->numberBetween(10, 30)),
        ]);
    }

    /**
     * Attach a number of random line items.
     */
    public function withItems(int $count = 2): static
    {
        return $this->has(InvoiceItem::factory()->count($count), 'items');
    }
}
