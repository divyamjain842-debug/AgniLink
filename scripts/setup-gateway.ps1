$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $PSScriptRoot
$BinDir = Join-Path $RootDir "tools\gg\bin"
$GgExe = Join-Path $BinDir "gg.exe"

if (Test-Path $GgExe) {
  Write-Host "[AgriLink] Graftcode Gateway already installed at $GgExe"
  exit 0
}

Write-Host "[AgriLink] Downloading Graftcode Gateway (Windows AMD64)..."
New-Item -ItemType Directory -Force -Path $BinDir | Out-Null
$ZipPath = Join-Path $env:TEMP "gg_windows_amd64.zip"
Invoke-WebRequest -Uri "https://github.com/grft-dev/graftcode-gateway/releases/download/v1.5.2/gg_windows_amd64.zip" -OutFile $ZipPath
Expand-Archive -Path $ZipPath -DestinationPath (Join-Path $RootDir "tools\gg") -Force
Remove-Item -Force $ZipPath -ErrorAction SilentlyContinue
Write-Host "[AgriLink] Graftcode Gateway installed successfully at $GgExe"
