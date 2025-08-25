# Reset Bible Focus App
# This script clears all caches and restarts the app cleanly

Write-Host "Resetting Bible Focus App..." -ForegroundColor Green

# Kill existing processes
Write-Host "Killing existing Node processes..." -ForegroundColor Yellow
taskkill /f /im node.exe 2>$null

# Kill ports
Write-Host "Freeing up ports..." -ForegroundColor Yellow
npx kill-port 8081 8082 2>$null

# Clear caches
Write-Host "Clearing Metro cache..." -ForegroundColor Yellow
npx expo start --clear --no-dev --minify

Write-Host "App reset complete! You can now start fresh." -ForegroundColor Green
