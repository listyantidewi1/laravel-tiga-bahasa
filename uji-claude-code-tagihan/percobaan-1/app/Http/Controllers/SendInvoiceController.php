<?php

namespace App\Http\Controllers;

use App\Jobs\SendInvoiceToClient;
use App\Models\Invoice;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;

class SendInvoiceController extends Controller
{
    /**
     * Minutes after a send during which the send button does not queue another email,
     * so a double click or a reloaded form does not reach the client twice.
     */
    public const RESEND_COOLDOWN_MINUTES = 5;

    /**
     * Queue the invoice email; the actual sending happens in the background worker.
     */
    public function __invoke(Invoice $invoice): RedirectResponse
    {
        Gate::authorize('send', $invoice);

        if ($invoice->sent_at?->isAfter(now()->subMinutes(self::RESEND_COOLDOWN_MINUTES))) {
            return redirect()->route('invoices.show', $invoice)
                ->with('status', "Tagihan ini baru saja dikirim ke {$invoice->client->email} pada {$invoice->sent_at->translatedFormat('H:i')}. Tunggu ".self::RESEND_COOLDOWN_MINUTES.' menit sebelum mengirim ulang.');
        }

        SendInvoiceToClient::dispatch($invoice);

        return redirect()->route('invoices.show', $invoice)
            ->with('status', "Tagihan sedang dikirim ke {$invoice->client->email} di latar belakang.");
    }
}
