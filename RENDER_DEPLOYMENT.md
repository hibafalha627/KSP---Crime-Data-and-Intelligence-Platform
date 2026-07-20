# Production Deployment Guide for Render

## Prerequisites
1. GitHub account with this repo pushed
2. Render account (free at render.com)
3. Neo4j Aura account (free tier at neo4j.com/aura)

## Step-by-Step Setup

### 1. Push to GitHub
```bash
cd d:\projects\ksp hackathon
git init
git add .
git commit -m "Initial commit - KSP Hackathon Intelligence Platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ksp-hackathon.git
git push -u origin main
```

### 2. Create Neo4j Aura Instance (Free)
- Go to https://console.neo4j.io
- Create free instance
- Copy connection details (URI, username, password)
- Save these for later

### 3. Deploy on Render

#### Option A: Using render.yaml (Recommended)
1. Go to https://dashboard.render.com
2. Click "New +" → "Blueprint"
3. Connect GitHub repo
4. Select `render.yaml`
5. Render will auto-create all services

#### Option B: Manual Setup
Follow steps below for each service:

##### Step 3a: Create PostgreSQL
1. Dashboard → New → PostgreSQL
2. Name: `ksp-postgres`
3. Use free tier
4. Render creates DATABASE_URL automatically

##### Step 3b: Deploy Backend
1. Dashboard → New → Web Service
2. Connect GitHub repo
3. Settings:
   - **Name**: ksp-backend
   - **Runtime**: Docker
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
   - **Plan**: Free
4. Add Environment Variables:
   ```
   NODE_ENV=production
   PORT=4000
   DATABASE_URL=[from PostgreSQL service]
   NEO4J_URI=[from Neo4j Aura]
   NEO4J_USER=[from Neo4j Aura]
   NEO4J_PASSWORD=[from Neo4j Aura]
   JWT_SECRET=[generate random string]
   ADMIN_USERNAME=admin
   ADMIN_PASSWORD=[generate random password]
   OLLAMA_HOST=http://ollama:11434
   OLLAMA_MODEL=phi3:mini
   ```
5. Deploy

##### Step 3c: Deploy Frontend
1. Dashboard → New → Static Site
2. Connect GitHub repo
3. Settings:
   - **Name**: ksp-frontend
   - **Build Command**: `cd frontend && npm install --legacy-peer-deps && npm run build`
   - **Publish Directory**: `frontend/dist`
4. Add Environment Variables:
   ```
   VITE_API_URL=https://ksp-backend.onrender.com
   ```
5. Deploy

### 4. Configure CORS (Backend)

Update `backend/src/app.ts`:
```typescript
app.use(cors({
  origin: ['https://ksp-frontend.onrender.com', 'http://localhost:5173'],
  credentials: true
}));
```

### 5. Update Frontend API URL

Create `frontend/.env.production`:
```
VITE_API_BASE_URL=https://ksp-backend.onrender.com
```

Update `frontend/src/services/api.ts`:
```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  // ...
});
```

### 6. Database Migrations

After backend deploys, run migrations:
1. Go to backend service on Render
2. Click "Shell"
3. Run: `npm run prisma:migrate:deploy && npm run prisma:db:seed`

### 7. Verify Deployment

- Frontend: https://ksp-frontend.onrender.com
- Backend API: https://ksp-backend.onrender.com/api/health
- Should see: `{"status":"ok"}`

## Important Notes

- **Free tier sleeps after 15 min inactivity** - first request takes 30s to wake up
- **No Ollama support** - AI assistant won't work without external Ollama. Options:
  - Remove AI features for now
  - Use Ollama cloud services (render AI, together.ai)
  - Deploy Ollama separately on another platform
- **Database size limits** - Free PostgreSQL limited to 1GB
- **Bandwidth** - Limited on free tier

## For Production (Paid)

Consider upgrading to:
- **Paid Render plans** ($7+/month) - no sleep, better performance
- **External Neo4j Aura** - already have this
- **Separate Ollama service** - on paid Render or external

## Troubleshooting

If backend fails:
- Check logs: `Render Dashboard → Service → Logs`
- Verify DATABASE_URL, NEO4J_* env vars
- Ensure migrations ran successfully

If frontend can't connect:
- Check CORS settings in backend
- Verify VITE_API_BASE_URL in frontend env
- Check browser console for API errors
