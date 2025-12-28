import React, { useState, useEffect, useRef } from 'react';
import { Send, Lightbulb, Clock, Trash2, X, ChevronDown, ChevronUp } from 'lucide-react';
import axios from 'axios';
import VoiceRecorder from './VoiceRecorder';

/**
 * QueryInterface Component
 * Handles both text and voice queries
 */
export default function QueryInterface({ onQueryResult, onSearchStart, externalQuery }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [exampleQueries, setExampleQueries] = useState([]);
  const [queryHistory, setQueryHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showExamples, setShowExamples] = useState(false);

  const historyRef = useRef(null);

  useEffect(() => {
    // Fetch example queries on mount
    fetchExampleQueries();

    // Load history from local storage
    const savedHistory = localStorage.getItem('query_history');
    if (savedHistory) {
      setQueryHistory(JSON.parse(savedHistory));
    }

    // Check for click outside history
    const handleClickOutside = (event) => {
      if (historyRef.current && !historyRef.current.contains(event.target)) {
        setShowHistory(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Handle external query trigger (e.g. from suggestions)
  useEffect(() => {
    if (externalQuery && externalQuery !== query) {
      setQuery(externalQuery);
      executeQuery(externalQuery);
    }
  }, [externalQuery]);

  const fetchExampleQueries = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await axios.get(`${API_URL}/api/query/examples`);

      if (response.data.success) {
        setExampleQueries(response.data.examples);
      }
    } catch (error) {
      console.error('Error fetching examples:', error);
    }
  };

  const saveToHistory = (queryText) => {
    const newItem = {
      text: queryText,
      timestamp: new Date().toISOString(),
    };

    // Add to beginning and limit to 10 items, remove duplicates
    const updatedHistory = [
      newItem,
      ...queryHistory.filter(item => item.text !== queryText)
    ].slice(0, 10);

    setQueryHistory(updatedHistory);
    localStorage.setItem('query_history', JSON.stringify(updatedHistory));
  };

  const clearHistory = (e) => {
    e.stopPropagation();
    setQueryHistory([]);
    localStorage.removeItem('query_history');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!query.trim() || loading) return;

    await executeQuery(query.trim());
  };

  const executeQuery = async (queryText) => {
    setLoading(true);
    setShowHistory(false); // Close history if open

    // Notify parent that search started (to clear old results)
    if (onSearchStart) onSearchStart();

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await axios.post(
        `${API_URL}/api/query/text`,
        { query: queryText },
        { timeout: 30000 } // 30 second timeout
      );

      if (response.data.success) {
        // Save to history
        saveToHistory(queryText);

        // Pass result to parent
        if (onQueryResult) {
          onQueryResult({
            query: queryText,
            result: response.data.result,
          });
        }

        // Clear input
        setQuery('');
      }
    } catch (error) {
      console.error('Query error:', error);

      // Show error to user
      if (onQueryResult) {
        onQueryResult({
          query: queryText,
          result: {
            answer: 'Sorry, something went wrong while processing your query. Please try again.',
            citations: [],
            followUpQuestions: [],
            notFound: true,
          },
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExampleClick = (example) => {
    setQuery(example);
  };

  const handleHistoryClick = (historyItem) => {
    setQuery(historyItem.text);
    setShowHistory(false);
  };

  const handleVoiceTranscription = (transcription, result) => {
    // Save voice query to history too
    saveToHistory(transcription);

    // Display the transcribed query and result
    if (onQueryResult) {
      onQueryResult({
        query: transcription,
        result: result,
        isVoice: true,
      });
    }
  };

  return (
    <div className="card relative h-full flex flex-col justify-between">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center justify-between">
        Ask Your Question
        <button
          onClick={() => setShowHistory(!showHistory)}
          className={`p-2 rounded-full transition-colors ${showHistory ? 'bg-primary text-white' : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'}`}
          title="Query History"
        >
          <Clock className="h-5 w-5" />
        </button>
      </h2>

      {/* History Popover */}
      {showHistory && (
        <div
          ref={historyRef}
          className="absolute top-14 right-4 w-72 bg-white rounded-lg shadow-xl border border-gray-100 z-10 overflow-hidden transform transition-all duration-200"
        >
          <div className="bg-gray-50 px-4 py-2 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-700 text-sm">Recent Queries</h3>
            {queryHistory.length > 0 && (
              <button
                onClick={clearHistory}
                className="text-xs text-danger hover:text-red-700 flex items-center gap-1"
              >
                <Trash2 className="h-3 w-3" /> Clear
              </button>
            )}
          </div>
          <div className="max-h-60 overflow-y-auto">
            {queryHistory.length === 0 ? (
              <p className="text-sm text-gray-400 p-4 text-center italic">No history yet</p>
            ) : (
              <ul className="py-2">
                {queryHistory.map((item, index) => (
                  <li key={index}>
                    <button
                      onClick={() => handleHistoryClick(item)}
                      className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm text-gray-700 truncate transition-colors"
                      title={item.text}
                    >
                      {item.text}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* Text Input */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type your question here..."
              className="input-field flex-1"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={!query.trim() || loading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed px-6"
            >
              {loading ? (
                <span className="animate-spin">⏳</span>
              ) : (
                <Send className="h-5 w-5" />
              )}
            </button>
          </div>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 border-t border-gray-300"></div>
          <span className="text-sm text-gray-500 font-medium">OR</span>
          <div className="flex-1 border-t border-gray-300"></div>
        </div>

        {/* Voice Input */}
        <div className="flex justify-center py-4">
          <VoiceRecorder
            onTranscription={handleVoiceTranscription}
            disabled={loading}
          />
        </div>

        {/* Example Queries Accordion */}
        {exampleQueries.length > 0 && (
          <div className="bg-amber-50 rounded-lg overflow-hidden transition-all duration-300">
            <button
              onClick={() => setShowExamples(!showExamples)}
              className="w-full flex items-center justify-between p-4 text-left hover:bg-amber-100 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-600" />
                <h3 className="font-medium text-gray-900">Try these examples</h3>
              </div>
              {showExamples ? (
                <ChevronUp className="h-4 w-4 text-gray-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-500" />
              )}
            </button>

            {showExamples && (
              <div className="px-4 pb-4 space-y-2 animate-fadeIn">
                {exampleQueries.map((example, index) => (
                  <button
                    key={index}
                    onClick={() => handleExampleClick(example)}
                    className="w-full text-left px-4 py-2 bg-white rounded-lg hover:bg-amber-100 transition-colors duration-200 text-sm text-gray-700"
                    disabled={loading}
                  >
                    "{example}"
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
