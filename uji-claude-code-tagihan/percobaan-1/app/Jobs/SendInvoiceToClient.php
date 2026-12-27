<?php

namespace App\Jobs;

use App\Enums\InvoiceStatus;
use App\Mail\InvoiceMail;
use App\Models\Invoice;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/**
 * Emails an invoice to its client in the background and records when it was sent.
 *
 * Queues deliver jobs "at least once": a job can run again after it already finished
 * (worker died before deleting it, retry_after expired), and a double click queues two jobs.
 * Each job therefore remembers the invoice's `sent_at` from the moment it was queued and only
 * sends when no other send has happened since then, so one request never yields two emails.
 */
class SendInvoiceToClient implements ShouldQueue
{
    use Queueable;

    /**
     * Retry a few times if the mail server is temporarily unreachable.
     */
    public int $tries = 3;

    /**
     * Silently drop the job if the invoice was deleted before the worker picked it up.
     */
    public bool $deleteWhenMissingModels = true;

    /**
     * Seconds to wait between attempts.
     *
     * @var array<int, int>
     */
    public array $backoff = [10, 60];

    /**
     * Unix timestamp of the invoice's `sent_at` when this job was queued (null if never sent).
     * Stored as a plain value because the invoice model itself is re-fetched from the database
     * when the worker unserializes the job.
     */
    public ?int $sentAtWhenQueued;

    public function __construct(public Invoice $invoice)
    {
        $this->sentAtWhenQueued = $invoice->sent_at?->getTimestamp();

        $this->afterCommit();
    }

    public function handle(): void
    {
        DB::transaction(function (): void {
            $invoice = Invoice::query()
                ->whereKey($this->invoice->getKey())
                ->lockForUpdate()
                ->first();

            if ($invoice === null || $this->alreadySentSinceQueued($invoice)) {
                return;
            }

            $invoice->load(['client', 'items', 'user']);

            Mail::to($invoice->client->email, $invoice->client->name)
                ->send(new InvoiceMail($invoice));

            $invoice->sent_at = now();

            if ($invoice->status === InvoiceStatus::Draft) {
                $invoice->status = InvoiceStatus::Sent;
            }

            $invoice->save();
        });
    }

    /**
     * True when this invoice was emailed after this job was queued, by this same job on an
     * earlier run or by a duplicate job, so sending now would give the client a second copy.
     */
    private function alreadySentSinceQueued(Invoice $invoice): bool
    {
        return $invoice->sent_at?->getTimestamp() !== $this->sentAtWhenQueued;
    }
}
