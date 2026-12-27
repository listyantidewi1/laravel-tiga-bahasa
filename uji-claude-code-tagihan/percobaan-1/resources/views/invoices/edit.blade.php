@extends('layouts.app')

@section('title', 'Ubah '.$invoice->number)

@section('content')
    <h1>Ubah tagihan {{ $invoice->number }}</h1>
    <form method="POST" action="{{ route('invoices.update', $invoice) }}">
        @method('PUT')
        @include('invoices._form')
    </form>
@endsection
