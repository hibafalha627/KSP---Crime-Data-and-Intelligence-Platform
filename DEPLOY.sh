#!/bin/bash
# Quick Render Deployment Script

echo "🚀 KSP Hackathon - Render Deployment Setup"
echo "==========================================="

# Step 1: Check prerequisites
echo ""
echo "✅ Prerequisites Check"
echo "   1. GitHub account? (required)"
echo "   2. Render account at https://render.com (free)"
echo "   3. Neo4j Aura account at https://neo4j.com/aura (free)"
echo ""
read -p "   Continue? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
fi

# Step 2: Create Neo4j Aura Instance
echo ""
echo "📊 Neo4j Aura Setup"
echo "   1. Go to https://console.neo4j.io"
echo "   2. Create a FREE instance"
echo "   3. Copy these values:"
echo "      - Connection URI (neo4j+s://...)"
echo "      - Username (neo4j)"
echo "      - Password (generated)"
echo ""
read -p "   Done? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
fi

# Step 3: Push to GitHub
echo ""
echo "🔧 Pushing to GitHub"
echo "   Make sure you have:"
echo "   - Git installed"
echo "   - GitHub repo created: https://github.com/YOUR_USERNAME/ksp-hackathon"
echo ""
read -p "   Ready to push? (y/n) " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    git add .
    git commit -m "Prepare for Render deployment"
    git push origin main
    echo "✅ Pushed to GitHub"
fi

# Step 4: Manual Render Setup
echo ""
echo "🌐 Render.com Setup (Manual)"
echo "========================================="
echo ""
echo "Step 1: Create PostgreSQL Database"
echo "   1. Go to https://dashboard.render.com"
echo "   2. Click: New+ → PostgreSQL"
echo "   3. Name: ksp-postgres"
echo "   4. Region: (closest to you)"
echo "   5. PostgreSQL Version: 15"
echo "   6. Create Database"
echo "   7. Copy: Internal Database URL"
echo ""

echo "Step 2: Deploy Backend"
echo "   1. Click: New+ → Web Service"
echo "   2. Connect: Your ksp-hackathon GitHub repo"
echo "   3. Settings:"
echo "      - Name: ksp-backend"
echo "      - Environment: Docker"
echo "      - Build Command: npm install && npm run build"
echo "      - Start Command: npm run start"
echo "      - Instance Type: Free"
echo ""
echo "   4. Environment Variables (click Add):"
echo "      NODE_ENV = production"
echo "      PORT = 4000"
echo "      DATABASE_URL = [paste from PostgreSQL]"
echo "      NEO4J_URI = [from Neo4j Aura]"
echo "      NEO4J_USER = neo4j"
echo "      NEO4J_PASSWORD = [from Neo4j Aura]"
echo "      FRONTEND_URL = https://ksp-frontend.onrender.com"
echo "      JWT_SECRET = [generate random 32+ char string]"
echo "      ADMIN_USERNAME = admin"
echo "      ADMIN_PASSWORD = [your secure password]"
echo ""
echo "   5. Deploy!"
echo ""

echo "Step 3: Deploy Frontend"
echo "   1. Click: New+ → Static Site"
echo "   2. Connect: Your ksp-hackathon GitHub repo"
echo "   3. Settings:"
echo "      - Name: ksp-frontend"
echo "      - Build Command: cd frontend && npm install --legacy-peer-deps && npm run build"
echo "      - Publish Directory: frontend/dist"
echo ""
echo "   4. Environment Variables:"
echo "      VITE_API_BASE_URL = https://ksp-backend.onrender.com"
echo ""
echo "   5. Deploy!"
echo ""

echo "Step 4: Run Migrations"
echo "   After backend deploys:"
echo "   1. Go to Backend service → Shell"
echo "   2. Run: npm run seed"
echo ""

echo ""
echo "✅ DEPLOYMENT COMPLETE!"
echo ""
echo "Access your app:"
echo "   Frontend: https://ksp-frontend.onrender.com"
echo "   Backend:  https://ksp-backend.onrender.com/api/health"
echo ""
echo "Default Login:"
echo "   Username: admin"
echo "   Password: [the one you set]"
echo ""
echo "⚠️  Note: Free tier sleeps after 15 min of inactivity"
echo "    First request takes ~30 sec to wake up"
