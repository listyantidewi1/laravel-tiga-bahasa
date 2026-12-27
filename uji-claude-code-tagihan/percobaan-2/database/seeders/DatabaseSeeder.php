<?php

namespace Database\Seeders;

use App\Enums\InvoiceStatus;
use App\Models\Client;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Data contoh: dua guru les, masing-masing dengan klien dan tagihannya sendiri.
     * Login: guru@example.com / password  dan  guru2@example.com / password
     */
    public function run(): void
    {
        $guru = User::factory()->create([
            'name' => 'Bu Rina (Les Privat Matematika)',
            'email' => 'guru@example.com',
        ]);

        $this->seedTeacher($guru, [
            ['Ibu Sari Wulandari', 'sari.wulandari@example.com', '081234567801'],
            ['Bapak Agus Pratama', 'agus.pratama@example.com', '081234567802'],
            ['Ibu Dewi Lestari', 'dewi.lestari@example.com', '081234567803'],
            ['Bapak Budi Santoso', 'budi.santoso@example.com', null],
        ]);

        $guru2 = User::factory()->create([
            'name' => 'Pak Andi (Les Bahasa Inggris)',
            'email' => 'guru2@example.com',
        ]);

        $this->seedTeacher($guru2, [
            ['Ibu Maya Putri', 'maya.putri@example.com', '085712345601'],
            ['Bapak Hendra Gunawan', 'hendra.gunawan@example.com', '085712345602'],
        ]);
    }

    /**
     * @param  array<int, array{0: string, 1: string, 2: ?string}>  $clients
     */
    private function seedTeacher(User $user, array $clients): void
    {
        // [status, hari sejak tanggal tagihan, item...]
        $templates = [
            [InvoiceStatus::Paid, 45, [['Les privat (per sesi, 90 menit)', 8, 100000], ['Modul latihan soal', 1, 50000]]],
            [InvoiceStatus::Sent, 20, [['Les privat (per sesi, 90 menit)', 8, 100000]]],
            [InvoiceStatus::Draft, 2, [['Les privat (per sesi, 90 menit)', 4, 100000], ['Try out persiapan ujian', 1, 75000], ['Biaya transport', 4, 15000]]],
        ];

        foreach ($clients as $i => [$name, $email, $phone]) {
            $client = Client::factory()->for($user)->create([
                'name' => $name,
                'email' => $email,
                'phone' => $phone,
            ]);

            // Klien terakhir sengaja tanpa tagihan.
            if ($i === count($clients) - 1 && count($clients) > 2) {
                continue;
            }

            foreach (array_slice($templates, 0, 3 - ($i % 2)) as [$status, $daysAgo, $items]) {
                $issued = today()->subDays($daysAgo + $i);

                $invoice = $user->invoices()->create([
                    'client_id' => $client->id,
                    'issue_date' => $issued,
                    'due_date' => $issued->copy()->addDays(14),
                    'status' => $status,
                    'notes' => 'Pembayaran melalui transfer ke rekening BCA 1234567890 a.n. '.$user->name.'.',
                ]);
                $invoice->forceFill([
                    'sent_at' => $status === InvoiceStatus::Draft ? null : $issued->copy()->setTime(9, 0),
                    'paid_at' => $status === InvoiceStatus::Paid ? $issued->copy()->addDays(5)->setTime(10, 0) : null,
                ])->save();

                $invoice->items()->createMany(array_map(fn (array $item) => [
                    'description' => $item[0],
                    'quantity' => $item[1],
                    'unit_price' => $item[2],
                ], $items));
            }
        }
    }
}
