import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import DocumentsCard from './components/DocumentsCard';
import QueryInterface from './components/QueryInterface';
import AnswerSection from './components/AnswerSection';
import SuggestedQuestions from './components/SuggestedQuestions';
import DocumentHistoryModal from './components/DocumentHistoryModal';
import axios from 'axios';

/**
 * Main App Component
 * Orchestrates the entire application
 */
function App() {
  const [queryResult, setQueryResult] = useState(null);
  const [uploadedDocsCount, setUploadedDocsCount] = useState(0);
  const [documents, setDocuments] = useState([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [selectedQuery, setSelectedQuery] = useState(null);

  // Fetch stats and documents on mount
  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await axios.get(`${API_URL}/api/documents`);

      if (response.data.success) {
        setDocuments(response.data.documents);
        setUploadedDocsCount(response.data.documents.length);
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
    }
  };

  const handleUploadSuccess = (document) => {
    console.log('Document uploaded:', document);
    fetchDocuments(); // Refresh list and count
  };

  const handleDeleteDocument = async (id) => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await axios.delete(`${API_URL}/api/documents/${id}`);

      if (response.data.success) {
        fetchDocuments(); // Refresh list
      }
    } catch (error) {
      console.error('Error deleting document:', error);
      alert('Failed to delete document');
    }
  };

  const handleQueryResult = (result) => {
    console.log('Query result:', result);
    setQueryResult(result);
    setSelectedQuery(null); // Reset trigger
  };

  const handleQuerySelect = (queryText) => {
    setSelectedQuery(queryText);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8 flex-1 w-full space-y-8">

        {/* Top Row: 2-Column Grid for Interaction */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Left Column: Query Interface */}
          <div className="h-full">
            <QueryInterface
              onQueryResult={handleQueryResult}
              onSearchStart={() => setQueryResult(null)}
              externalQuery={selectedQuery}
            />
          </div>

          {/* Right Column: Documents & Suggested/Placeholder */}
          <div className="flex flex-col gap-6 h-full">
            {/* Documents Card (Fixed Height) */}
            <div className="h-40 flex-shrink-0">
              <DocumentsCard
                documentCount={uploadedDocsCount}
                onHistoryClick={() => setIsHistoryOpen(true)}
                onUploadSuccess={handleUploadSuccess}
              />
            </div>

            {/* Suggested Questions (Fills remaining height) */}
            <div className="flex-1 min-h-[200px]">
              <SuggestedQuestions
                questions={queryResult?.result?.followUpQuestions}
                onQuerySelect={handleQuerySelect}
                isPlaceholder={!queryResult}
              />
            </div>
          </div>
        </div>

        {/* Bottom Row: Answer Section (Full Width) */}
        {queryResult && (
          <div className="animate-fadeIn w-full">
            <AnswerSection
              result={queryResult.result}
              query={queryResult.query}
              isVoice={queryResult.isVoice}
            />
          </div>
        )}

        {/* System Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Query Mode</p>
              <p className="text-lg font-bold text-gray-900">Voice & Text Support</p>
            </div>
            <div className="bg-success bg-opacity-10 p-2 rounded-lg text-xl">🎤</div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">AI Model</p>
              <p className="text-lg font-bold text-gray-900">GPT-4o-mini</p>
            </div>
            <div className="bg-blue-100 p-2 rounded-lg text-xl">🤖</div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            🚀 Getting Started
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="flex gap-3">
              <span className="bg-white bg-opacity-20 w-6 h-6 rounded-full flex items-center justify-center font-bold flex-shrink-0">1</span>
              <div>
                <p className="font-bold mb-1">Upload Knowledge Base</p>
                <p className="text-gray-300">Upload PRDs, specs, and meeting notes (DOCX/XLSX).</p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="bg-white bg-opacity-20 w-6 h-6 rounded-full flex items-center justify-center font-bold flex-shrink-0">2</span>
              <div>
                <p className="font-bold mb-1">Ask Questions</p>
                <p className="text-gray-300">Natural language queries about your documents.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="bg-white bg-opacity-20 w-6 h-6 rounded-full flex items-center justify-center font-bold flex-shrink-0">3</span>
              <div>
                <p className="font-bold mb-1">Instant Answers</p>
                <p className="text-gray-300">Get precise answers with source citations.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-gray-400 text-sm">
            IntelliDesk • Internal Employee Tool
          </p>
        </div>
      </footer>

      {/* Modals */}
      <DocumentHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        documents={documents}
        onDelete={handleDeleteDocument}
      />
    </div>
  );
}

export default App;
