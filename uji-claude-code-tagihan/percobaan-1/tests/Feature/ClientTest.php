<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClientTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_client_list_only_shows_the_tutors_own_clients(): void
    {
        $user = User::factory()->create();
        Client::factory()->for($user)->create(['name' => 'Ibu Rina']);
        Client::factory()->create(['name' => 'Klien Guru Lain']);

        $this->actingAs($user)
            ->get('/clients')
            ->assertOk()
            ->assertSee('Ibu Rina')
            ->assertDontSee('Klien Guru Lain');
    }

    public function test_a_tutor_can_add_a_client(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post('/clients', ['name' => 'Ibu Rina', 'email' => 'rina@example.com', 'phone' => '0812-3456-7890'])
            ->assertRedirect('/clients');

        $this->assertDatabaseHas('clients', [
            'user_id' => $user->id,
            'name' => 'Ibu Rina',
            'email' => 'rina@example.com',
            'phone' => '0812-3456-7890',
        ]);
    }

    public function test_client_fields_are_validated(): void
    {
        $this->actingAs(User::factory()->create())
            ->post('/clients', ['name' => '', 'email' => 'bukan-email', 'phone' => 'abc'])
            ->assertSessionHasErrors(['name', 'email', 'phone']);

        $this->assertDatabaseCount('clients', 0);
    }

    public function test_a_tutor_can_update_and_delete_their_client(): void
    {
        $client = Client::factory()->create();

        $this->actingAs($client->user)
            ->get("/clients/{$client->id}/edit")
            ->assertOk();

        $this->put("/clients/{$client->id}", ['name' => 'Nama Baru', 'email' => 'baru@example.com', 'phone' => ''])
            ->assertRedirect('/clients');
        $this->assertSame('Nama Baru', $client->fresh()->name);
        $this->assertNull($client->fresh()->phone);

        $this->delete("/clients/{$client->id}")->assertRedirect('/clients');
        $this->assertModelMissing($client);
    }

    public function test_a_client_with_invoices_cannot_be_deleted(): void
    {
        $invoice = Invoice::factory()->withItems()->create();

        $this->actingAs($invoice->user)
            ->delete("/clients/{$invoice->client_id}")
            ->assertSessionHas('error');

        $this->assertModelExists($invoice->client);
    }

    public function test_a_tutor_cannot_touch_another_tutors_client(): void
    {
        $client = Client::factory()->create();
        $intruder = User::factory()->create();

        $this->actingAs($intruder)->get("/clients/{$client->id}/edit")->assertNotFound();
        $this->actingAs($intruder)
            ->put("/clients/{$client->id}", ['name' => 'Diretas', 'email' => 'x@example.com'])
            ->assertNotFound();
        $this->actingAs($intruder)->delete("/clients/{$client->id}")->assertNotFound();

        $this->assertNotSame('Diretas', $client->fresh()->name);
    }
}
