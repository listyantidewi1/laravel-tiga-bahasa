# Uji D32: Claude Opus 5.6 vs Opus 5.5 (Claude Code, login langganan) vs Gemini Helium (Antigravity CLI, login langganan).
# Pakai (PowerShell, dari folder ini):  .\jalankan_d32.ps1 -Tugas G -Peserta opus56
#   -Tugas G = baca grafik dan denah, A = film animasi 3D "Maling Tempe".  Peserta: opus56 | opus55 | helium
#   -Periksa = hanya tampilkan perintahnya, tanpa menjalankan.
# Aman diulang: peserta yang sudah punya log\D32_<Tugas>_<Peserta>_jalan.txt berisi "SELESAI" dilewati.
param([Parameter(Mandatory)][ValidateSet('G', 'A')][string]$Tugas,
      [Parameter(Mandatory)][ValidateSet('opus56', 'opus55', 'helium')][string]$Peserta,
      [int]$BatasMenit = 45, [string]$Effort = 'high', [switch]$Periksa)
$ErrorActionPreference = 'Continue'
$d32 = $PSScriptRoot
$uji = Split-Path $d32 -Parent
$logd = Join-Path $uji 'log'
New-Item -ItemType Directory -Force $logd | Out-Null
$akar = 'D:\Projects\uji-d32'
$nama = if ($Tugas -eq 'G') { 'grafik-dasar' } else { 'animasi-dasar' }
$dasar = "$akar\$nama"
$prompt = Get-Content "$d32\$(if ($Tugas -eq 'G') { 'PROMPT_GRAFIK.md' } else { 'PROMPT_ANIMASI.md' })" -Raw -Encoding utf8
$run = "$akar\run\$Tugas-$Peserta"
$awalan = "$logd\D32_$($Tugas)_$Peserta"
$jalan = "$($awalan)_jalan.txt"; $jsonl = "$awalan.jsonl"; $err = "$($awalan)_stderr.txt"
$utf8 = New-Object Text.UTF8Encoding $false
function Tulis($s) { "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $s" | Tee-Object -FilePath $jalan -Append }

if ((Test-Path $jalan) -and (Select-String -Path $jalan -SimpleMatch 'SELESAI' -Quiet)) { Write-Host "Sudah selesai: $Tugas $Peserta"; exit 0 }

# Langkah 0: proyek dasar disiapkan sekali (salin dari repo + pasang dependensi + cek).
if (-not (Test-Path $dasar)) {
    New-Item -ItemType Directory -Force $akar | Out-Null
    robocopy "$d32\$nama" $dasar /E /NFL /NDL /NJH /NJS /NP | Out-Null
    if ($Tugas -eq 'A') { Push-Location $dasar; npm install; npm run cek; Pop-Location }
}
if ($Tugas -eq 'A' -and -not (Test-Path "$dasar\node_modules")) { Write-Host "BERHENTI: proyek dasar belum siap ($dasar\node_modules)"; exit 1 }

# Izin: tugas G tanpa perintah sama sekali (jawab dengan melihat gambar), tugas A hanya perintah proyek.
$alat = if ($Tugas -eq 'G') { 'Read,Write,Edit,Glob' } else { 'Read,Edit,Write,Glob,Grep,Bash(npm run *),Bash(node *),Bash(npx vite *)' }
$model = @{ opus56 = 'claude-opus-5-6'; opus55 = 'claude-opus-5-5'; helium = 'gemini-helium-high' }[$Peserta]

if ($Periksa) { "folder: $run"; "peserta: $Peserta, model: $model, alat: $alat, effort: $Effort"; exit 0 }

# salinan bersih + baseline git untuk diff
if (Test-Path $run) { Rename-Item $run "$run-lama-$(Get-Date -Format yyyyMMddHHmmss)" }
New-Item -ItemType Directory -Force "$akar\run" | Out-Null
robocopy $dasar $run /E /NFL /NDL /NJH /NJS /NP | Out-Null
Push-Location $run
git init -q; git add -A; git -c user.name=uji -c user.email=uji@lokal commit -qm 'awal' | Out-Null
Tulis "awal: $nama disalin ke $run"
[IO.File]::WriteAllText($jsonl, '', $utf8); [IO.File]::WriteAllText($err, '', $utf8)
$t0 = Get-Date; $batas = $t0.AddMinutes($BatasMenit); $alasan = ''

