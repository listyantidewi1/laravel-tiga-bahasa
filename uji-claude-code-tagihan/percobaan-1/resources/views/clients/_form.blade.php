@csrf
<div class="field">
    <label for="name">Nama</label>
    <input id="name" type="text" name="name" value="{{ old('name', $client->name) }}" required autofocus>
    @error('name') <div class="error">{{ $message }}</div> @enderror
</div>
<div class="field">
    <label for="email">Email</label>
    <input id="email" type="email" name="email" value="{{ old('email', $client->email) }}" required>
    @error('email') <div class="error">{{ $message }}</div> @enderror
</div>
<div class="field">
    <label for="phone">Nomor HP <span class="muted">(boleh kosong)</span></label>
    <input id="phone" type="tel" name="phone" value="{{ old('phone', $client->phone) }}" placeholder="0812-3456-7890">
    @error('phone') <div class="error">{{ $message }}</div> @enderror
</div>
<div class="actions">
    <button type="submit" class="btn btn-primary">Simpan</button>
    <a href="{{ route('clients.index') }}" class="btn">Batal</a>
</div>
