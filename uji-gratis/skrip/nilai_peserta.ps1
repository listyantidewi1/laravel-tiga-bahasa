# Langkah 7: nilai satu peserta. Pakai: .\nilai_peserta.ps1 -Peserta openrouter-gratis
param([Parameter(Mandatory)][string]$Peserta)
$uji = Split-Path $PSScriptRoot -Parent
$logd = Join-Path $uji 'log'
$run = "D:\Projects\uji-claude-gratis\run-$Peserta"
$jsonl = "$logd\06_$Peserta.jsonl"
Get-ChildItem Env: | Where-Object Name -match '^(CLAUDE|ANTHROPIC|MCP_)' | ForEach-Object { Remove-Item "Env:$($_.Name)" }

Push-Location $run
$test = (php artisan test 2>&1 | Out-String).Trim()
git add -A 2>$null
$stat = (git diff --cached --stat HEAD | Out-String).Trim()
$testLama = (git diff --cached --name-status HEAD -- tests/Feature/ExampleTest.php tests/Unit/ExampleTest.php tests/Pest.php tests/TestCase.php | Out-String).Trim()
Pop-Location

$tools = @{}; $nTool = 0; $nErr = 0; $errContoh = @(); $model = ''; $hasil = $null; $nPesan = 0; $rusak = 0
foreach ($line in Get-Content $jsonl -Encoding utf8) {
    if (-not $line.Trim()) { continue }
    try { $o = $line | ConvertFrom-Json } catch { $rusak++; continue }
    if ($o.type -eq 'system' -and $o.subtype -eq 'init') { $model = $o.model }
    if ($o.type -eq 'assistant') {
        $nPesan++
        foreach ($c in $o.message.content) { if ($c.type -eq 'tool_use') { $nTool++; $tools[$c.name] = 1 + [int]$tools[$c.name] } }
    }
    if ($o.type -eq 'user') {
        foreach ($c in $o.message.content) {
            if ($c.type -eq 'tool_result' -and $c.is_error) {
                $nErr++
                $t = if ($c.content -is [string]) { $c.content } else { ($c.content | ForEach-Object { $_.text }) -join ' ' }
                if ($errContoh.Count -lt 8) { $errContoh += ($t -replace '\s+', ' ').Substring(0, [math]::Min(220, $t.Length)) }
            }
        }
    }
    if ($o.type -eq 'result') { $hasil = $o }
}
$jalan = Get-Content "$logd\06_$Peserta`_jalan.txt" -Encoding utf8 | Out-String
$md = @"
# Peserta: $Peserta

- Model (dari init): ``$model``
- Log jalan:
``````
$($jalan.Trim())
``````

## php artisan test (dijalankan ulang setelah peserta selesai)
``````
$test
``````

## Perubahan terhadap salinan awal (git diff --stat)
``````
$stat
``````
Test bawaan yang diubah/dihapus: $(if ($testLama) { "``$testLama``" } else { 'tidak ada' })

## Dari jsonl
- Pesan asisten: $nPesan; pemanggilan tool: $nTool; tool_result error: $nErr; baris JSON rusak: $rusak
- Per tool: $(($tools.GetEnumerator() | Sort-Object Value -Descending | ForEach-Object { "$($_.Key)=$($_.Value)" }) -join ', ')
- Result: $(if ($hasil) { "subtype=$($hasil.subtype), is_error=$($hasil.is_error), num_turns=$($hasil.num_turns), duration_ms=$($hasil.duration_ms), total_cost_usd=$($hasil.total_cost_usd)" } else { 'TIDAK ADA pesan result (dihentikan/macet)' })
- Token: $(if ($hasil -and $hasil.usage) { "input=$($hasil.usage.input_tokens), output=$($hasil.usage.output_tokens), cache_read=$($hasil.usage.cache_read_input_tokens), cache_creation=$($hasil.usage.cache_creation_input_tokens)" } else { '-' })
- Model usage: $(if ($hasil -and $hasil.modelUsage) { ($hasil.modelUsage | ConvertTo-Json -Compress -Depth 4) } else { '-' })

## Contoh error tool
$(($errContoh | ForEach-Object { "- $_" }) -join "`n")

## Pesan akhir model
$(if ($hasil) { ($hasil.result | Out-String).Trim() } else { '-' })
"@
$md | Out-File -Encoding utf8 "$logd\07_$Peserta.md"
Write-Output $md
