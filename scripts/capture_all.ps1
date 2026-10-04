$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$edgeProfile = 'D:\Git\thuthiyin-geethangal-web\.edge-profile'
$artifactDir = 'C:\Users\USER\.gemini\antigravity-ide\brain\0af318c0-90c8-45c5-ac92-928aad1c802a'

$screens = @(
    @{ Name = 'web_01_home.png'; Url = 'http://localhost:3000' },
    @{ Name = 'web_02_contents.png'; Url = 'http://localhost:3000/contents' },
    @{ Name = 'web_03_filtered_song_list.png'; Url = 'http://localhost:3000/songs?category=%E0%AE%85' },
    @{ Name = 'web_04_number_search.png'; Url = 'http://localhost:3000/search' },
    @{ Name = 'web_05_lyrics_reader.png'; Url = 'http://localhost:3000/songs/191' },
    @{ Name = 'web_06_favorites.png'; Url = 'http://localhost:3000/favorites' },
    @{ Name = 'web_07_song_sheets.png'; Url = 'http://localhost:3000/sheets' },
    @{ Name = 'web_08_settings.png'; Url = 'http://localhost:3000/settings' },
    @{ Name = 'web_09_about.png'; Url = 'http://localhost:3000/info' }
)

foreach ($s in $screens) {
    $outFile = Join-Path $artifactDir $s.Name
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
