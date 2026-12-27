<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@hasSection('title')@yield('title') · @endif{{ config('app.name') }}</title>
    <link rel="stylesheet" href="{{ asset('css/app.css') }}">
</head>
<body>
    <header class="topbar">
        <div class="inner">
            <a class="brand" href="{{ url('/') }}">{{ config('app.name') }}</a>
            @auth
                <nav>
                    <a href="{{ route('invoices.index') }}" @class(['active' => request()->routeIs('invoices.*')])>Tagihan</a>
                    <a href="{{ route('clients.index') }}" @class(['active' => request()->routeIs('clients.*')])>Klien</a>
                </nav>
                <div class="user">
                    <span>{{ auth()->user()->name }}</span>
                    <form method="POST" action="{{ route('logout') }}">
                        @csrf
                        <button type="submit">Keluar</button>
                    </form>
                </div>
            @endauth
        </div>
    </header>

    <main>
        @include('partials.flash')
        @yield('content')
    </main>

    @stack('scripts')
</body>
</html>
