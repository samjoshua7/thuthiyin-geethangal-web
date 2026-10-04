param([string]$BaseUrl = 'http://localhost:3000')
$edge = (Get-Command msedge.exe -ErrorAction SilentlyContinue).Source
if (-not $edge) { $edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe' }
$edgeProfile = Join-Path $PSScriptRoot '..\.edge-profile'

Write-Host "Starting Edge to perform autosync on /diagnostics..."
$proc = Start-Process -FilePath $edge -ArgumentList @(
    '--headless=new',
    "--user-data-dir=$edgeProfile",
    "$BaseUrl/diagnostics?autosync=1"
) -PassThru

Start-Sleep -Seconds 12

Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
Write-Host "Sync run completed."
