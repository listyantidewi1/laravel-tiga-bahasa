@extends('layouts.app')

@section('title', 'Tambah klien')

@section('content')
<h1>Tambah klien</h1>
<div class="card">
    <form method="POST" action="{{ route('clients.store') }}">
        @include('clients._form')
    </form>
</div>
@endsection
