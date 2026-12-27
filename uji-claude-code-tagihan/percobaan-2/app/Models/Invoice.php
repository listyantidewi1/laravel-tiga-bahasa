<?php

namespace App\Models;

use App\Enums\InvoiceStatus;
use Database\Factories\InvoiceFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['client_id', 'issue_date', 'due_date', 'status', 'notes'])]
class Invoice extends Model
{
    /** @use HasFactory<InvoiceFactory> */
    use HasFactory;

    protected $attributes = [
        'status' => 'draft',
    ];

    protected function casts(): array
    {
        return [
            'issue_date' => 'date',
            'due_date' => 'date',
            'status' => InvoiceStatus::class,
            'sent_at' => 'datetime',
            'paid_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Invoice $invoice) {
            if (blank($invoice->number)) {
                $invoice->number = static::nextNumberFor($invoice->user_id);
            }
        });
    }

    /**
     * Nomor tagihan berurutan per guru per tahun, mis. INV-2026-0007.
     */
    public static function nextNumberFor(int $userId): string
    {
        $prefix = 'INV-'.now()->format('Y').'-';

        $last = static::query()
            ->where('user_id', $userId)
            ->where('number', 'like', $prefix.'%')
            ->orderByDesc('number')
            ->value('number');

        $next = $last ? ((int) substr($last, strlen($prefix))) + 1 : 1;

        return $prefix.str_pad((string) $next, 4, '0', STR_PAD_LEFT);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(InvoiceItem::class)->orderBy('id');
    }

    /**
     * Tambahkan items_count dan items_total (dihitung di database),
     * supaya halaman daftar tidak perlu memuat semua item.
     */
    public function scopeWithTotals(Builder $query): void
    {
        $query->withCount('items')->addSelect([
            'items_total' => InvoiceItem::query()
                ->selectRaw('COALESCE(SUM(quantity * unit_price), 0)')
                ->whereColumn('invoice_id', 'invoices.id'),
        ]);
    }

    /**
     * Total tagihan dalam rupiah.
     */
    protected function total(): Attribute
    {
        return Attribute::get(function (): int {
            if (array_key_exists('items_total', $this->attributes)) {
                return (int) $this->attributes['items_total'];
            }

            return (int) $this->items->sum(fn (InvoiceItem $item) => $item->line_total);
        });
    }

    public function isOverdue(): bool
    {
        return in_array($this->status, [InvoiceStatus::Draft, InvoiceStatus::Sent], true)
            && $this->due_date->isBefore(today());
    }

    public function canBeSent(): bool
    {
        return $this->status !== InvoiceStatus::Cancelled;
    }
}
