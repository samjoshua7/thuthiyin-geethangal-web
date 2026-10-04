$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$edgeProfile = 'D:\Git\thuthiyin-geethangal-web\.edge-profile'

Write-Host "Starting Edge to perform autosync on /diagnostics..."
$proc = Start-Process -FilePath $edge -ArgumentList @(
    '--headless=new',
    "--user-data-dir=$edgeProfile",
    'http://localhost:3000/diagnostics?autosync=1'
) -PassThru

Start-Sleep -Seconds 12

Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
Write-Host "Sync run completed."
