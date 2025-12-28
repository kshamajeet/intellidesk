import React from 'react';
import { FileText, HelpCircle } from 'lucide-react';

/**
 * Header Component
 * Displays the app title and branding
 */
export default function Header() {
  return (
    <header className="bg-gradient-to-r from-primary to-orange-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-white p-2 rounded-lg">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                IntelliDesk
              </h1>
              <p className="text-orange-100 text-xs font-medium">
                AI-powered document solution
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
