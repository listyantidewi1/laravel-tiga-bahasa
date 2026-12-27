Yth. {!! $invoice->client->name !!},

Berikut tagihan les dari {!! $invoice->user->name !!}.

Nomor tagihan : {!! $invoice->number !!}
Tanggal       : {!! $invoice->issue_date->translatedFormat('j F Y') !!}
Jatuh tempo   : {!! $invoice->due_date->translatedFormat('j F Y') !!}

@foreach ($invoice->items as $item)
- {!! $item->description !!}: {!! $item->quantity !!} x @rupiah($item->unit_price) = @rupiah($item->line_total)
@endforeach

Total: @rupiah($invoice->total)
@if ($invoice->notes)

{!! $invoice->notes !!}
@endif

Jika ada pertanyaan, cukup balas email ini.

Terima kasih,
{!! $invoice->user->name !!}
