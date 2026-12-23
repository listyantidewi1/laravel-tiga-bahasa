# Uji GTA D23 untuk peserta Gemini Helium lewat Antigravity CLI (agy, login langganan Gemini Bu Dewi).
# Aturan sama dengan peserta D23 (jalankan_gta_semua.ps1): PROMPT_GTA.md yang sama, proyek gta-dasar yang sama,
# batas 60 menit, izin hanya npm run / node / npx vite + baca-tulis berkas di folder kerja.
# Bedanya hanya jalur: langganan (kuota mingguan) sebagai ganti modal 3 USD OpenRouter; pemakaian kuota dicatat sebelum/sesudah.
# Pakai (PowerShell, dari folder skrip):  .\jalankan_agy_gta.ps1      (-Periksa = hanya tampilkan perintahnya)
param([string]$Model = 'gemini-helium-high', [int]$BatasMenit = 60, [switch]$Periksa)
$s = $PSScriptRoot
$uji = Split-Path $s -Parent
$logd = "$uji\log"
$dasar = 'D:\Projects\uji-claude-gratis\gta-dasar'
$prompt = "$uji\PROMPT_GTA.md"
$run = 'D:\Projects\uji-claude-gratis\remotion-G-helium'
$agy = "$env:LOCALAPPDATA\agy\bin\agy.exe"
$awalan = "$logd\G06_helium"
$jalan = "$($awalan)_jalan.txt"
$jsonl = "$awalan.jsonl"
$err = "$($awalan)_stderr.txt"
function Tulis($s) { "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $s" | Tee-Object -FilePath $jalan -Append }

# Izin setara peserta Claude Code D23 (Bash(npm run *), Bash(node *), Bash(npx vite *)).
$ekor = '( [^;&|<>`$()]*)?'
$izin = @("command(regex:npm run$ekor)", "command(regex:node$ekor)", "command(regex:npx vite$ekor)")
$izin += "write_file($($run -replace '\\', '/'))"
# Perintah baca-saja, boleh disambung dengan | (Claude Code juga mengizinkan ls, cat, git status, dst. tanpa bertanya).
# Tanpa ; & < > ` $ ( ) { } supaya tidak bisa menyelipkan perintah lain.
$arg = '( [^;&|<>`$(){}]*)?'
$baca = '(Get-ChildItem|Get-Content|Select-String|Select-Object|Sort-Object|Measure-Object|Format-Table|Format-List|Out-String|Test-Path|Get-Location|Get-Item|ls|dir|cat|type|pwd|tree|findstr|git (status|diff|log|show))'
$izin += "command(regex:(?i)$baca$arg( ?\| ?$baca$arg)*)"
$tolak = @('command(regex:(?i).*env:.*)')
$setelan = "$env:TEMP\agy-gta-helium.json"
$json = @{ useG1Credits = $false; permissions = @{ allow = $izin; deny = $tolak } } | ConvertTo-Json -Depth 5
[IO.File]::WriteAllText($setelan, $json, (New-Object Text.UTF8Encoding $false))

$argv = @('-p', (Get-Content $prompt -Raw -Encoding utf8), '--model', $Model, '--output-format', 'stream-json',
    '--mode', 'accept-edits', '--settings', $setelan, '--print-timeout', "$($BatasMenit)m")
$boleh = 'npm run ..., node ..., npx vite ...'
if ($Periksa) { "folder: $run"; "agy -p <isi $(Split-Path $prompt -Leaf)> $($argv[2..($argv.Count-1)] -join ' ')"; $json; exit 0 }

if ((Test-Path $jalan) -and (Select-String -Path $jalan -SimpleMatch 'SELESAI' -Quiet)) { Write-Host "Sudah selesai: GTA helium"; exit 0 }
if (-not (Test-Path $agy)) { Write-Host 'BERHENTI: agy belum terpasang'; exit 1 }
$siap = "$dasar\node_modules"
if (-not (Test-Path $siap)) { Write-Host "BERHENTI: proyek dasar belum siap ($siap)"; exit 1 }

# salinan bersih + baseline git untuk diff (sama seperti skrip\jalankan_remotion.ps1)
if (Test-Path $run) { Rename-Item $run "$run-lama-$(Get-Date -Format yyyyMMddHHmmss)" }
robocopy $dasar $run /E /NFL /NDL /NJH /NJS /NP | Out-Null
Push-Location $run
git init -q; git add -A; git -c user.name=uji -c user.email=uji@lokal commit -qm 'awal' | Out-Null
Tulis "awal: gta-dasar disalin (termasuk node_modules)"
Tulis "versi agy: $(& $agy --version)"
& $agy usage --json | Out-File -Encoding utf8 "$($awalan)_usage_sebelum.json"

$t0 = Get-Date
Tulis "mulai agy --model $Model, batas $BatasMenit menit"
# kunci API tidak diteruskan ke agy
foreach ($n in 'OPENROUTER_API_KEY', 'ANTHROPIC_API_KEY') { Remove-Item "Env:$n" -ErrorAction SilentlyContinue }
$batas = $t0.AddMinutes($BatasMenit); $alasan = ''; $lanjut = 0
$utf8 = New-Object Text.UTF8Encoding $false
[IO.File]::WriteAllText($jsonl, '', $utf8); [IO.File]::WriteAllText($err, '', $utf8)
while ($true) {
    $o1 = "$env:TEMP\agy-gta-helium-out.txt"; $e1 = "$env:TEMP\agy-gta-helium-err.txt"
    $p = Start-Process $agy -ArgumentList ($argv | ForEach-Object { '"' + ($_ -replace '"', '\"') + '"' }) -WorkingDirectory $run -NoNewWindow -PassThru -RedirectStandardOutput $o1 -RedirectStandardError $e1
    $null = $p.Handle   # supaya ExitCode terbaca di Windows PowerShell 5.1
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
    $argv = @('-p', $pesan, '--conversation', $akhir.conversation_id, '--model', $Model, '--output-format', 'stream-json',
        '--mode', 'accept-edits', '--settings', $setelan, '--print-timeout', "$($sisa)m")
}
Tulis "jumlah lanjutan karena izin: $lanjut"
Tulis "waktu total: $([math]::Round(((Get-Date)-$t0).TotalMinutes,1)) menit"
& $agy usage --json | Out-File -Encoding utf8 "$($awalan)_usage_sesudah.json"

$hasil = "$uji\hasil-gta\helium"
robocopy $run $hasil /E /XD node_modules dist .git /NFL /NDL /NJH /NJS /NP | Out-Null
git add -A
git -c user.name=uji -c user.email=uji@lokal diff --cached --stat HEAD | Out-File -Encoding utf8 "$logd\G07_helium_diffstat.txt"
Pop-Location
Tulis "SELESAI G helium"
