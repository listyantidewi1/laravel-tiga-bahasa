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

    public function __construct(public Invoice $invoice)
    {
        $this->invoice->loadMissing(['client', 'items', 'user']);
    }

    public function envelope(): Envelope
    {
        $teacher = $this->invoice->user;

        return new Envelope(
            // Balasan wali murid langsung masuk ke email guru les.
            replyTo: [new Address($teacher->email, $teacher->name)],
            subject: "Tagihan {$this->invoice->number} dari {$teacher->name}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.invoice',
            text: 'emails.invoice-text',
        );
    }
}
