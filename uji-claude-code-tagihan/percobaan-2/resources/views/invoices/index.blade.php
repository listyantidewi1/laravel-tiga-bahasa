@extends('layouts.app')

@section('title', 'Tagihan')

@section('content')
<div class="page-head">
    <h1>Tagihan</h1>
    <a href="{{ route('invoices.create') }}" class="btn btn-primary">+ Buat tagihan</a>
</div>

<div class="summary">
    <div class="card">
        <div class="label">Belum dibayar (draf + terkirim)</div>
        <div class="value">@rupiah($outstanding)</div>
    </div>
</div>

<div class="filters">
    <a href="{{ route('invoices.index') }}" @class(['active' => ! $status])>Semua</a>
    @foreach (\App\Enums\InvoiceStatus::cases() as $case)
        <a href="{{ route('invoices.index', ['status' => $case->value]) }}" @class(['active' => $status === $case->value])>{{ $case->label() }}</a>
    @endforeach
</div>

@if ($invoices->isEmpty())
    <div class="card empty">
        @if ($status)
            Tidak ada tagihan dengan status ini.
        @else
            Belum ada tagihan. <a href="{{ route('invoices.create') }}">Buat tagihan pertama</a>.
        @endif
    </div>
@else
    <div class="table-wrap">
        <table>
            <thead>
                <tr>
                    <th>Nomor</th>
                    <th>Klien</th>
                    <th class="num">Jumlah item</th>
                    <th class="num">Total</th>
                    <th class="hide-sm">Jatuh tempo</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($invoices as $invoice)
                    <tr>
                        <td><a href="{{ route('invoices.show', $invoice) }}">{{ $invoice->number }}</a></td>
                        <td>{{ $invoice->client->name }}</td>
                        <td class="num">{{ $invoice->items_count }}</td>
                        <td class="num">@rupiah($invoice->total)</td>
                        <td class="hide-sm">{{ $invoice->due_date->translatedFormat('j M Y') }}</td>
                        <td>@include('partials.status-badge')</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    {{ $invoices->links() }}
@endif
@endsection
