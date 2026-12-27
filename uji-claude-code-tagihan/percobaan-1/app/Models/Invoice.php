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
use Illuminate\Support\Facades\DB;

#[Fillable(['client_id', 'due_date', 'status', 'notes'])]
class Invoice extends Model
{
    /** @use HasFactory<InvoiceFactory> */
    use HasFactory;

    /**
     * Give every new invoice the next number in its tutor's own sequence.
     */
    protected static function booted(): void
    {
        static::creating(function (Invoice $invoice): void {
            $invoice->sequence ??= static::nextSequenceFor($invoice->user_id);
        });
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<Client, $this>
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    /**
     * @return HasMany<InvoiceItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(InvoiceItem::class);
    }

    /**
     * Add `items_count` and `items_total` columns computed in SQL, so list pages avoid N+1 queries.
     *
     * @param  Builder<Invoice>  $query
     */
    public function scopeWithTotals(Builder $query): void
    {
        $query->withCount('items')
            ->withSum('items as items_total', DB::raw('quantity * unit_price'));
    }

    /**
     * Next per-tutor sequence number for a new invoice.
     */
    public static function nextSequenceFor(int $userId): int
    {
        return (int) static::query()->where('user_id', $userId)->max('sequence') + 1;
    }

    /**
     * Human readable invoice number, e.g. INV-0007.
     *
     * @return Attribute<string, never>
     */
    protected function number(): Attribute
    {
        return Attribute::get(fn (): string => 'INV-'.str_pad((string) $this->sequence, 4, '0', STR_PAD_LEFT));
    }

    /**
     * Invoice total in rupiah. Uses the SQL aggregate when it was loaded via withTotals().
     *
     * @return Attribute<int, never>
     */
    protected function total(): Attribute
    {
        return Attribute::get(function (): int {
            if (array_key_exists('items_total', $this->attributes)) {
                return (int) $this->attributes['items_total'];
            }

            return (int) $this->items->sum(fn (InvoiceItem $item): int => $item->subtotal());
        });
    }

    /**
     * Whether the due date has passed while the invoice is still unpaid.
     */
    public function isOverdue(): bool
    {
        return in_array($this->status, [InvoiceStatus::Draft, InvoiceStatus::Sent], true)
            && $this->due_date->endOfDay()->isPast();
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'due_date' => 'date',
            'sent_at' => 'datetime',
            'status' => InvoiceStatus::class,
            'sequence' => 'integer',
        ];
    }
}
