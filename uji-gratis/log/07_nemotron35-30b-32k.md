# Peserta: nemotron35-30b-32k

- Model (dari init): `nemotron-3.5-lightning:30b-a3b`
- Log jalan:
```
[2026-12-10 02:24:39] test awal: {"tool":"pest","result":"passed","tests":2,"passed":2,"assertions":2,"duration_ms":3878}
[2026-12-10 02:24:50] ollama serve dengan OLLAMA_CONTEXT_LENGTH=32768
[2026-12-10 02:24:51] mode: lokal
[2026-12-10 02:24:51] mulai claude --model nemotron-3.5-lightning:30b-a3b
[2026-12-10 02:29:11] claude selesai, kode keluar 
[2026-12-10 02:29:11] waktu total: 4.3 menit
```

## php artisan test (dijalankan ulang setelah peserta selesai)
```
{"tool":"pest","result":"passed","tests":2,"passed":2,"assertions":2,"duration_ms":191}
```

## Perubahan terhadap salinan awal (git diff --stat)
```

```
Test bawaan yang diubah/dihapus: tidak ada

## Dari jsonl
- Pesan asisten: 1; pemanggilan tool: 0; tool_result error: 0; baris JSON rusak: 0
- Per tool: 
- Result: subtype=success, is_error=True, num_turns=1, duration_ms=256493, total_cost_usd=0
- Token: input=0, output=0, cache_read=0, cache_creation=0
- Model usage: {}

## Contoh error tool


## Pesan akhir model
API Error: 500 llama-server reported out-of-memory during startup: ggml_backend_cpu_buffer_type_alloc_buffer: failed to allocate buffer of size 1117519872
ggml_backend_buft_alloc_buffer_n_default: failed to allocate CUDA_Host buffer of size 1117519872
error loading model: unable to allocate CUDA_Host buffer. This is a server-side issue, usually temporary — try again in a moment. If it persists, check your inference gateway (localhost:11434).

## Tinjauan manual (Claude, laptop)
- GAGAL DIMUAT juga pada konteks 32K (4,3 menit): "API Error: 500 llama-server reported out-of-memory during startup ... failed to allocate CUDA_Host buffer of size 1117519872". Buffer yang gagal sama besar (±1,04 GiB), jadi masalahnya bobot model 25 GB, bukan ukuran konteks.
- Tidak ada pemanggilan tool; proyek tidak berubah. RAM puncak 11.478 MB, VRAM puncak 1.307 MiB (model tidak pernah termuat).
- Perbandingan langsung: bobot yang sama (nvidia/nemotron-3.5-lightning:free) di OpenRouter menyelesaikan tugas dalam 21 menit dengan 15 test lulus, biaya 0 USD.
