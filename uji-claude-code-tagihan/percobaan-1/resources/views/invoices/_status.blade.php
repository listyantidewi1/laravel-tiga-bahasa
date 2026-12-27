<span class="badge badge-{{ $invoice->status->color() }}">{{ $invoice->status->label() }}</span>
@if ($invoice->isOverdue())
    <span class="badge badge-red">Lewat jatuh tempo</span>
@endif
