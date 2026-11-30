# Tempora — démarre le serveur Next.js pour Laragon.
$project = "C:\laragon\www\Time_Capsule_Digital"
$nodeDir = "C:\laragon\bin\nodejs\node-v22"
$logDir = "C:\laragon\tmp\tempora"
$port = 3001

$env:Path = "$nodeDir;$env:Path"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

# Vérifier si le port 3001 est déjà en écoute
$running = $false
try {
  $conn = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
  if ($conn) { $running = $true }
} catch {}

if (-not $running) {
  $netstat = netstat -ano | Select-String ":$port\s+.*LISTENING"
  if ($netstat) { $running = $true }
}

if ($running) {
  try {
    $response = Invoke-WebRequest -Uri "http://127.0.0.1:$port" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200 -and $response.Content -match "Tempora") {
      Write-Host "Tempora est déjà disponible sur le port $port."
      exit 0
    }
    Write-Error "Le port $port est occupé par une autre application."
    exit 1
  } catch {
    Write-Error "Le port $port est occupé, mais Tempora ne répond pas. Vérifiez le processus qui l'utilise."
    exit 1
  }
}

Set-Location $project

$next = Join-Path $project "node_modules\next\dist\bin\next"
$nodeExe = Join-Path $nodeDir "node.exe"

Start-Process `
  -FilePath $nodeExe `
  -ArgumentList "`"$next`" dev -p $port" `
  -WorkingDirectory $project `
  -WindowStyle Hidden `
  -RedirectStandardOutput (Join-Path $logDir "server.log") `
  -RedirectStandardError (Join-Path $logDir "server-error.log")

$ready = $false
for ($attempt = 0; $attempt -lt 90; $attempt++) {
  try {
    $response = Invoke-WebRequest -Uri "http://127.0.0.1:$port" -UseBasicParsing -TimeoutSec 3
    if ($response.StatusCode -eq 200 -and $response.Content -match "Tempora") {
      $ready = $true
      break
    }
  } catch {
    Start-Sleep -Seconds 1
  }
}

if (-not $ready) {
  Write-Error "Tempora n'a pas répondu après 90 secondes. Consultez $logDir\server-error.log."
  exit 1
}

Write-Host "Tempora est disponible sur http://Time_Capsule_Digital.test et http://localhost:$port."
