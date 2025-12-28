import fs from 'fs/promises';
import path from 'path';

import mammoth from 'mammoth';
import xlsx from 'xlsx';
import { v4 as uuidv4 } from 'uuid';

/**
 * Document Service
 * Handles document parsing for PDF, DOCX, and Excel files
 */



/**
 * Extract text from DOCX files
 */
async function parseDOCX(filePath) {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  } catch (error) {
    console.error('Error parsing DOCX:', error);
    throw new Error('Failed to parse DOCX file');
  }
}

/**
 * Extract text from Excel files (XLSX, XLS)
 */
async function parseExcel(filePath) {
  try {
    const workbook = xlsx.readFile(filePath);
    let allText = '';

    workbook.SheetNames.forEach((sheetName) => {
      const sheet = workbook.Sheets[sheetName];
      const csvData = xlsx.utils.sheet_to_csv(sheet);
      allText += `\n=== Sheet: ${sheetName} ===\n${csvData}\n`;
    });

    return allText;
  } catch (error) {
    console.error('Error parsing Excel:', error);
    throw new Error('Failed to parse Excel file');
  }
}

/**
 * Main function to process uploaded document
 */
export async function processDocument(file) {
  try {
    const fileExt = path.extname(file.originalname).toLowerCase();
    let text = '';

    console.log(`📄 Processing ${file.originalname}...`);

    // Parse based on file type
    switch (fileExt) {
      case '.docx':
      case '.doc':
        text = await parseDOCX(file.path);
        break;
      case '.xlsx':
      case '.xls':
        text = await parseExcel(file.path);
        break;
      default:
        throw new Error(`Unsupported file type: ${fileExt}`);
    }

    // Create document metadata
    const document = {
      id: uuidv4(),
      filename: file.originalname,
      uploadDate: new Date().toISOString(),
      content: text,
      fileType: fileExt,
      size: file.size,
    };

    console.log(`✅ Successfully processed ${file.originalname}`);
    console.log(`   Content length: ${text.length} characters`);

    return document;

  } catch (error) {
    console.error('Error processing document:', error);
    throw error;
  }
}

/**
 * Extract metadata from document content
 * Looks for dates, participants, etc.
 */
export function extractMetadata(content, filename) {
  const metadata = {
    filename: filename,
    date: null,
    participants: [],
  };

  // Try to extract date (various formats)
  const datePatterns = [
    /\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\b/g,
    /\b(\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2})\b/g,
    /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{4}\b/gi,
  ];

  for (const pattern of datePatterns) {
    const matches = content.match(pattern);
    if (matches && matches.length > 0) {
      metadata.date = matches[0];
      break;
    }
  }

  // Try to extract participants/attendees
  const participantPatterns = [
    /Participants?:?\s*([^\n]+)/i,
    /Attendees?:?\s*([^\n]+)/i,
    /Present:?\s*([^\n]+)/i,
  ];

  for (const pattern of participantPatterns) {
    const match = content.match(pattern);
    if (match && match[1]) {
      // Split by comma or semicolon
      metadata.participants = match[1]
        .split(/[,;]/)
        .map(p => p.trim())
        .filter(p => p.length > 0);
      break;
    }
  }

  return metadata;
}

export default {
  processDocument,
  extractMetadata,
};
