<?php

namespace Tests\Unit;

use App\Enums\InvoiceStatus;
use PHPUnit\Framework\TestCase;

class InvoiceStatusTest extends TestCase
{
    public function test_every_status_has_an_indonesian_label(): void
    {
        $this->assertSame([
            'draft' => 'Draf',
            'sent' => 'Terkirim',
            'paid' => 'Lunas',
            'cancelled' => 'Dibatalkan',
        ], InvoiceStatus::options());
    }
}
