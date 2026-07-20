# 🚀 KSP HACKATHON - LIVE DEPLOYMENT GUIDE

> Get your KSP Intelligence Platform live on the internet in 15 minutes using Render

## 📋 What You'll Get

✅ **Frontend** - Accessible at `https://ksp-frontend.onrender.com`  
✅ **Backend API** - Accessible at `https://ksp-backend.onrender.com`  
✅ **PostgreSQL Database** - Hosted on Render (1GB free)  
✅ **Neo4j Graph DB** - Free tier on Neo4j Aura  
✅ **SSL/HTTPS** - Automatic, free

## 🛠️ Prerequisites (5 minutes)

### 1. GitHub Account
- Create one at https://github.com if you don't have
- Push this project to a new repo

### 2. Render Account (Free)
- Sign up at https://render.com
- No credit card needed for free tier

### 3. Neo4j Aura Account (Free)
- Sign up at https://neo4j.com/aura
- Create a FREE instance
- Note the: **URI, Username, Password**

---

## 🔧 Deployment Steps

### STEP 1: Push Code to GitHub

```bash
cd d:\projects\ksp hackathon

# Initialize git if not already done
git init
git add .
git commit -m "KSP Hackathon - Ready for Render deployment"

# Create repo on GitHub.com first, then:
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ksp-hackathon.git
git push -u origin main
```

**Replace YOUR_USERNAME with your actual GitHub username**

---

### STEP 2: Create Database on Render

1. Go to https://dashboard.render.com
2. Click **"New +" → "PostgreSQL"**
3. Fill in:
   - **Name**: `ksp-postgres`
   - **Database**: `ksp_db` (auto-filled)
   - **Username**: `ksp_user` (or your choice)
   - **Region**: Select closest to you
   - **PostgreSQL Version**: 15
4. Click **"Create Database"**
5. **COPY** the **"Internal Database URL"** - you'll need this

Example: `postgresql://user:pass@hostname:5432/ksp_db`

---

### STEP 3: Deploy Backend API

1. Go to https://dashboard.render.com
2. Click **"New +" → "Web Service"**
3. Choose **GitHub** and connect if needed
4. Select repo: `ksp-hackathon`
5. Fill in:
   - **Name**: `ksp-backend`
   - **Environment**: `Docker`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
   - **Instance Type**: `Free`

6. **Click "Advanced" → "Add Environment Variable"** for each:

   | Key | Value |
   |-----|-------|
   | `NODE_ENV` | `production` |
   | `PORT` | `4000` |
   | `DATABASE_URL` | [Paste PostgreSQL URL from Step 2] |
   | `NEO4J_URI` | [From Neo4j Aura, e.g. `neo4j+s://xxxxx.databases.neo4j.io`] |
   | `NEO4J_USER` | `neo4j` |
   | `NEO4J_PASSWORD` | [From Neo4j Aura] |
   | `FRONTEND_URL` | `https://ksp-frontend.onrender.com` |
   | `JWT_SECRET` | `your-random-secret-key-min-32-characters-long` |
   | `ADMIN_USERNAME` | `admin` |
   | `ADMIN_PASSWORD` | `YourSecurePassword123!` |

7. Click **"Create Web Service"**
8. Wait for deployment (2-3 minutes)
9. **COPY** the URL: `https://ksp-backend.onrender.com`

---

### STEP 4: Deploy Frontend

1. Go to https://dashboard.render.com
2. Click **"New +" → "Static Site"**
3. Select repo: `ksp-hackathon`
4. Fill in:
   - **Name**: `ksp-frontend`
   - **Build Command**: `cd frontend && npm install --legacy-peer-deps && npm run build`
   - **Publish Directory**: `frontend/dist`

5. **Click "Advanced" → "Add Environment Variable"**:

   | Key | Value |
   |-----|-------|
   | `VITE_API_BASE_URL` | `https://ksp-backend.onrender.com` |

6. Click **"Create Static Site"**
7. Wait for deployment (2-3 minutes)

---

### STEP 5: Initialize Database

1. Go to Backend service → Click **"Shell"**
2. Run:
   ```bash
   npm run seed
   ```
3. You should see output like:
   ```
   Seed complete { adminId: '...', seededCases: 3 }
   ```

---

## ✅ Verify Deployment

### Test Backend
Open in browser:
```
https://ksp-backend.onrender.com/api/health
```

Should return:
```json
{
  "status": "ok",
  "environment": "production"
}
```

### Test Frontend
Open in browser:
```
https://ksp-frontend.onrender.com
```

### Login
- **Username**: `admin`
- **Password**: `YourSecurePassword123!` (the one you set)

---

## 🎉 You're Live!

Your app is now publicly accessible:
- **Frontend**: https://ksp-frontend.onrender.com
- **Backend**: https://ksp-backend.onrender.com

---

## ⚙️ Important Notes

### Free Tier Limitations
- ❌ Services sleep after 15 minutes of inactivity
- ⏱️ First request takes ~30 seconds to wake up
- 📊 PostgreSQL limited to 1GB
- 🚫 No Ollama (AI features won't work without paid plan or external service)

### To Remove Inactivity Sleep
Upgrade to paid plans:
- **Backend**: $7/month
- **PostgreSQL**: $7/month
- **Total**: ~$14/month for production-ready

### AI Features (Ollama)
Not included in free tier. Options:
1. **Remove AI features** (easiest for hackathon)
2. **Use Together.ai** (free API tier)
3. **Deploy Ollama separately** (paid Render service)

### Custom Domain
To add your own domain (e.g., `myapp.com`):
1. Go to Frontend service → Settings → Custom Domains
2. Add your domain
3. Update DNS records (Render provides instructions)

---

## 🔍 Troubleshooting

### Backend Won't Deploy
1. Check logs: Service → Logs (at bottom)
2. Common issues:
   - DATABASE_URL missing
   - NEO4J credentials wrong
   - JWT_SECRET not set

### Frontend Shows Errors
1. Check browser console (F12)
2. Verify `VITE_API_BASE_URL` is correct
3. Check backend is responding: `https://ksp-backend.onrender.com/api/health`

### Database Connection Failed
1. Verify DATABASE_URL is correct
2. Check PostgreSQL service is running
3. Try running `npm run seed` again in backend Shell

---

## 📞 Need Help?

Check these files in your project:
- `RENDER_DEPLOYMENT.md` - Detailed guide
- `backend/.env.production` - Environment variables template
- `frontend/.env.production` - Frontend env template

---

## 🎓 Next Steps (Advanced)

1. **Add Custom Domain** - Point your domain to Render
2. **Enable HTTPS** - Already automatic on Render
3. **Set Up Monitoring** - Render dashboard has logs and metrics
4. **Add More Services** - Neo4j, Redis, etc.
5. **Upgrade to Paid** - For production reliability

---

**Happy deploying! 🚀**
