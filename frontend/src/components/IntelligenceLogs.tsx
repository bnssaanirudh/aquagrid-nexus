'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface IntelligenceLog {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'warning' | 'critical';
}

interface IntelligenceLogsProps {
  logs: IntelligenceLog[];
}

export default function IntelligenceLogs({ logs }: IntelligenceLogsProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div 
      ref={containerRef}
      className="w-full h-full p-4 overflow-y-auto scrollbar-hide font-mono text-xs flex flex-col gap-2 pt-10"
    >
      <AnimatePresence initial={false}>
        {logs.map((log) => (
          <motion.div
            key={log.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className={`border-l-2 pl-2 py-1 ${
              log.type === 'critical' ? 'border-[#FFB300] text-[#FFB300]' : 
              log.type === 'warning' ? 'border-[#00FF87] text-[#00FF87]' : 
              'border-[#00F0FF] text-[#00F0FF]'
            }`}
          >
            <span className="opacity-50 mr-2">[{log.timestamp}]</span>
            {log.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