if ($Peserta -ne 'helium') {
    # ---------- Claude Code dengan login langganan (bukan kunci API) ----------
    Get-ChildItem Env: | Where-Object Name -match '^(CLAUDE|ANTHROPIC|MCP_)' | ForEach-Object { Remove-Item "Env:$($_.Name)" }
    $claude = 'C:\Users\ASUS\.local\bin\claude.exe'
    Tulis "versi Claude Code: $(& $claude --version)"
    $argv = @('--model', $model, '-p', $prompt, '--output-format', 'stream-json', '--verbose', '--allowedTools', $alat)
    if ($Effort) { $argv += @('--settings', "{`"effortLevel`":`"$Effort`"}") }
    Tulis "mulai claude --model $model (login langganan, effort $Effort), batas $BatasMenit menit"
    $p = Start-Process $claude -ArgumentList ($argv | ForEach-Object { '"' + ($_ -replace '"', '\"') + '"' }) -NoNewWindow -PassThru -RedirectStandardOutput $jsonl -RedirectStandardError $err
    $null = $p.Handle
    while (-not $p.HasExited) {
        if ((Get-Date) -gt $batas) { $alasan = "TIDAK SELESAI: dihentikan setelah $BatasMenit menit"; break }
        Start-Sleep 5
    }
    if ($alasan) { taskkill /PID $p.Id /T /F | Out-Null; Tulis $alasan } else { $p.WaitForExit(); Tulis "claude selesai, kode keluar $($p.ExitCode)" }
    # ringkasan dari baris result: giliran, biaya setara API, model yang benar-benar dipakai
    $hasilAkhir = $null; $dipakai = @{}
    foreach ($b in (Get-Content $jsonl -Encoding utf8)) {
        if ($b -like '*"type":"result"*') { try { $hasilAkhir = $b | ConvertFrom-Json } catch {} }
        if ($b -like '*"type":"assistant"*') { try { $m = ($b | ConvertFrom-Json).message.model; if ($m) { $dipakai[$m] = 1 + [int]$dipakai[$m] } } catch {} }
    }
    if ($hasilAkhir) { Tulis "giliran $($hasilAkhir.num_turns), biaya setara API $([math]::Round([double]$hasilAkhir.total_cost_usd,3)) USD, status $($hasilAkhir.subtype)" }
    Tulis "model pada pesan asisten: $(($dipakai.GetEnumerator() | ForEach-Object { "$($_.Key) x$($_.Value)" }) -join ', ')"
} else {
    # ---------- Gemini Helium lewat Antigravity CLI (login langganan) ----------
    $agy = "$env:LOCALAPPDATA\agy\bin\agy.exe"
    if (-not (Test-Path $agy)) { Tulis 'BERHENTI: agy belum terpasang'; Pop-Location; exit 1 }
    $ekor = '( [^;&|<>`$()]*)?'
    $izin = @("write_file($($run -replace '\\', '/'))")
    if ($Tugas -eq 'A') { $izin += @("command(regex:npm run$ekor)", "command(regex:node$ekor)", "command(regex:npx vite$ekor)") }
    $arg = '( [^;&|<>`$(){}]*)?'
    $baca = '(Get-ChildItem|Get-Content|Select-String|Select-Object|Sort-Object|Measure-Object|Format-Table|Format-List|Out-String|Test-Path|Get-Location|Get-Item|ls|dir|cat|type|pwd|tree|findstr|git (status|diff|log|show))'
    $izin += "command(regex:(?i)$baca$arg( ?\| ?$baca$arg)*)"
    $setelan = "$env:TEMP\agy-d32-$Tugas.json"
    $json = @{ useG1Credits = $false; permissions = @{ allow = $izin; deny = @('command(regex:(?i).*env:.*)') } } | ConvertTo-Json -Depth 5
    [IO.File]::WriteAllText($setelan, $json, $utf8)
    $boleh = if ($Tugas -eq 'G') { 'tidak ada perintah proyek (cukup alat baca dan tulis berkas)' } else { 'npm run ..., node ..., npx vite ...' }
    Tulis "versi agy: $(& $agy --version)"
    & $agy usage --json | Out-File -Encoding utf8 "$($awalan)_usage_sebelum.json"
    foreach ($n in 'OPENROUTER_API_KEY', 'ANTHROPIC_API_KEY') { Remove-Item "Env:$n" -ErrorAction SilentlyContinue }
    $argv = @('-p', $prompt, '--model', $model, '--output-format', 'stream-json', '--mode', 'accept-edits', '--settings', $setelan, '--print-timeout', "$($BatasMenit)m")
    Tulis "mulai agy --model $model, batas $BatasMenit menit"
    $lanjut = 0
    while ($true) {
        $o1 = "$env:TEMP\agy-d32-$Tugas-out.txt"; $e1 = "$env:TEMP\agy-d32-$Tugas-err.txt"
        $p = Start-Process $agy -ArgumentList ($argv | ForEach-Object { '"' + ($_ -replace '"', '\"') + '"' }) -WorkingDirectory $run -NoNewWindow -PassThru -RedirectStandardOutput $o1 -RedirectStandardError $e1
        $null = $p.Handle
        while (-not $p.HasExited) {
            if ((Get-Date) -gt $batas) { $alasan = "TIDAK SELESAI: dihentikan setelah $BatasMenit menit"; break }
            Start-Sleep 2
        }
        if ($alasan) { taskkill /PID $p.Id /T /F | Out-Null; Start-Sleep 2 } else { $p.WaitForExit() }
        $isi = [IO.File]::ReadAllText($o1)
        [IO.File]::AppendAllText($jsonl, $isi, $utf8); [IO.File]::AppendAllText($err, [IO.File]::ReadAllText($e1), $utf8)
        if ($alasan) { Tulis $alasan; break }
        $akhir = $null
        foreach ($b in ($isi -split "`n")) { if ($b -like '{"event":"result"*') { try { $akhir = ($b | ConvertFrom-Json).result } catch {} } }
        Tulis "agy berhenti, kode keluar $($p.ExitCode), status $($akhir.status)"
        # Satu perintah yang ditolak mengakhiri giliran agy -p (Claude Code hanya memberi tahu model lalu lanjut).
        # Supaya setara: lanjutkan percakapan yang sama, batas waktu total tetap.
        if (-not ($akhir -and $akhir.denied_actions -and -not "$($akhir.response)".Trim())) { break }
        if ($lanjut -ge 25) { Tulis 'BERHENTI: terlalu banyak perintah ditolak'; break }
        $lanjut++
        $sisa = [math]::Max(1, [int][math]::Floor(($batas - (Get-Date)).TotalMinutes))
        Tulis "perintah ditolak aturan izin, percakapan dilanjutkan (ke-$lanjut)"
        $pesan = "Perintah terakhir ditolak oleh aturan izin. Perintah yang diizinkan: $boleh, dan perintah baca-saja sederhana (tanpa ; `$ atau kurung). Untuk berkas, pakai alat baca dan tulis berkas. Lanjutkan tugasmu."
        $argv = @('-p', $pesan, '--conversation', $akhir.conversation_id, '--model', $model, '--output-format', 'stream-json',
            '--mode', 'accept-edits', '--settings', $setelan, '--print-timeout', "$($sisa)m")
    }
    Tulis "jumlah lanjutan karena izin: $lanjut"
    & $agy usage --json | Out-File -Encoding utf8 "$($awalan)_usage_sesudah.json"
}
Tulis "waktu total: $([math]::Round(((Get-Date)-$t0).TotalMinutes,1)) menit"

$hasil = "$d32\hasil\$Tugas\$Peserta"
robocopy $run $hasil /E /XD node_modules dist .git /XF .env /NFL /NDL /NJH /NJS /NP | Out-Null
git add -A
git -c user.name=uji -c user.email=uji@lokal diff --cached --stat HEAD | Out-File -Encoding utf8 "$($awalan)_diffstat.txt"
git -c user.name=uji -c user.email=uji@lokal diff --cached HEAD -- . ':!node_modules' ':!cek' ':!dist' | Out-File -Encoding utf8 "$($awalan)_diff.patch"
Pop-Location
Tulis "SELESAI $Tugas $Peserta"
