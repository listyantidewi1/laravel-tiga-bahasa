# Tugas kedua (Remotion) untuk satu peserta. Pakai: .\jalankan_remotion.ps1 -Peserta qwen35-4b -Model qwen3.5:4b -Mode lokal
# Mode: lokal (Ollama di laptop), claude (login Claude Code yang ada), openrouter (OPENROUTER_API_KEY)
param([Parameter(Mandatory)][string]$Peserta, [Parameter(Mandatory)][string]$Model, [int]$Konteks = 65536, [int]$BatasMenit = 45,
    [ValidateSet('lokal', 'claude', 'openrouter', 'anthropic')][string]$Mode = 'lokal', [string]$Awalan = 'R', [string]$BerkasPrompt = 'PROMPT_REMOTION.md',
    [double]$Modal = 0, [string]$Dasar = 'D:\Projects\uji-claude-gratis\remotion-dasar',
    [string]$Alat = 'Read,Edit,Write,Glob,Grep,Bash(npx remotion *),Bash(npm *),Bash(npx tsc *)')
$uji = Split-Path $PSScriptRoot -Parent
$logd = Join-Path $uji 'log'
$run = if ($Awalan -eq 'R') { "D:\Projects\uji-claude-gratis\remotion-$Peserta" } else { "D:\Projects\uji-claude-gratis\remotion-$Awalan-$Peserta" }
$base = $Dasar
$env:Path = "$env:LOCALAPPDATA\Programs\Ollama;$env:Path"
function Tulis($s) { "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $s" | Tee-Object -FilePath "$logd\$($Awalan)06_$Peserta`_jalan.txt" -Append }

# --- Langkah 5: salinan bersih + baseline git untuk diff
if (Test-Path $run) { Rename-Item $run "$run-lama-$(Get-Date -Format yyyyMMddHHmmss)" }
robocopy $base $run /E /NFL /NDL /NJH /NJS /NP | Out-Null
Push-Location $run
git init -q; git add -A; git -c user.name=uji -c user.email=uji@lokal commit -qm 'awal' | Out-Null
$awal = "remotion-dasar disalin (termasuk node_modules)"
Tulis "awal: $awal"

# --- server Ollama dengan konteks yang diminta (hanya mode lokal)
if ($Mode -eq 'lokal') {
    Get-Process 'ollama app', ollama -ErrorAction SilentlyContinue | Stop-Process -Force
    Start-Sleep 3
    $env:OLLAMA_MODELS = 'D:\ollama-models'
    $env:OLLAMA_CONTEXT_LENGTH = "$Konteks"
    Start-Process ollama -ArgumentList 'serve' -WindowStyle Hidden
    Start-Sleep 8
    Tulis "ollama serve dengan OLLAMA_CONTEXT_LENGTH=$Konteks"
}

# --- sampler sumber daya tiap 10 detik
$csv = "$logd\$($Awalan)06_$Peserta`_sumber.csv"
'waktu,gpu_util_persen,vram_terpakai_mib,ram_terpakai_mb,ollama_ps' | Out-File -Encoding utf8 $csv
$sampler = Start-Job -ArgumentList $csv -ScriptBlock {
    param($csv)
    while ($true) {
        $g = (nvidia-smi --query-gpu=utilization.gpu,memory.used --format=csv,noheader,nounits) -replace ' ', ''
        $os = Get-CimInstance Win32_OperatingSystem
        $ram = [math]::Round(($os.TotalVisibleMemorySize - $os.FreePhysicalMemory) / 1KB)
        $ps = ((ollama ps 2>$null | Select-Object -Skip 1) -join ' ' -replace '\s+', ' ' -replace ',', ';').Trim()
        "$(Get-Date -Format HH:mm:ss),$g,$ram,$ps" | Out-File -Append -Encoding utf8 $csv
        Start-Sleep 10
    }
}

