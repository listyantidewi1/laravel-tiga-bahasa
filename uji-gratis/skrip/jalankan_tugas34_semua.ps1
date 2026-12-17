# Tugas 3 (W: kartun lucu "What If", PROMPT_REMOTION_2.md) dan tugas 4 (M: animasi informatif "Muat", PROMPT_REMOTION_2B.md).
# Peserta cloud dulu untuk kedua tugas, lalu peserta lokal. Aman diulang: peserta yang sudah punya W07_/M07_ dilewati.
$s = $PSScriptRoot
$logd = Join-Path (Split-Path $s -Parent) 'log'
$tugas = @{
    W = @{ Prompt = 'PROMPT_REMOTION_2.md'; Video = 'whatif.mp4' }
    M = @{ Prompt = 'PROMPT_REMOTION_2B.md'; Video = 'muat.mp4' }
}
$cloud = @(
    @{ P = 'claude'; M = 'opus'; Mode = 'claude' },
    @{ P = 'haiku'; M = 'haiku'; Mode = 'claude' },
    @{ P = 'openrouter-murah'; M = 'z-ai/glm-5.3-flash'; Mode = 'openrouter' },
    @{ P = 'openrouter-gratis'; M = 'nvidia/nemotron-3.5-lightning:free'; Mode = 'openrouter' }
)
$lokal = @(
    @{ P = 'qwen35-4b'; M = 'qwen3.5:4b'; Mode = 'lokal' },
    @{ P = 'qwen35-9b'; M = 'qwen3.5:9b'; Mode = 'lokal' },
    @{ P = 'nemotron35-30b'; M = 'nemotron-3.5-lightning:30b-a3b'; Mode = 'lokal'; K = 32768 }
)
$urutan = @()
foreach ($grup in @($cloud, $lokal)) { foreach ($a in 'W', 'M') { foreach ($d in $grup) { $urutan += @{ A = $a; D = $d } } } }
foreach ($u in $urutan) {
    $a = $u.A; $d = $u.D
    if (Test-Path "$logd\$($a)07_$($d.P).md") { continue }
    $k = if ($d.K) { $d.K } else { 65536 }
    & "$s\jalankan_remotion.ps1" -Peserta $d.P -Model $d.M -Mode $d.Mode -Konteks $k -Awalan $a -BerkasPrompt $tugas[$a].Prompt
    if ($d.Mode -eq 'lokal') { & "$env:LOCALAPPDATA\Programs\Ollama\ollama.exe" stop $d.M 2>$null }
    & "$s\nilai_remotion.ps1" -Peserta $d.P -Awalan $a -Video $tugas[$a].Video -Detik @('2', '5', '9', '13.5') 2>$null | Out-Null
    "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] SELESAI $a $($d.P)" | Out-File -Append -Encoding utf8 "$logd\$($a)06_$($d.P)_jalan.txt"
}
