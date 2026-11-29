# Tempora — démarre le serveur Next.js de production pour Laragon.
# Ce script est lancé automatiquement à l'ouverture de session.

$project = "C:\laragon\www\Time_Capsule_Digital"
$nodeDir = "C:\laragon\bin\nodejs\node-v22"
$logDir = "C:\laragon\tmp\tempora"
$port = 3001

$env:Path = "$nodeDir;$env:Path"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

# Déjà démarré : ne rien faire.
$listener = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
if ($listener) { exit 0 }

Set-Location $project

# Construire l'application si le build de production est absent.
if (-not (Test-Path (Join-Path $project ".next\BUILD_ID"))) {
  & (Join-Path $nodeDir "npm.cmd") run build *> (Join-Path $logDir "build.log")
}

$next = Join-Path $project "node_modules\next\dist\bin\next"
Start-Process `
  -FilePath (Join-Path $nodeDir "node.exe") `
  -ArgumentList @($next, "start", "-p", "$port") `
  -WorkingDirectory $project `
  -WindowStyle Hidden `
  -RedirectStandardOutput (Join-Path $logDir "server.log") `
  -RedirectStandardError (Join-Path $logDir "server-error.log")