# --- Langkah 6: Claude Code -> Ollama
# bersihkan variabel dari sesi pemanggil supaya sama seperti terminal biasa
Get-ChildItem Env: | Where-Object Name -match '^(CLAUDE|ANTHROPIC|MCP_)' | ForEach-Object { Remove-Item "Env:$($_.Name)" }
if ($Mode -eq 'lokal') {
    $env:ANTHROPIC_AUTH_TOKEN = 'ollama'; $env:ANTHROPIC_API_KEY = ''; $env:ANTHROPIC_BASE_URL = 'http://localhost:11434'
} elseif ($Mode -eq 'openrouter') {
    $k = [Environment]::GetEnvironmentVariable('OPENROUTER_API_KEY', 'Machine')
    if (-not $k) { $k = [Environment]::GetEnvironmentVariable('OPENROUTER_API_KEY', 'User') }
    if (-not $k) { Tulis 'BERHENTI: OPENROUTER_API_KEY belum disimpan'; exit 1 }
    Tulis "OPENROUTER_API_KEY ada, panjang $($k.Length) karakter"
    $env:ANTHROPIC_AUTH_TOKEN = $k; $env:ANTHROPIC_API_KEY = ''; $env:ANTHROPIC_BASE_URL = 'https://openrouter.ai/api'
    $pakai0 = (Invoke-RestMethod https://openrouter.ai/api/v1/key -Headers @{ Authorization = "Bearer $k" }).data.usage
    Tulis "pemakaian OpenRouter sebelum: $pakai0 USD"
}
if ($Mode -eq 'anthropic') {
    # kunci API organisasi Bu Dewi (kredit API), bukan login langganan
    $k = [Environment]::GetEnvironmentVariable('ANTHROPIC_API_KEY', 'User')
    if (-not $k) { $k = [Environment]::GetEnvironmentVariable('ANTHROPIC_API_KEY', 'Machine') }
    if (-not $k) { Tulis 'BERHENTI: ANTHROPIC_API_KEY belum disimpan'; exit 1 }
    Tulis "ANTHROPIC_API_KEY ada, panjang $($k.Length) karakter"
    $env:ANTHROPIC_API_KEY = $k
}
if ($Mode -notin 'claude', 'anthropic') {
    # tugas latar (judul, ringkasan) memakai model yang sama, bukan Haiku
    $env:ANTHROPIC_DEFAULT_HAIKU_MODEL = $Model; $env:ANTHROPIC_SMALL_FAST_MODEL = $Model
}
Tulis "mode: $Mode"
$prompt = Get-Content "$uji\$BerkasPrompt" -Raw -Encoding utf8
$jsonl = "$logd\$($Awalan)06_$Peserta.jsonl"
$err = "$logd\$($Awalan)06_$Peserta`_stderr.txt"
$argv = @('--model', $Model, '-p', $prompt, '--output-format', 'stream-json', '--verbose',
    '--allowedTools', $Alat)
if ($Mode -in 'claude', 'anthropic' -and $Modal -gt 0) { $argv += @('--max-budget-usd', "$Modal") }
if ($Modal -gt 0) { Tulis "modal: $Modal USD" }
$t0 = Get-Date
Tulis "mulai claude --model $Model"
$p = Start-Process 'C:\Users\ASUS\.local\bin\claude.exe' -ArgumentList ($argv | ForEach-Object { '"' + ($_ -replace '"', '\"') + '"' }) -NoNewWindow -PassThru -RedirectStandardOutput $jsonl -RedirectStandardError $err
$batas = $t0.AddMinutes($BatasMenit); $alasan = ''
while (-not $p.HasExited) {
    if ((Get-Date) -gt $batas) { $alasan = "TIDAK SELESAI: dihentikan setelah $BatasMenit menit"; break }
    if ($Mode -eq 'openrouter') {
        try {
            $pakai = (Invoke-RestMethod https://openrouter.ai/api/v1/key -Headers @{ Authorization = "Bearer $k" }).data.usage
            if ($Modal -gt 0) { if (($pakai - $pakai0) -ge ($Modal - 0.05)) { $alasan = "MODAL HABIS: pemakaian OpenRouter run ini $([math]::Round($pakai-$pakai0,3)) USD dari modal $Modal USD"; break } }
            elseif (($pakai - 97.605840408) -gt 1.9) { $alasan = "DIHENTIKAN: total biaya OpenRouter uji ini $([math]::Round($pakai-97.605840408,3)) USD mendekati batas 2 USD"; break }
        } catch {}
    }
    Start-Sleep 15
}
if ($alasan) { taskkill /PID $p.Id /T /F | Out-Null; Tulis $alasan } else { $p.WaitForExit(); Tulis "claude selesai, kode keluar $($p.ExitCode)" }
Tulis "waktu total: $([math]::Round(((Get-Date)-$t0).TotalMinutes,1)) menit"
if ($Mode -in 'openrouter', 'anthropic') {
    if ($Mode -eq 'openrouter') { Start-Sleep 30
    $pakai1 = (Invoke-RestMethod https://openrouter.ai/api/v1/key -Headers @{ Authorization = "Bearer $k" }).data.usage
    Tulis "pemakaian OpenRouter sesudah: $pakai1 USD (selisih $([math]::Round($pakai1-$pakai0,4)) USD)" }
    if ((Select-String -Path $jsonl, $err -SimpleMatch $k -Quiet)) { Tulis 'PERINGATAN: kunci muncul di log, log disensor'; foreach ($x in $jsonl, $err) { (Get-Content $x -Raw).Replace($k, '[DISENSOR]') | Set-Content -Encoding utf8 $x } }
}
Stop-Job $sampler; Remove-Job $sampler
Pop-Location


