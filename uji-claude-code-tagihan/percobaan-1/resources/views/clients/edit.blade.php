@extends('layouts.app')

@section('title', 'Ubah klien')

@section('content')
    <h1>Ubah klien</h1>
    <div class="card" style="max-width:520px">
        <form method="POST" action="{{ route('clients.update', $client) }}">
            @method('PUT')
            @include('clients._form')
        </form>
    </div>
@endsection
