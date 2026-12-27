@extends('layouts.app')

@section('title', 'Masuk')
@section('narrow', true)

@section('content')
    <div class="card">
        <h1>Masuk</h1>
        <form method="POST" action="{{ route('login') }}">
            @csrf
            <div class="field">
                <label for="email">Email</label>
                <input id="email" type="email" name="email" value="{{ old('email') }}" required autofocus autocomplete="username">
                @error('email') <div class="error">{{ $message }}</div> @enderror
            </div>
            <div class="field">
                <label for="password">Password</label>
                <input id="password" type="password" name="password" required autocomplete="current-password">
                @error('password') <div class="error">{{ $message }}</div> @enderror
            </div>
            <div class="field">
                <label style="font-weight:400"><input type="checkbox" name="remember" value="1" style="width:auto"> Ingat saya</label>
            </div>
            <button type="submit" class="btn btn-primary">Masuk</button>
        </form>
    </div>
    <p class="muted">Belum punya akun? <a href="{{ route('register') }}">Daftar di sini</a>.</p>
@endsection
