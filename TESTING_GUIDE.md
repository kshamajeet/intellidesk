# 🧪 Testing Guide - New Features

## ✨ Feature 1: Multiple File Upload

### Test Steps:

1. **Open the app** at http://localhost:5173

2. **Click "Click to upload documents"**

3. **Select multiple files** (hold Ctrl/Cmd and click 2-3 files)

4. **Verify:**
   - ✅ All files shown in list
   - ✅ Each file shows name and size
   - ✅ Can remove individual files with X button
   - ✅ Can add more files

5. **Click "Upload X Documents"**

6. **Watch progress:**
   - ✅ Button shows "Uploading 1/3..."
   - ✅ Progress increments
   - ✅ Success message after all complete

7. **Check "Documents Uploaded" counter**
   - ✅ Should increase by number of files uploaded

**✅ Success:** All files uploaded, counter updated, no errors

---

## ✨ Feature 2: Persistent Storage

### Test Steps:

1. **Upload 2-3 documents** (use small test files)

2. **Ask a query** and verify it works

3. **Stop the backend** (Ctrl+C in terminal)

4. **Restart the backend:**
   ```bash
   cd backend
   npm start
   ```

5. **Watch startup logs:**
   ```
   📚 Loading existing documents...
   📦 Found 3 existing document(s)
      Loading: Document1.docx...
      ✅ Loaded: Document1.docx
      Loading: Document2.docx...
      ✅ Loaded: Document2.docx
   ✅ Finished loading existing documents
   ```

6. **WITHOUT re-uploading, ask the same query**

7. **Verify:**
   - ✅ Query returns answer
   - ✅ Citations show correct documents
   - ✅ "Documents Uploaded" counter shows correct number

**✅ Success:** Documents persist and are searchable after restart!

---

## ✨ Feature 3: Citations with Filenames

### Test Steps:

1. **Upload different documents with distinct names:**
   - `Sales_Report_Q4.docx`
   - `Product_Requirements.docx`
   - `Meeting_Minutes_Jan.docx`

2. **Ask a query that spans multiple documents**

3. **Check the "References & Citations" section**

4. **Verify each citation shows:**
   - ✅ Document filename
   - ✅ Upload date
   - ✅ Participants (if available)
   - ✅ Excerpt from document

5. **Ask another query specific to one document**

6. **Verify:**
   - ✅ Citation shows correct document name
   - ✅ No citations from other documents

**✅ Success:** Citations accurately show source filenames!

---

## 🎯 Complete Integration Test

### End-to-End Flow:

1. **Fresh Start:**
   ```bash
   # Stop backend
   # Delete database: rm backend/data/documents-db.json
   # Delete uploads: rm backend/uploads/*
   # Restart backend
   ```

2. **Upload 3 documents**
   - Verify each upload succeeds
   - Check counter: should be 3

3. **Ask 3 different queries**
   - Query 1: From document 1
   - Query 2: From document 2
   - Query 3: Spanning all documents

4. **Verify citations for each**

5. **Restart backend**
   - Watch it load all 3 documents

6. **Ask the same queries again**
   - Verify identical results

7. **Upload 2 more documents**
   - Check counter: should be 5

8. **Restart backend again**
   - Should load all 5 documents

**✅ Success:** Complete cycle works perfectly!

---

## 🎤 Voice Input Test

1. **Click microphone button**
2. **Say:** "What is the decision about the save button?"
3. **Click to stop recording**
4. **Verify:**
   - ✅ Transcription appears
   - ✅ Query processes
   - ✅ Answer with citations

---

## 📊 Performance Benchmarks

### Target Metrics:

| Operation | Target | Actual |
|-----------|--------|--------|
| Single file upload | <30 sec | _____ |
| Multiple files (3) | <90 sec | _____ |
| Startup with 5 docs | <60 sec | _____ |
| Query response | <8 sec | _____ |
| Voice transcription | <5 sec | _____ |

Fill in "Actual" column during testing!

---

## 🐛 Common Issues to Watch For

### Issue: "File already exists"
**Expected:** System should allow re-upload or skip

### Issue: Counter shows wrong number
**Fix:** Check `/api/documents/stats` endpoint
**Debug:** Look at `backend/data/documents-db.json`

### Issue: Documents not loading on restart
**Check:** 
- Does `backend/data/documents-db.json` exist?
- Do files exist in `backend/uploads/`?
- Check backend console logs

### Issue: Citations missing filenames
**Check:** 
- Is metadata being extracted?
- Look at backend logs during upload

---

## ✅ Testing Checklist

Before deploying, ensure:

- [ ] Multiple file upload works
- [ ] All files process successfully
- [ ] Progress indicator shows correctly
- [ ] Documents persist after restart
- [ ] Startup loads all documents
- [ ] Counter shows correct number
- [ ] Citations show correct filenames
- [ ] Citations show upload dates
- [ ] Voice input still works
- [ ] Query responses accurate
- [ ] Follow-up questions relevant
- [ ] Error handling works
- [ ] Can handle 5+ documents
- [ ] Performance within targets

---

## 📝 Test Data

### Sample Test Files:

Create these simple test files:

**file1.docx:**
```
Product Requirements: Feature A
The save button must never be disabled.
Date: 01/15/2025
Participants: John, Sarah
```

**file2.docx:**
```
Meeting Minutes: Design Review
We decided to implement real-time sync.
Date: 01/16/2025
Participants: Mike, Lisa
```

**file3.docx:**
```
Technical Specification: API Integration
Authentication uses OAuth2.
Date: 01/17/2025
Participants: David, Emma
```

### Sample Queries:

1. "Is the save button disabled?"
   - **Expected:** No, references file1.docx

2. "What did we decide about sync?"
   - **Expected:** Real-time sync, references file2.docx

3. "What authentication method do we use?"
   - **Expected:** OAuth2, references file3.docx

4. "What decisions were made in January?"
   - **Expected:** Multiple results from all files

---

## 🎉 All Tests Pass?

**Congratulations!** Your system is ready to deploy!

Proceed to `DEPLOYMENT_GUIDE.md` for deployment instructions.

---

**Happy Testing!** 🚀
