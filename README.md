# 🚀 Employee Query & Solution Center

An intelligent document query system powered by AI that allows employees to upload documents and get instant answers using text or voice queries.

## 📋 Features

- 📄 **Document Upload**: Support for PDF, DOCX, and XLSX files
- 🎤 **Voice Queries**: Ask questions using your microphone (powered by OpenAI Whisper)
- 💬 **Text Queries**: Type your questions directly
- 🔍 **Smart Search**: RAG (Retrieval Augmented Generation) using LangChain + ChromaDB
- 📚 **Citations**: Every answer includes source documents with dates and participants
- 💡 **Follow-up Suggestions**: AI-generated related questions
- ⚡ **Real-time Processing**: Fast responses (< 8 seconds)
- 🎨 **Modern UI**: Beautiful, responsive design with Tailwind CSS

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **LangChain** - RAG orchestration
- **ChromaDB** - Vector database
- **OpenAI API** - Embeddings, Whisper, GPT-4o-mini

## 📦 Prerequisites

Before you begin, make sure you have:

1. **Node.js** (v18 or higher)
   ```bash
   node --version  # Should show v18.x.x or higher
   ```

2. **npm** (comes with Node.js)
   ```bash
   npm --version
   ```

3. **OpenAI API Key**
   - Get your API key from: https://platform.openai.com/api-keys
   - You'll need billing set up with credits

4. **Python 3.8+** (optional, for ChromaDB server)
   ```bash
   python --version  # or python3 --version
   ```

## 🚀 Quick Start

### Step 1: Clone or Download the Project

```bash
cd employee-query-system
```

### Step 2: Set Up Backend

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file from template
cp .env.example .env

# Edit .env and add your OpenAI API key
# OPENAI_API_KEY=sk-your-actual-api-key-here
```

**Edit the `.env` file:**
```bash
# macOS/Linux
nano .env

# Windows
notepad .env
```

Add your OpenAI API key:
```
OPENAI_API_KEY=sk-your-actual-api-key-here
PORT=3001
NODE_ENV=development
```

### Step 3: Set Up Frontend

```bash
# Navigate to frontend directory (from project root)
cd ../frontend

# Install dependencies
npm install

# Create .env file from template
cp .env.example .env
```

The frontend `.env` should contain:
```
VITE_API_URL=http://localhost:3001
```

### Step 4: Create Uploads Directory

```bash
# From project root
mkdir -p backend/uploads
```

### Step 5: (Optional) Install ChromaDB

For persistent vector storage:

```bash
# Install ChromaDB
pip install chromadb

# Run ChromaDB server (in a separate terminal)
chroma run --path ./chroma_data
```

**Note**: The app will work without ChromaDB but won't persist data between restarts.

### Step 6: Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

You should see:
```
✅ Server running successfully!
📡 API available at: http://localhost:3001
🏥 Health check: http://localhost:3001/health
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### Step 7: Access the Application

Open your browser and go to: **http://localhost:5173**

## 📖 Usage Guide

### 1. Upload Documents

