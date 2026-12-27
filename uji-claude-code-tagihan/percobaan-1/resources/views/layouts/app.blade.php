<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title', 'Tagihan') · {{ config('app.name') }}</title>
    <style>
        :root { --bg:#f5f6f8; --card:#fff; --text:#1f2937; --muted:#6b7280; --line:#e5e7eb; --primary:#2563eb; --primary-dark:#1d4ed8; --danger:#dc2626; }
        * { box-sizing: border-box; }
        body { margin:0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background:var(--bg); color:var(--text); line-height:1.5; }
        a { color:var(--primary); text-decoration:none; }
        a:hover { text-decoration:underline; }
        header { background:var(--card); border-bottom:1px solid var(--line); }
        .bar { max-width:960px; margin:0 auto; padding:.75rem 1rem; display:flex; gap:1rem; align-items:center; flex-wrap:wrap; }
        .brand { font-weight:700; color:var(--text); margin-right:auto; }
        nav a { margin-right:1rem; color:var(--muted); font-weight:500; }
        nav a.active { color:var(--text); }
        main { max-width:960px; margin:1.5rem auto; padding:0 1rem; }
        .narrow { max-width:420px; }
        .card { background:var(--card); border:1px solid var(--line); border-radius:10px; padding:1.25rem; margin-bottom:1rem; }
        h1 { font-size:1.5rem; margin:0 0 1rem; }
        h2 { font-size:1.1rem; margin:0 0 .75rem; }
        .head { display:flex; justify-content:space-between; align-items:center; gap:.75rem; flex-wrap:wrap; margin-bottom:1rem; }
        .head h1 { margin:0; }
        table { width:100%; border-collapse:collapse; }
        th, td { text-align:left; padding:.6rem .5rem; border-bottom:1px solid var(--line); vertical-align:top; }
        th { font-size:.8rem; text-transform:uppercase; letter-spacing:.03em; color:var(--muted); }
        .num { text-align:right; white-space:nowrap; }
        .table-wrap { overflow-x:auto; }
        label { display:block; font-weight:600; font-size:.9rem; margin-bottom:.25rem; }
        input, select, textarea { width:100%; padding:.55rem .65rem; border:1px solid #d1d5db; border-radius:6px; font:inherit; background:#fff; }
        input:focus, select:focus, textarea:focus { outline:2px solid #bfdbfe; border-color:var(--primary); }
        .field { margin-bottom:1rem; }
        .grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:0 1rem; }
        .btn { display:inline-block; padding:.55rem 1rem; border-radius:6px; border:1px solid var(--line); background:#fff; color:var(--text); font:inherit; font-weight:600; cursor:pointer; text-decoration:none; }
        .btn:hover { text-decoration:none; background:#f9fafb; }
        .btn-primary { background:var(--primary); border-color:var(--primary); color:#fff; }
        .btn-primary:hover { background:var(--primary-dark); }
        .btn-danger { color:var(--danger); border-color:#fecaca; }
        .btn-link { background:none; border:none; padding:0; color:var(--muted); font-weight:500; cursor:pointer; font:inherit; }
        .actions { display:flex; gap:.5rem; flex-wrap:wrap; align-items:center; }
        .inline { display:inline; }
        .alert { padding:.75rem 1rem; border-radius:8px; margin-bottom:1rem; }
        .alert-ok { background:#ecfdf5; border:1px solid #a7f3d0; color:#065f46; }
        .alert-err { background:#fef2f2; border:1px solid #fecaca; color:#991b1b; }
        .error { color:var(--danger); font-size:.85rem; margin-top:.2rem; }
        .muted { color:var(--muted); }
        .badge { display:inline-block; padding:.1rem .55rem; border-radius:999px; font-size:.8rem; font-weight:600; }
        .badge-gray { background:#f3f4f6; color:#374151; }
        .badge-blue { background:#dbeafe; color:#1e40af; }
        .badge-green { background:#dcfce7; color:#166534; }
        .badge-red { background:#fee2e2; color:#991b1b; }
        .filters a { margin-right:.75rem; }
        .filters a.active { font-weight:700; color:var(--text); }
        .total-row td { font-weight:700; font-size:1.05rem; }
        .items td { padding:.35rem .25rem; }
        .items input { padding:.45rem .5rem; }
        nav.pagination, .pager { margin-top:1rem; }
        .pager svg { width:1rem; height:1rem; }
    </style>
</head>
<body>
<header>
    <div class="bar">
        <a href="{{ url('/') }}" class="brand">{{ config('app.name') }}</a>
        @auth
            <nav>
                <a href="{{ route('invoices.index') }}" @class(['active' => request()->routeIs('invoices.*')])>Tagihan</a>
                <a href="{{ route('clients.index') }}" @class(['active' => request()->routeIs('clients.*')])>Klien</a>
            </nav>
            <span class="muted">{{ auth()->user()->name }}</span>
            <form method="POST" action="{{ route('logout') }}" class="inline">
                @csrf
                <button type="submit" class="btn-link">Keluar</button>
            </form>
        @else
            <nav>
                <a href="{{ route('login') }}" @class(['active' => request()->routeIs('login')])>Masuk</a>
                <a href="{{ route('register') }}" @class(['active' => request()->routeIs('register')])>Daftar</a>
            </nav>
        @endauth
    </div>
</header>

<main @class(['narrow' => View::hasSection('narrow')])>
    @if (session('status'))
        <div class="alert alert-ok" role="status">{{ session('status') }}</div>
    @endif
    @if (session('error'))
        <div class="alert alert-err" role="alert">{{ session('error') }}</div>
    @endif

    @yield('content')
</main>
<script>
    // Ask for confirmation on forms marked with data-confirm (e.g. delete buttons).
    document.addEventListener('submit', function (event) {
        var message = event.target.dataset ? event.target.dataset.confirm : null;
        if (message && !window.confirm(message)) {
            event.preventDefault();
        }
    });
</script>
@stack('scripts')
</body>
</html>
