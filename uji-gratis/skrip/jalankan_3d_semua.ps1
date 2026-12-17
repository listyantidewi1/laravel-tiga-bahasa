# Tugas 5: animasi 3D singkat, modal 3 USD per model. Carbon dulu (termurah) untuk mengecek tagihan nyata.
$s = $PSScriptRoot
$uji = Split-Path $s -Parent
$dasar = 'D:\Projects\uji-claude-gratis\remotion-dasar-3d'
$peserta = @(
    @{ P = 'carbon'; M = 'google/gemini-4-carbon'; Mode = 'openrouter' },
    @{ P = 'astra';  M = 'openai/gpt-6.2-astra';   Mode = 'openrouter' },
    @{ P = 'fable';  M = 'claude-fable-5-2';       Mode = 'anthropic' }
)
foreach ($x in $peserta) {
    if (Test-Path "$uji\log\T07_$($x.P).md") { continue }
    & "$s\jalankan_remotion.ps1" -Peserta $x.P -Model $x.M -Mode $x.Mode -Awalan 'T' -BerkasPrompt 'PROMPT_3D.md' -Modal 3 -Dasar $dasar -BatasMenit 60
    "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] SELESAI T $($x.P)" | Out-File -Append -Encoding utf8 "$uji\log\T06_$($x.P)_jalan.txt"
}
