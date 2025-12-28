# 🚀 Deployment Guide - Employee Query & Solution Center

## ✨ New Features Added

### 1. ✅ Multiple File Upload
- Upload multiple documents at once
- Progress indicator showing "Uploading 2/5..."
- Individual file removal before upload
- Batch processing with error handling

### 2. ✅ Persistent Storage
- Documents persist across server restarts
- Automatic loading of previously uploaded documents
- JSON-based document database
- Files stored permanently in uploads directory

### 3. ✅ Citations with Filenames
- Every response includes source document name
- Shows upload date and participants (if available)
- Multiple sources displayed clearly

---

## 📋 Pre-Deployment Checklist

Before deploying, ensure:

- [ ] All features tested locally
- [ ] Multiple documents uploaded successfully
- [ ] Documents persist after backend restart
- [ ] Citations show correct filenames
- [ ] Voice input tested
- [ ] OpenAI API key has sufficient credits
- [ ] .env files configured properly

---

## 🌐 Deployment Options

### Option 1: Render.com (Recommended - Free Tier Available)

**Why Render:**
- ✅ Free tier available
- ✅ Auto-deploy from GitHub
- ✅ Persistent disk storage
- ✅ Easy SSL certificates
- ✅ Environment variables support

#### Step 1: Prepare Repository

```bash
# Initialize git (if not already)
cd employee-query-system
git init
git add .
git commit -m "Initial commit - Employee Query System"

# Create GitHub repository and push
git remote add origin https://github.com/your-username/employee-query-system.git
git branch -M main
git push -u origin main
```

#### Step 2: Deploy Backend on Render

1. Go to https://render.com and sign up
2. Click **"New +" → "Web Service"**
3. Connect your GitHub repository
4. Configure:
   - **Name:** employee-query-backend
   - **Root Directory:** backend
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free

5. Add Environment Variables:
   ```
   OPENAI_API_KEY=your_key_here
   PORT=3001
   NODE_ENV=production
   ```

6. Add Persistent Disk (Important!):
   - Go to **"Disks"** tab
   - Add disk: `/opt/render/project/src/uploads` (size: 1GB)
   - Add disk: `/opt/render/project/src/data` (size: 100MB)

7. Click **"Create Web Service"**

8. **Copy the deployed URL** (e.g., `https://employee-query-backend.onrender.com`)

#### Step 3: Deploy Frontend on Render

1. Click **"New +" → "Static Site"**
2. Connect same GitHub repository
3. Configure:
   - **Name:** employee-query-frontend
   - **Root Directory:** frontend
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** dist

4. Add Environment Variable:
   ```
   VITE_API_URL=https://employee-query-backend.onrender.com
   ```
   (Use the backend URL from Step 2)

5. Click **"Create Static Site"**

6. Your app will be live at: `https://employee-query-frontend.onrender.com`

---

### Option 2: Railway.app (Easier, Paid After Free Trial)

**Why Railway:**
- ✅ Super easy deployment
- ✅ Auto-detects Node.js
- ✅ Persistent volumes
- ✅ $5/month credit free
- ✅ One-click deploy

#### Deploy on Railway

1. Go to https://railway.app
2. Click **"Start a New Project"**
3. Connect GitHub repository
4. Railway will detect both frontend and backend
5. Add environment variables for backend:
   ```
   OPENAI_API_KEY=your_key_here
   ```
6. Add volume for backend:
   - Mount point: `/app/uploads`
   - Size: 1GB

7. Deploy! Railway handles the rest.

---

### Option 3: Vercel (Frontend) + Railway (Backend)

**Best Performance Setup:**

#### Frontend on Vercel:

```bash
cd frontend
vercel
```

Follow prompts:
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`

Add environment variable:
```
VITE_API_URL=your_backend_url
```

#### Backend on Railway:

Same as Option 2 above.

---

### Option 4: Self-Hosted (VPS/AWS/DigitalOcean)

If you have your own server:

#### Setup:

```bash
# On your server
git clone https://github.com/your-username/employee-query-system.git
cd employee-query-system

# Backend setup
cd backend
npm install
cp .env.example .env
# Edit .env with your API key
npm start

# Frontend setup (in new terminal)
cd ../frontend
npm install
npm run build

