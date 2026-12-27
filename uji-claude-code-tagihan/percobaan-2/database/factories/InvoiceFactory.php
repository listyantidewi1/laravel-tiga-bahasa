<?php

namespace Database\Factories;

use App\Enums\InvoiceStatus;
use App\Models\Client;
use App\Models\Invoice;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Invoice>
 */
class InvoiceFactory extends Factory
{
    public function definition(): array
    {
        $issued = fake()->dateTimeBetween('-2 months', 'now');

        return [
            'client_id' => Client::factory(),
            // Pemilik tagihan = pemilik klien.
            'user_id' => fn (array $attributes) => Client::find($attributes['client_id'])->user_id,
            'issue_date' => $issued,
            'due_date' => (clone $issued)->modify('+14 days'),
            'status' => InvoiceStatus::Draft,
            'notes' => null,
        ];
    }

    public function status(InvoiceStatus $status): static
    {
        return $this->state(fn () => [
            'status' => $status,
            'sent_at' => $status === InvoiceStatus::Draft ? null : now(),
            'paid_at' => $status === InvoiceStatus::Paid ? now() : null,
        ]);
    }
}
