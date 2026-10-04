Add-Type -AssemblyName System.Drawing

$sourcePath = 'd:\Git\thuthiyin-geethangal-web\public\icons\applogo2024.jpg'
$src = [System.Drawing.Bitmap]::FromFile($sourcePath)

function Resize-Image($width, $height, $destPath) {
    $dest = New-Object System.Drawing.Bitmap($width, $height)
    $g = [System.Drawing.Graphics]::FromImage($dest)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $g.DrawImage($src, 0, 0, $width, $height)
    $g.Dispose()
    $dest.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $dest.Dispose()
    Write-Host "Generated $destPath"
}

function Create-Maskable($size, $destPath) {
    $dest = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($dest)
    $brush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#005E9B'))
    $g.FillRectangle($brush, 0, 0, $size, $size)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    # Safe zone: 80% of size centered
    $innerSize = [int]($size * 0.8)
    $offset = [int](($size - $innerSize) / 2)
    $g.DrawImage($src, $offset, $offset, $innerSize, $innerSize)
    $g.Dispose()
    $dest.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $dest.Dispose()
    Write-Host "Generated Maskable $destPath"
}

Resize-Image 192 192 'd:\Git\thuthiyin-geethangal-web\public\icons\icon-192.png'
Resize-Image 512 512 'd:\Git\thuthiyin-geethangal-web\public\icons\icon-512.png'
Resize-Image 180 180 'd:\Git\thuthiyin-geethangal-web\public\icons\apple-touch-icon.png'
Create-Maskable 512 'd:\Git\thuthiyin-geethangal-web\public\icons\icon-maskable-512.png'

New-Item -ItemType Directory -Force -Path 'd:\Git\thuthiyin-geethangal-web\public\assets' | Out-Null
Copy-Item -Path $sourcePath -Destination 'd:\Git\thuthiyin-geethangal-web\public\assets\applogo2024.jpg' -Force

$src.Dispose()
Write-Host 'Icons generation complete.'
