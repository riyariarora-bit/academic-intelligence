$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$backend = Join-Path $root 'LearnWise AI backend'
$frontend = Join-Path $root 'learnwise-ai-frontend'

Write-Host "`n=== LearnWise AI preflight ===" -ForegroundColor Cyan
if (-not (Test-Path (Join-Path $backend '.env'))) {
  throw "Backend .env not found. Copy your already-working backend .env into: $backend (do not share it)."
}
if (-not (Test-Path (Join-Path $frontend '.env'))) {
  Copy-Item (Join-Path $frontend '.env.example') (Join-Path $frontend '.env')
  Write-Host 'Created frontend .env with the local API URL.' -ForegroundColor Yellow
}
$envText = Get-Content (Join-Path $backend '.env') -Raw
if ($envText -notmatch '(?m)^\s*DATABASE_URL\s*=\s*\S+') { throw 'DATABASE_URL is missing in backend .env.' }
if ($envText -notmatch '(?m)^\s*JWT_SECRET\s*=\s*\S+') { throw 'JWT_SECRET is missing in backend .env.' }

Write-Host "`n=== Backend tests ===" -ForegroundColor Cyan
Push-Location $backend
try {
  if (-not (Test-Path 'node_modules')) { npm install; if ($LASTEXITCODE -ne 0) { throw 'Backend npm install failed.' } }
  npm test
  if ($LASTEXITCODE -ne 0) { throw 'Backend tests failed.' }
  Write-Host "`n=== Supabase migrations ===" -ForegroundColor Cyan
  npm run db:migrate
  if ($LASTEXITCODE -ne 0) { throw 'Database migrations failed. See the error above.' }
  Write-Host "`n=== Seed competency and question bank (safe to rerun) ===" -ForegroundColor Cyan
  npm run seed
  if ($LASTEXITCODE -ne 0) { throw 'Database seed failed.' }
} finally { Pop-Location }

Write-Host "`n=== Frontend production build ===" -ForegroundColor Cyan
Push-Location $frontend
try {
  if (-not (Test-Path 'node_modules')) { npm install; if ($LASTEXITCODE -ne 0) { throw 'Frontend npm install failed.' } }
  npm run build
  if ($LASTEXITCODE -ne 0) { throw 'Frontend production build failed.' }
} finally { Pop-Location }

Write-Host "`n=== Starting backend and checking Supabase ===" -ForegroundColor Cyan
$backendListener = Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue
if (-not $backendListener) {
  $backendCmd = "Set-Location -LiteralPath '$backend'; npm run dev"
  Start-Process powershell -ArgumentList '-NoExit','-ExecutionPolicy','Bypass','-Command',$backendCmd
}
$dbReady = $false
for ($i = 0; $i -lt 30; $i++) {
  Start-Sleep -Seconds 1
  try {
    $health = Invoke-RestMethod -Uri 'http://localhost:5000/api/health' -TimeoutSec 2
    if ($health.status -eq 'ok' -and $health.database -eq 'connected') { $dbReady = $true; break }
  } catch { }
}
if (-not $dbReady) { throw 'Backend did not confirm a live Supabase database connection. Check the backend terminal and DATABASE_URL.' }

Write-Host "`n=== Starting frontend ===" -ForegroundColor Cyan
$frontendListener = Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue
if (-not $frontendListener) {
  $frontendCmd = "Set-Location -LiteralPath '$frontend'; npm run dev"
  Start-Process powershell -ArgumentList '-NoExit','-ExecutionPolicy','Bypass','-Command',$frontendCmd
}
Start-Sleep -Seconds 2
Start-Process 'http://localhost:5173'

Write-Host "`nLearnWise AI is ready for browser testing." -ForegroundColor Green
Write-Host 'Frontend: http://localhost:5173'
Write-Host 'Backend health: http://localhost:5000/api/health (database=connected)'
