@extends('layouts.app')

@section('title', 'Buat tagihan')

@section('content')
    <h1>Buat tagihan</h1>
    <form method="POST" action="{{ route('invoices.store') }}">
        @include('invoices._form')
    </form>
@endsection
