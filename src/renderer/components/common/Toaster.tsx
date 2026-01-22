/**
 * Toast notification component
 */

import * as Toast from '@radix-ui/react-toast';
import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ToastData {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
  duration?: number;
}

interface ToastContextValue {
  toast: (data: Omit<ToastData, 'id'>) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const toast = (data: Omit<ToastData, 'id'>) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { ...data, id }]);
  };

  const dismiss = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <Toast.Provider swipeDirection="right">
        {toasts.map((t) => (
          <ToastItem key={t.id} data={t} onDismiss={() => dismiss(t.id)} />
        ))}
        <Toast.Viewport className="fixed bottom-4 right-4 flex flex-col gap-2 w-96 z-50" />
      </Toast.Provider>
    </ToastContext.Provider>
  );
}

function ToastItem({ data, onDismiss }: { data: ToastData; onDismiss: () => void }) {
  const icons = {
    success: <CheckCircle className="w-5 h-5 text-success" />,
    error: <AlertCircle className="w-5 h-5 text-danger" />,
    warning: <AlertTriangle className="w-5 h-5 text-warning" />,
    info: <Info className="w-5 h-5 text-info" />,
  };

  return (
    <Toast.Root
      className={cn(
        'bg-surface-elevated border border-surface-overlay rounded-lg shadow-lg p-4',
        'data-[state=open]:animate-slide-up data-[state=closed]:animate-fade-out'
      )}
      duration={data.duration || 5000}
      onOpenChange={(open) => {
        if (!open) onDismiss();
      }}
    >
      <div className="flex gap-3">
        {icons[data.type]}
        <div className="flex-1">
          <Toast.Title className="text-sm font-medium text-gray-100">{data.title}</Toast.Title>
          {data.description && (
            <Toast.Description className="text-sm text-gray-400 mt-1">
              {data.description}
            </Toast.Description>
          )}
        </div>
        <Toast.Close className="text-gray-500 hover:text-gray-300">
          <X className="w-4 h-4" />
        </Toast.Close>
      </div>
    </Toast.Root>
  );
}

export function Toaster() {
  // Placeholder - actual toasts are rendered via ToastProvider
  return null;
}
