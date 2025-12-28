import React, { useRef, useState } from 'react';
import { FileText, Upload, Clock } from 'lucide-react';
import axios from 'axios';

/**
 * DocumentsCard Component
 * Displays stats and handles uploads
 */
export default function DocumentsCard({ documentCount, onHistoryClick, onUploadSuccess }) {
    const fileInputRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState(null);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileSelect = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        setUploading(true);
        setUploadError(null);

        // Upload logic moved here from DocumentUpload
        try {
            // Upload files sequentially
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const formData = new FormData();
                formData.append('document', file);

                const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
                const response = await axios.post(`${API_URL}/api/documents/upload`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                    timeout: 180000,
                });

                if (response.data.success) {
                    onUploadSuccess(response.data.document);
                }
            }
        } catch (error) {
            console.error('Upload error:', error);
            setUploadError('Failed to upload some files');
        } finally {
            setUploading(false);
            // Clear input
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 h-full relative overflow-hidden">
            {/* Decorative background circle */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary bg-opacity-5 rounded-full z-0"></div>

            <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                            Documents
                        </h2>
                        <p className="text-gray-500 text-sm mt-1">
                            {documentCount} files available
                        </p>
                    </div>
                    <button
                        onClick={onHistoryClick}
                        className="bg-primary bg-opacity-10 p-3 rounded-lg hover:bg-opacity-20 transition-all cursor-pointer group"
                        title="View upload history"
                    >
                        <Clock className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                    </button>
                </div>

                <div className="space-y-3 mt-6">


                    <button
                        onClick={handleUploadClick}
                        disabled={uploading}
                        className="w-full btn-primary flex items-center justify-center gap-2 py-2.5"
                    >
                        {uploading ? (
                            <>
                                <span className="animate-spin">⏳</span> Uploading...
                            </>
                        ) : (
                            <>
                                <Upload className="h-4 w-4" /> Upload Document
                            </>
                        )}
                    </button>

                    {uploadError && (
                        <p className="text-xs text-danger mt-1 text-center">{uploadError}</p>
                    )}

                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        className="hidden"
                        accept=".docx,.doc,.xlsx,.xls"
                        multiple
                    />
                </div>
            </div>
        </div>
    );
}
