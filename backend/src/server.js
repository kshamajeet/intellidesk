import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { validateApiKey } from './config/openai.js';
import vectorService from './services/vectorService.js';
import persistenceService from './services/persistenceService.js';
import { processDocument } from './services/documentService.js';
import documentsRouter from './routes/documents.js';
import queryRouter from './routes/query.js';
import fs from 'fs/promises';

// Load environment variables
dotenv.config();

// ES modules equivalent of __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Validate configuration
validateApiKey();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    vectorStoreInitialized: vectorService.initialized,
  });
});

// API Routes
app.use('/api/documents', documentsRouter);
app.use('/api/query', queryRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
  });
});

// Load existing documents from database
async function loadExistingDocuments() {
  try {
    console.log('📚 Loading existing documents...');
    
    const documents = await persistenceService.getAllDocuments();
    
    if (documents.length === 0) {
      console.log('📝 No existing documents found');
      return;
    }
    
    console.log(`📦 Found ${documents.length} existing document(s)`);
    
    // Load each document
    for (const docMeta of documents) {
      try {
        // Check if file still exists
        const filePath = docMeta.originalPath;
        await fs.access(filePath);
        
        // Read file and process
        console.log(`   Loading: ${docMeta.filename}...`);
        
        const document = {
          id: docMeta.id,
          filename: docMeta.filename,
          uploadDate: docMeta.uploadDate,
          fileType: docMeta.fileType,
          size: docMeta.size,
          filePath: filePath,
        };
        
        // Read file content
        const stats = await fs.stat(filePath);
        const fileContent = await fs.readFile(filePath);
        
        // Process document based on type
        const processedDoc = await processDocument({
          ...document,
          path: filePath,
          originalname: docMeta.filename,
        });
        
        // Add to vector store
        await vectorService.addDocument(processedDoc);
        
        console.log(`   ✅ Loaded: ${docMeta.filename}`);
        
      } catch (error) {
        console.error(`   ❌ Failed to load ${docMeta.filename}:`, error.message);
        // Continue with other documents
      }
    }
    
    console.log('✅ Finished loading existing documents');
    
  } catch (error) {
    console.error('❌ Error loading existing documents:', error);
  }
}

// Initialize vector store and start server
async function startServer() {
  try {
    console.log('🚀 Starting Employee Query System Backend...');
    console.log('');
    
    // Initialize persistence service
    await persistenceService.initialize();
    console.log('');
    
    // Initialize vector store
    await vectorService.initialize();
    console.log('');
    
    // Load existing documents
    await loadExistingDocuments();
    console.log('');
    
    // Start server
    app.listen(PORT, () => {
      console.log('✅ Server running successfully!');
      console.log(`📡 API available at: http://localhost:${PORT}`);
      console.log(`🏥 Health check: http://localhost:${PORT}/health`);
      console.log('');
      console.log('📚 API Endpoints:');
      console.log(`   POST /api/documents/upload - Upload documents`);
      console.log(`   GET  /api/documents/stats - Get statistics`);
      console.log(`   POST /api/query/text - Text query`);
      console.log(`   POST /api/query/voice - Voice query`);
      console.log(`   GET  /api/query/examples - Get example queries`);
      console.log('');
      console.log('💡 Ready to receive requests!');
      console.log('');
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\nSIGINT received, shutting down gracefully...');
  process.exit(0);
});
