import { OpenAIEmbeddings } from '@langchain/openai';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { extractMetadata } from './documentService.js';
import { Pinecone } from '@pinecone-database/pinecone';

/**
 * Vector Service
 * Manages document embeddings and similarity search
 * Supports: 'memory' (default) and 'pinecone'
 */

class InMemoryStore {
  constructor() {
    this.documents = [];
  }

  async addDocument(chunks, embeddings, metadata) {
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      this.documents.push({
        id: `${metadata.id}_chunk_${i}`,
        content: chunk.pageContent,
        embedding: embeddings[i],
        metadata: {
          ...metadata,
          chunkIndex: i,
        },
      });
    }
    return true;
  }

  async removeDocument(documentId) {
    const initialCount = this.documents.length;
    this.documents = this.documents.filter(doc => !doc.id.startsWith(`${documentId}_`));
    return initialCount - this.documents.length;
  }

  cosineSimilarity(vecA, vecB) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  async search(queryEmbedding, topK) {
    if (this.documents.length === 0) return [];

    const results = this.documents.map(doc => {
      const similarity = this.cosineSimilarity(queryEmbedding, doc.embedding);
      return {
        content: doc.content,
        metadata: doc.metadata,
        distance: 1 - similarity,
        similarity: similarity,
      };
    });

    results.sort((a, b) => b.similarity - a.similarity);
    return results.slice(0, topK);
  }

  async getStats() {
    return { totalDocuments: this.documents.length, type: 'memory' };
  }
}

class PineconeStore {
  constructor(apiKey, indexName) {
    this.client = new Pinecone({ apiKey });
    this.index = this.client.index(indexName);
  }

  async addDocument(chunks, embeddings, metadata) {
    const vectors = chunks.map((chunk, i) => ({
      id: `${metadata.id}_chunk_${i}`,
      values: embeddings[i],
      metadata: {
        ...metadata,
        content: chunk.pageContent, // Store content in metadata for retrieval
        chunkIndex: i,
      }
    }));

    // Batch upsert (maximum 100 at a time recommended)
    const BATCH_SIZE = 100;
    for (let i = 0; i < vectors.length; i += BATCH_SIZE) {
      const batch = vectors.slice(i, i + BATCH_SIZE);
      await this.index.upsert(batch);
    }
    return true;
  }

  async removeDocument(documentId) {
    // Pinecone delete by prefix is not directly supported in free tier in some versions, 
    // but we can delete by ID. For now, since we don't track all chunk IDs easily, 
    // we might need a different strategy or valid metadata filtering if supported.
    // However, for standard implementation, we usually need to know IDs.
    // A common pattern is to store chunk IDs in SQL/Mongo or query by metadata.
    // Delete by metadata filter:
    await this.index.deleteMany({ pathname: documentId }); // assuming we store documentId in metadata
    // Ideally rewrite metadata to include specific docId property
    // Let's rely on metadata filtering
    try {
      await this.index.deleteMany({
        filename: { '$eq': metadata.filename }
      });
      return 1; // Unsure of count
    } catch (e) {
      console.error("Pinecone delete error", e);
      return 0;
    }
  }

  async search(queryEmbedding, topK) {
    const queryResponse = await this.index.query({
      vector: queryEmbedding,
      topK: topK,
      includeMetadata: true,
    });

    return queryResponse.matches.map(match => ({
      content: match.metadata.content,
      metadata: match.metadata,
      distance: 1 - match.score, // Approximation if metric is cosine
      similarity: match.score,
    }));
  }

  async getStats() {
    const stats = await this.index.describeIndexStats();
    return { totalDocuments: stats.totalRecordCount, type: 'pinecone' };
  }
}


class VectorService {
  constructor() {
    this.store = null;
    this.embeddings = null;
    this.initialized = false;
    this.mode = 'memory';
  }

