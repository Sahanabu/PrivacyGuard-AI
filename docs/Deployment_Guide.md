# PrivacyGuard AI - Deployment Guide

## Architecture

- **Frontend:** Vercel (Next.js)
- **Backend:** Render (Node.js)
- **Database:** MongoDB Atlas

---

## 1. MongoDB Atlas Setup

1. Create account at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free M0 cluster
3. Add database user with password
4. Whitelist IP: `0.0.0.0/0` (or specific IPs for production)
5. Get connection string:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/privacyguard-ai
   ```

---

## 2. Backend Deployment (Render)

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: PrivacyGuard AI"
git remote add origin https://github.com/yourusername/privacyguard-ai.git
git push -u origin main
```

### Step 2: Create Render Web Service
1. Go to [render.com](https://render.com) → New → Web Service
2. Connect GitHub repository
3. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** Node

### Step 3: Environment Variables (Render Dashboard)
```
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-production-secret-min-32-chars
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://your-app.vercel.app
AI_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-api-key
ENCRYPTION_KEY=your-32-char-encryption-key
```

### Step 4: Seed Database
Run locally pointing to Atlas:
```bash
MONGODB_URI=mongodb+srv://... npm run seed
```

---

## 3. Frontend Deployment (Vercel)

### Step 1: Deploy to Vercel
1. Go to [vercel.com](https://vercel.com) → Import Project
2. Select GitHub repository
3. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Next.js

### Step 2: Environment Variables (Vercel Dashboard)
```
NEXT_PUBLIC_API_URL=https://your-backend.onrender.com/api
```

### Step 3: Deploy
Vercel auto-deploys on push to main branch.

---

## 4. Post-Deployment Checklist

- [ ] Backend health check: `GET /api/health`
- [ ] Frontend loads at Vercel URL
- [ ] Login with demo credentials works
- [ ] CORS configured (FRONTEND_URL matches Vercel domain)
- [ ] MongoDB Atlas connection successful
- [ ] AI API key configured (or fallback mode works)
- [ ] Seed admin account created

---

## 5. Custom Domain (Optional)

**Vercel:** Settings → Domains → Add custom domain
**Render:** Settings → Custom Domains → Add domain

Update `FRONTEND_URL` in backend env after adding custom domain.

---

## 6. Production Security

1. Change `JWT_SECRET` to a strong random string (32+ chars)
2. Change `ENCRYPTION_KEY` to a unique 32-char key
3. Restrict MongoDB Atlas IP whitelist
4. Enable Render auto-deploy from main branch only
5. Set up MongoDB Atlas backup
6. Monitor Render logs for errors

---

## Local Development

```bash
# Backend
cd backend && npm install && cp .env.example .env && npm run dev

# Frontend
cd frontend && npm install && cp .env.local.example .env.local && npm run dev
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| CORS error | Verify FRONTEND_URL in backend .env |
| MongoDB connection failed | Check Atlas IP whitelist and credentials |
| 401 on API calls | Check JWT_SECRET matches, token not expired |
| AI responses are generic | Set GEMINI_API_KEY or OPENAI_API_KEY |
| File upload fails | Check uploads/ directory exists on Render (ephemeral disk) |
