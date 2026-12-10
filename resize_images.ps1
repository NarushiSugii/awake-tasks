Add-Type -AssemblyName System.Drawing
$srcDir = (Resolve-Path ".\assets\stimuli").Path
$outDir = ".\assets\stimuli\low_res"
$outDirAbsolute = Join-Path (Get-Location).Path "assets\stimuli\low_res"

if (-not (Test-Path $outDir)) { 
    New-Item -ItemType Directory -Path $outDir | Out-Null
}

$images = Get-ChildItem -Path $srcDir -Filter *.png
foreach ($img in $images) {
    try {
        $bmp = [System.Drawing.Image]::FromFile($img.FullName)
        
        # Scale down to max 256x256 while preserving aspect ratio
        $targetSize = 400
        $scale = [math]::Min($targetSize / $bmp.Width, $targetSize / $bmp.Height)
        
        if ($scale -lt 1.0) {
            $newWidth = [int][math]::Round($bmp.Width * $scale)
            $newHeight = [int][math]::Round($bmp.Height * $scale)
        } else {
            $newWidth = [int]$bmp.Width
            $newHeight = [int]$bmp.Height
        }

        $newBmp = New-Object System.Drawing.Bitmap($newWidth, $newHeight)
        $g = [System.Drawing.Graphics]::FromImage($newBmp)
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        clear-host # just to avoid outputting to console
        $g.DrawImage($bmp, 0, 0, $newWidth, $newHeight)
        
        $outPath = Join-Path $outDirAbsolute $img.Name
        
        # Save as JPG to further reduce size if needed, but keeping PNG to maintain transparency if any.
        # Although the prompt used 'pure white background', PNG compresses photography worse than JPG. 
        # But we'll stick to PNG for now as original format.
        $newBmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
        
        $g.Dispose()
        $newBmp.Dispose()
        $bmp.Dispose()
        
        Write-Host "Optimized: $($img.Name)"
    } catch {
        Write-Host "Failed to optimize $($img.Name): $_"
    }
}
Write-Host "Done!"
