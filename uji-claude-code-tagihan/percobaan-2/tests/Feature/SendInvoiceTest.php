<?php

namespace Tests\Feature;

use App\Enums\InvoiceStatus;
use App\Jobs\SendInvoiceEmail;
use App\Mail\InvoiceMail;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class SendInvoiceTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Invoice $invoice;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create(['name' => 'Bu Rina', 'email' => 'rina@example.com']);
        $client = Client::factory()->for($this->user)->create([
            'name' => 'Ibu Sari',
            'email' => 'sari@example.com',
        ]);
        $this->invoice = Invoice::factory()->for($client)->create();
        InvoiceItem::factory()->for($this->invoice)->create([
            'description' => 'Les Matematika (per sesi)',
            'quantity' => 4,
            'unit_price' => 100000,
        ]);
        InvoiceItem::factory()->for($this->invoice)->create([
            'description' => 'Modul latihan',
            'quantity' => 1,
            'unit_price' => 50000,
        ]);
    }

    public function test_send_button_pushes_job_to_queue(): void
    {
        Queue::fake();

        $this->actingAs($this->user)
            ->from("/invoices/{$this->invoice->id}")
            ->post("/invoices/{$this->invoice->id}/send")
            ->assertRedirect("/invoices/{$this->invoice->id}")
            ->assertSessionHas('status');

        Queue::assertPushed(SendInvoiceEmail::class, fn (SendInvoiceEmail $job) => $job->invoice->is($this->invoice));
        // Belum terkirim sampai worker queue menjalankan job-nya.
        $this->assertNull($this->invoice->fresh()->sent_at);
    }

    public function test_cancelled_invoice_is_not_queued(): void
    {
        Queue::fake();
        $this->invoice->update(['status' => InvoiceStatus::Cancelled]);

        $this->actingAs($this->user)->post("/invoices/{$this->invoice->id}/send")
            ->assertSessionHas('error');

        Queue::assertNothingPushed();
    }

    public function test_job_emails_client_and_marks_invoice_sent(): void
    {
        Mail::fake();

        (new SendInvoiceEmail($this->invoice))->handle();

        Mail::assertSent(InvoiceMail::class, function (InvoiceMail $mail) {
            return $mail->hasTo('sari@example.com')
                && $mail->hasReplyTo('rina@example.com')
                && $mail->invoice->is($this->invoice);
        });

        $invoice = $this->invoice->fresh();
        $this->assertSame(InvoiceStatus::Sent, $invoice->status);
        $this->assertNotNull($invoice->sent_at);
    }

    public function test_resending_a_paid_invoice_keeps_it_paid(): void
    {
        Mail::fake();
        $this->invoice->update(['status' => InvoiceStatus::Paid]);

        (new SendInvoiceEmail($this->invoice))->handle();

        Mail::assertSent(InvoiceMail::class);
        $this->assertSame(InvoiceStatus::Paid, $this->invoice->fresh()->status);
    }

    public function test_job_skips_invoice_cancelled_after_queueing(): void
    {
        Mail::fake();
        $job = new SendInvoiceEmail($this->invoice);
        $this->invoice->update(['status' => InvoiceStatus::Cancelled]);

        $job->handle();

        Mail::assertNothingSent();
    }

    public function test_email_is_sent_by_database_queue_worker_not_during_request(): void
    {
        Mail::fake();
        config(['queue.default' => 'database']);

        $this->actingAs($this->user)->post("/invoices/{$this->invoice->id}/send");

        Mail::assertNothingSent();
        $this->assertDatabaseCount('jobs', 1);

        Artisan::call('queue:work', ['--once' => true, '--stop-when-empty' => true]);

        Mail::assertSent(InvoiceMail::class, fn (InvoiceMail $mail) => $mail->hasTo('sari@example.com'));
        $this->assertDatabaseCount('jobs', 0);
        $this->assertSame(InvoiceStatus::Sent, $this->invoice->fresh()->status);
    }

    public function test_email_content(): void
    {
        $mail = new InvoiceMail($this->invoice);

        $mail->assertHasSubject("Tagihan {$this->invoice->number} dari Bu Rina");
        $mail->assertSeeInHtml('Ibu Sari');
        $mail->assertSeeInOrderInHtml(['Les Matematika (per sesi)', '4', 'Rp 100.000', 'Rp 400.000']);
        $mail->assertSeeInOrderInHtml(['Total', 'Rp 450.000']);
        $mail->assertSeeInText('Total: Rp 450.000');
    }
}