1. Click "Click to upload document" in the Upload Documents section
2. Select a PDF, DOCX, or XLSX file (max 10MB)
3. Click "Upload Document"
4. Wait for processing (you'll see a success message)

### 2. Ask Questions (Text)

1. Type your question in the text input
2. Click the send button or press Enter
3. View the answer with citations in the right panel

### 3. Ask Questions (Voice)

1. Click the microphone button
2. Speak your question clearly
3. Click again to stop recording
4. Wait for transcription and answer

### 4. Use Example Queries

Click any of the example queries to auto-fill the question field.

## 🧪 Testing

### Test the Backend

```bash
# Health check
curl http://localhost:3001/health

# Expected response:
# {"status":"healthy","timestamp":"...","vectorStoreInitialized":true}
```

### Test Upload

```bash
# Create a test document
cd backend/uploads
echo "Test document content" > test.txt

# Then upload via the UI
```

### Test Queries

Try these sample queries:

1. **"What is the decision taken on sending messages by cron"**
   - Expected: Answer based on uploaded documents or "couldn't find" message

2. **"Can a patient be its own legal guardian?"**
   - Expected: Relevant answer with citations

3. **"Do the main flows of communication have dynamic fields"**
   - Expected: Answer with document references

### What Success Looks Like

✅ Backend starts without errors
✅ Frontend loads at http://localhost:5173
✅ Can upload documents (see success message)
✅ Text queries return answers
✅ Voice queries transcribe and answer
✅ Citations show document names
✅ Follow-up questions appear

## 🔧 Troubleshooting

### Port Already in Use

**Problem**: Backend fails with "Port 3001 already in use"

**Solution**:
```bash
# macOS/Linux - Find and kill process
lsof -ti:3001 | xargs kill -9

# Windows - Find and kill process
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# OR change port in backend/.env
PORT=3002
```

### API Key Error

**Problem**: "OpenAI API key not set" or "Invalid API key"

**Solution**:
1. Check your `.env` file in the backend directory
2. Make sure it's named `.env` (not `.env.txt`)
3. Verify your API key is correct from OpenAI dashboard
4. Restart the backend server

### Documents Not Loading

**Problem**: Uploads fail or documents don't process

**Solutions**:
1. Check file size (max 10MB)
2. Verify file format (PDF, DOCX, XLSX only)
3. Check backend console for errors
4. Ensure `uploads/` directory exists:
   ```bash
   mkdir -p backend/uploads
   ```

### ChromaDB Errors

**Problem**: Vector store initialization fails

**Solution**:
```bash
# Install ChromaDB
pip install chromadb

# Run in separate terminal
chroma run --path ./chroma_data
```

Or continue without ChromaDB (in-memory mode only).

### Voice Recording Not Working

**Problem**: Microphone doesn't record

**Solutions**:
1. Check browser permissions for microphone
2. Try in Chrome/Edge (best support)
3. Use HTTPS in production (required for microphone access)
4. Check browser console for errors

### Slow Responses

**Problem**: Queries take > 10 seconds

**Solutions**:
1. Check your internet connection (API calls to OpenAI)
2. Reduce chunk size in `vectorService.js` (line 60)
3. Decrease number of results (`topK` parameter)
4. Use ChromaDB server instead of in-memory

## 📁 Project Structure

```
employee-query-system/
├── backend/                    # Node.js backend
│   ├── src/
│   │   ├── config/
│   │   │   └── openai.js      # OpenAI configuration
│   │   ├── services/
│   │   │   ├── documentService.js   # PDF/DOCX/XLSX parsing
│   │   │   ├── vectorService.js     # ChromaDB & embeddings
│   │   │   └── queryService.js      # RAG logic
│   │   ├── routes/
│   │   │   ├── documents.js   # Upload endpoints
│   │   │   └── query.js       # Query endpoints
│   │   └── server.js          # Express server
│   ├── uploads/               # Uploaded documents
│   ├── package.json
│   └── .env                   # Environment variables
│
├── frontend/                  # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── DocumentUpload.jsx
│   │   │   ├── QueryInterface.jsx
│   │   │   ├── ResponseDisplay.jsx
│   │   │   └── VoiceRecorder.jsx
│   │   ├── App.jsx            # Main component
│   │   ├── main.jsx           # Entry point
│   │   └── index.css          # Tailwind styles
│   ├── package.json
│   └── .env                   # Environment variables
│
├── README.md                  # This file
├── CUSTOMIZATION_GUIDE.md     # Customization instructions
└── .gitignore                 # Git ignore rules
```

## 🌐 Deployment

### Option 1: Render.com (Recommended)

**Backend**:
1. Create new Web Service on Render
2. Connect your GitHub repo
3. Build command: `cd backend && npm install`
4. Start command: `npm start`
5. Add environment variable: `OPENAI_API_KEY`

**Frontend**:
1. Create new Static Site on Render
2. Build command: `cd frontend && npm install && npm run build`
3. Publish directory: `frontend/dist`
4. Add environment variable: `VITE_API_URL` (your backend URL)

### Option 2: Railway.app

1. Connect GitHub repo
2. Railway auto-detects Node.js
3. Add `OPENAI_API_KEY` environment variable
4. Deploy both backend and frontend

### Option 3: Vercel (Frontend) + Railway (Backend)

**Frontend** (Vercel):
```bash
cd frontend
vercel
```

**Backend** (Railway):
Deploy via Railway dashboard

## 🔒 Security Notes

- Never commit `.env` files to Git
- Keep your OpenAI API key secret
- Use environment variables for all secrets
- Add rate limiting in production
- Implement user authentication if deploying publicly

## 📚 API Endpoints

### Documents

- `POST /api/documents/upload` - Upload a document
- `GET /api/documents/stats` - Get statistics

### Queries

- `POST /api/query/text` - Text query
- `POST /api/query/voice` - Voice query (audio file)
- `GET /api/query/examples` - Get example queries

### Health

- `GET /health` - Health check

## 🤝 Support

For issues or questions:

1. Check the Troubleshooting section above
2. Review console logs (browser & terminal)
3. Check OpenAI API status: https://status.openai.com/

## 📄 License

This project is for internal use only.

## 🎉 Next Steps

After setup:

1. ✅ Upload sample documents
2. ✅ Test queries with examples
3. ✅ Try voice input
4. ✅ Read CUSTOMIZATION_GUIDE.md for personalization
5. ✅ Add your own example queries
6. ✅ Customize colors and branding

---

**Built with ❤️ using React, Node.js, and OpenAI**
