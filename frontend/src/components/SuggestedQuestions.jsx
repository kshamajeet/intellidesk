import React from 'react';
import { MessageCircle } from 'lucide-react';

/**
 * SuggestedQuestions Component
 * Displays follow-up questions or a placeholder
 */
export default function SuggestedQuestions({ questions, onQuerySelect, isPlaceholder }) {
    if (isPlaceholder) {
        return (
            <div className="card text-center py-12 h-full flex flex-col justify-center items-center">
                <div className="bg-primary bg-opacity-10 p-4 rounded-full mb-4">
                    <MessageCircle className="h-8 w-8 text-primary" />
                </div>
                <p className="text-gray-900 font-bold text-lg">
                    Ask a question to get started
                </p>
                <p className="text-gray-500 text-sm mt-2 max-w-xs mx-auto">
                    Upload documents and query them using text or voice
                </p>
            </div>
        );
    }

    if (!questions || questions.length === 0) return null;

    return (
        <div className="card bg-blue-50 border-blue-200 h-full">
            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                <span className="text-xl">🤔</span> Suggested follow-up questions
            </h3>
            <div className="space-y-2">
                {questions.map((question, index) => (
                    <button
                        key={index}
                        onClick={() => onQuerySelect && onQuerySelect(question)}
                        className="w-full text-left bg-white p-3 rounded-lg text-gray-700 text-sm hover:shadow-md hover:text-primary transition-all duration-200 group flex items-center justify-between"
                    >
                        <span className="line-clamp-2">{question}</span>
                        <span className="opacity-0 group-hover:opacity-100 text-primary transition-opacity flex-shrink-0 ml-2">→</span>
                    </button>
                ))}
            </div>
        </div>
    );
}
