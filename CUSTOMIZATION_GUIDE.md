# 🎨 Customization Guide

This guide shows you exactly where and how to customize the Employee Query & Solution Center.

## 🎯 Quick Reference

All customizable sections are marked with `// ✏️ CUSTOMIZE THIS` comments in the code.

## 📝 Table of Contents

1. [UI Customization](#ui-customization)
2. [Example Queries](#example-queries)
3. [AI Behavior](#ai-behavior)
4. [Color Scheme](#color-scheme)
5. [Text & Branding](#text--branding)
6. [API Configuration](#api-configuration)

---

## 🎨 UI Customization

### Change App Title

**File**: `frontend/src/components/Header.jsx`  
**Line**: 16

```jsx
<h1 className="text-2xl font-bold">
  Employee Query & Solution Center  {/* ✏️ Change this */}
</h1>
<p className="text-orange-100 text-sm">
  AI-powered document search for instant answers  {/* ✏️ Change this */}
</p>
```

**Example**:
```jsx
<h1 className="text-2xl font-bold">
  TechCorp Knowledge Base
</h1>
<p className="text-orange-100 text-sm">
  Find answers instantly with AI
</p>
```

---

### Change Color Scheme

**File**: `frontend/tailwind.config.js`  
**Lines**: 10-14

```javascript
colors: {
  primary: '#EC6E4D',      // ✏️ Main brand color (orange)
  secondary: '#f1f1f2',    // ✏️ Accent/background color (grey)
  success: '#198754',      // ✏️ Success messages (green)
  danger: '#fA73A3F',      // ✏️ Error/danger messages (red)
},
```

**Example - Blue Theme**:
```javascript
colors: {
  primary: '#3B82F6',      // Blue
  secondary: '#EFF6FF',    // Light blue
  success: '#10B981',      // Green
  danger: '#EF4444',       // Red
},
```

**Example - Corporate Green Theme**:
```javascript
colors: {
  primary: '#059669',      // Emerald green
  secondary: '#F0FDF4',    // Very light green
  success: '#10B981',      // Green
  danger: '#DC2626',       // Red
},
```

---

## 💬 Example Queries

### Modify Example Queries Shown in UI

**File**: `backend/src/routes/query.js`  
**Lines**: 71-78

```javascript
// ✏️ CUSTOMIZE THIS: Modify example queries shown in UI
const examples = [
  "What is the decision taken on sending messages by cron",
  "Can a patient be its own legal guardian?",
  "Do the main flows of communication have dynamic fields",
  "What is the decision taken on dynamic fields",
];
```

**How to Change**:
1. Open `backend/src/routes/query.js`
2. Find the `GET /api/query/examples` route
3. Replace the array items with your own questions
4. Save the file
5. Restart backend: `npm start`

**Example for HR Department**:
```javascript
const examples = [
  "What is our remote work policy?",
  "How many vacation days do employees get?",
  "What is the process for requesting time off?",
  "Are there any wellness benefits available?",
];
```

**Example for Software Team**:
```javascript
const examples = [
  "How do we handle API authentication?",
  "What's the deployment process for production?",
  "Where is our coding standards document?",
  "What testing framework do we use?",
];
```

---

## 🤖 AI Behavior

### Modify AI System Prompt

**File**: `backend/src/services/queryService.js`  
**Lines**: 30-42

```javascript
// ✏️ CUSTOMIZE THIS: Modify the system prompt to change AI behavior
const systemPrompt = `You are an intelligent assistant helping employees find information from internal documents.

Your role:
1. Answer questions based ONLY on the provided document excerpts
2. Be concise and direct in your answers
3. Always cite your sources with document names
4. If the information is not in the documents, clearly state that
5. Do not make assumptions or provide information not in the documents

Format your response as follows:
- Start with a clear, direct answer
- List citations with document names and relevant details (date, participants if available)
- Suggest 2-3 related follow-up questions
- Add a note to verify with the Product Owner for critical decisions`;
```

**Example - More Technical Tone**:
```javascript
const systemPrompt = `You are a technical documentation assistant for software engineers.

Your role:
1. Provide precise, technical answers based on documentation
2. Include code examples when relevant
3. Reference specific document sections
4. Suggest related technical topics
5. Be concise and developer-friendly`;
```

**Example - Friendly HR Tone**:
```javascript
const systemPrompt = `You are a friendly HR assistant helping employees with workplace questions.

Your role:
1. Provide clear, employee-friendly answers
2. Always cite official policy documents
3. Use a warm, approachable tone
4. Suggest next steps or who to contact
5. Remind users to contact HR for personal matters`;
```

---

### Adjust AI Response Temperature

**File**: `backend/src/services/queryService.js`  
**Line**: 68

```javascript
temperature: 0.3, // ✏️ Lower = more factual, Higher = more creative (0.0-1.0)
```

**Values**:
- `0.0-0.3`: Very factual, deterministic responses (recommended for technical docs)
- `0.3-0.5`: Balanced, slightly creative
- `0.5-0.7`: More creative, varied responses
- `0.7-1.0`: Highly creative (not recommended for factual queries)

---

### Modify Follow-up Question Generation

**File**: `backend/src/services/queryService.js`  
**Lines**: 111-115

```javascript
// ✏️ CUSTOMIZE THIS: Modify follow-up question generation
async function generateFollowUpQuestions(originalQuery, answer) {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'Generate 3 relevant follow-up questions based on the original query and answer. Keep them concise and specific.',  // ✏️ Change this
        },
```

---

## 🔍 Search Configuration

### Adjust Number of Search Results

**File**: `backend/src/services/vectorService.js`  
**Line**: 137

```javascript
async searchDocuments(query, topK = 5) {  // ✏️ Change topK (1-10 recommended)
```

**Recommendation**:
- `topK = 3`: Fast, focused results
- `topK = 5`: Balanced (default)
- `topK = 10`: Comprehensive search (slower)

---

### Change Document Chunking

**File**: `backend/src/services/vectorService.js`  
**Lines**: 58-61

```javascript
const textSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,        // ✏️ Size of each chunk in characters
  chunkOverlap: 200,      // ✏️ Overlap between chunks
});
```

**Recommendations**:
- **Small chunks** (500): More precise, but may miss context
- **Medium chunks** (1000): Balanced (default)
- **Large chunks** (2000): More context, but less precise

---

## 🌐 API Configuration

### Change Backend Port

**File**: `backend/.env`  
**Line**: 2

```
PORT=3001  # ✏️ Change if port is already in use
```

**After changing**, update frontend:  
**File**: `frontend/.env`
```
VITE_API_URL=http://localhost:3002  # Match new backend port
```

---

### Change Frontend Port

**File**: `frontend/vite.config.js`  
**Line**: 7

```javascript
server: {
  port: 5173,  // ✏️ Change frontend port if needed
```

---

## 📊 Stats Display

### Customize Stats Cards

**File**: `frontend/src/App.jsx`  
**Lines**: 26-69

```jsx
{/* Stats Bar */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
  {/* Card 1 - Documents Uploaded */}
  <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-primary">
    {/* ✏️ Customize this card */}
  </div>
  
  {/* Card 2 - Query Mode */}
  {/* ✏️ Customize this card */}
  
  {/* Card 3 - AI Model */}
  {/* ✏️ Customize this card */}
</div>
```

---

## 📱 Supported File Types

### Add/Remove Supported File Types

**Backend File**: `backend/src/routes/documents.js`  
**Line**: 25

```javascript
const allowedTypes = ['.pdf', '.docx', '.doc', '.xlsx', '.xls'];  // ✏️ Modify this array
```

**Frontend File**: `frontend/src/components/DocumentUpload.jsx`  
**Line**: 40

```javascript
accept=".pdf,.docx,.doc,.xlsx,.xls"  // ✏️ Match backend types
```

**Example - Add TXT files**:
```javascript
// Backend
const allowedTypes = ['.pdf', '.docx', '.doc', '.xlsx', '.xls', '.txt'];

// Frontend
accept=".pdf,.docx,.doc,.xlsx,.xls,.txt"
```

---

## ⚙️ Advanced Customizations

### Change OpenAI Models

**File**: `backend/src/services/queryService.js`

**For Answers** (Line 63):
```javascript
model: 'gpt-4o-mini',  // ✏️ Options: 'gpt-4o-mini', 'gpt-4o', 'gpt-4-turbo'
```

**For Follow-ups** (Line 113):
```javascript
model: 'gpt-4o-mini',  // ✏️ Can use different model for follow-ups
```

**For Transcription** (Line 149):
```javascript
model: 'whisper-1',  // ✏️ Only option currently
```

**Cost Considerations**:
- `gpt-4o-mini`: Cheapest, fast, good quality
- `gpt-4o`: More expensive, highest quality
- `gpt-4-turbo`: Balance of cost and quality

---

### Modify Embedding Model

**File**: `backend/src/services/vectorService.js`  
**Lines**: 32-35

```javascript
this.embeddings = new OpenAIEmbeddings({
  modelName: 'text-embedding-3-small',  // ✏️ Options: 'text-embedding-3-small', 'text-embedding-3-large'
  openAIApiKey: process.env.OPENAI_API_KEY,
});
```

**Options**:
- `text-embedding-3-small`: Faster, cheaper (recommended)
- `text-embedding-3-large`: Higher quality, more expensive

---

## 🎯 Testing Your Changes

After making customizations:

1. **Restart Backend**:
   ```bash
   cd backend
   npm start
   ```

2. **Restart Frontend**:
   ```bash
   cd frontend
   npm run dev
   ```

3. **Clear Browser Cache**: Press `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)

4. **Test Changes**: Upload a document and ask a query

---

## 📋 Common Customization Recipes

### Recipe 1: Corporate Branding

```javascript
// frontend/tailwind.config.js
colors: {
  primary: '#YOUR_BRAND_COLOR',
  secondary: '#YOUR_SECONDARY_COLOR',
  success: '#198754',
  danger: '#DC2626',
}

// frontend/src/components/Header.jsx
<h1>YOUR_COMPANY Knowledge Base</h1>
```

### Recipe 2: Department-Specific

```javascript
// backend/src/routes/query.js - Update examples
const examples = [
  "Department specific question 1",
  "Department specific question 2",
  "Department specific question 3",
];

// backend/src/services/queryService.js - Update system prompt
const systemPrompt = `You are a [DEPARTMENT] assistant...`;
```

### Recipe 3: Multilingual Support

```javascript
// backend/src/services/queryService.js
// Add language specification in system prompt
const systemPrompt = `You are an assistant. Always respond in [LANGUAGE].`;

// backend/src/routes/query.js
// Update Whisper API call
model: 'whisper-1',
language: 'en',  // Change to 'es', 'fr', 'de', etc.
```

---

## ❓ Need Help?

If you make changes and something breaks:

1. Check the console for error messages
2. Revert your changes
3. Restart both backend and frontend
4. Check this guide for correct syntax

---

## 🎉 You're Ready!

Your customized Employee Query System is ready to deploy!

**Next Steps**:
1. ✅ Test all customizations locally
2. ✅ Add sample documents
3. ✅ Train your team
4. ✅ Deploy to production
5. ✅ Gather feedback and iterate

---

**Happy Customizing! 🚀**
