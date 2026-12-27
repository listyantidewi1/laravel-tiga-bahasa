<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Tagihan {{ $invoice->number }}</title>
</head>
<body style="margin:0;padding:24px;background:#f5f6f8;font-family:Arial,Helvetica,sans-serif;color:#1f2933;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e1e4e8;border-radius:8px;padding:24px;">
        <p>Yth. {{ $invoice->client->name }},</p>
        <p>Berikut tagihan les dari <strong>{{ $invoice->user->name }}</strong>.</p>

        <table style="width:100%;margin:16px 0;font-size:14px;" cellpadding="0" cellspacing="0">
            <tr><td style="color:#616e7c;padding:2px 0;">Nomor tagihan</td><td style="text-align:right;">{{ $invoice->number }}</td></tr>
            <tr><td style="color:#616e7c;padding:2px 0;">Tanggal</td><td style="text-align:right;">{{ $invoice->issue_date->translatedFormat('j F Y') }}</td></tr>
            <tr><td style="color:#616e7c;padding:2px 0;">Jatuh tempo</td><td style="text-align:right;"><strong>{{ $invoice->due_date->translatedFormat('j F Y') }}</strong></td></tr>
        </table>

        <table style="width:100%;border-collapse:collapse;font-size:14px;" cellpadding="8">
            <thead>
                <tr style="background:#f9fafb;">
                    <th style="text-align:left;border-bottom:1px solid #e1e4e8;">Item</th>
                    <th style="text-align:right;border-bottom:1px solid #e1e4e8;">Jumlah</th>
                    <th style="text-align:right;border-bottom:1px solid #e1e4e8;">Harga</th>
                    <th style="text-align:right;border-bottom:1px solid #e1e4e8;">Subtotal</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($invoice->items as $item)
                    <tr>
                        <td style="border-bottom:1px solid #e1e4e8;">{{ $item->description }}</td>
                        <td style="text-align:right;border-bottom:1px solid #e1e4e8;">{{ $item->quantity }}</td>
                        <td style="text-align:right;border-bottom:1px solid #e1e4e8;white-space:nowrap;">@rupiah($item->unit_price)</td>
                        <td style="text-align:right;border-bottom:1px solid #e1e4e8;white-space:nowrap;">@rupiah($item->line_total)</td>
                    </tr>
                @endforeach
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="3" style="text-align:right;font-weight:bold;">Total</td>
                    <td style="text-align:right;font-weight:bold;white-space:nowrap;">@rupiah($invoice->total)</td>
                </tr>
            </tfoot>
        </table>

        @if ($invoice->notes)
            <p style="margin-top:16px;white-space:pre-line;">{{ $invoice->notes }}</p>
        @endif

        <p style="margin-top:24px;">Jika ada pertanyaan, cukup balas email ini.</p>
        <p>Terima kasih,<br>{{ $invoice->user->name }}</p>
    </div>
</body>
</html>
