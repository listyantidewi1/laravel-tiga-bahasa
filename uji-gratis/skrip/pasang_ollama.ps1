# Unduh (bisa dilanjutkan), verifikasi, dan pasang Ollama. Idempoten.
$ErrorActionPreference = 'Continue'
$log = Join-Path $PSScriptRoot '..\log\02_ollama.txt'
function Tulis($s) { "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $s" | Tee-Object -FilePath $log -Append }

[Environment]::SetEnvironmentVariable('OLLAMA_MODELS', 'D:\ollama-models', 'User')
$env:OLLAMA_MODELS = 'D:\ollama-models'
New-Item -ItemType Directory -Force D:\ollama-models, D:\ollama-installer | Out-Null
Tulis "OLLAMA_MODELS=D:\ollama-models (variabel lingkungan pengguna)"

$exe = 'D:\ollama-installer\OllamaSetup.exe'
$target = 2027628024
if (-not (Get-Command ollama -ErrorAction SilentlyContinue) -and -not (Test-Path "$env:LOCALAPPDATA\Programs\Ollama\ollama.exe")) {
    $t0 = Get-Date
    for ($i = 1; $i -le 500; $i++) {
        $now = if (Test-Path $exe) { (Get-Item $exe).Length } else { 0 }
        if ($now -ge $target) { break }
        Tulis "unduh installer percobaan $i, sudah $([math]::Round($now/1MB)) MB"
        curl.exe -L -C - --retry 5 --retry-delay 10 --speed-limit 1000 --speed-time 120 -s -o $exe https://ollama.com/download/OllamaSetup.exe
        Start-Sleep 5
    }
    $len = (Get-Item $exe).Length
    Tulis "installer selesai: $len byte dalam $([math]::Round(((Get-Date)-$t0).TotalMinutes)) menit"
    $sig = Get-AuthenticodeSignature $exe
    Tulis "tanda tangan: $($sig.Status) / $($sig.SignerCertificate.Subject)"
    if ($sig.Status -ne 'Valid') { Tulis 'BERHENTI: tanda tangan tidak valid'; exit 1 }
    Start-Process $exe -ArgumentList '/VERYSILENT', '/NORESTART', '/SUPPRESSMSGBOXES' -Wait
    Tulis 'installer dijalankan'
}
$env:Path = [Environment]::GetEnvironmentVariable('Path', 'User') + ';' + [Environment]::GetEnvironmentVariable('Path', 'Machine')
# pastikan server memakai OLLAMA_MODELS yang baru
Get-Process 'ollama app', ollama -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep 3
Start-Process ollama -ArgumentList 'serve' -WindowStyle Hidden
Start-Sleep 8
Tulis "ollama --version: $(ollama --version 2>&1)"
