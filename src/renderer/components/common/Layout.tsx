/**
 * Main application layout wrapper
 */

import { ReactNode } from 'react';
import { Toaster } from './Toaster';
import { ConfirmationDialog } from './ConfirmationDialog';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="h-screen w-screen flex flex-col bg-surface overflow-hidden">
      {/* Title bar drag region for frameless windows */}
      <div className="h-8 bg-surface-elevated drag-region flex items-center justify-between px-4 flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-primary-400">Airlogix</span>
          <span className="text-sm text-gray-400">Ground Control</span>
        </div>
        <WindowControls />
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-hidden">{children}</main>

      {/* Global overlays */}
      <Toaster />
      <ConfirmationDialog />
    </div>
  );
}

function WindowControls() {
  const handleMinimize = () => {
    window.electronAPI?.window.minimize();
  };

  const handleMaximize = () => {
    window.electronAPI?.window.maximize();
  };

  const handleClose = () => {
    window.electronAPI?.window.close();
  };

  // Only show custom controls on Windows/Linux
  if (typeof window !== 'undefined' && navigator.platform.toLowerCase().includes('mac')) {
    return null;
  }

  return (
    <div className="flex items-center gap-1 no-drag">
      <button
        onClick={handleMinimize}
        className="p-1.5 hover:bg-surface-overlay rounded transition-colors"
        aria-label="Minimize"
      >
        <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
        </svg>
      </button>
      <button
        onClick={handleMaximize}
        className="p-1.5 hover:bg-surface-overlay rounded transition-colors"
        aria-label="Maximize"
      >
        <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
          />
        </svg>
      </button>
      <button
        onClick={handleClose}
        className="p-1.5 hover:bg-danger rounded transition-colors"
        aria-label="Close"
      >
        <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
