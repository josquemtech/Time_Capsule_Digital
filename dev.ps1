$env:PATH = "C:\laragon\bin\nodejs\node-v22;" + $env:PATH
Set-Location $PSScriptRoot
node ./node_modules/next/dist/bin/next dev -p 3001
