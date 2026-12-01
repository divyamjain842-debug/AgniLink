$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $PSScriptRoot
$GgExe = Join-Path $RootDir "tools\gg\bin\gg.exe"

if (-not (Test-Path $GgExe)) {
  throw "Graftcode Gateway not found at $GgExe. Run scripts/setup-gateway.ps1 first."
}

$EnvFile = Join-Path $RootDir ".env"
$ProjectKey = ""
if (Test-Path $EnvFile) {
  $line = Get-Content $EnvFile | Where-Object { $_ -match "^GC_PROJECT_KEY=" } | Select-Object -First 1
  if ($line) {
    $ProjectKey = $line.Substring(15).Trim()
  }
}

$LogDir = Join-Path $RootDir ".graftcode\logs"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

$services = @(
  @{ Name = "produce-service"; Path = (Join-Path $RootDir "services\produce-service"); Port = 8080; HttpPort = 8081 },
  @{ Name = "buyer-service"; Path = (Join-Path $RootDir "services\buyer-service"); Port = 8082; HttpPort = 8083 },
  @{ Name = "order-service"; Path = (Join-Path $RootDir "services\order-service"); Port = 8084; HttpPort = 8085 },
  @{ Name = "price-insights-service"; Path = (Join-Path $RootDir "services\price-insights-service"); Port = 8086; HttpPort = 8087 }
)

$pids = @()
foreach ($svc in $services) {
  $args = @(
    "--runtime", "nodejs",
    "--modules", $svc.Path,
    "--port", "$($svc.Port)",
    "--httpPort", "$($svc.HttpPort)",
    "--corsAllowedOrigins", "http://localhost:3000",
    "--verbosity", "info"
  )
  if ($ProjectKey) {
    $args += @("--projectKey", $ProjectKey)
  }

  $outLog = Join-Path $LogDir "$($svc.Name).out.log"
  $errLog = Join-Path $LogDir "$($svc.Name).err.log"

  $proc = Start-Process -FilePath $GgExe -ArgumentList $args -WorkingDirectory $RootDir -RedirectStandardOutput $outLog -RedirectStandardError $errLog -PassThru -WindowStyle Hidden
  $pids += "$($svc.Name)=$($proc.Id)"
  Write-Host "[AgriLink] Started $($svc.Name) (PID $($proc.Id)) -> WS ws://localhost:$($svc.Port)/ws | Vision http://localhost:$($svc.HttpPort)/GV"
}

$pids | Set-Content (Join-Path $LogDir "gateway.pids")
Write-Host "[AgriLink] All 4 Graftcode Gateway microservices launched."
