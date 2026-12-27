@csrf
<div @class(['field', 'has-error' => $errors->has('name')])>
    <label for="name">Nama wali murid</label>
    <input id="name" type="text" name="name" value="{{ old('name', $client->name) }}" required maxlength="255" autofocus>
    @error('name') <div class="error">{{ $message }}</div> @enderror
</div>
<div class="grid-2">
    <div @class(['field', 'has-error' => $errors->has('email')])>
        <label for="email">Email</label>
        <input id="email" type="email" name="email" value="{{ old('email', $client->email) }}" required maxlength="255">
        <div class="hint">Tagihan akan dikirim ke email ini.</div>
        @error('email') <div class="error">{{ $message }}</div> @enderror
    </div>
    <div @class(['field', 'has-error' => $errors->has('phone')])>
        <label for="phone">Nomor HP <span class="muted">(opsional)</span></label>
        <input id="phone" type="tel" name="phone" value="{{ old('phone', $client->phone) }}" maxlength="30" placeholder="0812 3456 7890">
        @error('phone') <div class="error">{{ $message }}</div> @enderror
    </div>
</div>
<div class="actions">
    <button type="submit" class="btn btn-primary">Simpan</button>
    <a href="{{ route('clients.index') }}" class="btn">Batal</a>
</div>
