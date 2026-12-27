<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get('/')->assertRedirect('/invoices');
        $this->get('/invoices')->assertRedirect('/login');
        $this->get('/clients')->assertRedirect('/login');
    }

    public function test_login_and_register_pages_render(): void
    {
        $this->get('/login')->assertOk()->assertSee('Masuk');
        $this->get('/register')->assertOk()->assertSee('Daftar akun guru');
    }

    public function test_teacher_can_register(): void
    {
        $response = $this->post('/register', [
            'name' => 'Bu Tini',
            'email' => 'Tini@Example.com',
            'password' => 'rahasia123',
            'password_confirmation' => 'rahasia123',
        ]);

        $response->assertRedirect('/invoices');
        $this->assertAuthenticated();
        $this->assertDatabaseHas('users', ['email' => 'tini@example.com', 'name' => 'Bu Tini']);
    }

    public function test_registration_validates_input(): void
    {
        User::factory()->create(['email' => 'ada@example.com']);

        $this->post('/register', [
            'name' => '',
            'email' => 'ada@example.com',
            'password' => 'pendek',
            'password_confirmation' => 'beda',
        ])->assertSessionHasErrors(['name', 'email', 'password']);

        $this->assertGuest();
    }

    public function test_teacher_can_login_and_logout(): void
    {
        $user = User::factory()->create(['email' => 'guru@example.com']);

        $this->post('/login', ['email' => 'guru@example.com', 'password' => 'password'])
            ->assertRedirect('/invoices');
        $this->assertAuthenticatedAs($user);

        $this->post('/logout')->assertRedirect('/login');
        $this->assertGuest();
    }

    public function test_login_fails_with_wrong_password(): void
    {
        User::factory()->create(['email' => 'guru@example.com']);

        $this->from('/login')
            ->post('/login', ['email' => 'guru@example.com', 'password' => 'salah'])
            ->assertRedirect('/login')
            ->assertSessionHasErrors('email');

        $this->assertGuest();
    }

    public function test_logged_in_teacher_visiting_login_is_sent_to_invoices(): void
    {
        $this->actingAs(User::factory()->create())
            ->get('/login')
            ->assertRedirect('/invoices');
    }
}
