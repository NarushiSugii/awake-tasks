$items = @{
    "desk" = "desk"
    "book" = "book"
    "scissors" = "scissors"
    "toothbrush" = "toothbrush"
    "shoe" = "shoe"
    "hat" = "hat"
    "cup" = "cup"
    "spoon" = "spoon"
    "airplane" = "airplane"
    "bicycle" = "bicycle"
    "pencil" = "pencil"
    "tv" = "television"
    "fridge" = "refrigerator"
    "tree" = "tree"
    "flower" = "flower"
    "moon" = "moon"
    "sun" = "sun"
    "bag" = "bag"
}

$outDir = "c:\Users\caval\OneDrive\デスクトップ\antigravity\awake task\assets\stimuli"

if (-not (Test-Path $outDir)) { 
    New-Item -ItemType Directory -Path $outDir | Out-Null
}

foreach ($item in $items.GetEnumerator()) {
    $filename = $item.Key + ".png"
    $keyword = $item.Value
    $url = "https://loremflickr.com/400/400/$keyword"
    $outPath = Join-Path $outDir $filename
    
    Write-Host "Downloading $filename from $url ..."
    try {
        Invoke-WebRequest -Uri $url -OutFile $outPath -UseBasicParsing
        Write-Host "Success: $filename"
    } catch {
        Write-Host "Failed to download $filename"
    }
}
Write-Host "All downloads finished."
