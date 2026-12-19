# Uji D28 untuk peserta Gemini Helium lewat Antigravity CLI (agy, login langganan).
# Pakai (PowerShell, dari folder ini):  .\jalankan_agy.ps1 -Tugas B
#   -Tugas B = perbaiki bug SiKantin, E = game Es Teh Ngebut. -Periksa = hanya tampilkan perintahnya.
# Proyek dasar harus sudah siap di D:\Projects\uji-d28 (lihat jalankan_d28.ps1 langkah 0).
param([Parameter(Mandatory)][ValidateSet('B', 'E')][string]$Tugas,
      [string]$Model = 'gemini-helium-high', [int]$BatasMenit = 45, [switch]$Periksa)
$d28 = $PSScriptRoot
$uji = Split-Path $d28 -Parent
$logd = "$uji\log"
$nama = if ($Tugas -eq 'B') { 'sikantin-dasar' } else { 'esteh-dasar' }
$dasar = "D:\Projects\uji-d28\$nama"
$prompt = if ($Tugas -eq 'B') { "$d28\PROMPT_BUG.md" } else { "$d28\PROMPT_GAME.md" }
$run = "D:\Projects\uji-claude-gratis\remotion-D28_$Tugas-helium"
$agy = "$env:LOCALAPPDATA\agy\bin\agy.exe"
$awalan = "$logd\D28_$($Tugas)06_helium"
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
$setelan = "$env:TEMP\agy-d28-$Tugas.json"
$json = @{ useG1Credits = $false; permissions = @{ allow = $izin } } | ConvertTo-Json -Depth 5
[IO.File]::WriteAllText($setelan, $json, (New-Object Text.UTF8Encoding $false))

$argv = @('-p', (Get-Content $prompt -Raw -Encoding utf8), '--model', $Model, '--output-format', 'stream-json',
    '--mode', 'accept-edits', '--settings', $setelan, '--print-timeout', "$($BatasMenit)m")
if ($Periksa) { "folder: $run"; "agy -p <isi $(Split-Path $prompt -Leaf)> $($argv[2..($argv.Count-1)] -join ' ')"; $json; exit 0 }

if ((Test-Path $jalan) -and (Select-String -Path $jalan -SimpleMatch 'SELESAI' -Quiet)) { Write-Host "Sudah selesai: $Tugas helium"; exit 0 }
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
$p = Start-Process $agy -ArgumentList ($argv | ForEach-Object { '"' + ($_ -replace '"', '\"') + '"' }) -WorkingDirectory $run -NoNewWindow -PassThru -RedirectStandardOutput $jsonl -RedirectStandardError $err
$null = $p.Handle   # supaya ExitCode terbaca di Windows PowerShell 5.1
$batas = $t0.AddMinutes($BatasMenit); $alasan = ''
while (-not $p.HasExited) {
    if ((Get-Date) -gt $batas) { $alasan = "TIDAK SELESAI: dihentikan setelah $BatasMenit menit"; break }
    Start-Sleep 5
}
if ($alasan) { taskkill /PID $p.Id /T /F | Out-Null; Tulis $alasan } else { $p.WaitForExit(); Tulis "agy selesai, kode keluar $($p.ExitCode)" }
Tulis "waktu total: $([math]::Round(((Get-Date)-$t0).TotalMinutes,1)) menit"
& $agy usage --json | Out-File -Encoding utf8 "$($awalan)_usage_sesudah.json"

$hasil = "$d28\hasil\$Tugas\helium"
robocopy $run $hasil /E /XD node_modules dist vendor .git storage /XF .env /NFL /NDL /NJH /NJS /NP | Out-Null
git add -A
git -c user.name=uji -c user.email=uji@lokal diff --cached --stat HEAD | Out-File -Encoding utf8 "$logd\D28_$($Tugas)_helium_diffstat.txt"
git -c user.name=uji -c user.email=uji@lokal diff --cached HEAD -- . ':!vendor' ':!node_modules' ':!cek' ':!dist' | Out-File -Encoding utf8 "$logd\D28_$($Tugas)_helium_diff.patch"
Pop-Location
Tulis "SELESAI $Tugas helium"
