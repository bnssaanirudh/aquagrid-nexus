'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { X, Terminal, Zap, Activity } from 'lucide-react';

interface NodeTerminalOverlayProps {
  nodeId: string | null;
  nodeLabel: string;
  telemetryData: any[];
  onClose: () => void;
  criticalTelemetry: any | null;
}

const DIAGNOSTIC_LINES = [
  '> Initializing diagnostic protocol...',
  '> Querying node sensor bus...',
  '> Cross-referencing SCADA matrix...',
  '> Analyzing pressure differential...',
  '> Sampling flow rate vectors...',
  '> Running anomaly correlation engine...',
  '> Historical pattern lookup: 7-day window...',
  '> Telemetry integrity verified.',
  '> Rendering temporal analysis...',
];

function TypingText({ lines, onComplete }: { lines: string[]; onComplete: () => void }) {
  const [displayedLines, setDisplayedLines] = useState<string[]>([]);
  const [currentLine, setCurrentLine] = useState(0);
  const [currentChar, setCurrentChar] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;
    if (currentLine >= lines.length) {
      setDone(true);
      setTimeout(onComplete, 300);
      return;
    }

    const line = lines[currentLine];
    if (currentChar < line.length) {
      const t = setTimeout(() => {
        setDisplayedLines((prev) => {
          const copy = [...prev];
          copy[currentLine] = (copy[currentLine] || '') + line[currentChar];
          return copy;
        });
        setCurrentChar((c) => c + 1);
      }, 18);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => {
        setCurrentLine((l) => l + 1);
        setCurrentChar(0);
      }, 60);
      return () => clearTimeout(t);
    }
  }, [currentLine, currentChar, lines, done, onComplete]);

  return (
    <div className="font-mono text-xs leading-5 text-[#00FF87] whitespace-pre-wrap">
      {displayedLines.map((l, i) => (
        <div key={i} className="flex items-start gap-1">
          <span className="text-[#00F0FF] select-none">›</span>
          <span>{l}</span>
          {i === currentLine && !done && (
            <span className="inline-block w-2 h-3 bg-[#00FF87] animate-pulse ml-0.5" />
          )}
        </div>
      ))}
    </div>
  );
}

// Mock historical node data (7 data points per node)
function generateHistoricalData(nodeId: string) {
  const baseMap: Record<string, number> = {
    'main-reservoir': 820,
    'pump-station': 680,
    'campus-alpha': 310,
    'industrial-zone': 440,
    'treatment-plant': 250,
  };
  const base = baseMap[nodeId] ?? 500;
  return Array.from({ length: 12 }, (_, i) => ({
    time: `T-${11 - i}m`,
    flow: +(base + (Math.random() - 0.5) * base * 0.3).toFixed(1),
    pressure: +(40 + (Math.random() - 0.5) * 20).toFixed(1),
  }));
}

