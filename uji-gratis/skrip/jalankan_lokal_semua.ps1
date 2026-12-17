# Rangkaian peserta lokal: (kecepatan bila belum) -> peserta -> nilai. Aman diulang: peserta yang sudah punya 07_*.md dilewati.
$s = $PSScriptRoot
$logd = Join-Path (Split-Path $s -Parent) 'log'
$daftar = @(
    @{ P = 'qwen35-4b'; M = 'qwen3.5:4b' },
    @{ P = 'qwen35-9b'; M = 'qwen3.5:9b' },
    @{ P = 'nemotron35-30b'; M = 'nemotron-3.5-lightning:30b-a3b' }
)
foreach ($d in $daftar) {
    if (Test-Path "$logd\07_$($d.P).md") { continue }
    # server dengan konteks 64K untuk ukur kecepatan
    Get-Process 'ollama app', ollama -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep 3
    $env:OLLAMA_MODELS = 'D:\ollama-models'; $env:OLLAMA_CONTEXT_LENGTH = '65536'
    Start-Process "$env:LOCALAPPDATA\Programs\Ollama\ollama.exe" -ArgumentList serve -WindowStyle Hidden; Start-Sleep 6
    $nama = $d.M -replace '[:/]', '_'
    $k = "$logd\04_kecepatan_$nama.txt"
    if (-not ((Test-Path $k) -and (Select-String -Path $k -Pattern '=== RINGKAS' -Quiet))) {
        & "$s\ukur_kecepatan.ps1" $d.M | Out-Null
    }
    & "$env:LOCALAPPDATA\Programs\Ollama\ollama.exe" stop $d.M 2>$null
    & "$s\jalankan_peserta.ps1" -Peserta $d.P -Model $d.M -Mode lokal
    # pastikan model dibongkar sebelum menilai/peserta berikutnya
    & "$env:LOCALAPPDATA\Programs\Ollama\ollama.exe" stop $d.M 2>$null
    & "$s\nilai_peserta.ps1" -Peserta $d.P 2>$null | Out-Null
    "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] SELESAI $($d.P)" | Out-File -Append -Encoding utf8 "$logd\06_$($d.P)_jalan.txt"
}