# Serve frontend with nginx or serve
npx serve -s dist -p 5173
```

#### Use PM2 for Process Management:

```bash
# Install PM2
npm install -g pm2

# Start backend
cd backend
pm2 start npm --name "query-backend" -- start

# Build and serve frontend
cd ../frontend
npm run build
pm2 start npx --name "query-frontend" -- serve -s dist -p 5173

# Save PM2 config
pm2 save
pm2 startup
```

---

## 🔒 Security Checklist

Before going live:

- [ ] Change all default passwords
- [ ] Add rate limiting (optional)
- [ ] Enable HTTPS (automatic on Render/Vercel)
- [ ] Validate API key has spending limits
- [ ] Add authentication if needed (for internal use)
- [ ] Review CORS settings
- [ ] Set up error monitoring (Sentry, optional)

---

## 📊 Cost Estimates

### Monthly Costs:

**Render.com (Recommended):**
- Backend: $0 (Free tier) or $7/month (Starter)
- Frontend: $0 (Free tier)
- **Total: $0-7/month**

**Railway.app:**
- Backend: ~$5/month
- Frontend: Included
- **Total: ~$5/month**

**OpenAI API:**
- Embeddings: ~$0.02 per 1000 docs
- GPT-4o-mini: ~$0.15 per 1M tokens
- Whisper: ~$0.006 per minute
- **Estimated: $10-30/month for 50 users**

**Total Monthly Cost: $10-40/month**

---

## 🧪 Testing After Deployment

1. **Upload Test:**
   - Upload 2-3 documents
   - Verify success messages

2. **Query Test:**
   - Ask questions from documents
   - Verify citations show correct filenames

3. **Persistence Test:**
   - Restart backend service
   - Check if documents are still searchable
   - Try querying without re-uploading

4. **Voice Test:**
   - Test microphone permissions (HTTPS required!)
   - Record and transcribe a query

5. **Performance Test:**
   - Upload larger file (~5MB)
   - Measure query response time (should be <8 seconds)

---

## 🐛 Common Deployment Issues

### Issue 1: "CORS Error"

**Fix:** Update backend CORS settings

```javascript
// backend/src/server.js
app.use(cors({
  origin: ['https://your-frontend-url.com'],
  credentials: true
}));
```

### Issue 2: "Files Not Persisting"

**Fix:** Ensure persistent disk/volume is mounted
- Render: Add disk in dashboard
- Railway: Add volume in settings

### Issue 3: "API Timeout"

**Fix:** Increase timeout in frontend

```javascript
// frontend/src/components/DocumentUpload.jsx
timeout: 300000, // 5 minutes
```

### Issue 4: "Voice Not Working"

**Fix:** Voice requires HTTPS (automatic on all platforms)
- HTTP: Voice won't work
- HTTPS: Voice works ✅

---

## 📈 Monitoring & Maintenance

### Daily:
- Check OpenAI API usage dashboard
- Monitor error logs

### Weekly:
- Review uploaded documents
- Clean up old/duplicate files
- Check disk space usage

### Monthly:
- Update dependencies: `npm update`
- Review and optimize costs
- Backup documents database

---

## 🎯 Quick Deploy Commands

### Render (via CLI):

```bash
# Install Render CLI
npm install -g @render/cli

# Deploy
render-cli deploy
```

### Railway (via CLI):

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway up
```

---

## ✅ Deployment Complete!

After deployment, you'll have:

1. ✅ **Live URL** for your app
2. ✅ **Persistent storage** for documents
3. ✅ **HTTPS** enabled automatically
4. ✅ **Auto-scaling** (Render/Railway)
5. ✅ **Monitoring** via platform dashboard

---

## 🆘 Need Help?

Common issues and fixes:

1. **Backend not starting:** Check logs for environment variable errors
2. **Frontend not connecting:** Verify VITE_API_URL is correct
3. **Documents not saving:** Check persistent disk is mounted
4. **Slow performance:** Upgrade to paid tier or optimize chunk size

---

## 🎉 You're Live!

Your Employee Query & Solution Center is now deployed and accessible worldwide!

**Share your URL with your team and start getting those productivity gains!** 🚀

**Next Steps:**
1. Share the URL with stakeholders
2. Train team members
3. Gather feedback
4. Iterate and improve

---

**Built with ❤️ using React, Node.js, LangChain, and OpenAI**