export default function NodeTerminalOverlay({
  nodeId,
  nodeLabel,
  telemetryData,
  onClose,
  criticalTelemetry,
}: NodeTerminalOverlayProps) {
  const [phase, setPhase] = useState<'typing' | 'graph' | 'agentic'>('typing');
  const [agenticResult, setAgenticResult] = useState<any>(null);
  const [agenticLoading, setAgenticLoading] = useState(false);
  const historicalData = useRef(generateHistoricalData(nodeId ?? 'pump-station'));

  // Reset when node changes
  useEffect(() => {
    setPhase('typing');
    setAgenticResult(null);
    setAgenticLoading(false);
    historicalData.current = generateHistoricalData(nodeId ?? 'pump-station');
  }, [nodeId]);

  const handleTypingComplete = () => setPhase('graph');

  const handleInitiateAnalysis = async () => {
    setAgenticLoading(true);
    setPhase('agentic');
    try {
      const payload = criticalTelemetry ?? telemetryData[telemetryData.length - 1] ?? {};
      const res = await fetch('http://localhost:8000/api/v1/agentic-mitigation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ node_id: nodeId, telemetry: payload }),
      });
      const data = await res.json();
      setAgenticResult(data);
    } catch {
      setAgenticResult({
        root_cause: 'Network error: Could not reach Agentic Mitigation Engine.',
        mitigation_strategy: 'Ensure backend is running on port 8000.',
        confidence: 0,
      });
    } finally {
      setAgenticLoading(false);
    }
  };

  const lastTelemetry = telemetryData[telemetryData.length - 1];
  const isCritical = lastTelemetry?.anomaly_score > 0.8;

  return (
    <AnimatePresence>
      {nodeId && (
        <>
          {/* Backdrop blur */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Slide-in panel */}
          <motion.div
            key="panel"
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 h-full w-[480px] z-50 flex flex-col"
            style={{
              background: 'rgba(8, 12, 22, 0.97)',
              borderLeft: '1px solid #00F0FF',
              boxShadow: '-8px 0 40px rgba(0, 240, 255, 0.25), inset 0 0 60px rgba(0,240,255,0.03)',
            }}
          >
            {/* CRT scanline overlay */}
            <div
              className="absolute inset-0 pointer-events-none z-0"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,240,255,0.02) 2px, rgba(0,240,255,0.02) 4px)',
              }}
            />

            {/* Header */}
            <div
              className="relative z-10 flex items-center justify-between px-5 py-3"
              style={{ borderBottom: '1px solid rgba(0,240,255,0.3)', background: 'rgba(0,240,255,0.07)' }}
            >
              <div className="flex items-center gap-3">
                <Terminal size={16} className="text-[#00F0FF]" />
                <div>
                  <div className="text-[10px] text-[#00F0FF]/60 uppercase tracking-widest">
                    NODE DIAGNOSTIC TERMINAL
                  </div>
                  <div
                    className="text-sm font-bold text-[#00F0FF] uppercase tracking-wider"
                    style={{ fontFamily: 'var(--font-jetbrains-mono)' }}
                  >
                    {nodeLabel}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {isCritical && (
                  <motion.div
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                    className="flex items-center gap-1.5 text-[10px] font-bold text-[#FFB300] uppercase tracking-widest"
                  >
                    <Zap size={10} />
                    CRITICAL ALERT
                  </motion.div>
                )}
                <button
                  onClick={onClose}
                  className="text-[#00F0FF]/50 hover:text-[#00F0FF] transition-colors p-1"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="relative z-10 flex-1 overflow-y-auto p-5 flex flex-col gap-5">

              {/* Live telemetry stats */}
              {lastTelemetry && (
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'FLOW RATE', value: `${lastTelemetry.consumption?.toFixed(0)} L/h`, color: '#00F0FF' },
                    {
                      label: 'ANOMALY',
                      value: `${(lastTelemetry.anomaly_score * 100).toFixed(0)}%`,
                      color: lastTelemetry.anomaly_score > 0.8 ? '#FFB300' : '#00FF87',
                    },
                    { label: 'STRESS', value: `${lastTelemetry.stress_index}%`, color: '#FFB300' },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="p-2 text-center clip-hex"
                      style={{ 
                        border: `1px solid ${stat.color}50`, 
                        background: `linear-gradient(135deg, ${stat.color}15 0%, transparent 100%)`,
                        boxShadow: `inset 0 0 10px ${stat.color}20` 
                      }}
                    >
                      <div className="text-[9px] uppercase tracking-widest opacity-60" style={{ color: stat.color }}>
                        {stat.label}
                      </div>
                      <div
                        className="text-lg font-bold mt-0.5"
                        style={{ color: stat.color, fontFamily: 'var(--font-jetbrains-mono)' }}
                      >
                        {stat.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Typing phase */}
              {(phase === 'typing' || phase === 'graph' || phase === 'agentic') && (
                <div
                  className="p-4 rounded-none"
                  style={{ background: 'rgba(0,255,135,0.04)', border: '1px solid rgba(0,255,135,0.2)' }}
                >
                  <div className="text-[10px] uppercase tracking-widest text-[#00FF87]/60 mb-2 flex items-center gap-1">
                    <Activity size={10} /> DIAGNOSTIC READOUT
                  </div>
                  <TypingText lines={DIAGNOSTIC_LINES} onComplete={handleTypingComplete} />
                  {phase !== 'typing' && (
                    <div className="mt-1 text-xs text-[#00FF87] font-bold">
                      {'>'} Diagnostic complete. Rendering temporal graph...
                    </div>
                  )}
                </div>
              )}

              {/* Recharts Graph */}
              <AnimatePresence>
                {(phase === 'graph' || phase === 'agentic') && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="p-4"
                    style={{ border: '1px solid rgba(0,240,255,0.2)', background: 'rgba(0,240,255,0.03)' }}
                  >
                    <div className="text-[10px] uppercase tracking-widest text-[#00F0FF]/60 mb-3">
                      TEMPORAL FLOW ANALYSIS — 12-MIN WINDOW
                    </div>
                    <div style={{ height: 160 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={historicalData.current}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#00F0FF" opacity={0.1} />
                          <XAxis
                            dataKey="time"
                            stroke="#00F0FF"
                            tick={{ fill: '#00F0FF', fontSize: 9, fontFamily: 'var(--font-jetbrains-mono)' }}
                          />
                          <YAxis
                            stroke="#00F0FF"
                            tick={{ fill: '#00F0FF', fontSize: 9, fontFamily: 'var(--font-jetbrains-mono)' }}
                          />
                          <Tooltip
                            contentStyle={{
                              background: 'rgba(8,12,22,0.97)',
                              border: '1px solid #00F0FF',
                              borderRadius: 0,
                              fontFamily: 'var(--font-jetbrains-mono)',
                              fontSize: 10,
                              color: '#00F0FF',
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="flow"
                            stroke="#00F0FF"
                            strokeWidth={2}
                            dot={{ fill: '#00F0FF', r: 2 }}
                            isAnimationActive={true}
                          />
                          <Line
                            type="monotone"
                            dataKey="pressure"
                            stroke="#00FF87"
                            strokeWidth={1.5}
                            dot={false}
                            strokeDasharray="4 2"
                            isAnimationActive={true}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex gap-4 mt-2 text-[9px] uppercase tracking-widest">
                      <span className="text-[#00F0FF]">— Flow Rate (L/h)</span>
                      <span className="text-[#00FF87]">--- Pressure (kPa)</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* INITIATE ANALYSIS button (Phase 7) */}
              <AnimatePresence>
                {phase === 'graph' && isCritical && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: 0.3 }}
                  >
                    <motion.button
                      id="initiate-analysis-btn"
                      onClick={handleInitiateAnalysis}
                      animate={{
                        boxShadow: [
                          '0 0 10px rgba(255,179,0,0.4)',
                          '0 0 25px rgba(255,179,0,0.9)',
                          '0 0 10px rgba(255,179,0,0.4)',
                        ],
                      }}
                      transition={{ repeat: Infinity, duration: 1.4 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 font-bold text-sm uppercase tracking-widest text-[#0B0F19] bg-[#FFB300] cursor-pointer"
                      style={{ fontFamily: 'var(--font-jetbrains-mono)' }}
                    >
                      ⚡ INITIATE AGENTIC ANALYSIS
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Agentic Result Panel */}
              <AnimatePresence>
                {phase === 'agentic' && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="p-4 flex flex-col gap-4"
                    style={{ border: '1px solid rgba(0,255,135,0.5)', background: 'rgba(0,255,135,0.06)' }}
                  >
                    <div className="text-[10px] uppercase tracking-widest text-[#00FF87] flex items-center gap-2">
                      <motion.span
                        animate={{ opacity: [1, 0.4, 1] }}
                        transition={{ repeat: Infinity, duration: 1 }}
                        className="w-1.5 h-1.5 rounded-full bg-[#00FF87] inline-block"
                      />
                      AGENTIC CORRECTIVE ANALYSIS ENGINE
                    </div>

                    {agenticLoading ? (
                      <div className="text-xs text-[#00FF87] font-mono">
                        <div className="animate-pulse mb-2 tracking-widest">{'> BYPASSING SECURITY PROTOCOLS...'}</div>
                        <div className="hacking-text overflow-hidden opacity-60 break-all h-20 text-[8px] leading-tight text-[#00FF87]/40">
                          {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i}>{
                              Math.random().toString(16).substring(2, 15).toUpperCase() + ' ' + 
                              Math.random().toString(16).substring(2, 15).toUpperCase() + ' ' + 
                              Math.random().toString(16).substring(2, 15).toUpperCase() + ' ' +
                              Math.random().toString(16).substring(2, 15).toUpperCase()
                            }</div>
                          ))}
                        </div>
                      </div>
                    ) : agenticResult ? (
                      <>
                        <div>
                          <div className="text-[9px] uppercase tracking-widest text-[#00FF87]/50 mb-1">
                            ROOT CAUSE ANALYSIS
                          </div>
                          <div
                            className="text-xs text-[#00FF87] leading-relaxed"
                            style={{ fontFamily: 'var(--font-jetbrains-mono)' }}
                          >
                            {agenticResult.root_cause}
                          </div>
                        </div>
                        <div
                          className="border-t border-[#00FF87]/20 pt-3"
                        >
                          <div className="text-[9px] uppercase tracking-widest text-[#00FF87]/50 mb-1">
                            AUTONOMOUS MITIGATION STRATEGY
                          </div>
                          <div
                            className="text-xs text-[#00FF87] leading-relaxed"
                            style={{ fontFamily: 'var(--font-jetbrains-mono)' }}
                          >
                            {agenticResult.mitigation_strategy}
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-[#00FF87]/20">
                          <span className="text-[9px] uppercase tracking-widest text-[#00FF87]/50">
                            CONFIDENCE SCORE
                          </span>
                          <span
                            className="text-sm font-bold text-[#00FF87]"
                            style={{ fontFamily: 'var(--font-jetbrains-mono)' }}
                          >
                            {agenticResult.confidence?.toFixed(1) ?? '—'}%
                          </span>
                        </div>
                        <div className="text-[9px] text-[#00FF87]/40 text-center uppercase tracking-widest mt-1">
                          ✓ RESOLUTION PROTOCOL ACTIVE — MONITORING SECTOR
                        </div>
                      </>
                    ) : null}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Non-critical node: still allow manual analysis */}
              <AnimatePresence>
                {phase === 'graph' && !isCritical && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center text-xs text-[#00F0FF]/40 uppercase tracking-widest py-2"
                  >
                    Node operating within nominal parameters.<br />
                    <span className="text-[9px]">No critical anomaly threshold exceeded.</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
