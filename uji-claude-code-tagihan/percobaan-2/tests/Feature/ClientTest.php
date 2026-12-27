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

    public function test_teacher_sees_only_own_clients(): void
    {
        $user = User::factory()->create();
        Client::factory()->for($user)->create(['name' => 'Ibu Milik Saya']);
        Client::factory()->create(['name' => 'Ibu Milik Guru Lain']);

        $this->actingAs($user)->get('/clients')
            ->assertOk()
            ->assertSee('Ibu Milik Saya')
            ->assertDontSee('Ibu Milik Guru Lain');
    }

    public function test_clients_can_be_searched(): void
    {
        $user = User::factory()->create();
        Client::factory()->for($user)->create(['name' => 'Ibu Sari']);
        Client::factory()->for($user)->create(['name' => 'Bapak Agus']);

        $this->actingAs($user)->get('/clients?q=sari')
            ->assertSee('Ibu Sari')
            ->assertDontSee('Bapak Agus');
    }

    public function test_teacher_can_create_client(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->post('/clients', [
            'name' => 'Ibu Sari',
            'email' => 'sari@example.com',
            'phone' => '0812 3456 7890',
        ])->assertRedirect('/clients');

        $this->assertDatabaseHas('clients', [
            'user_id' => $user->id,
            'name' => 'Ibu Sari',
            'email' => 'sari@example.com',
            'phone' => '0812 3456 7890',
        ]);
    }

    public function test_client_validation(): void
    {
        $this->actingAs(User::factory()->create())
            ->post('/clients', ['name' => '', 'email' => 'bukan-email', 'phone' => 'abc'])
            ->assertSessionHasErrors(['name', 'email', 'phone']);

        $this->assertDatabaseCount('clients', 0);
    }

    public function test_user_id_cannot_be_injected(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();

        $this->actingAs($user)->post('/clients', [
            'name' => 'Ibu Sari',
            'email' => 'sari@example.com',
            'user_id' => $other->id,
        ]);

        $this->assertSame($user->id, Client::first()->user_id);
    }

    public function test_teacher_can_update_and_delete_own_client(): void
    {
        $user = User::factory()->create();
        $client = Client::factory()->for($user)->create();

        $this->actingAs($user)->get("/clients/{$client->id}/edit")->assertOk();

        $this->actingAs($user)->put("/clients/{$client->id}", [
            'name' => 'Nama Baru',
            'email' => 'baru@example.com',
            'phone' => '',
        ])->assertRedirect('/clients');

        $this->assertDatabaseHas('clients', ['id' => $client->id, 'name' => 'Nama Baru', 'phone' => null]);

        $this->actingAs($user)->delete("/clients/{$client->id}")->assertRedirect('/clients');
        $this->assertDatabaseMissing('clients', ['id' => $client->id]);
    }

    public function test_client_with_invoices_cannot_be_deleted(): void
    {
        $user = User::factory()->create();
        $client = Client::factory()->for($user)->create();
        Invoice::factory()->for($client)->create();

        $this->actingAs($user)->delete("/clients/{$client->id}")
            ->assertSessionHas('error');

        $this->assertDatabaseHas('clients', ['id' => $client->id]);
    }

    public function test_teacher_cannot_touch_another_teachers_client(): void
    {
        $user = User::factory()->create();
        $client = Client::factory()->create();

        $this->actingAs($user)->get("/clients/{$client->id}/edit")->assertNotFound();
        $this->actingAs($user)->put("/clients/{$client->id}", [
            'name' => 'Dibajak',
            'email' => 'x@example.com',
        ])->assertNotFound();
        $this->actingAs($user)->delete("/clients/{$client->id}")->assertNotFound();

        $this->assertDatabaseHas('clients', ['id' => $client->id, 'name' => $client->name]);
    }
}
