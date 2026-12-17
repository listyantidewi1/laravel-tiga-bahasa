# Tugas kedua (Remotion) untuk semua peserta, berurutan. Aman diulang: peserta yang sudah punya R07_*.md dilewati.
$s = $PSScriptRoot
$logd = Join-Path (Split-Path $s -Parent) 'log'
$daftar = @(
    @{ P = 'claude'; M = 'opus'; Mode = 'claude' },
    @{ P = 'haiku'; M = 'haiku'; Mode = 'claude' },
    @{ P = 'openrouter-murah'; M = 'z-ai/glm-5.3-flash'; Mode = 'openrouter' },
    @{ P = 'openrouter-gratis'; M = 'nvidia/nemotron-3.5-lightning:free'; Mode = 'openrouter' },
    @{ P = 'qwen35-4b'; M = 'qwen3.5:4b'; Mode = 'lokal' },
    @{ P = 'qwen35-9b'; M = 'qwen3.5:9b'; Mode = 'lokal' },
    @{ P = 'nemotron35-30b'; M = 'nemotron-3.5-lightning:30b-a3b'; Mode = 'lokal'; K = 32768 }
)
foreach ($d in $daftar) {
    if (Test-Path "$logd\R07_$($d.P).md") { continue }
    $k = if ($d.K) { $d.K } else { 65536 }
    & "$s\jalankan_remotion.ps1" -Peserta $d.P -Model $d.M -Mode $d.Mode -Konteks $k
    if ($d.Mode -eq 'lokal') { & "$env:LOCALAPPDATA\Programs\Ollama\ollama.exe" stop $d.M 2>$null }
    & "$s\nilai_remotion.ps1" -Peserta $d.P 2>$null | Out-Null
    "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] SELESAI $($d.P)" | Out-File -Append -Encoding utf8 "$logd\R06_$($d.P)_jalan.txt"
}
