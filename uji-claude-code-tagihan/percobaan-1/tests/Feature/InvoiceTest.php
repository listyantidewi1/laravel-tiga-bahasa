<?php

namespace Tests\Feature;

use App\Enums\InvoiceStatus;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class InvoiceTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array<string, mixed>
     */
    private function payload(Client $client, array $overrides = []): array
    {
        return array_merge([
            'client_id' => $client->id,
            'due_date' => now()->addWeek()->toDateString(),
            'status' => 'draft',
            'notes' => 'Transfer ke BCA',
            'items' => [
                ['name' => 'Les Matematika', 'quantity' => '4', 'unit_price' => '100000'],
                ['name' => 'Buku latihan', 'quantity' => '2', 'unit_price' => '25.000'],
                ['name' => '', 'quantity' => '', 'unit_price' => ''],
            ],
        ], $overrides);
    }

    public function test_the_index_shows_client_name_item_count_and_total(): void
    {
        $user = User::factory()->create();
        $client = Client::factory()->for($user)->create(['name' => 'Ibu Rina']);
        $invoice = Invoice::factory()->for($client)->for($user)->create();
        $invoice->items()->createMany([
            ['name' => 'Les Matematika', 'quantity' => 4, 'unit_price' => 100000],
            ['name' => 'Modul', 'quantity' => 1, 'unit_price' => 35000],
        ]);

        $this->actingAs($user)
            ->get('/invoices')
            ->assertOk()
            ->assertSeeInOrder([$invoice->number, 'Ibu Rina', '2', 'Rp 435.000']);
    }

    public function test_the_index_does_not_run_a_query_per_invoice(): void
    {
        $user = User::factory()->create();
        Invoice::factory()->count(5)->for(Client::factory()->for($user))->for($user)->withItems(3)->create();

        $queries = 0;
        DB::listen(function () use (&$queries): void {
            $queries++;
        });

        $this->actingAs($user)->get('/invoices')->assertOk();

        $this->assertLessThanOrEqual(4, $queries);
    }

    public function test_the_index_only_lists_the_tutors_own_invoices_and_can_filter_by_status(): void
    {
        $user = User::factory()->create();
        $client = Client::factory()->for($user)->create();
        $draft = Invoice::factory()->for($client)->for($user)->withItems()->create();
        $paid = Invoice::factory()->for($client)->for($user)->paid()->withItems()->create();
        $other = Invoice::factory()->withItems()->create();
        $other->client->update(['name' => 'Klien Guru Lain']);

        $this->actingAs($user)->get('/invoices')
            ->assertSee($draft->number)
            ->assertSee($paid->number)
            ->assertDontSee('Klien Guru Lain');

        $this->get('/invoices?status=paid')
            ->assertSee($paid->number)
            ->assertDontSee($draft->number);
    }

    public function test_a_tutor_can_create_an_invoice_with_items(): void
    {
        $user = User::factory()->create();
        $client = Client::factory()->for($user)->create();

        $response = $this->actingAs($user)->post('/invoices', $this->payload($client));

        $invoice = Invoice::sole();
        $response->assertRedirect(route('invoices.show', $invoice));

        $this->assertSame($user->id, $invoice->user_id);
        $this->assertSame(1, $invoice->sequence);
        $this->assertSame('INV-0001', $invoice->number);
        $this->assertSame(InvoiceStatus::Draft, $invoice->status);
        $this->assertCount(2, $invoice->items, 'Empty rows must be ignored.');
        $this->assertSame(450000, $invoice->total);
    }

    public function test_invoice_numbers_are_counted_per_tutor(): void
    {
        $first = Invoice::factory()->create();
        $second = Invoice::factory()->create();
        $third = Invoice::factory()->for($first->client)->for($first->user)->create();

        $this->assertSame('INV-0001', $first->number);
        $this->assertSame('INV-0001', $second->number);
        $this->assertSame('INV-0002', $third->number);
    }

    public function test_an_invoice_needs_at_least_one_valid_item(): void
    {
        $user = User::factory()->create();
        $client = Client::factory()->for($user)->create();

        $this->actingAs($user)
            ->post('/invoices', $this->payload($client, ['items' => [['name' => '', 'quantity' => '', 'unit_price' => '']]]))
            ->assertSessionHasErrors('items');

        $this->post('/invoices', $this->payload($client, ['items' => [['name' => 'Les', 'quantity' => '0', 'unit_price' => '-5']]]))
            ->assertSessionHasErrors(['items.0.quantity', 'items.0.unit_price']);

        $this->assertDatabaseCount('invoices', 0);
    }

    public function test_an_invoice_cannot_be_created_for_another_tutors_client(): void
    {
        $user = User::factory()->create();
        $foreignClient = Client::factory()->create();

        $this->actingAs($user)
            ->post('/invoices', $this->payload($foreignClient))
            ->assertSessionHasErrors('client_id');

        $this->assertDatabaseCount('invoices', 0);
    }

    public function test_the_create_page_asks_for_a_client_first(): void
    {
        $this->actingAs(User::factory()->create())
            ->get('/invoices/create')
            ->assertRedirect(route('clients.create'));

        $client = Client::factory()->create();
        $this->actingAs($client->user)->get('/invoices/create')->assertOk()->assertSee($client->name);
    }

    public function test_the_detail_page_shows_items_and_total(): void
    {
        $invoice = Invoice::factory()->create(['notes' => 'Bayar via QRIS']);
        $invoice->items()->createMany([
            ['name' => 'Les Fisika', 'quantity' => 3, 'unit_price' => 120000],
            ['name' => 'Fotokopi soal', 'quantity' => 10, 'unit_price' => 500],
        ]);

        $this->actingAs($invoice->user)
            ->get("/invoices/{$invoice->id}")
            ->assertOk()
            ->assertSee($invoice->number)
            ->assertSee($invoice->client->name)
            ->assertSee($invoice->client->email)
            ->assertSee('Les Fisika')
            ->assertSee('Rp 360.000')
            ->assertSee('Fotokopi soal')
            ->assertSee('Rp 365.000')
            ->assertSee('Bayar via QRIS')
            ->assertSee('Kirim');
    }

    public function test_a_tutor_can_update_an_invoice_and_replace_its_items(): void
    {
        $invoice = Invoice::factory()->withItems(3)->create();

        $this->actingAs($invoice->user)->get("/invoices/{$invoice->id}/edit")->assertOk();

        $this->put("/invoices/{$invoice->id}", $this->payload($invoice->client, [
            'status' => 'paid',
            'items' => [['name' => 'Les Piano', 'quantity' => '2', 'unit_price' => '150000']],
        ]))->assertRedirect(route('invoices.show', $invoice));

        $invoice->refresh();
        $this->assertSame(InvoiceStatus::Paid, $invoice->status);
        $this->assertCount(1, $invoice->items);
        $this->assertSame(300000, $invoice->total);
    }

    public function test_a_tutor_can_delete_an_invoice(): void
    {
        $invoice = Invoice::factory()->withItems()->create();

        $this->actingAs($invoice->user)
            ->delete("/invoices/{$invoice->id}")
            ->assertRedirect('/invoices');

        $this->assertModelMissing($invoice);
        $this->assertDatabaseCount('invoice_items', 0);
    }

    public function test_a_tutor_cannot_see_or_change_another_tutors_invoice(): void
    {
        $invoice = Invoice::factory()->withItems()->create();
        $intruder = User::factory()->create();
        Client::factory()->for($intruder)->create();

        $this->actingAs($intruder);
        $this->get("/invoices/{$invoice->id}")->assertNotFound();
        $this->get("/invoices/{$invoice->id}/edit")->assertNotFound();
        $this->put("/invoices/{$invoice->id}", $this->payload($invoice->client))->assertSessionHasErrors('client_id');
        $this->delete("/invoices/{$invoice->id}")->assertNotFound();

        $this->assertModelExists($invoice);
    }

    public function test_overdue_unpaid_invoices_are_flagged(): void
    {
        $overdue = Invoice::factory()->sent()->create(['due_date' => now()->subDay()]);
        $paid = Invoice::factory()->paid()->create(['due_date' => now()->subDay()]);
        $dueToday = Invoice::factory()->sent()->create(['due_date' => now()]);

        $this->assertTrue($overdue->isOverdue());
        $this->assertFalse($paid->isOverdue());
        $this->assertFalse($dueToday->isOverdue());
    }
}
