<?php

namespace App\Http\Controllers;

use App\Enums\InvoiceStatus;
use App\Http\Requests\InvoiceRequest;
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
        $request->validate(['status' => ['nullable', Rule::enum(InvoiceStatus::class)]]);
        $status = $request->enum('status', InvoiceStatus::class);

        $invoices = $request->user()->invoices()
            ->with('client')
            ->withTotals()
            ->when($status, fn ($query) => $query->where('status', $status))
            ->latest('id')
            ->paginate(20)
            ->withQueryString();

        return view('invoices.index', [
            'invoices' => $invoices,
            'status' => $status,
        ]);
    }

    public function create(Request $request): View|RedirectResponse
    {
        $clients = $request->user()->clients()->orderBy('name')->get();

        if ($clients->isEmpty()) {
            return redirect()->route('clients.create')
                ->with('error', 'Tambahkan klien dulu sebelum membuat tagihan.');
        }

        $invoice = new Invoice([
            'client_id' => $request->integer('client_id') ?: null,
            'due_date' => now()->addDays(14),
            'status' => InvoiceStatus::Draft,
        ]);

        return view('invoices.create', compact('invoice', 'clients'));
    }

    public function store(InvoiceRequest $request): RedirectResponse
    {
        $user = $request->user();

        $invoice = DB::transaction(function () use ($request, $user): Invoice {
            $invoice = new Invoice($request->safe()->except('items'));
            $invoice->user()->associate($user);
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
        $clients = $request->user()->clients()->orderBy('name')->get();

        return view('invoices.edit', compact('invoice', 'clients'));
    }

    public function update(InvoiceRequest $request, Invoice $invoice): RedirectResponse
    {
        Gate::authorize('update', $invoice);

        DB::transaction(function () use ($request, $invoice): void {
            $invoice->update($request->safe()->except('items'));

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

        return redirect()->route('invoices.index')->with('status', 'Tagihan berhasil dihapus.');
    }
}
