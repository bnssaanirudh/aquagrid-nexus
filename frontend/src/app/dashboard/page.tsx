'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import InfrastructureMap, { initialNodes, initialEdges } from '@/components/InfrastructureMap';
import TelemetryGraph from '@/components/TelemetryGraph';
import IntelligenceLogs from '@/components/IntelligenceLogs';
import NodeTerminalOverlay from '@/components/NodeTerminalOverlay';
import { NodeChange, EdgeChange, applyNodeChanges, applyEdgeChanges } from '@xyflow/react';

export default function CommandCenter() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const [telemetryData, setTelemetryData] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [stressIndex, setStressIndex] = useState(0);
  const [criticalNodeId, setCriticalNodeId] = useState<string | null>(null);
  const [criticalTelemetry, setCriticalTelemetry] = useState<any>(null);

  // ─── Terminal Overlay State (Phase 5) ───────────────────────────────────────
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedNodeLabel, setSelectedNodeLabel] = useState<string>('');

  const wsRef = useRef<WebSocket | null>(null);
  const telemetryRef = useRef<any[]>([]);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  // Phase 5: Node click handler
  const handleNodeClick = useCallback((nodeId: string, label: string) => {
    setSelectedNodeId(nodeId);
    setSelectedNodeLabel(label);
  }, []);

  const handleCloseOverlay = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8000/ws/telemetry');
    wsRef.current = ws;

    ws.onopen = () => {
      setLogs((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          message: 'WebSocket Connection Established. Receiving Telemetry...',
          type: 'info',
        },
      ]);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        // Update telemetry data rolling window
        setTelemetryData((prev) => {
          const newData = [...prev, data];
          if (newData.length > 20) newData.shift();
          telemetryRef.current = newData;
          return newData;
        });

        // ─── Phase 6: Climate Stress Logging ─────────────────────────────
        // Already handled by handleStressChange WS send, backend responds

        // ─── Phase 7: Anomaly detection & critical node tracking ──────────
        if (data.anomaly_score > 0.8) {
          // Randomly assign anomaly to pump-station to make the demo visceral
          const anomalyNode = 'pump-station';
          setCriticalNodeId(anomalyNode);
          setCriticalTelemetry(data);

          setLogs((prev) => [
            ...prev,
            {
              id: Date.now().toString(),
              timestamp: data.time,
              message: `CRITICAL ANOMALY DETECTED @ PUMP STATION [A]: Score ${data.anomaly_score} | Flow Spike: ${data.consumption} L/h`,
              type: 'critical',
            },
          ]);
        } else if (data.anomaly_score > 0.6) {
          setLogs((prev) => [
            ...prev,
            {
              id: Date.now().toString(),
              timestamp: data.time,
              message: `WARNING: Elevated Anomaly Score ${data.anomaly_score} — Flow: ${data.consumption} L/h`,
              type: 'warning',
            },
          ]);
          // Clear critical state when below threshold
          setCriticalNodeId(null);
        } else {
          setCriticalNodeId(null);
        }

        // ─── Edge color animation ─────────────────────────────────────────
        setEdges((eds) =>
          eds.map((edge) => {
            let newColor = '#00F0FF';
            let newWidth = 2;

            if (data.anomaly_score > 0.8) {
              newColor = '#FFB300';
              newWidth = 4;
            } else if (data.anomaly_score > 0.6) {
              newColor = '#00FF87';
              newWidth = 3;
            }

            return {
              ...edge,
              style: { ...edge.style, stroke: newColor, strokeWidth: newWidth },
              markerEnd: { type: (edge.markerEnd as any)?.type, color: newColor },
            };
          })
        );
      } catch (err) {
        console.error('Error parsing WS data:', err);
      }
    };

    ws.onerror = () => {
      setLogs((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          message: 'WebSocket Error Encountered.',
          type: 'critical',
        },
      ]);
    };

    ws.onclose = () => {
      setLogs((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          message: 'WebSocket Connection Closed.',
          type: 'warning',
        },
      ]);
    };

    return () => {
      ws.close();
    };
  }, []);

  // ─── Phase 6: Bidirectional Climate Stress Controller ───────────────────────
  const handleStressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    setStressIndex(val);

    // Push state to backend via WebSocket
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ stress_level: val }));
    }

    setLogs((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        timestamp: new Date().toLocaleTimeString(),
        message: `SYSTEM UPDATE: Climate Stress Index shifted to ${val}% — Drought factor recalibrated.`,
        type: val > 70 ? 'critical' : val > 40 ? 'warning' : 'info',
      },
    ]);
  };

  // Stress index color
  const stressColor =
    stressIndex > 70 ? '#FFB300' : stressIndex > 40 ? '#00FF87' : '#00F0FF';

  // Dynamic background classes based on stress
  const bgClass = stressIndex > 80 
    ? 'bg-[#3d0c02] crt-scanline glitch-effect' 
    : stressIndex > 40 
      ? 'bg-[#1a1c18] crt-scanline' 
      : 'bg-[#0B0F19] crt-scanline';

  return (
    <main 
      className={`h-screen w-screen text-[#00F0FF] p-4 grid grid-cols-2 grid-rows-2 gap-4 font-mono relative overflow-hidden transition-colors duration-1000 ${bgClass}`}
      data-text="AQUAGRID SYSTEM OVERLOAD"
    >
      {/* ── Global System Status HUD ── */}
      <div className="absolute top-4 right-4 z-40 text-[9px] uppercase tracking-widest text-right pointer-events-none drop-shadow-md bg-black/40 p-2 border border-[#00F0FF]/30">
        <div className="text-[#00F0FF]">SYSTEM UPTIME: <span className="font-bold">99.99%</span></div>
        <div className="text-[#00FF87]">ACTIVE NODES: <span className="font-bold">5/5 ONLINE</span></div>
        <div className={stressIndex > 80 ? "text-[#FFB300] animate-pulse" : "text-[#00F0FF]"}>
          NETWORK INTEGRITY: <span className="font-bold">{100 - Math.floor(stressIndex / 10)}%</span>
        </div>
      </div>
      {/* ── Q1: Infrastructure Map (spans 2 rows) ── */}
      <div className="border border-[#00F0FF] rounded-none relative shadow-[0_0_15px_rgba(0,240,255,0.2)] bg-[#0B0F19]/80 backdrop-blur-md overflow-hidden col-span-1 row-span-2">
        <div className="absolute top-0 left-0 bg-[#00F0FF] text-[#0B0F19] px-2 py-1 text-xs uppercase tracking-widest font-bold z-10 flex items-center gap-2">
          [Q1] Infrastructure Map
          {criticalNodeId && (
            <motion.span
              animate={{ opacity: [1, 0, 1] }}
              transition={{ repeat: Infinity, duration: 0.6 }}
              className="text-[#FFB300] text-[10px]"
            >
              ● CRITICAL
            </motion.span>
          )}
        </div>
        {/* Click-to-select hint */}
        <div className="absolute top-0 right-0 text-[9px] text-[#00F0FF]/30 uppercase tracking-widest px-2 py-1 z-10">
          Click node to inspect
        </div>
        <div className="w-full h-full pt-8">
          <InfrastructureMap
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={handleNodeClick}
            criticalNodeId={criticalNodeId}
          />
        </div>
      </div>

      {/* ── Q2: Telemetry Graph ── */}
      <div className="border border-[#00FF87] rounded-none relative shadow-[0_0_15px_rgba(0,255,135,0.2)] bg-[#0B0F19]/80 backdrop-blur-md overflow-hidden">
        <div className="absolute top-0 left-0 bg-[#00FF87] text-[#0B0F19] px-2 py-1 text-xs uppercase tracking-widest font-bold z-10">
          [Q2] Live Telemetry
        </div>
        <div className="w-full h-full pt-6">
          {telemetryData.length > 0 ? (
            <TelemetryGraph data={telemetryData} />
          ) : (
            <div className="w-full h-full flex items-center justify-center border-t border-[#00FF87]/30">
              <span className="text-gray-500 animate-pulse text-xs uppercase tracking-widest">
                Awaiting Stream...
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── Q3: Intelligence Logs ── */}
      <div className="border border-[#FFB300] rounded-none relative shadow-[0_0_15px_rgba(255,179,0,0.2)] bg-[#0B0F19]/80 backdrop-blur-md overflow-hidden pb-20">
        <div className="absolute top-0 left-0 bg-[#FFB300] text-[#0B0F19] px-2 py-1 text-xs uppercase tracking-widest font-bold z-10">
          [Q3] Anomaly Intel
        </div>
        <div className="w-full h-full">
          <IntelligenceLogs logs={logs} />
        </div>
      </div>

      {/* ── Phase 6: Climate Stress Bidirectional Controller & Ticker ── */}
      <div className="absolute bottom-0 left-0 right-0 z-30 border-t border-white/10 bg-black/90 backdrop-blur-md pb-4 pt-2">
        {/* Live Ticker */}
        <div className="w-full overflow-hidden border-b border-white/10 mb-2 pb-1 relative h-[18px]">
          <div className="absolute top-0 left-0 bg-black text-[#FFB300] z-10 px-2 text-[9px] uppercase tracking-widest font-bold border-r border-[#FFB300]/30 h-full flex items-center">
            SYS_LOG
          </div>
          <div className="animate-ticker text-[9px] uppercase tracking-widest text-[#00F0FF]/60 font-mono ml-[60px]">
            {logs.slice(-5).map((l, i) => (
              <span key={i} className="mr-8">
                <span className="opacity-50">[{l.timestamp}]</span> {l.message}
              </span>
            ))}
            {logs.length === 0 && <span>AWAITING TELEMETRY STREAM...</span>}
          </div>
        </div>

        <div className="max-w-4xl mx-auto flex flex-col gap-2 px-4">
          <div className="flex justify-between items-center text-xs uppercase tracking-widest">
            <div className="flex items-center gap-3">
              <span style={{ color: stressColor }}>◈ Climate Stress Index</span>
              <span className="text-white/20 text-[10px]">Bidirectional WS State Controller</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-[10px] text-white/30 uppercase">
                Drought Factor: {(stressIndex * 0.015).toFixed(2)}x
              </span>
              <motion.span
                key={stressIndex}
                initial={{ scale: 1.4, opacity: 0.5 }}
                animate={{ scale: 1, opacity: 1 }}
                style={{ color: stressColor, fontFamily: 'var(--font-jetbrains-mono)' }}
                className="text-lg font-bold"
              >
                {stressIndex}%
              </motion.span>
            </div>
          </div>

          {/* Segmented stress bar background */}
          <div className="relative h-1 w-full">
            <div className="absolute inset-0 flex gap-0.5">
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1 h-full rounded-none"
                  style={{
                    background:
                      i < stressIndex / 5
                        ? stressIndex > 70
                          ? '#FFB300'
                          : stressIndex > 40
                          ? '#00FF87'
                          : '#00F0FF'
                        : 'rgba(255,255,255,0.08)',
                  }}
                />
              ))}
            </div>
            <input
              id="climate-stress-slider"
              type="range"
              min="0"
              max="100"
              value={stressIndex}
              onChange={handleStressChange}
              className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
            />
          </div>

          {/* Stress labels */}
          <div className="flex justify-between text-[9px] uppercase tracking-widest text-white/20">
            <span>Nominal</span>
            <span>Moderate</span>
            <span>Severe Drought</span>
          </div>
        </div>
      </div>

      {/* ── Phase 5 & 7: Node Terminal Overlay ── */}
      <NodeTerminalOverlay
        nodeId={selectedNodeId}
        nodeLabel={selectedNodeLabel}
        telemetryData={telemetryData}
        onClose={handleCloseOverlay}
        criticalTelemetry={criticalTelemetry}
      />
    </main>
  );
}
