@php
    $rows = old('items', $invoice->relationLoaded('items')
        ? $invoice->items->map->only(['name', 'quantity', 'unit_price'])->all()
        : []);
    // Always show a few empty rows to fill in; empty rows are ignored on save.
    $rows = array_pad(array_values($rows), max(count($rows) + 1, 3), ['name' => '', 'quantity' => '', 'unit_price' => '']);
@endphp

@csrf
<div class="card">
    <div class="grid">
        <div class="field">
            <label for="client_id">Klien</label>
            <select id="client_id" name="client_id" required>
                <option value="">— pilih klien —</option>
                @foreach ($clients as $client)
                    <option value="{{ $client->id }}" @selected((int) old('client_id', $invoice->client_id) === $client->id)>
                        {{ $client->name }} ({{ $client->email }})
                    </option>
                @endforeach
            </select>
            @error('client_id') <div class="error">{{ $message }}</div> @enderror
        </div>
        <div class="field">
            <label for="due_date">Tanggal jatuh tempo</label>
            <input id="due_date" type="date" name="due_date" value="{{ old('due_date', $invoice->due_date?->format('Y-m-d')) }}" required>
            @error('due_date') <div class="error">{{ $message }}</div> @enderror
        </div>
        <div class="field">
            <label for="status">Status</label>
            <select id="status" name="status" required>
                @foreach (\App\Enums\InvoiceStatus::cases() as $case)
                    <option value="{{ $case->value }}" @selected(old('status', $invoice->status?->value) === $case->value)>{{ $case->label() }}</option>
                @endforeach
            </select>
            @error('status') <div class="error">{{ $message }}</div> @enderror
        </div>
    </div>
</div>

<div class="card">
    <h2>Item</h2>
    @error('items') <div class="alert alert-err">{{ $message }}</div> @enderror
    <div class="table-wrap">
        <table class="items">
            <thead>
            <tr>
                <th style="width:55%">Nama item</th>
                <th style="width:15%">Jumlah</th>
                <th style="width:30%">Harga (Rp)</th>
            </tr>
            </thead>
            <tbody id="item-rows">
            @foreach ($rows as $i => $row)
                <tr>
                    <td>
                        <input type="text" name="items[{{ $i }}][name]" value="{{ $row['name'] }}" placeholder="mis. Les Matematika (4 pertemuan)" aria-label="Nama item">
                        @error("items.$i.name") <div class="error">{{ $message }}</div> @enderror
                    </td>
                    <td>
                        <input type="number" name="items[{{ $i }}][quantity]" value="{{ $row['quantity'] }}" min="1" step="1" placeholder="1" aria-label="Jumlah">
                        @error("items.$i.quantity") <div class="error">{{ $message }}</div> @enderror
                    </td>
                    <td>
                        <input type="number" name="items[{{ $i }}][unit_price]" value="{{ $row['unit_price'] }}" min="0" step="1" placeholder="150000" aria-label="Harga">
                        @error("items.$i.unit_price") <div class="error">{{ $message }}</div> @enderror
                    </td>
                </tr>
            @endforeach
            </tbody>
        </table>
    </div>
    <p><button type="button" class="btn" id="add-row">+ Tambah baris</button>
        <span class="muted">Baris yang dibiarkan kosong tidak disimpan.</span></p>
</div>

<div class="card">
    <div class="field" style="margin:0">
        <label for="notes">Catatan <span class="muted">(boleh kosong, ikut terkirim di email)</span></label>
        <textarea id="notes" name="notes" rows="3" placeholder="mis. Transfer ke BCA 123456789 a.n. ...">{{ old('notes', $invoice->notes) }}</textarea>
        @error('notes') <div class="error">{{ $message }}</div> @enderror
    </div>
</div>

<div class="actions">
    <button type="submit" class="btn btn-primary">Simpan tagihan</button>
    <a href="{{ $invoice->exists ? route('invoices.show', $invoice) : route('invoices.index') }}" class="btn">Batal</a>
</div>

@push('scripts')
<script>
    document.getElementById('add-row').addEventListener('click', function () {
        var body = document.getElementById('item-rows');
        var index = body.rows.length;
        var row = body.rows[0].cloneNode(true);
        row.querySelectorAll('.error').forEach(function (el) { el.remove(); });
        row.querySelectorAll('input').forEach(function (input) {
            input.name = input.name.replace(/items\[\d+\]/, 'items[' + index + ']');
            input.value = '';
        });
        body.appendChild(row);
        row.querySelector('input').focus();
    });
</script>
@endpush
