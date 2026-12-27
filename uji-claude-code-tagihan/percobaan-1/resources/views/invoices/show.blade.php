@extends('layouts.app')

@section('title', $invoice->number)

@section('content')
    <div class="head">
        <h1>Tagihan {{ $invoice->number }}</h1>
        <div class="actions">
            @can('send', $invoice)
                <form method="POST" action="{{ route('invoices.send', $invoice) }}" class="inline"
                      data-confirm="Kirim tagihan ini ke {{ $invoice->client->email }}?">
                    @csrf
                    <button type="submit" class="btn btn-primary">{{ $invoice->sent_at ? 'Kirim ulang' : 'Kirim' }}</button>
                </form>
            @endcan
            <a href="{{ route('invoices.edit', $invoice) }}" class="btn">Ubah</a>
            <form method="POST" action="{{ route('invoices.destroy', $invoice) }}" class="inline"
                  data-confirm="Hapus tagihan {{ $invoice->number }}?">
                @csrf
                @method('DELETE')
                <button type="submit" class="btn btn-danger">Hapus</button>
            </form>
        </div>
    </div>

    <div class="card">
        <div class="grid">
            <div class="field">
                <div class="muted">Klien</div>
                <strong>{{ $invoice->client->name }}</strong><br>
                {{ $invoice->client->email }}<br>
                @if ($invoice->client->phone) {{ $invoice->client->phone }} @endif
            </div>
            <div class="field">
                <div class="muted">Jatuh tempo</div>
                <strong>{{ $invoice->due_date->translatedFormat('d F Y') }}</strong>
            </div>
            <div class="field">
                <div class="muted">Status</div>
                @include('invoices._status')
                <div class="muted" style="font-size:.85rem; margin-top:.25rem">
                    @if ($invoice->sent_at)
                        Terakhir dikirim {{ $invoice->sent_at->translatedFormat('d M Y, H:i') }}
                    @else
                        Belum pernah dikirim
                    @endif
                </div>
            </div>
        </div>
    </div>

    <div class="card">
        <h2>Item</h2>
        <div class="table-wrap">
            <table>
                <thead>
                <tr>
                    <th>Nama item</th>
                    <th class="num">Jumlah</th>
                    <th class="num">Harga</th>
                    <th class="num">Subtotal</th>
                </tr>
                </thead>
                <tbody>
                @foreach ($invoice->items as $item)
                    <tr>
                        <td>{{ $item->name }}</td>
                        <td class="num">{{ $item->quantity }}</td>
                        <td class="num">{{ rupiah($item->unit_price) }}</td>
                        <td class="num">{{ rupiah($item->subtotal()) }}</td>
                    </tr>
                @endforeach
                <tr class="total-row">
                    <td colspan="3" class="num">Total</td>
                    <td class="num">{{ rupiah($invoice->total) }}</td>
                </tr>
                </tbody>
            </table>
        </div>
    </div>

    @if ($invoice->notes)
        <div class="card">
            <h2>Catatan</h2>
            <p style="white-space:pre-line; margin:0">{{ $invoice->notes }}</p>
        </div>
    @endif

    <p><a href="{{ route('invoices.index') }}">&larr; Kembali ke daftar tagihan</a></p>
@endsection
