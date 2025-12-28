import React, { useState } from 'react';
import { Upload, File, CheckCircle, AlertCircle, X } from 'lucide-react';
import axios from 'axios';

/**
 * DocumentUpload Component
 * Handles document uploads (PDF, DOCX, XLSX)
 */
export default function DocumentUpload({ onUploadSuccess }) {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null); // 'success' | 'error' | null
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      // Validate file types
      const allowedTypes = ['.docx', '.doc', '.xlsx', '.xls'];
      const validFiles = [];
      const invalidFiles = [];
      
      files.forEach(file => {
        const fileName = file.name.toLowerCase();
        const isValid = allowedTypes.some(type => fileName.endsWith(type));
        
        if (isValid) {
          validFiles.push(file);
        } else {
          invalidFiles.push(file.name);
        }
      });
      
      if (invalidFiles.length > 0) {
        setUploadStatus('error');
        setUploadMessage(`Invalid files: ${invalidFiles.join(', ')}. Only DOCX and XLSX files are supported.`);
      }
      
      if (validFiles.length > 0) {
        setSelectedFiles(validFiles);
        setUploadStatus(null);
        setUploadMessage('');
      }
    }
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;
    
    setUploading(true);
    setUploadStatus(null);
    setUploadMessage('');
    setUploadProgress({ current: 0, total: selectedFiles.length });
    
    const results = {
      successful: [],
      failed: [],
    };
    
    try {
      // Upload files sequentially
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        setUploadProgress({ current: i + 1, total: selectedFiles.length });
        
        try {
          const formData = new FormData();
          formData.append('document', file);
          
          const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
          const response = await axios.post(`${API_URL}/api/documents/upload`, formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
            timeout: 180000, // 3 minute timeout per file
          });
          
          if (response.data.success) {
            results.successful.push(file.name);
            
            // Notify parent component
            if (onUploadSuccess) {
              onUploadSuccess(response.data.document);
            }
          }
        } catch (error) {
          console.error(`Upload error for ${file.name}:`, error);
          results.failed.push(file.name);
        }
      }
      
      // Show results
      if (results.successful.length > 0 && results.failed.length === 0) {
        setUploadStatus('success');
        setUploadMessage(`Successfully uploaded ${results.successful.length} file(s)`);
      } else if (results.successful.length > 0 && results.failed.length > 0) {
        setUploadStatus('success');
        setUploadMessage(`Uploaded ${results.successful.length} file(s). Failed: ${results.failed.join(', ')}`);
      } else {
        setUploadStatus('error');
        setUploadMessage('Failed to upload documents. Please try again.');
      }
      
      setSelectedFiles([]);
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setUploadStatus(null);
        setUploadMessage('');
      }, 5000);
      
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus('error');
      setUploadMessage('Failed to upload documents. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress({ current: 0, total: 0 });
    }
  };

  const clearSelection = () => {
    setSelectedFiles([]);
    setUploadStatus(null);
    setUploadMessage('');
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="card">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
        <Upload className="h-6 w-6 text-primary" />
        Upload Documents
      </h2>
      
      <div className="space-y-4">
        {/* File Input */}
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary transition-colors duration-200">
          <input
            type="file"
            id="file-upload"
            className="hidden"
            accept=".docx,.doc,.xlsx,.xls"
            onChange={handleFileSelect}
            disabled={uploading}
            multiple
          />
          
          {selectedFiles.length === 0 ? (
            <label
              htmlFor="file-upload"
              className="cursor-pointer flex flex-col items-center gap-2"
            >
              <Upload className="h-12 w-12 text-gray-400" />
              <div>
                <p className="text-lg font-medium text-gray-700">
                  Click to upload documents
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  DOCX or XLSX (max 10MB each) • Multiple files supported
                </p>
              </div>
            </label>
          ) : (
            <div className="space-y-2">
              {selectedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between bg-secondary p-3 rounded-lg">
                  <div className="flex items-center gap-3">
                    <File className="h-6 w-6 text-primary flex-shrink-0" />
                    <div className="text-left">
                      <p className="font-medium text-gray-900 text-sm">{file.name}</p>
                      <p className="text-xs text-gray-500">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFile(index)}
                    className="text-gray-500 hover:text-danger transition-colors"
                    disabled={uploading}
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              ))}
              <label
                htmlFor="file-upload"
                className="text-sm text-primary hover:text-opacity-80 cursor-pointer inline-block mt-2"
              >
                + Add more files
              </label>
            </div>
          )}
        </div>
        
        {/* Upload Button */}
        {selectedFiles.length > 0 && (
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin">⏳</span>
                Uploading {uploadProgress.current}/{uploadProgress.total}...
              </span>
            ) : (
              `Upload ${selectedFiles.length} Document${selectedFiles.length > 1 ? 's' : ''}`
            )}
          </button>
        )}
        
        {/* Status Messages */}
        {uploadStatus && (
          <div
            className={`flex items-center gap-2 p-4 rounded-lg ${
              uploadStatus === 'success'
                ? 'bg-green-50 text-success'
                : 'bg-red-50 text-danger'
            }`}
          >
            {uploadStatus === 'success' ? (
              <CheckCircle className="h-5 w-5 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
            )}
            <p className="text-sm font-medium">{uploadMessage}</p>
          </div>
        )}
        
        {/* Info */}
        <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
          <p className="font-medium mb-1">Supported documents:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>PRDs (Product Requirements Documents)</li>
            <li>Test Cases</li>
            <li>Minutes of Meetings</li>
            <li>Technical Documentation</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
