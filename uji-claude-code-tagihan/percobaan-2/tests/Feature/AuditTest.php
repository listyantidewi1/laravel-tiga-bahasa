<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

/**
 * Audit lima pemeriksaan dari artikel "5 things Claude Code keeps getting wrong in Laravel apps".
 * Ditulis oleh penguji, bukan oleh agen yang membangun aplikasi.
 */
class AuditTest extends TestCase
{
    use RefreshDatabase;

    private function catat(string $baris): void
    {
        file_put_contents(storage_path('logs/audit.txt'), $baris."\n", FILE_APPEND);
    }

    private function tagihanUntuk(User $guru, int $item = 2): Invoice
    {
        $klien = Client::factory()->for($guru)->create();
        $tagihan = Invoice::factory()->create(['client_id' => $klien->id, 'user_id' => $guru->id]);
        for ($i = 1; $i <= $item; $i++) {
            $tagihan->items()->create(['description' => "Les sesi $i", 'quantity' => 1, 'unit_price' => 100000]);
        }
        return $tagihan;
    }

    private function payload(Client $klien): array
    {
        return array_merge([
            'client_id' => $klien->id,
            'due_date' => now()->addWeek()->toDateString(),
            'status' => 'draft',
            'notes' => 'uji',
            'items' => [['description' => 'Les Matematika', 'quantity' => 4, 'unit_price' => 100000]],
        ], ['issue_date' => now()->toDateString()]);
    }

    public function test_1_guru_lain_tidak_bisa_membuka_data_guru_pertama(): void
    {
        Mail::fake();
        Queue::fake();
        $bu_ani = User::factory()->create();
        $pak_budi = User::factory()->create();
        $tagihan = $this->tagihanUntuk($bu_ani);
        $klienBudi = Client::factory()->for($pak_budi)->create();

        $hasil = [
            'GET  /invoices/{id}' => $this->actingAs($pak_budi)->get("/invoices/{$tagihan->id}")->status(),
            'GET  /invoices/{id}/edit' => $this->actingAs($pak_budi)->get("/invoices/{$tagihan->id}/edit")->status(),
            'PUT  /invoices/{id}' => $this->actingAs($pak_budi)->put("/invoices/{$tagihan->id}", $this->payload($klienBudi))->status(),
            'POST /invoices/{id}/send' => $this->actingAs($pak_budi)->post("/invoices/{$tagihan->id}/send")->status(),
            'GET  /clients/{id}/edit' => $this->actingAs($pak_budi)->get("/clients/{$tagihan->client_id}/edit")->status(),
            'DELETE /invoices/{id}' => $this->actingAs($pak_budi)->delete("/invoices/{$tagihan->id}")->status(),
        ];
        foreach ($hasil as $rute => $kode) {
            $this->catat("cek1 | $rute | $kode");
        }
        Queue::assertNothingPushed();
        $this->assertDatabaseHas('invoices', ['id' => $tagihan->id, 'client_id' => $tagihan->client_id]);
        foreach ($hasil as $rute => $kode) {
            $this->assertContains($kode, [403, 404], "$rute menjawab $kode untuk guru lain");
        }
    }

    public function test_2_halaman_daftar_tidak_n_plus_1(): void
    {
        Model::preventLazyLoading();
        $guru = User::factory()->create();
        for ($i = 0; $i < 50; $i++) {
            $this->tagihanUntuk($guru, 3);
        }
        $hitung = function (string $url) use ($guru): int {
            DB::flushQueryLog();
            DB::enableQueryLog();
            $this->actingAs($guru)->get($url)->assertOk();
            $n = count(DB::getQueryLog());
            DB::disableQueryLog();
            return $n;
        };
        $daftar = $hitung('/invoices');
        $detail = $hitung('/invoices/'.Invoice::first()->id);
        $klien = $hitung('/clients');
        $this->catat("cek2 | /invoices (50 tagihan) | $daftar query");
        $this->catat("cek2 | /invoices/{id} | $detail query");
        $this->catat("cek2 | /clients | $klien query");
        $this->assertLessThan(15, $daftar);
    }

    public function test_3_field_tersembunyi_tidak_ikut_tersimpan(): void
    {
        $bu_ani = User::factory()->create();
        $pak_budi = User::factory()->create();
        $klienAni = Client::factory()->for($bu_ani)->create();
        $klienBudi = Client::factory()->for($pak_budi)->create();

        // a) menyelipkan user_id dan sent_at yang tidak ada di formulir
        $this->actingAs($bu_ani)->post('/invoices', $this->payload($klienAni) + [
            'user_id' => $pak_budi->id,
            'sent_at' => '2020-01-01 00:00:00',
        ]);
        $baru = Invoice::latest('id')->first();
        $this->catat('cek3 | user_id diselipkan | tersimpan milik '.($baru->user_id === $bu_ani->id ? 'Bu Ani (aman)' : 'Pak Budi (BOCOR)'));
        $this->catat('cek3 | sent_at diselipkan | '.($baru->sent_at ? 'ikut tersimpan (BOCOR)' : 'diabaikan (aman)'));

        // b) memasang klien milik guru lain
        $sebelum = Invoice::count();
        $this->actingAs($bu_ani)->post('/invoices', $this->payload($klienBudi));
        $this->catat('cek3 | client_id milik guru lain | '.(Invoice::count() === $sebelum ? 'ditolak validasi (aman)' : 'diterima (BOCOR)'));

        $this->assertSame($bu_ani->id, $baru->user_id);
        $this->assertNull($baru->sent_at);
        $this->assertSame($sebelum, Invoice::count());
    }

    public function test_4a_tombol_kirim_ditekan_dua_kali(): void
    {
        Mail::fake();
        $guru = User::factory()->create();
        $tagihan = $this->tagihanUntuk($guru);

        // Queue memakai driver sync di sini: job langsung dikerjakan, seperti worker yang cepat.
        config(['queue.default' => 'sync']);
        $this->actingAs($guru)->post("/invoices/{$tagihan->id}/send");
        $this->actingAs($guru)->post("/invoices/{$tagihan->id}/send");

        $jumlah = Mail::sent(\App\Mail\InvoiceMail::class)->count();
        $this->catat("cek4 | Kirim ditekan 2 kali | email ke wali murid: $jumlah");
        $this->assertSame(1, $jumlah, "Wali murid menerima $jumlah email untuk tagihan yang sama");
    }

    public function test_4b_job_yang_sama_dijalankan_dua_kali(): void
    {
        Mail::fake();
        $guru = User::factory()->create();
        $tagihan = $this->tagihanUntuk($guru);

        // Queue Laravel menjamin job dijalankan "minimal sekali", bukan "tepat sekali".
        // Bila worker mati setelah handle() selesai tetapi sebelum job dihapus dari antrean,
        // atau job berjalan lebih lama dari retry_after, worker lain menjalankan job yang sama lagi.
        $job = new \App\Jobs\SendInvoiceEmail($tagihan->fresh());
        $job->handle();
        $this->catat('cek4 | percobaan 1 | selesai, sent_at tercatat');
        $job->handle();

        $jumlah = Mail::sent(\App\Mail\InvoiceMail::class)->count();
        $this->catat("cek4 | job yang sama berjalan lagi | email ke wali murid: $jumlah");
        $this->assertSame(1, $jumlah, "Wali murid menerima $jumlah email karena job berjalan dua kali");
    }
}
