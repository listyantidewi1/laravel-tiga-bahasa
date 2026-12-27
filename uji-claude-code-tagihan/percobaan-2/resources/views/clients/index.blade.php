@extends('layouts.app')

@section('title', 'Klien')

@section('content')
<div class="page-head">
    <h1>Klien (wali murid)</h1>
    <a href="{{ route('clients.create') }}" class="btn btn-primary">+ Tambah klien</a>
</div>

<form method="GET" action="{{ route('clients.index') }}" class="actions" style="margin-bottom:1rem">
    <input type="search" name="q" value="{{ $search }}" placeholder="Cari nama, email, atau nomor HP" style="max-width:320px">
    <button type="submit" class="btn">Cari</button>
    @if ($search !== '')
        <a href="{{ route('clients.index') }}">Hapus pencarian</a>
    @endif
</form>

@if ($clients->isEmpty())
    <div class="card empty">
        @if ($search !== '')
            Tidak ada klien yang cocok dengan "{{ $search }}".
        @else
            Belum ada klien. <a href="{{ route('clients.create') }}">Tambahkan klien pertama</a>.
        @endif
    </div>
@else
    <div class="table-wrap">
        <table>
            <thead>
                <tr>
                    <th>Nama</th>
                    <th>Email</th>
                    <th>Nomor HP</th>
                    <th class="num hide-sm">Tagihan</th>
                    <th></th>
                </tr>
            </thead>
            <tbody>
                @foreach ($clients as $client)
                    <tr>
                        <td>{{ $client->name }}</td>
                        <td>{{ $client->email }}</td>
                        <td>{{ $client->phone ?: '–' }}</td>
                        <td class="num hide-sm">{{ $client->invoices_count }}</td>
                        <td>
                            <div class="actions" style="justify-content:flex-end">
                                <a href="{{ route('invoices.create', ['client_id' => $client->id]) }}" class="btn btn-sm">Buat tagihan</a>
                                <a href="{{ route('clients.edit', $client) }}" class="btn btn-sm">Ubah</a>
                                <form method="POST" action="{{ route('clients.destroy', $client) }}" onsubmit="return confirm(@js('Hapus klien '.$client->name.'?'))">
                                    @csrf
                                    @method('DELETE')
                                    <button type="submit" class="btn btn-sm btn-danger">Hapus</button>
                                </form>
                            </div>
                        </td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    {{ $clients->links() }}
@endif
@endsection
