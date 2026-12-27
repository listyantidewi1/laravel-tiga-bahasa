<?php

namespace Database\Seeders;

use App\Enums\InvoiceStatus;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed two demo tutors, each with their own clients and invoices.
     * Login: guru1@example.com / password and guru2@example.com / password.
     */
    public function run(): void
    {
        $ani = User::factory()->create(['name' => 'Bu Ani', 'email' => 'guru1@example.com']);
        $budi = User::factory()->create(['name' => 'Pak Budi', 'email' => 'guru2@example.com']);

        $rina = Client::factory()->for($ani)->create(['name' => 'Ibu Rina (wali Dimas)', 'email' => 'rina@example.com', 'phone' => '0812-3456-7801']);
        $hendra = Client::factory()->for($ani)->create(['name' => 'Bapak Hendra (wali Salsa)', 'email' => 'hendra@example.com', 'phone' => '0813-2222-3344']);
        $wati = Client::factory()->for($ani)->create(['name' => 'Ibu Wati (wali Raka & Raisa)', 'email' => 'wati@example.com', 'phone' => null]);

        $this->invoice($rina, InvoiceStatus::Paid, now()->subWeeks(3), [
            ['Les Matematika kelas 7 (4 pertemuan)', 4, 100000],
            ['Modul latihan soal', 1, 35000],
        ], sentDaysAgo: 30);
        $this->invoice($rina, InvoiceStatus::Sent, now()->addWeek(), [
            ['Les Matematika kelas 7 (4 pertemuan)', 4, 100000],
        ], sentDaysAgo: 3);
        $this->invoice($hendra, InvoiceStatus::Sent, now()->subDays(5), [
            ['Les Bahasa Inggris (8 pertemuan)', 8, 75000],
            ['Try out persiapan ujian', 1, 50000],
        ], sentDaysAgo: 20);
        $this->invoice($wati, InvoiceStatus::Draft, now()->addWeeks(2), [
            ['Les Calistung Raka (4 pertemuan)', 4, 60000],
            ['Les Calistung Raisa (4 pertemuan)', 4, 60000],
            ['Buku latihan menulis', 2, 25000],
        ]);

        $sari = Client::factory()->for($budi)->create(['name' => 'Ibu Sari (wali Nadia)', 'email' => 'sari@example.com', 'phone' => '0857-1111-2222']);
        $this->invoice($sari, InvoiceStatus::Draft, now()->addDays(10), [
            ['Les Piano (4 pertemuan)', 4, 150000],
        ]);
        Invoice::factory()->for(Client::factory()->for($budi))->for($budi)->sent()->withItems(3)->create();
    }

    /**
     * @param  array<int, array{0: string, 1: int, 2: int}>  $items  [name, quantity, unit price]
     */
    private function invoice(Client $client, InvoiceStatus $status, \DateTimeInterface $dueDate, array $items, ?int $sentDaysAgo = null): Invoice
    {
        $invoice = Invoice::factory()->for($client)->for($client->user)->create([
            'status' => $status,
            'due_date' => $dueDate,
            'sent_at' => $sentDaysAgo ? now()->subDays($sentDaysAgo) : null,
            'notes' => 'Pembayaran bisa transfer ke BCA 1234567890 a.n. '.$client->user->name.'.',
        ]);

        foreach ($items as [$name, $quantity, $unitPrice]) {
            $invoice->items()->create(['name' => $name, 'quantity' => $quantity, 'unit_price' => $unitPrice]);
        }

        return $invoice;
    }
}
