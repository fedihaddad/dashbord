# Smart Irrigation - Push Notifications Installation Script

Write-Host "📱 Installing Push Notifications Support..." -ForegroundColor Cyan

# Install Expo packages
Write-Host "`n📦 Installing Expo notification packages..." -ForegroundColor Yellow
npx expo install expo-notifications expo-device

# Install backend dependencies
Write-Host "`n📦 Installing backend dependencies..." -ForegroundColor Yellow
cd backend
npm install

Write-Host "`n✅ Installation complete!" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Cyan
Write-Host "1. Start backend server: cd backend; node notification-server.js" -ForegroundColor White
Write-Host "2. Build app for phone: npx expo run:android (or ios)" -ForegroundColor White  
Write-Host "3. Grant notification permissions when prompted" -ForegroundColor White
Write-Host "4. Test notification from app" -ForegroundColor White
Write-Host "`nFor detailed instructions, see NOTIFICATIONS_SETUP.md" -ForegroundColor Yellow
