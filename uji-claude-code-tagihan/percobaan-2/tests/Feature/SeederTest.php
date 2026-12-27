<?php

namespace Tests\Feature;

use App\Models\Invoice;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_creates_demo_data_that_renders(): void
    {
        $this->seed(DatabaseSeeder::class);

        $guru = User::where('email', 'guru@example.com')->firstOrFail();
        $this->assertGreaterThan(0, $guru->clients()->count());
        $this->assertGreaterThan(0, $guru->invoices()->count());
        $this->assertTrue(User::where('email', 'guru2@example.com')->exists());

        // Setiap tagihan contoh memakai klien milik guru yang sama.
        Invoice::with('client')->get()->each(
            fn (Invoice $invoice) => $this->assertSame($invoice->user_id, $invoice->client->user_id)
        );

        $this->post('/login', ['email' => 'guru@example.com', 'password' => 'password'])
            ->assertRedirect('/invoices');
        $this->get('/invoices')->assertOk()->assertSee('INV-');
        $this->get('/clients')->assertOk();
        $this->get('/invoices/'.$guru->invoices()->value('id'))->assertOk();
    }
}
