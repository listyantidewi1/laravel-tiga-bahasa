<?php

namespace App\Policies;

use App\Enums\InvoiceStatus;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/**
 * A tutor may only see and change their own invoices. Other tutors' records answer 404, so their existence is not revealed.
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

    /**
     * Sending by email: owner only, and not for cancelled invoices.
     */
    public function send(User $user, Invoice $invoice): Response
    {
        $ownership = $this->owns($user, $invoice);

        if ($ownership->denied()) {
            return $ownership;
        }

        return $invoice->status === InvoiceStatus::Cancelled
            ? Response::deny('Tagihan yang dibatalkan tidak bisa dikirim.')
            : Response::allow();
    }

    private function owns(User $user, Invoice $invoice): Response
    {
        return $invoice->user_id === $user->id
            ? Response::allow()
            : Response::denyAsNotFound();
    }
}
