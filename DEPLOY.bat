@echo off
REM Quick Render Deployment Script for Windows

echo.
echo 🚀 KSP Hackathon - Render Deployment Setup
echo ===========================================
echo.

echo Prerequisites Check:
echo    1. GitHub account? (required)
echo    2. Render account at https://render.com (free)
echo    3. Neo4j Aura account at https://neo4j.com/aura (free)
echo.
pause

echo.
echo 📊 Neo4j Aura Setup
echo    1. Go to https://console.neo4j.io
echo    2. Create a FREE instance
echo    3. Copy these values:
echo       - Connection URI (neo4j+s://...)
echo       - Username (neo4j)
echo       - Password (generated)
echo.
pause

echo.
echo 🔧 Step 1: Push to GitHub
echo    1. Create repo: https://github.com/YOUR_USERNAME/ksp-hackathon
echo    2. Run these commands:
echo.
echo       git add .
echo       git commit -m "Prepare for Render deployment"
echo       git push origin main
echo.
pause

echo.
echo 🌐 RENDER.COM SETUP (Manual - Do this in browser)
echo ================================================
echo.
echo STEP 1: Create PostgreSQL Database
echo    1. Go to https://dashboard.render.com
echo    2. Click: New+ ^> PostgreSQL
echo    3. Name: ksp-postgres
echo    4. Create Database
echo    5. Copy the Internal Database URL
echo.
pause

echo STEP 2: Deploy Backend
echo    1. Click: New+ ^> Web Service
echo    2. Connect your GitHub repo
echo    3. Settings:
echo       - Name: ksp-backend
echo       - Environment: Docker
echo       - Build: npm install ^&^& npm run build
echo       - Start: npm run start
echo       - Instance: Free
echo.
echo    4. ADD Environment Variables:
echo       NODE_ENV = production
echo       PORT = 4000
echo       DATABASE_URL = [from PostgreSQL]
echo       NEO4J_URI = [from Neo4j Aura]
echo       NEO4J_USER = neo4j
echo       NEO4J_PASSWORD = [from Neo4j Aura]
echo       FRONTEND_URL = https://ksp-frontend.onrender.com
echo       JWT_SECRET = [random 32+ chars]
echo       ADMIN_USERNAME = admin
echo       ADMIN_PASSWORD = [your secure password]
echo.
echo    5. Deploy!
echo.
pause

echo STEP 3: Deploy Frontend
echo    1. Click: New+ ^> Static Site
echo    2. Connect your GitHub repo
echo    3. Settings:
echo       - Name: ksp-frontend
echo       - Build: cd frontend ^&^& npm install --legacy-peer-deps ^&^& npm run build
echo       - Publish: frontend/dist
echo.
echo    4. ADD Environment Variables:
echo       VITE_API_BASE_URL = https://ksp-backend.onrender.com
echo.
echo    5. Deploy!
echo.
pause

echo STEP 4: Run Database Seed
echo    After backend deploys:
echo    1. Go to Backend service ^> Shell
echo    2. Run: npm run seed
echo.
pause

echo.
echo ✅ DEPLOYMENT COMPLETE!
echo.
echo Access your app at:
echo    Frontend: https://ksp-frontend.onrender.com
echo    Backend:  https://ksp-backend.onrender.com/api/health
echo.
echo Login with:
echo    Username: admin
echo    Password: [the one you set]
echo.
echo Note: Free tier sleeps after 15 min. First request takes ~30 sec.
echo.
pause
