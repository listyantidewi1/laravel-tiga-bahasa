<?php

namespace App\Http\Requests;

use App\Enums\InvoiceStatus;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class InvoiceRequest extends FormRequest
{
    /**
     * Ownership of an existing invoice is checked by the policy; the client must belong to the tutor (see rules).
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Drop item rows the user left completely empty, so the form can show spare rows.
     */
    protected function prepareForValidation(): void
    {
        $items = collect($this->input('items', []))
            ->filter(fn ($item): bool => is_array($item) && collect($item)->filter(fn ($value): bool => filled($value))->isNotEmpty())
            ->map(fn (array $item): array => [
                'name' => $item['name'] ?? null,
                'quantity' => $item['quantity'] ?? null,
                // Accept "150.000" or "150000" for rupiah amounts.
                'unit_price' => isset($item['unit_price']) ? str_replace(['.', ' ', 'Rp'], '', (string) $item['unit_price']) : null,
            ])
            ->values()
            ->all();

        $this->merge(['items' => $items]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'client_id' => [
                'required',
                'integer',
                Rule::exists('clients', 'id')->where('user_id', $this->user()->id),
            ],
            'due_date' => ['required', 'date'],
            'status' => ['required', Rule::enum(InvoiceStatus::class)],
            'notes' => ['nullable', 'string', 'max:2000'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.name' => ['required', 'string', 'max:255'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:10000'],
            'items.*.unit_price' => ['required', 'integer', 'min:0', 'max:1000000000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'client_id' => 'klien',
            'due_date' => 'tanggal jatuh tempo',
            'notes' => 'catatan',
            'items' => 'item',
            'items.*.name' => 'nama item',
            'items.*.quantity' => 'jumlah',
            'items.*.unit_price' => 'harga',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'items.required' => 'Tambahkan minimal satu item.',
            'items.min' => 'Tambahkan minimal satu item.',
        ];
    }
}
