# Nilai satu peserta Remotion. Pakai: .\nilai_remotion.ps1 -Peserta haiku
param([Parameter(Mandatory)][string]$Peserta, [string]$Awalan = 'R', [string]$Video = 'intro.mp4', [string[]]$Detik = @('1', '4', '7', '9.5'))
$uji = Split-Path $PSScriptRoot -Parent
$logd = Join-Path $uji 'log'
$run = if ($Awalan -eq 'R') { "D:\Projects\uji-claude-gratis\remotion-$Peserta" } else { "D:\Projects\uji-claude-gratis\remotion-$Awalan-$Peserta" }; $nama = if ($Awalan -eq 'R') { $Peserta } else { "$Awalan-$Peserta" }
$jsonl = "$logd\$($Awalan)06_$Peserta.jsonl"
foreach ($d in 'frame', 'video', "hasil-remotion\$nama") { New-Item -ItemType Directory -Force (Join-Path $uji $d) | Out-Null }

# statistik jsonl (sama dengan nilai_peserta.ps1)
$tools = @{}; $nTool = 0; $nErr = 0; $errContoh = @(); $model = ''; $hasil = $null
foreach ($line in Get-Content $jsonl -Encoding utf8) {
    if (-not $line.Trim()) { continue }
    try { $o = $line | ConvertFrom-Json } catch { continue }
    if ($o.type -eq 'system' -and $o.subtype -eq 'init') { $model = $o.model }
    if ($o.type -eq 'assistant') { foreach ($c in $o.message.content) { if ($c.type -eq 'tool_use') { $nTool++; $tools[$c.name] = 1 + [int]$tools[$c.name] } } }
    if ($o.type -eq 'user') {
        foreach ($c in $o.message.content) {
            if ($c.type -eq 'tool_result' -and $c.is_error) {
                $nErr++
                $t = if ($c.content -is [string]) { $c.content } else { ($c.content | ForEach-Object { $_.text }) -join ' ' }
                if ($errContoh.Count -lt 6) { $errContoh += ($t -replace '\s+', ' ').Substring(0, [math]::Min(220, $t.Length)) }
            }
        }
    }
    if ($o.type -eq 'result') { $hasil = $o }
}

$mp4 = Join-Path $run "out\$Video"
$ada = Test-Path $mp4
$info = ''
if ($ada) {
    Copy-Item $mp4 (Join-Path $uji "video\$nama.mp4") -Force
    Push-Location $run
    $info = (npx remotion ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of compact $mp4 2>&1 | Out-String).Trim()
    foreach ($t in $Detik) {
        $png = Join-Path $uji ("frame\{0}_{1}.png" -f $nama, ($t -replace '\.', '_'))
        npx remotion ffmpeg -y -v error -ss $t -i $mp4 -frames:v 1 $png 2>&1 | Out-Null
    }
    Pop-Location
}
if (Test-Path "$run\src") { robocopy "$run\src" (Join-Path $uji "hasil-remotion\$nama\src") /E /NFL /NDL /NJH /NJS /NP | Out-Null }
$jalan = Get-Content "$logd\$($Awalan)06_$Peserta`_jalan.txt" -Encoding utf8 | Out-String
$md = @"
# Remotion, peserta: $Peserta

- Model (dari init): ``$model``
- MP4 terender: $(if ($ada) { "YA ($([math]::Round((Get-Item $mp4).Length/1MB,2)) MB) -> video\$nama.mp4" } else { 'TIDAK' })
- ffprobe: $info
- Log jalan:
``````
$($jalan.Trim())
``````
- Pemanggilan tool: $nTool; error: $nErr; per tool: $(($tools.GetEnumerator() | Sort-Object Value -Descending | ForEach-Object { "$($_.Key)=$($_.Value)" }) -join ', ')
- Result: $(if ($hasil) { "subtype=$($hasil.subtype), is_error=$($hasil.is_error), num_turns=$($hasil.num_turns), duration_ms=$($hasil.duration_ms), total_cost_usd=$($hasil.total_cost_usd)" } else { 'TIDAK ADA pesan result (dihentikan/macet)' })

## Contoh error tool
$(($errContoh | ForEach-Object { "- $_" }) -join "`n")

## Pesan akhir model
$(if ($hasil) { ($hasil.result | Out-String).Trim() } else { '-' })

## Daftar periksa (dinilai dari frame detik $($Detik -join ', '))
(diisi setelah melihat frame)
"@
$md | Out-File -Encoding utf8 "$logd\$($Awalan)07_$Peserta.md"
Write-Output $md


