param([string]$BaseUrl = 'http://localhost:3000', [string]$ArtifactDir = (Join-Path $PSScriptRoot '..\screenshots\web'))
$edge = (Get-Command msedge.exe -ErrorAction SilentlyContinue).Source
if (-not $edge) { $edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe' }
$edgeProfile = Join-Path $PSScriptRoot '..\.edge-profile'
New-Item -ItemType Directory -Force -Path $ArtifactDir | Out-Null

$screens = @(
    @{ Name = 'web_01_home.png'; Url = $BaseUrl },
    @{ Name = 'web_02_contents.png'; Url = "$BaseUrl/contents" },
    @{ Name = 'web_03_filtered_song_list.png'; Url = "$BaseUrl/songs?category=%E0%AE%85" },
    @{ Name = 'web_04_number_search.png'; Url = "$BaseUrl/search" },
    @{ Name = 'web_05_lyrics_reader.png'; Url = "$BaseUrl/songs/191" },
    @{ Name = 'web_06_favorites.png'; Url = "$BaseUrl/favorites" },
    @{ Name = 'web_07_song_sheets.png'; Url = "$BaseUrl/sheets" },
    @{ Name = 'web_08_settings.png'; Url = "$BaseUrl/settings" },
    @{ Name = 'web_09_about.png'; Url = "$BaseUrl/info" }
)

foreach ($s in $screens) {
    $outFile = Join-Path $ArtifactDir $s.Name
    Write-Host ('Capturing ' + $s.Name + ' from ' + $s.Url + '...')
    $args = @(
        '--headless=new',
        ('--user-data-dir=' + $edgeProfile),
        '--window-size=480,950',
        '--virtual-time-budget=4000',
        '--hide-scrollbars',
        ('--screenshot=' + $outFile),
        $s.Url
    )
    Start-Process -FilePath $edge -ArgumentList $args -Wait
    if (Test-Path $outFile) {
        Write-Host ('Saved: ' + $outFile)
    } else {
        Write-Host ('Failed to save: ' + $outFile)
    }
}
Write-Host 'All screenshots complete!'
