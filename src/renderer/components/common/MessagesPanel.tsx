/**
 * Messages panel for displaying vehicle status messages
 */

import { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import { Trash2, Download, Filter } from 'lucide-react';
import { cn } from '../../lib/utils';

interface Message {
  id: string;
  timestamp: Date;
  severity: 'info' | 'warning' | 'error' | 'critical';
  text: string;
  vehicleId?: string;
}

export function MessagesPanel() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const scrollRef = useRef<HTMLDivElement>(null);
  const autoScrollRef = useRef(true);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (autoScrollRef.current && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      autoScrollRef.current = scrollTop + clientHeight >= scrollHeight - 10;
    }
  };

  const clearMessages = () => {
    setMessages([]);
  };

  const filteredMessages = messages.filter((msg) => {
    if (filter === 'all') return true;
    return msg.severity === filter;
  });

  const getSeverityClass = (severity: Message['severity']) => {
    switch (severity) {
      case 'critical':
        return 'text-danger bg-red-900/20 border-l-danger';
      case 'error':
        return 'text-danger border-l-danger';
      case 'warning':
        return 'text-warning border-l-warning';
      default:
        return 'text-gray-300 border-l-transparent';
    }
  };

  return (
    <div className="panel h-full">
      <div className="panel-header">
        <span className="panel-title">Messages</span>
        <div className="flex items-center gap-2">
          {/* Filter dropdown */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="input py-1 px-2 text-xs w-24"
          >
            <option value="all">All</option>
            <option value="info">Info</option>
            <option value="warning">Warnings</option>
            <option value="error">Errors</option>
            <option value="critical">Critical</option>
          </select>

          <button
            onClick={clearMessages}
            className="p-1 hover:bg-surface-overlay rounded transition-colors"
            title="Clear messages"
          >
            <Trash2 className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-auto font-mono text-xs"
      >
        {filteredMessages.length === 0 ? (
          <div className="p-4 text-gray-500 text-center">No messages</div>
        ) : (
          <div className="divide-y divide-surface-overlay">
            {filteredMessages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  'px-4 py-2 border-l-2 hover:bg-surface-overlay/50 transition-colors',
                  getSeverityClass(msg.severity)
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">
                    {format(msg.timestamp, 'HH:mm:ss.SSS')}
                  </span>
                  {msg.vehicleId && (
                    <span className="text-primary-400">[{msg.vehicleId}]</span>
                  )}
                </div>
                <div className="mt-0.5">{msg.text}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
