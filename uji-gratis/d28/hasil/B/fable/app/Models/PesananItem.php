<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PesananItem extends Model
{
    protected $fillable = ['pesanan_id', 'menu_id', 'jumlah', 'harga_satuan'];

    protected $casts = [
        'jumlah' => 'integer',
        'harga_satuan' => 'integer',
    ];

    public function menu(): BelongsTo
    {
        return $this->belongsTo(Menu::class)->withTrashed();
    }
}
