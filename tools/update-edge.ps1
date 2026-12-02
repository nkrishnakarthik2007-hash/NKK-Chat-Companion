# NKK Chat Companion — GitHub updater for Microsoft Edge (unpacked install)
# Download this script and run it OUTSIDE the extension folder.
$ErrorActionPreference = "Stop"
$RepoZip = "https://github.com/nkrishnakarthik2007-hash/NKK-Chat-Companion/archive/refs/heads/main.zip"
$TempRoot = Join-Path $env:TEMP ("NKK-Companion-Update-" + [guid]::NewGuid().ToString("N"))
$ZipPath = Join-Path $TempRoot "latest.zip"
$ExtractPath = Join-Path $TempRoot "extracted"

try {
    Add-Type -AssemblyName System.Windows.Forms
    Write-Host ""
    Write-Host "NKK Chat Companion — GitHub updater" -ForegroundColor Magenta
    Write-Host "Downloading the latest version from GitHub..." -ForegroundColor Cyan
    New-Item -ItemType Directory -Path $ExtractPath -Force | Out-Null
    Invoke-WebRequest -Uri $RepoZip -OutFile $ZipPath
    Expand-Archive -LiteralPath $ZipPath -DestinationPath $ExtractPath -Force

    $Source = Get-ChildItem -LiteralPath $ExtractPath -Directory | Select-Object -First 1
    if (-not $Source -or -not (Test-Path (Join-Path $Source.FullName "manifest.json"))) {
        throw "The downloaded GitHub archive does not contain a valid extension manifest."
    }
    $RemoteManifest = Get-Content (Join-Path $Source.FullName "manifest.json") -Raw | ConvertFrom-Json
    Write-Host ("Latest GitHub version: " + $RemoteManifest.version) -ForegroundColor Green

    $Picker = New-Object System.Windows.Forms.FolderBrowserDialog
    $Picker.Description = "Select your existing NKK Chat Companion extension folder (the folder containing manifest.json)."
    $Picker.ShowNewFolderButton = $false
    if ($Picker.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) {
        Write-Host "Update cancelled. No files were changed." -ForegroundColor Yellow
        exit 0
    }
    $Target = $Picker.SelectedPath
    $TargetManifestPath = Join-Path $Target "manifest.json"
    if (-not (Test-Path $TargetManifestPath)) {
        throw "The selected folder does not contain manifest.json. Nothing was changed."
    }
    $TargetManifest = Get-Content $TargetManifestPath -Raw | ConvertFrom-Json
    if ($TargetManifest.name -ne "NKK Chat Companion") {
        throw "The selected folder is not recognised as NKK Chat Companion. Nothing was changed."
    }
    if ([version]$RemoteManifest.version -le [version]$TargetManifest.version) {
        Write-Host ("Your installed version (" + $TargetManifest.version + ") is already current or newer.") -ForegroundColor Yellow
        exit 0
    }

    $Backup = $Target.TrimEnd('\') + ".backup-" + (Get-Date -Format "yyyyMMdd-HHmmss")
    Write-Host ("Creating backup: " + $Backup) -ForegroundColor Cyan
    Copy-Item -LiteralPath $Target -Destination $Backup -Recurse
    Write-Host "Installing updated extension files..." -ForegroundColor Cyan
    Copy-Item -Path (Join-Path $Source.FullName "*") -Destination $Target -Recurse -Force

    $Installed = Get-Content $TargetManifestPath -Raw | ConvertFrom-Json
    if ($Installed.version -ne $RemoteManifest.version) {
        throw "Post-update version check failed. Restore your backup folder if needed: $Backup"
    }
    Write-Host ""
    Write-Host ("SUCCESS — NKK Chat Companion updated to v" + $Installed.version) -ForegroundColor Green
    Write-Host ("Backup saved at: " + $Backup) -ForegroundColor Gray
    Write-Host "Now open edge://extensions and click the Reload icon on NKK Chat Companion." -ForegroundColor Cyan
    Start-Process "msedge.exe" "edge://extensions"
}
catch {
    Write-Host ("UPDATE FAILED: " + $_.Exception.Message) -ForegroundColor Red
    Write-Host "If copying had started, check the timestamped backup folder." -ForegroundColor Yellow
}
finally {
    if (Test-Path $TempRoot) { Remove-Item -LiteralPath $TempRoot -Recurse -Force -ErrorAction SilentlyContinue }
    Write-Host ""
    Read-Host "Press Enter to close"
}
