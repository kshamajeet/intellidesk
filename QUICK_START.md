# ⚡ Quick Start Guide - 5 Minutes to Launch!

Follow these steps to get your Employee Query System running in 5 minutes.

## ✅ Pre-flight Checklist

- [ ] Node.js v18+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] OpenAI API key ready (from https://platform.openai.com/api-keys)

## 🚀 Launch in 5 Steps

### Step 1: Backend Setup (2 minutes)

```bash
# Navigate to backend
cd backend

# Install dependencies (takes ~1 minute)
npm install

# Create .env file
cp .env.example .env

# Open .env and add your OpenAI API key
# macOS: nano .env
# Windows: notepad .env
```

Add this to `.env`:
```
OPENAI_API_KEY=sk-your-actual-key-here
PORT=3001
NODE_ENV=development
```

### Step 2: Frontend Setup (1 minute)

```bash
# Navigate to frontend (from project root)
cd ../frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

The `.env` should have:
```
VITE_API_URL=http://localhost:3001
```

### Step 3: Start Backend (30 seconds)

```bash
# From backend directory
cd backend
npm start
```

✅ **Success looks like:**
```
✅ OpenAI API key configured
✅ Vector store initialized
✅ Server running successfully!
📡 API available at: http://localhost:3001
```

### Step 4: Start Frontend (30 seconds)

**Open a NEW terminal window**

```bash
# From frontend directory
cd frontend
npm run dev
```

✅ **Success looks like:**
```
VITE v5.x.x ready in xxx ms
➜ Local: http://localhost:5173/
```

### Step 5: Open Browser (10 seconds)

Go to: **http://localhost:5173**

You should see the Employee Query & Solution Center!

## 🎉 First Test

1. **Upload a Document**:
   - Click "Click to upload document"
   - Select a PDF/DOCX/XLSX file
   - Click "Upload Document"
   - Wait for success message

2. **Ask a Question**:
   - Type: "What information is in the uploaded document?"
   - Click Send
   - View the answer with citations!

3. **Try Voice**:
   - Click the microphone button
   - Say your question clearly
   - Click again to stop
   - See transcription and answer!

## 🐛 Quick Fixes

### "Port already in use"
```bash
# Kill the process (macOS/Linux)
lsof -ti:3001 | xargs kill -9
```

### "API key error"
- Check your `.env` file in `backend/`
- Make sure it's named `.env` not `.env.txt`
- Verify your API key is correct

### "Cannot find module"
```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

## 📚 Next Steps

After successful launch:

1. ✅ Read the full [README.md](README.md)
2. ✅ Explore [CUSTOMIZATION_GUIDE.md](CUSTOMIZATION_GUIDE.md)
3. ✅ Upload your actual documents
4. ✅ Customize example queries
5. ✅ Deploy to production

## 💡 Pro Tips

- Keep both terminals open (backend + frontend)
- Check console logs for errors
- Upload test documents before demoing
- Bookmark http://localhost:5173

---

**Need help?** Check README.md for full documentation!

**You're all set! Happy querying! 🚀**
