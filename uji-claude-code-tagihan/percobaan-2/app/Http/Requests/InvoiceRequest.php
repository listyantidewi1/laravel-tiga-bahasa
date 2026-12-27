<?php

namespace App\Http\Requests;

use App\Enums\InvoiceStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class InvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Kepemilikan tagihan diperiksa di controller lewat InvoicePolicy.
        return true;
    }

    /**
     * Baris item yang dibiarkan kosong di formulir diabaikan.
     */
    protected function prepareForValidation(): void
    {
        $items = collect($this->input('items', []))
            ->filter(fn ($item) => is_array($item))
            ->map(fn (array $item) => [
                'description' => trim((string) ($item['description'] ?? '')),
                'quantity' => $this->cleanNumber($item['quantity'] ?? null),
                'unit_price' => $this->cleanNumber($item['unit_price'] ?? null),
            ])
            ->reject(fn (array $item) => $item['description'] === ''
                && $item['quantity'] === ''
                && $item['unit_price'] === '')
            ->values()
            ->all();

        $this->merge(['items' => $items]);
    }

    public function rules(): array
    {
        return [
            'client_id' => [
                'required',
                'integer',
                // Klien harus milik guru yang sedang login.
                Rule::exists('clients', 'id')->where('user_id', $this->user()->id),
            ],
            'issue_date' => ['required', 'date'],
            'due_date' => ['required', 'date', 'after_or_equal:issue_date'],
            'status' => ['required', Rule::enum(InvoiceStatus::class)],
            'notes' => ['nullable', 'string', 'max:2000'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.description' => ['required', 'string', 'max:255'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:100000'],
            'items.*.unit_price' => ['required', 'integer', 'min:0', 'max:1000000000'],
        ];
    }

    public function attributes(): array
    {
        return [
            'client_id' => 'klien',
            'issue_date' => 'tanggal tagihan',
            'due_date' => 'tanggal jatuh tempo',
            'status' => 'status',
            'notes' => 'catatan',
            'items' => 'item',
            'items.*.description' => 'nama item',
            'items.*.quantity' => 'jumlah',
            'items.*.unit_price' => 'harga',
        ];
    }

    public function messages(): array
    {
        return [
            'items.required' => 'Isi minimal satu item tagihan.',
            'items.min' => 'Isi minimal satu item tagihan.',
        ];
    }

    /**
     * "Rp 150.000" atau "150.000" menjadi "150000". Nilai lain dibiarkan
     * agar tetap ditolak oleh validasi.
     */
    private function cleanNumber(mixed $value): string
    {
        $value = trim((string) $value);
        $stripped = preg_replace('/^rp\.?\s*/i', '', $value);

        if (preg_match('/^\d{1,3}(\.\d{3})+$/', $stripped)) {
            return str_replace('.', '', $stripped);
        }

        return $stripped;
    }
}
