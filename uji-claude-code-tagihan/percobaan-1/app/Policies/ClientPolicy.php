<?php

namespace App\Policies;

use App\Models\Client;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/**
 * A tutor may only see and change their own clients. Other tutors' records answer 404, so their existence is not revealed.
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
        return $client->user_id === $user->id
            ? Response::allow()
            : Response::denyAsNotFound();
    }
}
