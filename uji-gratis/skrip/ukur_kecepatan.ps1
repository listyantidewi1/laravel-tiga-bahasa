# Langkah 4: kecepatan dasar. Pakai: .\ukur_kecepatan.ps1 qwen3.5:4b
# Server Ollama diharapkan sudah jalan dengan OLLAMA_CONTEXT_LENGTH=65536 (sama dengan Langkah 6).
param([Parameter(Mandatory)][string]$Model, [int]$Ulang = 3)
$env:Path = "$env:LOCALAPPDATA\Programs\Ollama;$env:Path"
$nama = $Model -replace '[:/]', '_'
$out = Join-Path $PSScriptRoot "..\log\04_kecepatan_$nama.txt"
$prompt = 'Tulis fungsi PHP yang membalik string, beserta satu contoh pemakaian.'
"=== $Model, $(Get-Date -Format o), OLLAMA_CONTEXT_LENGTH server=65536" | Out-File -Encoding utf8 $out
ollama stop $Model 2>$null | Out-Null
for ($i = 1; $i -le $Ulang; $i++) {
    "`n##### Percobaan $i" | Out-File -Append -Encoding utf8 $out
    $job = Start-Job -ArgumentList $Model, $prompt, $env:Path -ScriptBlock { param($m, $p, $path) $env:Path = $path; ollama run $m --verbose $p 2>&1 | Out-String }
    Start-Sleep 12
    "--- ollama ps (detik ke-12)" | Out-File -Append -Encoding utf8 $out
    ollama ps | Out-File -Append -Encoding utf8 $out
    "--- nvidia-smi" | Out-File -Append -Encoding utf8 $out
    nvidia-smi --query-gpu=utilization.gpu,memory.used,memory.total --format=csv | Out-File -Append -Encoding utf8 $out
    $os = Get-CimInstance Win32_OperatingSystem
    "RAM terpakai: $([math]::Round(($os.TotalVisibleMemorySize - $os.FreePhysicalMemory)/1MB,2)) GB" | Out-File -Append -Encoding utf8 $out
    $hasil = Receive-Job $job -Wait -AutoRemoveJob
    "--- keluaran" | Out-File -Append -Encoding utf8 $out
    ($hasil -replace '\x1b\[[0-9;?]*[a-zA-Z]', '' -replace '[\u2800-\u28FF]', '') | Out-File -Append -Encoding utf8 $out
}
# kumpulkan dulu, baru tulis (menulis sambil membaca berkas yang sama membuat berkas membengkak tanpa henti)
$ringkas = @(Select-String -Path $out -Pattern 'Percobaan|CPU/GPU|MiB,|load duration|prompt eval rate|^\s*eval rate|total duration|eval count' | ForEach-Object { $_.Line.Trim() })
Add-Content -Encoding utf8 $out ("`n=== RINGKAS`n" + ($ringkas -join "`n"))
Get-Content $out -Tail 16
