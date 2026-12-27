<span class="badge badge-{{ $invoice->status->value }}">{{ $invoice->status->label() }}</span>
@if ($invoice->isOverdue())
    <span class="badge badge-overdue">Lewat jatuh tempo</span>
@endif
