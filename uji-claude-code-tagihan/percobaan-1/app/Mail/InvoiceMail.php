<?php

namespace App\Mail;

use App\Models\Invoice;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class InvoiceMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Invoice $invoice) {}

    /**
     * Replies go straight to the tutor who issued the invoice.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            replyTo: [new Address($this->invoice->user->email, $this->invoice->user->name)],
            subject: "Tagihan {$this->invoice->number} dari {$this->invoice->user->name}",
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'mail.invoice',
        );
    }
}
