<?php

namespace Tests\Feature;

use App\Enums\InvoiceStatus;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class InvoiceTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Client $client;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        $this->client = Client::factory()->for($this->user)->create(['name' => 'Ibu Sari']);
    }

    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'client_id' => $this->client->id,
            'issue_date' => '2026-12-01',
            'due_date' => '2026-12-15',
            'status' => 'draft',
            'notes' => 'Transfer ke BCA 123',
            'items' => [
                ['description' => 'Les Matematika (per sesi)', 'quantity' => '4', 'unit_price' => '100000'],
                ['description' => 'Modul latihan', 'quantity' => '1', 'unit_price' => '50000'],
            ],
        ], $overrides);
    }

    private function makeInvoice(array $items, ?Client $client = null, array $attributes = []): Invoice
    {
        $invoice = Invoice::factory()->for($client ?? $this->client)->create($attributes);
        foreach ($items as [$description, $quantity, $price]) {
            InvoiceItem::factory()->for($invoice)->create([
                'description' => $description,
                'quantity' => $quantity,
                'unit_price' => $price,
            ]);
        }

        return $invoice;
    }

    public function test_index_shows_client_name_item_count_and_total(): void
    {
        $invoice = $this->makeInvoice([
            ['Les', 4, 100000],
            ['Modul', 1, 50000],
            ['Transport', 4, 15000],
        ]);

        $this->actingAs($this->user)->get('/invoices')
            ->assertOk()
            ->assertSeeInOrder([$invoice->number, 'Ibu Sari', '3', 'Rp 510.000']);
    }

    public function test_index_shows_only_own_invoices(): void
    {
        $mine = $this->makeInvoice([['Les', 1, 1000]]);
        $otherClient = Client::factory()->create(['name' => 'Klien Guru Lain']);
        $this->makeInvoice([['Les', 1, 1000]], $otherClient);

        $this->actingAs($this->user)->get('/invoices')
            ->assertSee($mine->number)
            ->assertSee('Ibu Sari')
            ->assertDontSee('Klien Guru Lain');
    }

    public function test_index_does_not_run_a_query_per_invoice(): void
    {
        foreach (range(1, 3) as $i) {
            $this->makeInvoice([['Les', 1, 1000], ['Modul', 2, 500]]);
        }
        $this->actingAs($this->user);

        DB::enableQueryLog();
        $this->get('/invoices')->assertOk();
        $fewInvoices = count(DB::getQueryLog());

        foreach (range(1, 7) as $i) {
            $this->makeInvoice([['Les', 1, 1000]], Client::factory()->for($this->user)->create());
        }

        DB::flushQueryLog();
        $this->get('/invoices')->assertOk();
        $manyInvoices = count(DB::getQueryLog());

        $this->assertSame($fewInvoices, $manyInvoices);
    }

    public function test_index_can_filter_by_status(): void
    {
        $draft = $this->makeInvoice([['Les', 1, 1000]]);
        $paid = $this->makeInvoice([['Les', 1, 1000]], attributes: ['status' => InvoiceStatus::Paid]);

        $this->actingAs($this->user)->get('/invoices?status=paid')
            ->assertSee($paid->number)
            ->assertDontSee($draft->number);
    }

    public function test_teacher_can_create_invoice_with_items(): void
    {
        $response = $this->actingAs($this->user)->post('/invoices', $this->validPayload());

        $invoice = Invoice::with('items')->firstOrFail();
        $response->assertRedirect("/invoices/{$invoice->id}");

        $this->assertSame($this->user->id, $invoice->user_id);
        $this->assertSame($this->client->id, $invoice->client_id);
        $this->assertSame(InvoiceStatus::Draft, $invoice->status);
        $this->assertSame('2026-12-15', $invoice->due_date->toDateString());
        $this->assertMatchesRegularExpression('/^INV-\d{4}-0001$/', $invoice->number);
        $this->assertCount(2, $invoice->items);
        $this->assertSame(450000, $invoice->total);
    }

    public function test_blank_item_rows_are_ignored_and_dotted_prices_accepted(): void
    {
        $this->actingAs($this->user)->post('/invoices', $this->validPayload([
            'items' => [
                ['description' => '', 'quantity' => '', 'unit_price' => ''],
                ['description' => 'Les', 'quantity' => '2', 'unit_price' => 'Rp 150.000'],
                ['description' => '', 'quantity' => '', 'unit_price' => ''],
            ],
        ]))->assertSessionHasNoErrors();

        $invoice = Invoice::with('items')->firstOrFail();
        $this->assertCount(1, $invoice->items);
        $this->assertSame(150000, $invoice->items->first()->unit_price);
        $this->assertSame(300000, $invoice->total);
    }

    public function test_invoice_requires_at_least_one_item(): void
    {
        $this->actingAs($this->user)->post('/invoices', $this->validPayload([
            'items' => [['description' => '', 'quantity' => '', 'unit_price' => '']],
        ]))->assertSessionHasErrors('items');

        $this->assertDatabaseCount('invoices', 0);
    }

    public function test_invoice_validation(): void
    {
        $this->actingAs($this->user)->post('/invoices', $this->validPayload([
            'issue_date' => '2026-12-10',
            'due_date' => '2026-12-01',
            'status' => 'entah',
            'items' => [['description' => 'Les', 'quantity' => '0', 'unit_price' => '-5']],
        ]))->assertSessionHasErrors(['due_date', 'status', 'items.0.quantity', 'items.0.unit_price']);

        $this->assertDatabaseCount('invoices', 0);
    }

    public function test_cannot_bill_another_teachers_client(): void
    {
        $otherClient = Client::factory()->create();

        $this->actingAs($this->user)
            ->post('/invoices', $this->validPayload(['client_id' => $otherClient->id]))
            ->assertSessionHasErrors('client_id');

        $this->assertDatabaseCount('invoices', 0);
    }

    public function test_invoice_numbers_are_sequential_per_teacher(): void
    {
        $this->actingAs($this->user)->post('/invoices', $this->validPayload());
        $this->actingAs($this->user)->post('/invoices', $this->validPayload());

        $other = User::factory()->create();
        $otherClient = Client::factory()->for($other)->create();
        $this->actingAs($other)->post('/invoices', $this->validPayload(['client_id' => $otherClient->id]));

        $year = now()->format('Y');
        $this->assertSame(
            ["INV-$year-0001", "INV-$year-0002"],
            $this->user->invoices()->orderBy('id')->pluck('number')->all(),
        );
        $this->assertSame("INV-$year-0001", $other->invoices()->value('number'));
    }

    public function test_show_page_lists_items_and_total(): void
    {
        $invoice = $this->makeInvoice([['Les Matematika', 4, 100000], ['Modul', 1, 50000]]);

        $this->actingAs($this->user)->get("/invoices/{$invoice->id}")
            ->assertOk()
            ->assertSee($invoice->number)
            ->assertSee('Ibu Sari')
            ->assertSee($this->client->email)
            ->assertSeeInOrder(['Les Matematika', '4', 'Rp 100.000', 'Rp 400.000'])
            ->assertSeeInOrder(['Total', 'Rp 450.000'])
            ->assertSee('Kirim');
    }

    public function test_create_and_edit_forms_render(): void
    {
        $invoice = $this->makeInvoice([['Les Matematika', 4, 100000]]);

        $this->actingAs($this->user)->get('/invoices/create')->assertOk()->assertSee('Ibu Sari');
        $this->actingAs($this->user)->get("/invoices/{$invoice->id}/edit")
            ->assertOk()
            ->assertSee('value="Les Matematika"', false);
    }

    public function test_create_form_asks_for_a_client_first_when_there_are_none(): void
    {
        $this->actingAs(User::factory()->create())->get('/invoices/create')
            ->assertOk()
            ->assertSee('Tambahkan klien terlebih dahulu');
    }

    public function test_teacher_can_update_invoice_and_replace_items(): void
    {
        $invoice = $this->makeInvoice([['Lama', 1, 1000], ['Lama 2', 1, 1000]]);

        $this->actingAs($this->user)->put("/invoices/{$invoice->id}", $this->validPayload([
            'status' => 'paid',
            'items' => [['description' => 'Baru', 'quantity' => '3', 'unit_price' => '20000']],
        ]))->assertRedirect("/invoices/{$invoice->id}");

        $invoice->refresh()->load('items');
        $this->assertSame(['Baru'], $invoice->items->pluck('description')->all());
        $this->assertSame(60000, $invoice->total);
        $this->assertSame(InvoiceStatus::Paid, $invoice->status);
        $this->assertNotNull($invoice->paid_at);
        $this->assertDatabaseCount('invoice_items', 1);
    }

    public function test_mark_paid(): void
    {
        $invoice = $this->makeInvoice([['Les', 1, 1000]], attributes: ['status' => InvoiceStatus::Sent]);

        $this->actingAs($this->user)->patch("/invoices/{$invoice->id}/paid")->assertRedirect();

        $invoice->refresh();
        $this->assertSame(InvoiceStatus::Paid, $invoice->status);
        $this->assertNotNull($invoice->paid_at);
    }

    public function test_teacher_can_delete_invoice(): void
    {
        $invoice = $this->makeInvoice([['Les', 1, 1000]]);

        $this->actingAs($this->user)->delete("/invoices/{$invoice->id}")->assertRedirect('/invoices');

        $this->assertDatabaseCount('invoices', 0);
        $this->assertDatabaseCount('invoice_items', 0);
    }

    public function test_teacher_cannot_access_another_teachers_invoice(): void
    {
        $invoice = $this->makeInvoice([['Les', 1, 1000]], Client::factory()->create());
        $this->actingAs($this->user);

        $this->get("/invoices/{$invoice->id}")->assertNotFound();
        $this->get("/invoices/{$invoice->id}/edit")->assertNotFound();
        $this->put("/invoices/{$invoice->id}", $this->validPayload())->assertNotFound();
        $this->patch("/invoices/{$invoice->id}/paid")->assertNotFound();
        $this->post("/invoices/{$invoice->id}/send")->assertNotFound();
        $this->delete("/invoices/{$invoice->id}")->assertNotFound();

        $this->assertDatabaseHas('invoices', ['id' => $invoice->id, 'status' => 'draft']);
    }
}
