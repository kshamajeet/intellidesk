import React from 'react';
import { FileText, Users, Calendar, AlertTriangle, MessageCircle, CheckCircle2 } from 'lucide-react';

/**
 * ResponseDisplay Component
 * Shows query results with citations and follow-up questions
 */
export default function ResponseDisplay({ queryData, onQuerySelect }) {
  if (!queryData) {
    return (
      <div className="card text-center py-12">
        <MessageCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 text-lg">
          Ask a question to get started
        </p>
        <p className="text-gray-400 text-sm mt-2">
          Upload documents and query them using text or voice
        </p>
      </div>
    );
  }

  const { query, result, isVoice } = queryData;

  return (
    <div className="space-y-6">
      {/* Query */}
      <div className="card bg-secondary">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            {isVoice ? (
              <div className="bg-primary p-2 rounded-full">
                <span className="text-white text-xl">🎤</span>
              </div>
            ) : (
              <div className="bg-primary p-2 rounded-full">
                <MessageCircle className="h-5 w-5 text-white" />
              </div>
            )}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600 mb-1">
              {isVoice ? 'Your voice query:' : 'Your question:'}
            </p>
            <p className="text-lg font-medium text-gray-900">{query}</p>
          </div>
        </div>
      </div>

      {/* Answer */}
      <div className="card">
        <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-success" />
          Answer
        </h3>
        <div className="prose max-w-none">
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
            {result.answer}
          </p>
        </div>
      </div>

      {/* Citations */}
      {result.citations && result.citations.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            References & Citations
          </h3>
          <div className="space-y-3">
            {result.citations.map((citation) => (
              <div
                key={citation.id}
                className="bg-secondary p-4 rounded-lg border-l-4 border-primary"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="bg-primary text-white text-xs font-bold px-2 py-1 rounded">
                      {citation.id}
                    </span>
                    <p className="font-semibold text-gray-900">
                      {citation.filename}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3 text-sm">
                  {citation.date && citation.date !== 'N/A' && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="h-4 w-4" />
                      <span>{citation.date}</span>
                    </div>
                  )}
                  {citation.participants && citation.participants !== 'N/A' && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Users className="h-4 w-4" />
                      <span>{citation.participants}</span>
                    </div>
                  )}
                </div>

                {citation.excerpt && (
                  <div className="mt-3 text-sm text-gray-600 italic">
                    "{citation.excerpt}"
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Follow-up Questions */}
      {result.followUpQuestions && result.followUpQuestions.length > 0 && (
        <div className="card bg-blue-50 border-blue-200">
          <h3 className="text-lg font-bold text-gray-900 mb-3">
            📌 Related Questions You Might Ask
          </h3>
          <div className="space-y-2">
            {result.followUpQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => onQuerySelect && onQuerySelect(question)}
                className="w-full text-left bg-white p-3 rounded-lg text-gray-700 text-sm hover:shadow-md hover:text-primary transition-all duration-200 group flex items-center justify-between"
              >
                <span>{question}</span>
                <span className="opacity-0 group-hover:opacity-100 text-primary transition-opacity">→</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Verification Note */}
      <div className="card bg-yellow-50 border-yellow-200">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-gray-900 mb-1">
              Important: Verify with Product Owner
            </p>
            <p className="text-sm text-gray-600">
              For critical decisions or implementation details, please verify this information
              with your Product Owner or relevant stakeholders.
            </p>
          </div>
        </div>
      </div>

      {/* Not Found Message */}
      {result.notFound && (
        <div className="card bg-red-50 border-red-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-danger flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900 mb-1">
                No Information Found
              </p>
              <p className="text-sm text-gray-600">
                The system couldn't find relevant information to answer your question.
                Try rephrasing or check if the relevant documents have been uploaded.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
