import React, { useState } from 'react';
import { FileText, Calendar, HardDrive, X, Trash2 } from 'lucide-react';

/**
 * DocumentHistoryModal Component
 * Displays a list of all uploaded documents
 */
export default function DocumentHistoryModal({ isOpen, onClose, documents, onDelete }) {
    if (!isOpen) return null;

    const [deletingId, setDeletingId] = useState(null);

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to remove this document?')) {
            setDeletingId(id);
            await onDelete(id);
            setDeletingId(null);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary bg-opacity-10 p-2 rounded-lg">
                            <HardDrive className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Document History</h2>
                            <p className="text-sm text-gray-500">Total files: {documents.length}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* List */}
                <div className="overflow-y-auto flex-1 p-6">
                    {documents.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <FileText className="h-12 w-12 mx-auto mb-3 opacity-20" />
                            <p>No documents found</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {documents.map((doc) => (
                                <div
                                    key={doc.id}
                                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100 hover:border-primary transition-colors hover:shadow-sm"
                                >
                                    <div className="flex items-center gap-3 flex-1">
                                        <div className="bg-white p-2 rounded border border-gray-200">
                                            <FileText className="h-5 w-5 text-gray-600" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">{doc.filename}</p>
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                {(doc.size / 1024).toFixed(1)} KB • {doc.fileType?.toUpperCase().replace('.', '') || 'DOC'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <span className="flex items-center gap-1 text-sm text-gray-500">
                                            <Calendar className="h-3 w-3" />
                                            {new Date(doc.uploadDate).toLocaleDateString()}
                                        </span>

                                        <button
                                            onClick={(e) => handleDelete(e, doc.id)}
                                            disabled={deletingId === doc.id}
                                            className="text-gray-400 hover:text-danger p-2 hover:bg-red-50 rounded-full transition-colors"
                                            title="Remove document"
                                        >
                                            {deletingId === doc.id ? (
                                                <span className="animate-spin text-danger">⏳</span>
                                            ) : (
                                                <Trash2 className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
