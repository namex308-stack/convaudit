$root = "C:\Users\IT\Downloads\convaudit"
Set-Location $root

Write-Host "Starting ConvAudit FastAPI Engine on http://127.0.0.1:8000 ..." -ForegroundColor Green
$backendCmd = "Set-Location '$root'; python -m uvicorn main:app --app-dir backend --reload --port 8000"
Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendCmd

Start-Sleep -Seconds 2

Write-Host "Starting ConvAudit Next.js Frontend on http://127.0.0.1:3000 ..." -ForegroundColor Cyan
npm run dev