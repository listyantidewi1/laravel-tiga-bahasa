<x-mail::message>
# Tagihan {{ $invoice->number }}

Yth. {{ $invoice->client->name }},

Berikut tagihan les dari **{{ $invoice->user->name }}**.

<x-mail::table>
| Item | Jumlah | Harga | Subtotal |
|:-----|-------:|------:|---------:|
@foreach ($invoice->items as $item)
| {{ $item->name }} | {{ $item->quantity }} | {{ rupiah($item->unit_price) }} | {{ rupiah($item->subtotal()) }} |
@endforeach
| **Total** | | | **{{ rupiah($invoice->total) }}** |
</x-mail::table>

Mohon dibayar paling lambat **{{ $invoice->due_date->translatedFormat('d F Y') }}**.

@if ($invoice->notes)
<x-mail::panel>
{{ $invoice->notes }}
</x-mail::panel>
@endif

Jika ada pertanyaan, cukup balas email ini.

Terima kasih,<br>
{{ $invoice->user->name }}
</x-mail::message>
