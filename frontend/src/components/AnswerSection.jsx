import React, { useState } from 'react';
import { FileText, Users, Calendar, AlertTriangle, CheckCircle2, MessageCircle, ChevronDown, ChevronUp, X } from 'lucide-react';

/**
 * AnswerSection Component
 * Displays the answer, citations, and verification warnings
 */
export default function AnswerSection({ result, query, isVoice }) {
    const [showAllCitations, setShowAllCitations] = useState(false);
    const [selectedCitation, setSelectedCitation] = useState(null);

    if (!result) return null;

    const CITATION_LIMIT = 4;
    const citations = result.citations || [];
    const displayedCitations = showAllCitations
        ? citations
        : citations.slice(0, CITATION_LIMIT);

    const hasMoreCitations = citations.length > CITATION_LIMIT;

    return (
        <div className="space-y-6">
            {/* Query Echo */}
            <div className="card bg-secondary border border-gray-100">
                <div className="flex items-center gap-3">
                    <div className="flex-shrink-0">
                        {isVoice ? (
                            <div className="bg-primary p-2 rounded-full">
                                <span className="text-white text-sm">🎤</span>
                            </div>
                        ) : (
                            <div className="bg-primary p-2 rounded-full">
                                <MessageCircle className="h-4 w-4 text-white" />
                            </div>
                        )}
                    </div>
                    <div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                            {isVoice ? 'Voice Query' : 'Question'}
                        </p>
                        <p className="text-lg font-medium text-gray-900">{query}</p>
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-6">
                {/* Answer Column */}
                <div className="w-full">
                    {/* Answer Card */}
                    <div className="card bg-white shadow-lg border-t-4 border-success">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b border-gray-100 pb-3">
                            <CheckCircle2 className="h-6 w-6 text-success" />
                            AI Answer
                        </h3>
                        <div className="prose max-w-none">
                            <p className="text-gray-800 leading-relaxed whitespace-pre-wrap text-lg">
                                {result.answer}
                            </p>
                        </div>
                    </div>

                    {/* Not Found Message */}
                    {result.notFound && (
                        <div className="card bg-red-50 border-red-200 mt-4">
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

                    {/* Verification Note */}
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3 mt-4">
                        <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="font-bold text-gray-900 text-sm">
                                Verify with Product Owner
                            </p>
                            <p className="text-xs text-gray-600 mt-1">
                                AI generated content may be inaccurate. Please verify critical details with stakeholders.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Citations Column */}
                <div className="w-full">
                    {citations.length > 0 && (
                        <div className="card bg-gray-50">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-md font-bold text-gray-900 flex items-center gap-2">
                                    <FileText className="h-5 w-5 text-primary" />
                                    References & Citations
                                </h3>
                                <span className="bg-white px-2 py-1 rounded text-xs font-medium text-gray-500 border border-gray-200">
                                    {citations.length} Sources
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {displayedCitations.map((citation) => (
                                    <div
                                        key={citation.id}
                                        onClick={() => setSelectedCitation(citation)}
                                        className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm hover:shadow-md hover:border-primary transition-all cursor-pointer flex flex-col h-full group"
                                    >
                                        <div className="flex items-center gap-2 mb-3">
                                            <span className="bg-gray-100 text-gray-600 text-xs font-bold px-1.5 py-0.5 rounded border border-gray-300 group-hover:bg-primary group-hover:text-white transition-colors">
                                                {citation.id}
                                            </span>
                                            <p className="font-semibold text-gray-900 text-sm line-clamp-1" title={citation.filename}>
                                                {citation.filename}
                                            </p>
                                        </div>

                                        {/* Excerpt Section */}
                                        {citation.excerpt && (
                                            <div className="mb-3 bg-gray-50 p-2 rounded text-xs text-gray-600 italic border-l-2 border-primary line-clamp-3">
                                                "{citation.excerpt}"
                                            </div>
                                        )}

                                        <div className="space-y-1 mt-auto pt-2 border-t border-gray-100">
                                            {citation.date && citation.date !== 'N/A' && (
                                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                                    <Calendar className="h-3 w-3" />
                                                    <span>{citation.date}</span>
                                                </div>
                                            )}
                                            {citation.participants && citation.participants !== 'N/A' && (
                                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                                    <Users className="h-3 w-3" />
                                                    <span className="line-clamp-1">{citation.participants}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Show More / Show Less Button */}
                            {hasMoreCitations && (
                                <div className="mt-4 flex justify-center">
                                    <button
                                        onClick={() => setShowAllCitations(!showAllCitations)}
                                        className="btn-secondary flex items-center gap-2 text-sm px-6 py-2 bg-white border border-gray-200 shadow-sm hover:bg-gray-50 transition-colors rounded-full"
                                    >
                                        {showAllCitations ? (
                                            <>Show Less <ChevronUp className="h-4 w-4" /></>
                                        ) : (
                                            <>Show {citations.length - CITATION_LIMIT} More Sources <ChevronDown className="h-4 w-4" /></>
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Citation Detail Modal */}
            {selectedCitation && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 animate-fadeIn">
                    <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
                        {/* Modal Header */}
                        <div className="p-6 border-b border-gray-100 flex items-start justify-between bg-gray-50 rounded-t-xl">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                    <span className="bg-primary text-white text-sm font-bold w-6 h-6 rounded flex items-center justify-center">
                                        {selectedCitation.id}
                                    </span>
                                    {selectedCitation.filename}
                                </h3>
                                <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                                    {selectedCitation.date && (
                                        <div className="flex items-center gap-1">
                                            <Calendar className="h-4 w-4" />
                                            {selectedCitation.date}
                                        </div>
                                    )}
                                    {selectedCitation.participants && (
                                        <div className="flex items-center gap-1">
                                            <Users className="h-4 w-4" />
                                            {selectedCitation.participants}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedCitation(null)}
                                className="text-gray-400 hover:text-gray-600 hover:bg-gray-200 p-2 rounded-full transition-colors"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 overflow-y-auto">
                            <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">
                                Relevant Excerpt
                            </h4>
                            <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-primary">
                                <p className="text-gray-800 leading-relaxed text-lg whitespace-pre-wrap font-serif">
                                    "{selectedCitation.fullContent || selectedCitation.excerpt}"
                                </p>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t border-gray-100 rounded-b-xl bg-gray-50 flex justify-end">
                            <button
                                onClick={() => setSelectedCitation(null)}
                                className="btn-primary"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
