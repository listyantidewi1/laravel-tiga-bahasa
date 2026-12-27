@extends('layouts.app')

@section('title', 'Klien')

@section('content')
    <div class="head">
        <h1>Klien (wali murid)</h1>
        <a href="{{ route('clients.create') }}" class="btn btn-primary">+ Tambah klien</a>
    </div>

    <div class="card">
        @if ($clients->isEmpty())
            <p class="muted">Belum ada klien. <a href="{{ route('clients.create') }}">Tambahkan klien pertama</a>.</p>
        @else
            <div class="table-wrap">
                <table>
                    <thead>
                    <tr>
                        <th>Nama</th>
                        <th>Email</th>
                        <th>Nomor HP</th>
                        <th class="num">Tagihan</th>
                        <th></th>
                    </tr>
                    </thead>
                    <tbody>
                    @foreach ($clients as $client)
                        <tr>
                            <td>{{ $client->name }}</td>
                            <td>{{ $client->email }}</td>
                            <td>{{ $client->phone ?: '—' }}</td>
                            <td class="num">{{ $client->invoices_count }}</td>
                            <td class="num">
                                <div class="actions" style="justify-content:flex-end">
                                    <a href="{{ route('invoices.create', ['client_id' => $client->id]) }}">Buat tagihan</a>
                                    <a href="{{ route('clients.edit', $client) }}">Ubah</a>
                                    <form method="POST" action="{{ route('clients.destroy', $client) }}" class="inline"
                                          data-confirm="Hapus klien {{ $client->name }}?">
                                        @csrf
                                        @method('DELETE')
                                        <button type="submit" class="btn-link" style="color:var(--danger)">Hapus</button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>
            <div class="pager">{{ $clients->links('partials.pager') }}</div>
        @endif
    </div>
@endsection
