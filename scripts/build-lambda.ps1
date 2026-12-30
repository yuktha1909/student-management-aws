# Creates build\function.zip, the file to upload to AWS Lambda.
# It only works on this computer. It does not contact AWS.
# Run it from the project folder:
#   powershell -ExecutionPolicy Bypass -File scripts\build-lambda.ps1

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$build = Join-Path $root 'build'
$package = Join-Path $build 'lambda'
$zip = Join-Path $build 'function.zip'

function Assert-Success($step) {
    if ($LASTEXITCODE -ne 0) { throw "$step failed" }
}

# Start clean, so old files never end up in the package.
if (Test-Path $build) { Remove-Item $build -Recurse -Force }
New-Item -ItemType Directory $package | Out-Null

Write-Host '1. Building the React pages'
Push-Location (Join-Path $root 'frontend')
try { npm run build; Assert-Success 'The React build' } finally { Pop-Location }

Write-Host '2. Copying the backend (never .env)'
Copy-Item (Join-Path $root 'backend\src') $package -Recurse
Copy-Item (Join-Path $root 'backend\package.json'), (Join-Path $root 'backend\package-lock.json') $package
Copy-Item (Join-Path $root 'frontend\dist') (Join-Path $package 'public') -Recurse
# Lambda looks for index.handler at the top of the zip file.
Set-Content (Join-Path $package 'index.js') "export { handler } from './src/lambda.js';" -Encoding ascii

Write-Host '3. Installing the backend packages'
Push-Location $package
try {
    # bcrypt already includes its Linux files, so no install script is needed.
    npm ci --omit=dev --ignore-scripts --no-audit --no-fund
    Assert-Success 'npm ci'
    # Lambda runs Linux. Remove the Windows and Mac files.
    Get-ChildItem 'node_modules\bcrypt\prebuilds' -Directory |
        Where-Object { $_.Name -notlike 'linux-*' } |
        Remove-Item -Recurse -Force

    Write-Host '4. Creating the zip file'
    # Compress-Archive writes Windows-style paths that Linux cannot read, so use tar.
    & "$env:SystemRoot\System32\tar.exe" -a -c -f $zip index.js src public node_modules package.json
    Assert-Success 'Creating the zip file'
} finally { Pop-Location }

$size = [math]::Round((Get-Item $zip).Length / 1MB, 1)
Write-Host "Done: $zip ($size MB)"
