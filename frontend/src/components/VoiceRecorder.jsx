import React, { useState, useRef } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';

/**
 * VoiceRecorder Component
 * Handles voice recording and transcription
 */
export default function VoiceRecorder({ onTranscription, disabled }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    try {
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Create MediaRecorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm',
      });
      
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];
      
      // Collect audio data
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };
      
      // Handle recording stop
      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
        
        // Send for transcription
        await sendAudioForTranscription(audioBlob);
      };
      
      // Start recording
      mediaRecorder.start();
      setIsRecording(true);
      console.log('🎤 Recording started');
      
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please check your permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsProcessing(true);
      console.log('🎤 Recording stopped');
    }
  };

  const sendAudioForTranscription = async (audioBlob) => {
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');
      
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await fetch(`${API_URL}/api/query/voice`, {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (data.success) {
        console.log('✅ Transcription:', data.transcription);
        
        // Pass transcription and result to parent
        if (onTranscription) {
          onTranscription(data.transcription, data.result);
        }
      } else {
        alert('Failed to transcribe audio. Please try again.');
      }
      
    } catch (error) {
      console.error('Error transcribing audio:', error);
      alert('Failed to process voice query. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClick = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        onClick={handleClick}
        disabled={disabled || isProcessing}
        className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
          isRecording
            ? 'bg-danger recording-indicator'
            : 'bg-primary hover:bg-opacity-90 shadow-lg hover:shadow-xl'
        }`}
      >
        {isProcessing ? (
          <Loader2 className="h-8 w-8 text-white animate-spin" />
        ) : isRecording ? (
          <Square className="h-6 w-6 text-white" />
        ) : (
          <Mic className="h-8 w-8 text-white" />
        )}
      </button>
      
      <p className="text-sm font-medium text-gray-600">
        {isProcessing ? (
          'Processing...'
        ) : isRecording ? (
          <span className="text-danger">Recording... Click to stop</span>
        ) : (
          'Click to record'
        )}
      </p>
    </div>
  );
}
