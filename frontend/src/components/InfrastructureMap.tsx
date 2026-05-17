'use client';

import { useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  NodeChange,
  EdgeChange,
  Node,
  Edge,
  MarkerType,
  NodeMouseHandler,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

const NODE_BASE_STYLE = {
  background: 'rgba(11, 15, 25, 0.9)',
  borderRadius: '0',
  fontFamily: 'var(--font-jetbrains-mono)',
  fontSize: '12px',
  padding: '10px',
  cursor: 'pointer',
};

const initialNodes: Node[] = [
  {
    id: 'main-reservoir',
    position: { x: 250, y: 50 },
    data: { label: 'MAIN RESERVOIR [01]', baseColor: '#00F0FF' },
    style: {
      ...NODE_BASE_STYLE,
      color: '#00F0FF',
      border: '1px solid #00F0FF',
      boxShadow: '0 0 10px rgba(0,240,255,0.3)',
    },
  },
  {
    id: 'pump-station',
    position: { x: 250, y: 200 },
    data: { label: 'PUMP STATION [A]', baseColor: '#00F0FF' },
    style: {
      ...NODE_BASE_STYLE,
      color: '#00F0FF',
      border: '1px solid #00F0FF',
      boxShadow: '0 0 10px rgba(0,240,255,0.3)',
    },
  },
  {
    id: 'campus-alpha',
    position: { x: 100, y: 350 },
    data: { label: 'CAMPUS ALPHA', baseColor: '#00FF87' },
    style: {
      ...NODE_BASE_STYLE,
      color: '#00FF87',
      border: '1px solid #00FF87',
      boxShadow: '0 0 10px rgba(0,255,135,0.3)',
    },
  },
  {
    id: 'industrial-zone',
    position: { x: 400, y: 350 },
    data: { label: 'INDUSTRIAL SECTOR', baseColor: '#00FF87' },
    style: {
      ...NODE_BASE_STYLE,
      color: '#00FF87',
      border: '1px solid #00FF87',
      boxShadow: '0 0 10px rgba(0,255,135,0.3)',
    },
  },
  {
    id: 'treatment-plant',
    position: { x: 250, y: 500 },
    data: { label: 'TREATMENT PLANT', baseColor: '#FFB300' },
    style: {
      ...NODE_BASE_STYLE,
      color: '#FFB300',
      border: '1px solid #FFB300',
      boxShadow: '0 0 10px rgba(255,179,0,0.3)',
    },
  },
];

const initialEdges: Edge[] = [
  {
    id: 'e1-2',
    source: 'main-reservoir',
    target: 'pump-station',
    animated: true,
    style: { stroke: '#00F0FF', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#00F0FF' },
  },
  {
    id: 'e2-3',
    source: 'pump-station',
    target: 'campus-alpha',
    animated: true,
    style: { stroke: '#00FF87', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#00FF87' },
  },
  {
    id: 'e2-4',
    source: 'pump-station',
    target: 'industrial-zone',
    animated: true,
    style: { stroke: '#00FF87', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#00FF87' },
  },
  {
    id: 'e3-5',
    source: 'campus-alpha',
    target: 'treatment-plant',
    animated: true,
    style: { stroke: '#FFB300', strokeWidth: 2, strokeDasharray: '5 5' },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#FFB300' },
  },
  {
    id: 'e4-5',
    source: 'industrial-zone',
    target: 'treatment-plant',
    animated: true,
    style: { stroke: '#FFB300', strokeWidth: 2, strokeDasharray: '5 5' },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#FFB300' },
  },
];

interface InfrastructureMapProps {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onNodeClick: (nodeId: string, label: string) => void;
  criticalNodeId: string | null;
}

export default function InfrastructureMap({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onNodeClick,
  criticalNodeId,
}: InfrastructureMapProps) {
  const handleNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      const label = (node.data?.label as string) ?? node.id;
      onNodeClick(node.id, label);
    },
    [onNodeClick]
  );

  // Overlay critical node indicator via className if needed
  const enrichedNodes = nodes.map((node) => {
    if (node.id === criticalNodeId) {
      return {
        ...node,
        className: 'critical-node-ripple',
        style: {
          ...node.style,
          border: '2px solid #FFB300',
          boxShadow: '0 0 20px rgba(255,179,0,0.7), 0 0 40px rgba(255,179,0,0.3)',
          color: '#FFB300',
        },
        data: {
          ...node.data,
          label: `⚠ ${node.data?.label as string}`,
        },
      };
    }
    return node;
  });

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }} className="dark">
      <div className="radar-sweep" />
      <ReactFlow
        nodes={enrichedNodes.map(n => ({...n, className: (n.className || '') + ' hover:scale-105 transition-transform'}))}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        fitView
        colorMode="dark"
        proOptions={{ hideAttribution: true }}
        nodesDraggable={true}
        nodesConnectable={false}
        elementsSelectable={true}
      >
        <Background color="#00F0FF" gap={16} size={1} />
        <Controls showInteractive={false} className="bg-[#0B0F19] border border-[#00F0FF] fill-[#00F0FF]" />
      </ReactFlow>
    </div>
  );
}

export { initialNodes, initialEdges };
