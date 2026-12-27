<?php

namespace App\Policies;

use App\Models\Client;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/**
 * Setiap guru hanya boleh melihat dan mengubah kliennya sendiri.
 * Data milik guru lain dijawab 404 agar keberadaannya tidak bocor.
 */
class ClientPolicy
{
    public function view(User $user, Client $client): Response
    {
        return $this->owns($user, $client);
    }

    public function update(User $user, Client $client): Response
    {
        return $this->owns($user, $client);
    }

    public function delete(User $user, Client $client): Response
    {
        return $this->owns($user, $client);
    }

    private function owns(User $user, Client $client): Response
    {
        return $user->id === $client->user_id
            ? Response::allow()
            : Response::denyAsNotFound();
    }
}
