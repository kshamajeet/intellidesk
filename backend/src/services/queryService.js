import openai from '../config/openai.js';
import vectorService from './vectorService.js';

/**
 * Query Service
 * Handles RAG (Retrieval Augmented Generation) for answering queries
 */

/**
 * Generate answer using RAG
 */
export async function answerQuery(query, includeContext = true) {
  try {
    console.log(`💬 Processing query: "${query}"`);

    // Search for relevant documents
    const relevantDocs = await vectorService.searchDocuments(query, 5);

    if (relevantDocs.length === 0) {
      return {
        answer: "I couldn't find any relevant information in the uploaded documents to answer your question.",
        citations: [],
        followUpQuestions: [
          "Could you rephrase your question?",
          "Have the relevant documents been uploaded?",
        ],
        notFound: true,
      };
    }

    // Build context from relevant documents
    const context = relevantDocs
      .map((doc, idx) => {
        return `[Source ${idx + 1}: ${doc.metadata.filename}]\n${doc.content}`;
      })
      .join('\n\n---\n\n');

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
- List citations with document names and relevant details (date, participants if available)`;

    const userPrompt = `Context from documents:
${context}

---

Question: ${query}

Please provide:
1. A direct answer to the question
2. Citations (document names, dates, participants)

If you cannot find the answer in the provided context, clearly state that.`;

    // Call OpenAI GPT-4o-mini
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.3, // Lower temperature for more factual responses
      max_tokens: 1000,
    });

    const aiAnswer = response.choices[0].message.content;

    // Extract citations from relevant docs with smart excerpts
    const citations = relevantDocs.map((doc, idx) => {
      // Simple smart excerpt: find first occurrence of a query term
      const lowerContent = doc.content.toLowerCase();
      const lowerQuery = query.toLowerCase();

      // Split query into significant words (ignore small words)
      const queryTerms = lowerQuery
        .split(/\W+/)
        .filter(term => term.length > 3);

      let matchIndex = -1;

      // Find the first term that appears in the content
      for (const term of queryTerms) {
        const idx = lowerContent.indexOf(term);
        if (idx !== -1) {
          matchIndex = idx;
          break;
        }
      }

      // Default to start if no match (or fall back to first 200 chars)
      let excerptStart = 0;
      if (matchIndex !== -1) {
        // Start 50 chars before match, but nice boundary
        excerptStart = Math.max(0, matchIndex - 60);
      }

      let excerpt = doc.content.substring(excerptStart, excerptStart + 300);

      // Add ellipsis if we trimmed
      if (excerptStart > 0) excerpt = '...' + excerpt;
      if (excerptStart + 300 < doc.content.length) excerpt = excerpt + '...';

      return {
        id: idx + 1,
        filename: doc.metadata.filename,
        date: doc.metadata.date,
        participants: doc.metadata.participants,
        excerpt: excerpt, // Smart excerpt
        fullContent: doc.content, // Pass full content for modal
      };
    });

    // ✏️ CUSTOMIZE THIS: Modify follow-up question generation
    const followUpQuestions = await generateFollowUpQuestions(query, aiAnswer);

    console.log('✅ Query answered successfully');

    return {
      answer: aiAnswer,
      citations: citations,
      followUpQuestions: followUpQuestions,
      notFound: false,
    };

  } catch (error) {
    console.error('Error answering query:', error);
    throw error;
  }
}

/**
 * Generate follow-up questions
 */
async function generateFollowUpQuestions(originalQuery, answer) {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'Generate 3 relevant follow-up questions based on the original query and answer. Keep them concise and specific.',
        },
        {
          role: 'user',
          content: `Original question: ${originalQuery}\n\nAnswer: ${answer}\n\nSuggest 3 follow-up questions:`,
        },
      ],
      temperature: 0.7,
      max_tokens: 200,
    });

    const suggestions = response.choices[0].message.content
      .split('\n')
      .filter(q => q.trim().length > 0)
      .map(q => q.replace(/^\d+\.\s*/, '').replace(/^[-*]\s*/, '').trim())
      .slice(0, 3);

    return suggestions;

  } catch (error) {
    console.error('Error generating follow-up questions:', error);
    return [
      'Can you provide more details?',
      'Is there any related information?',
      'What are the next steps?',
    ];
  }
}

/**
 * Transcribe audio using Whisper API
 */
export async function transcribeAudio(audioFile) {
  try {
    console.log('🎤 Transcribing audio...');

    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
      language: 'en',
    });

    console.log(`✅ Transcribed: "${transcription.text}"`);

    return transcription.text;

  } catch (error) {
    console.error('Error transcribing audio:', error);
    throw error;
  }
}

export default {
  answerQuery,
  transcribeAudio,
};
