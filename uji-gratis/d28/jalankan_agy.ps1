# Uji D28 untuk peserta Gemini Helium dan Neon lewat Antigravity CLI (agy, login langganan).
# Pakai (PowerShell, dari folder ini):  .\jalankan_agy.ps1 -Tugas B -Peserta neon
#   -Tugas B = perbaiki bug SiKantin, E = game Es Teh Ngebut. -Periksa = hanya tampilkan perintahnya.
# Proyek dasar harus sudah siap di D:\Projects\uji-d28 (lihat jalankan_d28.ps1 langkah 0).
param([Parameter(Mandatory)][ValidateSet('B', 'E')][string]$Tugas,
      [ValidateSet('helium', 'neon')][string]$Peserta = 'helium', [string]$Model = '', [int]$BatasMenit = 45, [switch]$Periksa)
if (-not $Model) { $Model = @{ helium = 'gemini-helium-high'; neon = 'gemini-4-neon-high' }[$Peserta] }
$d28 = $PSScriptRoot
$uji = Split-Path $d28 -Parent
$logd = "$uji\log"
$nama = if ($Tugas -eq 'B') { 'sikantin-dasar' } else { 'esteh-dasar' }
$dasar = "D:\Projects\uji-d28\$nama"
$prompt = if ($Tugas -eq 'B') { "$d28\PROMPT_BUG.md" } else { "$d28\PROMPT_GAME.md" }
$run = "D:\Projects\uji-claude-gratis\remotion-D28_$Tugas-$Peserta"
$agy = "$env:LOCALAPPDATA\agy\bin\agy.exe"
$awalan = "$logd\D28_$($Tugas)06_$($Peserta)"
$jalan = "$($awalan)_jalan.txt"
$jsonl = "$awalan.jsonl"
$err = "$($awalan)_stderr.txt"
function Tulis($s) { "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $s" | Tee-Object -FilePath $jalan -Append }

# Izin setara peserta Claude Code: berkas di folder kerja + perintah proyek saja.
# Di Windows aturan command() harus cocok satu baris penuh, jadi memakai regex.
# [^;&|<>`$()] mencegah perintah lain disambung di belakangnya.
$ekor = '( [^;&|<>`$()]*)?'
$izin = if ($Tugas -eq 'B') {
    @("command(regex:php artisan$ekor)", "command(regex:(php )?(\./)?vendor/bin/pest$ekor)", "command(regex:composer dump-autoload$ekor)")
} else {
    @("command(regex:npm run$ekor)", "command(regex:node$ekor)", "command(regex:npx vite$ekor)")
}
$izin += "write_file($($run -replace '\\', '/'))"
# Perintah baca-saja, boleh disambung dengan | (Claude Code juga mengizinkan ls, cat, git status, dst. tanpa bertanya).
# Tanpa ; & < > ` $ ( ) { } supaya tidak bisa menyelipkan perintah lain.
$arg = '( [^;&|<>`$(){}]*)?'
$baca = '(Get-ChildItem|Get-Content|Select-String|Select-Object|Sort-Object|Measure-Object|Format-Table|Format-List|Out-String|Test-Path|Get-Location|Get-Item|ls|dir|cat|type|pwd|tree|findstr|git (status|diff|log|show))'
$izin += "command(regex:(?i)$baca$arg( ?\| ?$baca$arg)*)"
$tolak = @('command(regex:(?i).*env:.*)')
$setelan = "$env:TEMP\agy-d28-$Tugas.json"
$json = @{ useG1Credits = $false; permissions = @{ allow = $izin; deny = $tolak } } | ConvertTo-Json -Depth 5
[IO.File]::WriteAllText($setelan, $json, (New-Object Text.UTF8Encoding $false))

$argv = @('-p', (Get-Content $prompt -Raw -Encoding utf8), '--model', $Model, '--output-format', 'stream-json',
    '--mode', 'accept-edits', '--settings', $setelan, '--print-timeout', "$($BatasMenit)m")
$boleh = if ($Tugas -eq 'B') { 'php artisan ..., php vendor/bin/pest ..., composer dump-autoload' } else { 'npm run ..., node ..., npx vite ...' }
if ($Periksa) { "folder: $run"; "agy -p <isi $(Split-Path $prompt -Leaf)> $($argv[2..($argv.Count-1)] -join ' ')"; $json; exit 0 }

if ((Test-Path $jalan) -and (Select-String -Path $jalan -SimpleMatch 'SELESAI' -Quiet)) { Write-Host "Sudah selesai: $Tugas $Peserta"; exit 0 }
if (-not (Test-Path $agy)) { Write-Host 'BERHENTI: agy belum terpasang'; exit 1 }
$siap = if ($Tugas -eq 'B') { "$dasar\vendor\autoload.php" } else { "$dasar\node_modules" }
if (-not (Test-Path $siap)) { Write-Host "BERHENTI: proyek dasar belum siap ($siap)"; exit 1 }

# salinan bersih + baseline git untuk diff (sama seperti skrip\jalankan_remotion.ps1)
if (Test-Path $run) { Rename-Item $run "$run-lama-$(Get-Date -Format yyyyMMddHHmmss)" }
robocopy $dasar $run /E /NFL /NDL /NJH /NJS /NP | Out-Null
Push-Location $run
git init -q; git add -A; git -c user.name=uji -c user.email=uji@lokal commit -qm 'awal' | Out-Null
Tulis "awal: $nama disalin"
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
    $o1 = "$env:TEMP\agy-d28-$Tugas-out.txt"; $e1 = "$env:TEMP\agy-d28-$Tugas-err.txt"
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

$hasil = "$d28\hasil\$Tugas\$Peserta"
robocopy $run $hasil /E /XD node_modules dist vendor .git storage /XF .env /NFL /NDL /NJH /NJS /NP | Out-Null
git add -A
git -c user.name=uji -c user.email=uji@lokal diff --cached --stat HEAD | Out-File -Encoding utf8 "$logd\D28_$($Tugas)_$($Peserta)_diffstat.txt"
git -c user.name=uji -c user.email=uji@lokal diff --cached HEAD -- . ':!vendor' ':!node_modules' ':!cek' ':!dist' | Out-File -Encoding utf8 "$logd\D28_$($Tugas)_$($Peserta)_diff.patch"
Pop-Location
Tulis "SELESAI $Tugas $Peserta"
