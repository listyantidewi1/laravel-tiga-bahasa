<?php

namespace Tests\Feature;

use App\Enums\InvoiceStatus;
use App\Http\Controllers\SendInvoiceController;
use App\Jobs\SendInvoiceToClient;
use App\Mail\InvoiceMail;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class SendInvoiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_send_button_queues_a_job_instead_of_sending_right_away(): void
    {
        Queue::fake();
        Mail::fake();
        $invoice = Invoice::factory()->withItems()->create();

        $this->actingAs($invoice->user)
            ->post("/invoices/{$invoice->id}/send")
            ->assertRedirect(route('invoices.show', $invoice))
            ->assertSessionHas('status');

        Queue::assertPushed(SendInvoiceToClient::class, fn (SendInvoiceToClient $job): bool => $job->invoice->is($invoice));
        Mail::assertNothingSent();
        $this->assertSame(InvoiceStatus::Draft, $invoice->fresh()->status, 'Status changes only once the email is actually sent.');
    }

    public function test_the_job_emails_the_client_and_marks_the_invoice_sent(): void
    {
        Mail::fake();
        $invoice = Invoice::factory()->create();
        $invoice->items()->create(['name' => 'Les Matematika', 'quantity' => 4, 'unit_price' => 100000]);

        (new SendInvoiceToClient($invoice))->handle();

        Mail::assertSent(InvoiceMail::class, function (InvoiceMail $mail) use ($invoice): bool {
            return $mail->hasTo($invoice->client->email)
                && $mail->hasReplyTo($invoice->user->email)
                && $mail->hasSubject("Tagihan {$invoice->number} dari {$invoice->user->name}");
        });

        $invoice->refresh();
        $this->assertSame(InvoiceStatus::Sent, $invoice->status);
        $this->assertNotNull($invoice->sent_at);
    }

    public function test_resending_a_paid_invoice_keeps_it_paid(): void
    {
        Mail::fake();
        $invoice = Invoice::factory()->paid()->withItems()->create();

        (new SendInvoiceToClient($invoice))->handle();

        Mail::assertSent(InvoiceMail::class);
        $this->assertSame(InvoiceStatus::Paid, $invoice->fresh()->status);
    }

    public function test_the_email_contains_items_total_and_due_date(): void
    {
        $invoice = Invoice::factory()->create(['due_date' => '2027-01-15']);
        $invoice->items()->createMany([
            ['name' => 'Les Bahasa Inggris', 'quantity' => 8, 'unit_price' => 75000],
            ['name' => 'Try out', 'quantity' => 1, 'unit_price' => 50000],
        ]);

        $mail = new InvoiceMail($invoice->load(['client', 'items', 'user']));

        $mail->assertSeeInHtml('Les Bahasa Inggris');
        $mail->assertSeeInHtml('Rp 600.000');
        $mail->assertSeeInHtml('Rp 650.000');
        $mail->assertSeeInHtml('15 Januari 2027');
        $mail->assertSeeInHtml($invoice->client->name);
    }

    public function test_the_whole_flow_through_the_queue_sends_the_email(): void
    {
        // phpunit.xml uses the "sync" queue, so the job runs as part of the request here.
        Mail::fake();
        $invoice = Invoice::factory()->withItems()->create();

        $this->actingAs($invoice->user)->post("/invoices/{$invoice->id}/send");

        Mail::assertSent(InvoiceMail::class, fn (InvoiceMail $mail): bool => $mail->hasTo($invoice->client->email));
        $this->assertSame(InvoiceStatus::Sent, $invoice->fresh()->status);
    }

    public function test_two_jobs_queued_by_a_double_click_send_only_one_email(): void
    {
        Mail::fake();
        $invoice = Invoice::factory()->withItems()->create();

        $first = new SendInvoiceToClient($invoice->fresh());
        $second = new SendInvoiceToClient($invoice->fresh());
        $first->handle();
        $second->handle();

        Mail::assertSentCount(1);
    }

    public function test_the_send_button_can_resend_once_the_cooldown_has_passed(): void
    {
        Mail::fake();
        $invoice = Invoice::factory()->withItems()->create();

        $this->actingAs($invoice->user)->post("/invoices/{$invoice->id}/send");
        $this->actingAs($invoice->user)->post("/invoices/{$invoice->id}/send")->assertSessionHas('status');
        Mail::assertSentCount(1);

        $this->travel(SendInvoiceController::RESEND_COOLDOWN_MINUTES + 1)->minutes();
        $this->actingAs($invoice->user)->post("/invoices/{$invoice->id}/send");

        Mail::assertSentCount(2);
    }

    public function test_cancelled_invoices_cannot_be_sent(): void
    {
        Queue::fake();
        $invoice = Invoice::factory()->withItems()->create(['status' => InvoiceStatus::Cancelled]);

        $this->actingAs($invoice->user)->post("/invoices/{$invoice->id}/send")->assertForbidden();

        Queue::assertNothingPushed();
    }

    public function test_a_tutor_cannot_send_another_tutors_invoice(): void
    {
        Queue::fake();
        $invoice = Invoice::factory()->withItems()->create();

        $this->actingAs(User::factory()->create())
            ->post("/invoices/{$invoice->id}/send")
            ->assertNotFound();

        Queue::assertNothingPushed();
    }
}
