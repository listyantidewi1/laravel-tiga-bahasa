<?php

namespace App\Http\Controllers;

use App\Enums\InvoiceStatus;
use App\Http\Requests\InvoiceRequest;
use App\Jobs\SendInvoiceEmail;
use App\Models\Invoice;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class InvoiceController extends Controller
{
    public function index(Request $request): View
    {
        $request->validate([
            'status' => ['nullable', Rule::enum(InvoiceStatus::class)],
        ]);
        $status = $request->query('status');

        $invoices = $request->user()->invoices()
            ->with('client')
            ->withTotals()
            ->when($status, fn ($query) => $query->where('status', $status))
            ->orderByDesc('issue_date')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        // Ringkasan tagihan yang belum dibayar (draf + terkirim).
        $outstanding = DB::table('invoice_items')
            ->join('invoices', 'invoices.id', '=', 'invoice_items.invoice_id')
            ->where('invoices.user_id', $request->user()->id)
            ->whereIn('invoices.status', [InvoiceStatus::Draft->value, InvoiceStatus::Sent->value])
            ->sum(DB::raw('invoice_items.quantity * invoice_items.unit_price'));

        return view('invoices.index', [
            'invoices' => $invoices,
            'status' => $status,
            'outstanding' => (int) $outstanding,
        ]);
    }

    public function create(Request $request): View
    {
        $invoice = new Invoice([
            'client_id' => $request->integer('client_id') ?: null,
            'issue_date' => today(),
            'due_date' => today()->addDays(14),
            'status' => InvoiceStatus::Draft,
        ]);

        return view('invoices.create', [
            'invoice' => $invoice,
            'clients' => $request->user()->clients()->orderBy('name')->get(),
        ]);
    }

    public function store(InvoiceRequest $request): RedirectResponse
    {
        $invoice = DB::transaction(function () use ($request) {
            $invoice = $request->user()->invoices()->make($request->safe()->except('items'));
            $this->syncPaidAt($invoice);
            $invoice->save();
            $invoice->items()->createMany($request->validated('items'));

            return $invoice;
        });

        return redirect()->route('invoices.show', $invoice)
            ->with('status', "Tagihan {$invoice->number} berhasil dibuat.");
    }

    public function show(Invoice $invoice): View
    {
        Gate::authorize('view', $invoice);

        $invoice->load(['client', 'items']);

        return view('invoices.show', compact('invoice'));
    }

    public function edit(Request $request, Invoice $invoice): View
    {
        Gate::authorize('update', $invoice);

        $invoice->load('items');

        return view('invoices.edit', [
            'invoice' => $invoice,
            'clients' => $request->user()->clients()->orderBy('name')->get(),
        ]);
    }

    public function update(InvoiceRequest $request, Invoice $invoice): RedirectResponse
    {
        Gate::authorize('update', $invoice);

        DB::transaction(function () use ($request, $invoice) {
            $invoice->fill($request->safe()->except('items'));
            $this->syncPaidAt($invoice);
            $invoice->save();

            // Item diganti seluruhnya sesuai isi formulir.
            $invoice->items()->delete();
            $invoice->items()->createMany($request->validated('items'));
        });

        return redirect()->route('invoices.show', $invoice)
            ->with('status', 'Tagihan berhasil diperbarui.');
    }

    public function destroy(Invoice $invoice): RedirectResponse
    {
        Gate::authorize('delete', $invoice);

        $invoice->delete();

        return redirect()->route('invoices.index')
            ->with('status', "Tagihan {$invoice->number} berhasil dihapus.");
    }

    /**
     * Tombol "Kirim": masukkan pengiriman email ke antrean (queue).
     */
    public function send(Invoice $invoice): RedirectResponse
    {
        Gate::authorize('send', $invoice);

        if (! $invoice->canBeSent()) {
            return back()->with('error', 'Tagihan yang sudah dibatalkan tidak bisa dikirim.');
        }

        SendInvoiceEmail::dispatch($invoice);

        return back()->with('status', "Tagihan sedang dikirim ke {$invoice->client->email}. Email akan terkirim di background dalam beberapa saat.");
    }

    public function markPaid(Invoice $invoice): RedirectResponse
    {
        Gate::authorize('update', $invoice);

        $invoice->status = InvoiceStatus::Paid;
        $this->syncPaidAt($invoice);
        $invoice->save();

        return back()->with('status', "Tagihan {$invoice->number} ditandai lunas.");
    }

    private function syncPaidAt(Invoice $invoice): void
    {
        if ($invoice->status === InvoiceStatus::Paid) {
            $invoice->paid_at ??= now();
        } else {
            $invoice->paid_at = null;
        }
    }
}
