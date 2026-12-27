@extends('layouts.app')

@section('title', 'Buat tagihan')

@section('content')
<h1>Buat tagihan</h1>
@if ($clients->isEmpty())
    <div class="card empty">
        Tambahkan klien terlebih dahulu sebelum membuat tagihan.
        <p><a href="{{ route('clients.create') }}" class="btn btn-primary">+ Tambah klien</a></p>
    </div>
@else
    <div class="card">
        <form method="POST" action="{{ route('invoices.store') }}">
            @include('invoices._form')
        </form>
    </div>
@endif
@endsection
