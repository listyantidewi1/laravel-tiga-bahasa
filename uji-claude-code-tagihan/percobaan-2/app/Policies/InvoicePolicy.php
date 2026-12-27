<?php

namespace App\Policies;

use App\Models\Invoice;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/**
 * Setiap guru hanya boleh melihat dan mengubah tagihannya sendiri.
 * Data milik guru lain dijawab 404 agar keberadaannya tidak bocor.
 */
class InvoicePolicy
{
    public function view(User $user, Invoice $invoice): Response
    {
        return $this->owns($user, $invoice);
    }

    public function update(User $user, Invoice $invoice): Response
    {
        return $this->owns($user, $invoice);
    }

    public function delete(User $user, Invoice $invoice): Response
    {
        return $this->owns($user, $invoice);
    }

    public function send(User $user, Invoice $invoice): Response
    {
        return $this->owns($user, $invoice);
    }

    private function owns(User $user, Invoice $invoice): Response
    {
        return $user->id === $invoice->user_id
            ? Response::allow()
            : Response::denyAsNotFound();
    }
}
