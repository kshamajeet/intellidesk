import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database file path for JSON mode
const DB_PATH = path.join(__dirname, '../../data/documents-db.json');

/**
 * Persistence Service
 * Manages document metadata persistence
 * Supports: 'json' (default) and 'mongodb'
 */

// MongoDB Schema
const documentSchema = new mongoose.Schema({
  id: String,
  filename: String,
  originalPath: String,
  uploadDate: Date,
  fileType: String,
  size: Number,
  chunks: Number,
}, { timestamps: true });

let DocumentModel;

class JsonFileDatabase {
  async initialize() {
    try {
      const dataDir = path.dirname(DB_PATH);
      await fs.mkdir(dataDir, { recursive: true });
      try {
        await fs.access(DB_PATH);
      } catch {
        await this.save({ documents: [], lastUpdated: new Date().toISOString() });
      }
      return true;
    } catch (error) {
      console.error('JSON DB Init Error:', error);
      return false;
    }
  }

  async load() {
    try {
      const data = await fs.readFile(DB_PATH, 'utf-8');
      return JSON.parse(data);
    } catch {
      return { documents: [] };
    }
  }

  async save(data) {
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  }

  async getAllDocuments() {
    const db = await this.load();
    return db.documents || [];
  }

  async addDocument(document) {
    const db = await this.load();
    db.documents.push({
      id: document.id,
      filename: document.filename,
      originalPath: document.originalPath || document.filePath,
      uploadDate: document.uploadDate,
      fileType: document.fileType,
      size: document.size,
      chunks: document.chunks,
    });
    db.lastUpdated = new Date().toISOString();
    await this.save(db);
    return true;
  }

  async removeDocument(documentId) {
    const db = await this.load();
    const initialLen = db.documents.length;
    db.documents = db.documents.filter(doc => doc.id !== documentId);
    if (db.documents.length !== initialLen) {
      await this.save(db);
      return true;
    }
    return false;
  }
}

class MongoDatabase {
  constructor(connectionString) {
    this.connectionString = connectionString;
  }

  async initialize() {
    try {
      await mongoose.connect(this.connectionString);
      // Register model if not already
      if (!mongoose.models.Document) {
        DocumentModel = mongoose.model('Document', documentSchema);
      } else {
        DocumentModel = mongoose.models.Document;
      }
      console.log('✅ Connected to MongoDB');
      return true;
    } catch (error) {
      console.error('MongoDB Connection Error:', error);
      return false;
    }
  }

  async getAllDocuments() {
    const docs = await DocumentModel.find({});
    // Map to normalized format
    return docs.map(doc => ({
      id: doc.id,
      filename: doc.filename,
      originalPath: doc.originalPath,
      uploadDate: doc.uploadDate,
      fileType: doc.fileType,
      size: doc.size,
      chunks: doc.chunks
    }));
  }

  async addDocument(document) {
    const newDoc = new DocumentModel({
      id: document.id,
      filename: document.filename,
      originalPath: document.originalPath || document.filePath,
      uploadDate: document.uploadDate,
      fileType: document.fileType,
      size: document.size,
      chunks: document.chunks,
    });
    await newDoc.save();
    return true;
  }

  async removeDocument(documentId) {
    const result = await DocumentModel.deleteOne({ id: documentId });
    return result.deletedCount > 0;
  }
}


class PersistenceService {
  constructor() {
    this.db = null;
    this.initialized = false;
    this.mode = 'json';
  }

  async initialize() {
    try {
      if (process.env.USE_MONGODB === 'true' && process.env.MONGODB_URI) {
        console.log('🍃 Switching to MongoDB');
        this.db = new MongoDatabase(process.env.MONGODB_URI);
        this.mode = 'mongodb';
      } else {
        console.log('📄 Using JSON File Database');
        this.db = new JsonFileDatabase();
        this.mode = 'json';
      }

      this.initialized = await this.db.initialize();
      if (this.initialized) {
        console.log(`✅ Persistence service initialized (${this.mode})`);
      }

    } catch (error) {
      console.error('❌ Error initializing persistence service:', error);
      this.initialized = false;
    }
  }

  async getAllDocuments() {
    if (!this.initialized) await this.initialize();
    return await this.db.getAllDocuments();
  }

  async addDocument(document) {
    if (!this.initialized) await this.initialize();
    return await this.db.addDocument(document);
  }

  async removeDocument(documentId) {
    if (!this.initialized) await this.initialize();
    return await this.db.removeDocument(documentId);
  }

  async getDocumentCount() {
    const docs = await this.getAllDocuments();
    return docs.length;
  }

  async documentExists(filename) {
    const docs = await this.getAllDocuments();
    return docs.some(doc => doc.filename === filename);
  }
}

const persistenceService = new PersistenceService();
export default persistenceService;
