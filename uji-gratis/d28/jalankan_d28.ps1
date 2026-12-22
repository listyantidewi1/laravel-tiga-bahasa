# Uji D28 untuk peserta Claude Code (opus dan fable lewat kunci API Anthropic, astra lewat OpenRouter,
# opus56 = Claude Opus 5.6 lewat login langganan Claude Code, ditambahkan 22 Des 2026 dengan modal dan batas waktu yang sama).
# Pakai (PowerShell, dari folder ini):  .\jalankan_d28.ps1 -Tugas B -Peserta opus
#   -Tugas B = perbaiki bug SiKantin, E = game Es Teh Ngebut. Peserta: opus | fable | astra | opus56
# Aman diulang: peserta yang sudah punya log\D28_<Tugas>_<Peserta>_jalan.txt berisi "SELESAI" dilewati.
param([Parameter(Mandatory)][ValidateSet('B', 'E')][string]$Tugas,
      [Parameter(Mandatory)][ValidateSet('opus', 'fable', 'astra', 'opus56')][string]$Peserta,
      [double]$Modal = 3, [int]$BatasMenit = 45)
$d28 = $PSScriptRoot
$uji = Split-Path $d28 -Parent
$skrip = Join-Path $uji 'skrip'
$akar = 'D:\Projects\uji-d28'
$dasar = if ($Tugas -eq 'B') { "$akar\sikantin-dasar" } else { "$akar\esteh-dasar" }
$prompt = if ($Tugas -eq 'B') { 'd28\PROMPT_BUG.md' } else { 'd28\PROMPT_GAME.md' }
$alat = if ($Tugas -eq 'B') { 'Read,Edit,Write,Glob,Grep,Bash(php artisan *),Bash(php vendor/bin/pest *),Bash(vendor/bin/pest *),Bash(composer dump-autoload *)' }
        else { 'Read,Edit,Write,Glob,Grep,Bash(npm run *),Bash(node *),Bash(npx vite *)' }
$model = @{ opus = 'claude-opus-5-5'; fable = 'claude-fable-5-2'; astra = 'openai/gpt-6.3-astra'; opus56 = 'claude-opus-5-6' }[$Peserta]
$mode = @{ opus = 'anthropic'; fable = 'anthropic'; astra = 'openrouter'; opus56 = 'claude' }[$Peserta]

$jalan = "$uji\log\D28_$($Tugas)_$($Peserta)_jalan.txt"
if ((Test-Path $jalan) -and (Select-String -Path $jalan -SimpleMatch 'SELESAI' -Quiet)) { Write-Host "Sudah selesai: $Tugas $Peserta"; exit 0 }

# Langkah 0: proyek dasar disiapkan sekali (salin dari repo + pasang dependensi + cek).
if (-not (Test-Path $dasar)) {
    New-Item -ItemType Directory -Force $akar | Out-Null
    $src = if ($Tugas -eq 'B') { "$d28\sikantin-dasar" } else { "$d28\esteh-dasar" }
    robocopy $src $dasar /E /NFL /NDL /NJH /NJS /NP | Out-Null
    Push-Location $dasar
    if ($Tugas -eq 'B') {
        composer install --no-interaction
        Copy-Item .env.example .env; php artisan key:generate
        php artisan test
    } else { npm install; npm run cek }
    Pop-Location
}

# jalankan lewat skrip umum (salin bersih, git awal, batas waktu, modal, log jsonl)
& "$skrip\jalankan_remotion.ps1" -Peserta $Peserta -Model $model -Mode $mode -Awalan "D28_$Tugas" -BerkasPrompt $prompt -Modal $Modal -Dasar $dasar -BatasMenit $BatasMenit -Alat $alat

$run = "D:\Projects\uji-claude-gratis\remotion-D28_$Tugas-$Peserta"
$hasil = "$d28\hasil\$Tugas\$Peserta"
robocopy $run $hasil /E /XD node_modules dist vendor .git storage /NFL /NDL /NJH /NJS /NP | Out-Null
Push-Location $run
git add -A
git -c user.name=uji -c user.email=uji@lokal diff --cached --stat HEAD | Out-File -Encoding utf8 "$uji\log\D28_$($Tugas)_$($Peserta)_diffstat.txt"
git -c user.name=uji -c user.email=uji@lokal diff --cached HEAD -- . ':!vendor' ':!node_modules' ':!cek' ':!dist' | Out-File -Encoding utf8 "$uji\log\D28_$($Tugas)_$($Peserta)_diff.patch"
Pop-Location
"[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] SELESAI $Tugas $Peserta" | Out-File -Append -Encoding utf8 $jalan
