@extends('layouts.app')

@section('title', 'Tagihan')

@section('content')
    <div class="head">
        <h1>Tagihan</h1>
        <a href="{{ route('invoices.create') }}" class="btn btn-primary">+ Buat tagihan</a>
    </div>

    <p class="filters">
        <a href="{{ route('invoices.index') }}" @class(['active' => ! $status])>Semua</a>
        @foreach (\App\Enums\InvoiceStatus::cases() as $case)
            <a href="{{ route('invoices.index', ['status' => $case->value]) }}" @class(['active' => $status === $case])>{{ $case->label() }}</a>
        @endforeach
    </p>

    <div class="card">
        @if ($invoices->isEmpty())
            <p class="muted">
                Belum ada tagihan{{ $status ? ' dengan status '.$status->label() : '' }}.
                <a href="{{ route('invoices.create') }}">Buat tagihan</a>.
            </p>
        @else
            <div class="table-wrap">
                <table>
                    <thead>
                    <tr>
                        <th>Nomor</th>
                        <th>Klien</th>
                        <th class="num">Jumlah item</th>
                        <th class="num">Total</th>
                        <th>Jatuh tempo</th>
                        <th>Status</th>
                    </tr>
                    </thead>
                    <tbody>
                    @foreach ($invoices as $invoice)
                        <tr>
                            <td><a href="{{ route('invoices.show', $invoice) }}">{{ $invoice->number }}</a></td>
                            <td>{{ $invoice->client->name }}</td>
                            <td class="num">{{ $invoice->items_count }}</td>
                            <td class="num">{{ rupiah($invoice->total) }}</td>
                            <td>{{ $invoice->due_date->translatedFormat('d M Y') }}</td>
                            <td>@include('invoices._status')</td>
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>
            <div class="pager">{{ $invoices->links('partials.pager') }}</div>
        @endif
    </div>
@endsection
