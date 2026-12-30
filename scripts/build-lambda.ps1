# Creates build\function.zip, the file to upload to AWS Lambda (arm64).
# It only works on this computer. It does not contact AWS.
# Run "npm install" in frontend first. Then run this from the project folder:
#   powershell -ExecutionPolicy Bypass -File scripts\build-lambda.ps1

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$build = Join-Path $root 'build'
$work = Join-Path $build 'work'
$package = Join-Path $build 'lambda'
$zip = Join-Path $build 'function.zip'

function Assert-Success($step) {
    if ($LASTEXITCODE -ne 0) { throw "$step failed" }
}

# Start clean, so old files never end up in the package.
if (Test-Path $build) { Remove-Item $build -Recurse -Force }
New-Item -ItemType Directory $work, "$package\src", "$package\node_modules" | Out-Null

Write-Host '1. Building the React pages'
Push-Location (Join-Path $root 'frontend')
try { npm run build; Assert-Success 'The React build' } finally { Pop-Location }
Copy-Item (Join-Path $root 'frontend\dist') (Join-Path $package 'public') -Recurse

Write-Host '2. Installing the backend packages (never .env)'
Copy-Item (Join-Path $root 'backend\src') $work -Recurse
Copy-Item (Join-Path $root 'backend\package.json'), (Join-Path $root 'backend\package-lock.json') $work
Push-Location $work
try {
    # bcrypt already includes its Linux files, so no install script is needed.
    npm ci --omit=dev --ignore-scripts --no-audit --no-fund
    Assert-Success 'npm ci'
} finally { Pop-Location }

Write-Host '3. Joining the backend into one file'
node (Join-Path $PSScriptRoot 'bundle-lambda.mjs') "$work\src\lambda.js" "$package\src\lambda.js"
Assert-Success 'Joining the backend'
Copy-Item "$work\package.json" $package
# Lambda looks for index.handler at the top of the zip file.
Set-Content (Join-Path $package 'index.js') "export { handler } from './src/lambda.js';" -Encoding ascii

# bcrypt stays separate. Copy only what it needs on Lambda's arm64 Linux.
$bcrypt = "$package\node_modules\bcrypt"
New-Item -ItemType Directory "$bcrypt\prebuilds\linux-arm64" | Out-Null
Copy-Item "$work\node_modules\bcrypt\package.json", "$work\node_modules\bcrypt\LICENSE", "$work\node_modules\bcrypt\*.js" $bcrypt
Copy-Item "$work\node_modules\bcrypt\prebuilds\linux-arm64\bcrypt.glibc.node" "$bcrypt\prebuilds\linux-arm64"
Copy-Item "$work\node_modules\node-gyp-build" "$package\node_modules" -Recurse

Write-Host '4. Creating the zip file'
Push-Location $package
try {
    # Compress-Archive writes Windows-style paths that Linux cannot read, so use tar.
    & "$env:SystemRoot\System32\tar.exe" -a -c -f $zip --options zip:compression-level=9 index.js src public node_modules package.json
    Assert-Success 'Creating the zip file'
} finally { Pop-Location }
Remove-Item $work -Recurse -Force

$size = [math]::Round((Get-Item $zip).Length / 1KB)
Write-Host "Done: $zip ($size KB)"
