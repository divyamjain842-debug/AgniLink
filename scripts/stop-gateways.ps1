$RootDir = Split-Path -Parent $PSScriptRoot
$PidFile = Join-Path $RootDir ".graftcode\logs\gateway.pids"

if (Test-Path $PidFile) {
  Get-Content $PidFile | ForEach-Object {
    $parts = $_ -split "="
    if ($parts.Length -eq 2) {
      $svcName = $parts[0]
      $procId = [int]$parts[1]
      Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
      Write-Host "[AgriLink] Stopped $svcName (PID $procId)"
    }
  }
  Remove-Item -Force $PidFile -ErrorAction SilentlyContinue
} else {
  Get-Process -Name "gg" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
  Write-Host "[AgriLink] Stopped all running gg processes."
}