  async initialize() {
    try {
      console.log('🔧 Initializing Vector Store...');

      // Initialize OpenAI embeddings
      this.embeddings = new OpenAIEmbeddings({
        modelName: 'text-embedding-3-small',
        openAIApiKey: process.env.OPENAI_API_KEY,
      });

      // Check environment variables for Pinecone
      if (process.env.USE_PINECONE === 'true' && process.env.PINECONE_API_KEY && process.env.PINECONE_INDEX) {
        console.log('🌲 Switching to Pinecone Vector Store');
        this.store = new PineconeStore(process.env.PINECONE_API_KEY, process.env.PINECONE_INDEX);
        this.mode = 'pinecone';
        console.log(`✅ Connected to Pinecone Index: ${process.env.PINECONE_INDEX}`);
      } else {
        console.log('🧠 Using In-Memory Vector Store');
        this.store = new InMemoryStore();
        this.mode = 'memory';
        console.log('📝 Note: Data will not persist after restart.');
      }

      this.initialized = true;

    } catch (error) {
      console.error('❌ Error initializing vector store:', error);
      this.initialized = false;
    }
  }

  async addDocument(document) {
    try {
      if (!this.initialized) await this.initialize();

      console.log(`📝 Adding document to vector store (${this.mode}): ${document.filename}`);

      // Split document into chunks
      const textSplitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,
        chunkOverlap: 200,
      });

      const chunks = await textSplitter.createDocuments([document.content]);
      const metadata = extractMetadata(document.content, document.filename);

      // Add basic metadata
      const docMetadata = {
        filename: document.filename,
        uploadDate: document.uploadDate,
        totalChunks: chunks.length,
        date: metadata.date || 'N/A',
        participants: metadata.participants.join(', ') || 'N/A',
        // Add ID for Pinecone filtering
        docId: document.id
      };

      // Generate embeddings in batch
      const embeddings = await this.embeddings.embedDocuments(chunks.map(c => c.pageContent));

      // Store
      await this.store.addDocument(chunks, embeddings, { ...docMetadata, id: document.id });

      console.log(`✅ Added ${chunks.length} chunks from ${document.filename}`);

      return {
        success: true,
        chunks: chunks.length,
        metadata: metadata,
      };

    } catch (error) {
      console.error('Error adding document to vector store:', error);
      throw error;
    }
  }

  async removeDocument(documentId) {
    try {
      if (!this.initialized) return;

      console.log(`🗑️ Removing document chunks for ID: ${documentId}`);

      // For Pinecone, we need to handle delete differently if we want to be exact. 
      // But for now, let's assume the store handles it.
      if (this.mode === 'pinecone') {
        // In Pinecone free tier, delete by filter is restricted in some starter indexes.
        // We will use deleteMany with metadata filter if possible, otherwise we might need 
        // to store chunk IDs. 
        // For this implementation, we'll try deleteMany with metadata filter 'docId'.
        try {
          await this.store.client.index(process.env.PINECONE_INDEX).deleteMany({ docId: { '$eq': documentId } });
          console.log(`✅ Removed document from Pinecone`);
        } catch (e) {
          console.error("Failed to delete from Pinecone (check plan limits):", e);
        }
      } else {
        await this.store.removeDocument(documentId);
      }

    } catch (error) {
      console.error('Error removing document from vector store:', error);
      throw error;
    }
  }

  async searchDocuments(query, topK = 5) {
    try {
      if (!this.initialized) await this.initialize();

      console.log(`🔍 Searching for: "${query}"`);

      // Generate embedding for query
      const queryEmbedding = await this.embeddings.embedQuery(query);

      // Search
      const results = await this.store.search(queryEmbedding, topK);

      console.log(`✅ Found ${results.length} relevant chunks`);
      return results;

    } catch (error) {
      console.error('Error searching documents:', error);
      throw error;
    }
  }

  async getStats() {
    if (!this.initialized) return { totalDocuments: 0, initialized: false };
    const stats = await this.store.getStats();
    return { ...stats, initialized: true };
  }
}

const vectorService = new VectorService();
export default vectorService;
