@extends('layouts.app')

@section('title', $invoice->number)

@section('content')
<div class="page-head">
    <h1>Tagihan {{ $invoice->number }} @include('partials.status-badge')</h1>
    <div class="actions">
        @if ($invoice->canBeSent())
            <form method="POST" action="{{ route('invoices.send', $invoice) }}">
                @csrf
                <button type="submit" class="btn btn-primary">{{ $invoice->sent_at ? 'Kirim ulang' : 'Kirim' }}</button>
            </form>
        @endif
        @if (in_array($invoice->status, [\App\Enums\InvoiceStatus::Draft, \App\Enums\InvoiceStatus::Sent], true))
            <form method="POST" action="{{ route('invoices.paid', $invoice) }}">
                @csrf
                @method('PATCH')
                <button type="submit" class="btn btn-success">Tandai lunas</button>
            </form>
        @endif
        <a href="{{ route('invoices.edit', $invoice) }}" class="btn">Ubah</a>
        <form method="POST" action="{{ route('invoices.destroy', $invoice) }}" onsubmit="return confirm(@js('Hapus tagihan '.$invoice->number.'?'))">
            @csrf
            @method('DELETE')
            <button type="submit" class="btn btn-danger">Hapus</button>
        </form>
    </div>
</div>

<div class="grid-2">
    <div class="card">
        <h2 style="margin-top:0">Klien</h2>
        <dl class="meta">
            <dt>Nama</dt><dd>{{ $invoice->client->name }}</dd>
            <dt>Email</dt><dd>{{ $invoice->client->email }}</dd>
            <dt>Nomor HP</dt><dd>{{ $invoice->client->phone ?: '–' }}</dd>
        </dl>
    </div>
    <div class="card">
        <h2 style="margin-top:0">Rincian</h2>
        <dl class="meta">
            <dt>Tanggal tagihan</dt><dd>{{ $invoice->issue_date->translatedFormat('j F Y') }}</dd>
            <dt>Jatuh tempo</dt><dd>{{ $invoice->due_date->translatedFormat('j F Y') }}</dd>
            <dt>Terakhir dikirim</dt><dd>{{ $invoice->sent_at ? $invoice->sent_at->translatedFormat('j F Y, H:i') : 'Belum pernah' }}</dd>
            @if ($invoice->paid_at)
                <dt>Dibayar</dt><dd>{{ $invoice->paid_at->translatedFormat('j F Y') }}</dd>
            @endif
        </dl>
    </div>
</div>

<div class="table-wrap">
    <table>
        <thead>
            <tr>
                <th>Item</th>
                <th class="num">Jumlah</th>
                <th class="num">Harga</th>
                <th class="num">Subtotal</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($invoice->items as $item)
                <tr>
                    <td>{{ $item->description }}</td>
                    <td class="num">{{ $item->quantity }}</td>
                    <td class="num">@rupiah($item->unit_price)</td>
                    <td class="num">@rupiah($item->line_total)</td>
                </tr>
            @endforeach
        </tbody>
        <tfoot>
            <tr>
                <td colspan="3" class="num">Total</td>
                <td class="num">@rupiah($invoice->total)</td>
            </tr>
        </tfoot>
    </table>
</div>

@if ($invoice->notes)
    <div class="card">
        <h2 style="margin-top:0">Catatan</h2>
        <div style="white-space:pre-line">{{ $invoice->notes }}</div>
    </div>
@endif

<p><a href="{{ route('invoices.index') }}">&larr; Kembali ke daftar tagihan</a></p>
@endsection
