@php
    $rows = old('items', $invoice->exists
        ? $invoice->items->map->only(['description', 'quantity', 'unit_price'])->all()
        : []);
    // Sediakan baris kosong agar formulir tetap bisa dipakai tanpa JavaScript.
    $minRows = $invoice->exists ? count($rows) + 1 : 3;
    while (count($rows) < $minRows) {
        $rows[] = ['description' => '', 'quantity' => '', 'unit_price' => ''];
    }
@endphp

@csrf
@if ($errors->any())
    <div class="alert alert-error">
        Ada isian yang perlu diperbaiki:
        <ul>
            @foreach ($errors->all() as $error)
                <li>{{ $error }}</li>
            @endforeach
        </ul>
    </div>
@endif

<div class="grid-2">
    <div @class(['field', 'has-error' => $errors->has('client_id')])>
        <label for="client_id">Klien</label>
        <select id="client_id" name="client_id" required>
            <option value="">— Pilih klien —</option>
            @foreach ($clients as $client)
                <option value="{{ $client->id }}" @selected((string) old('client_id', $invoice->client_id) === (string) $client->id)>
                    {{ $client->name }} ({{ $client->email }})
                </option>
            @endforeach
        </select>
        @error('client_id') <div class="error">{{ $message }}</div> @enderror
    </div>
    <div @class(['field', 'has-error' => $errors->has('status')])>
        <label for="status">Status</label>
        <select id="status" name="status" required>
            @foreach (\App\Enums\InvoiceStatus::options() as $value => $label)
                <option value="{{ $value }}" @selected(old('status', $invoice->status?->value) === $value)>{{ $label }}</option>
            @endforeach
        </select>
        @error('status') <div class="error">{{ $message }}</div> @enderror
    </div>
    <div @class(['field', 'has-error' => $errors->has('issue_date')])>
        <label for="issue_date">Tanggal tagihan</label>
        <input id="issue_date" type="date" name="issue_date" value="{{ old('issue_date', $invoice->issue_date?->format('Y-m-d')) }}" required>
        @error('issue_date') <div class="error">{{ $message }}</div> @enderror
    </div>
    <div @class(['field', 'has-error' => $errors->has('due_date')])>
        <label for="due_date">Jatuh tempo</label>
        <input id="due_date" type="date" name="due_date" value="{{ old('due_date', $invoice->due_date?->format('Y-m-d')) }}" required>
        @error('due_date') <div class="error">{{ $message }}</div> @enderror
    </div>
</div>

<h2>Item tagihan</h2>
<p class="hint">Baris yang dibiarkan kosong akan diabaikan. Harga ditulis dalam rupiah tanpa titik, mis. 150000.</p>
<div class="table-wrap">
    <table class="items-table">
        <thead>
            <tr>
                <th style="width:50%">Nama item</th>
                <th class="num" style="width:12%">Jumlah</th>
                <th class="num" style="width:20%">Harga (Rp)</th>
                <th class="num hide-sm">Subtotal</th>
                <th></th>
            </tr>
        </thead>
        <tbody id="item-rows">
            @foreach ($rows as $i => $row)
                <tr class="item-row">
                    <td @class(['has-error' => $errors->has("items.$i.description")])>
                        <input type="text" name="items[{{ $i }}][description]" value="{{ $row['description'] ?? '' }}" maxlength="255" placeholder="mis. Les Matematika (per sesi)" aria-label="Nama item">
                    </td>
                    <td @class(['has-error' => $errors->has("items.$i.quantity")])>
                        <input type="number" name="items[{{ $i }}][quantity]" value="{{ $row['quantity'] ?? '' }}" min="1" step="1" class="js-qty" aria-label="Jumlah">
                    </td>
                    <td @class(['has-error' => $errors->has("items.$i.unit_price")])>
                        <input type="number" name="items[{{ $i }}][unit_price]" value="{{ $row['unit_price'] ?? '' }}" min="0" step="1" class="js-price" aria-label="Harga">
                    </td>
                    <td class="num hide-sm js-subtotal">–</td>
                    <td><button type="button" class="btn btn-sm btn-danger js-remove" title="Hapus baris">×</button></td>
                </tr>
            @endforeach
        </tbody>
        <tfoot>
            <tr>
                <td><button type="button" class="btn btn-sm" id="add-row">+ Tambah baris</button></td>
                <td></td>
                <td class="num">Total</td>
                <td class="num" id="grand-total">–</td>
                <td></td>
            </tr>
        </tfoot>
    </table>
</div>
@error('items') <div class="alert alert-error">{{ $message }}</div> @enderror

<div @class(['field', 'has-error' => $errors->has('notes')])>
    <label for="notes">Catatan <span class="muted">(opsional, ikut tampil di email)</span></label>
    <textarea id="notes" name="notes" maxlength="2000" placeholder="mis. Pembayaran lewat transfer ke BCA 123456789 a.n. ...">{{ old('notes', $invoice->notes) }}</textarea>
    @error('notes') <div class="error">{{ $message }}</div> @enderror
</div>

<div class="actions">
    <button type="submit" class="btn btn-primary">Simpan tagihan</button>
    <a href="{{ $invoice->exists ? route('invoices.show', $invoice) : route('invoices.index') }}" class="btn">Batal</a>
</div>

@push('scripts')
<script>
(function () {
    var tbody = document.getElementById('item-rows');
    var nextIndex = tbody.querySelectorAll('.item-row').length;
    var fmt = new Intl.NumberFormat('id-ID');

    function recalc() {
        var total = 0;
        tbody.querySelectorAll('.item-row').forEach(function (row) {
            var qty = parseInt(row.querySelector('.js-qty').value, 10) || 0;
            var price = parseInt(row.querySelector('.js-price').value, 10) || 0;
            var sub = qty * price;
            total += sub;
            row.querySelector('.js-subtotal').textContent = sub ? 'Rp ' + fmt.format(sub) : '–';
        });
        document.getElementById('grand-total').textContent = 'Rp ' + fmt.format(total);
    }

    document.getElementById('add-row').addEventListener('click', function () {
        var template = tbody.querySelector('.item-row');
        var row = template.cloneNode(true);
        row.querySelectorAll('input').forEach(function (input) {
            input.value = '';
            input.name = input.name.replace(/items\[\d+\]/, 'items[' + nextIndex + ']');
        });
        row.querySelectorAll('.has-error').forEach(function (el) { el.classList.remove('has-error'); });
        nextIndex++;
        tbody.appendChild(row);
        row.querySelector('input').focus();
        recalc();
    });

    tbody.addEventListener('click', function (event) {
        if (!event.target.classList.contains('js-remove')) return;
        var rows = tbody.querySelectorAll('.item-row');
        var row = event.target.closest('.item-row');
        if (rows.length > 1) {
            row.remove();
        } else {
            row.querySelectorAll('input').forEach(function (input) { input.value = ''; });
        }
        recalc();
    });

    tbody.addEventListener('input', recalc);
    recalc();
})();
</script>
@endpush
