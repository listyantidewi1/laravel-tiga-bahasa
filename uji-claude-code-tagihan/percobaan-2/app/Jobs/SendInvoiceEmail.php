<?php

namespace App\Jobs;

use App\Enums\InvoiceStatus;
use App\Mail\InvoiceMail;
use App\Models\Invoice;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

/**
 * Mengirim tagihan ke email klien di background (queue).
 */
class SendInvoiceEmail implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** Jeda (detik) sebelum mencoba lagi bila pengiriman gagal. */
    public array $backoff = [60, 300];

    public function __construct(public Invoice $invoice)
    {
        $this->afterCommit();
    }

    public function handle(): void
    {
        $invoice = $this->invoice->load(['client', 'items', 'user']);

        // Tagihan bisa saja dibatalkan setelah tombol Kirim ditekan.
        if (! $invoice->canBeSent()) {
            return;
        }

        Mail::to($invoice->client->email, $invoice->client->name)
            ->send(new InvoiceMail($invoice));

        $invoice->sent_at = now();
        if ($invoice->status === InvoiceStatus::Draft) {
            $invoice->status = InvoiceStatus::Sent;
        }
        $invoice->save();
    }
}
