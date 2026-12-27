{{-- Minimal pagination links that need no CSS framework. --}}
@if ($paginator->hasPages())
    <nav class="actions" aria-label="Halaman">
        @if ($paginator->onFirstPage())
            <span class="btn muted">{!! __('pagination.previous') !!}</span>
        @else
            <a class="btn" href="{{ $paginator->previousPageUrl() }}" rel="prev">{!! __('pagination.previous') !!}</a>
        @endif

        <span class="muted">Halaman {{ $paginator->currentPage() }} dari {{ $paginator->lastPage() }}</span>

        @if ($paginator->hasMorePages())
            <a class="btn" href="{{ $paginator->nextPageUrl() }}" rel="next">{!! __('pagination.next') !!}</a>
        @else
            <span class="btn muted">{!! __('pagination.next') !!}</span>
        @endif
    </nav>
@endif
