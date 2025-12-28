import express from 'express';
import multer from 'multer';
import fs from 'fs';
import { answerQuery, transcribeAudio } from '../services/queryService.js';

const router = express.Router();

// Configure multer for audio uploads (in-memory)
const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB limit for audio
  },
});

/**
 * POST /api/query/text
 * Handle text-based query
 */
router.post('/text', async (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query || query.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Query is required',
      });
    }
    
    console.log(`📝 Text query received: "${query}"`);
    
    // Process query
    const result = await answerQuery(query);
    
    res.json({
      success: true,
      result: result,
    });
    
  } catch (error) {
    console.error('Query error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to process query',
    });
  }
});

/**
 * POST /api/query/voice
 * Handle voice-based query (transcribe + answer)
 */
router.post('/voice', audioUpload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No audio file uploaded',
      });
    }
    
    console.log('🎤 Voice query received');
    
    // Save audio temporarily for Whisper API
    const tempPath = `uploads/temp-audio-${Date.now()}.webm`;
    await fs.promises.writeFile(tempPath, req.file.buffer);
    
    try {
      // Transcribe audio
      const audioFile = fs.createReadStream(tempPath);
      const transcribedText = await transcribeAudio(audioFile);
      
      // Answer the query
      const result = await answerQuery(transcribedText);
      
      res.json({
        success: true,
        transcription: transcribedText,
        result: result,
      });
      
    } finally {
      // Clean up temp file
      try {
        await fs.promises.unlink(tempPath);
      } catch (err) {
        console.error('Error deleting temp file:', err);
      }
    }
    
  } catch (error) {
    console.error('Voice query error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to process voice query',
    });
  }
});

/**
 * GET /api/query/examples
 * Get example queries
 */
router.get('/examples', (req, res) => {
  // ✏️ CUSTOMIZE THIS: Modify example queries shown in UI
  const examples = [
    "What is the decision taken on sending messages by cron",
    "Can a patient be its own legal guardian?",
    "Do the main flows of communication have dynamic fields",
    "What is the decision taken on dynamic fields",
  ];
  
  res.json({
    success: true,
    examples: examples,
  });
});

export default router;
