# Tugas 6 (video D23): potongan kecil game dunia terbuka, modal 3 USD per model, semua lewat OpenRouter.
# Pakai (PowerShell, dari folder skrip): .\jalankan_gta_semua.ps1
# Aman diulang: peserta yang sudah punya log\G06_<peserta>_jalan.txt berisi "SELESAI G" dilewati.
$s = $PSScriptRoot
$uji = Split-Path $s -Parent
$dasar = 'D:\Projects\uji-claude-gratis\gta-dasar'

# Langkah 0: siapkan proyek dasar sekali saja (salin dari repo + npm install + uji cek).
if (-not (Test-Path "$dasar\node_modules")) {
    robocopy "$uji\gta-dasar" $dasar /E /XD node_modules dist cek /NFL /NDL /NJH /NJS /NP | Out-Null
    Push-Location $dasar
    npm install
    npm run cek
    Pop-Location
    if (-not (Test-Path "$dasar\cek\01_awal.png")) { Write-Host 'BERHENTI: npm run cek di proyek dasar gagal'; exit 1 }
    Remove-Item -Recurse -Force "$dasar\cek", "$dasar\dist"
}

$peserta = @(
    @{ P = 'astra'; M = 'openai/gpt-6.3-astra' },
    @{ P = 'neon';  M = 'google/gemini-4-neon' },
    @{ P = 'fable'; M = 'anthropic/claude-fable-5.2' }
)
$alat = 'Read,Edit,Write,Glob,Grep,Bash(npm run *),Bash(node *),Bash(npx vite *)'
foreach ($x in $peserta) {
    $jalan = "$uji\log\G06_$($x.P)_jalan.txt"
    if ((Test-Path $jalan) -and (Select-String -Path $jalan -SimpleMatch 'SELESAI G' -Quiet)) { continue }
    & "$s\jalankan_remotion.ps1" -Peserta $x.P -Model $x.M -Mode openrouter -Awalan 'G' -BerkasPrompt 'PROMPT_GTA.md' -Modal 3 -Dasar $dasar -BatasMenit 60 -Alat $alat
    # simpan hasil: kode, laporan, tangkapan layar terakhir (tanpa node_modules/dist)
    $run = "D:\Projects\uji-claude-gratis\remotion-G-$($x.P)"
    $hasil = "$uji\hasil-gta\$($x.P)"
    robocopy $run $hasil /E /XD node_modules dist .git /NFL /NDL /NJH /NJS /NP | Out-Null
    Push-Location $run; git add -A; git -c user.name=uji -c user.email=uji@lokal diff --cached --stat HEAD | Out-File -Encoding utf8 "$uji\log\G07_$($x.P)_diffstat.txt"; Pop-Location
    "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] SELESAI G $($x.P)" | Out-File -Append -Encoding utf8 $jalan
}
"[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] SEMUA PESERTA G SELESAI" | Out-File -Append -Encoding utf8 "$uji\log\G_semua.txt"
