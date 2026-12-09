# Pakai: .\tarik_model.ps1 qwen3.5:4b   (ollama pull melanjutkan unduhan yang terputus)
param([Parameter(Mandatory)][string]$Model)
$env:OLLAMA_MODELS = 'D:\ollama-models'
$env:Path = "$env:LOCALAPPDATA\Programs\Ollama;$env:Path"
$log = Join-Path $PSScriptRoot '..\log\03_unduh.txt'
function Tulis($s) { "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $s" | Out-File -Append -Encoding utf8 $log }
$t0 = Get-Date
Tulis "mulai pull $Model"
for ($i = 1; $i -le 300; $i++) {
    ollama pull $Model *> $null
    if ($LASTEXITCODE -eq 0) { break }
    Tulis "pull $Model gagal (kode $LASTEXITCODE), ulang ke-$i dalam 30 detik"
    Start-Sleep 30
}
$info = (ollama list | Select-String ([regex]::Escape($Model))) -join ' '
Tulis "selesai pull $Model dalam $([math]::Round(((Get-Date)-$t0).TotalMinutes)) menit: $info"
