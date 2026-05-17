'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface TelemetryData {
  time: string;
  consumption: number;
  anomaly_score: number;
}

interface TelemetryGraphProps {
  data: TelemetryData[];
}

export default function TelemetryGraph({ data }: TelemetryGraphProps) {
  return (
    <div className="w-full h-full p-4 pb-8">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#00FF87" opacity={0.2} />
          <XAxis 
            dataKey="time" 
            stroke="#00FF87" 
            tick={{ fill: '#00FF87', fontSize: 10, fontFamily: 'var(--font-jetbrains-mono)' }} 
            tickFormatter={(tick) => {
               // Assuming time is in HH:MM:SS format
               const parts = tick.split(':');
               return parts.length >= 2 ? `${parts[0]}:${parts[1]}` : tick;
            }}
          />
          <YAxis 
            stroke="#00FF87" 
            tick={{ fill: '#00FF87', fontSize: 10, fontFamily: 'var(--font-jetbrains-mono)' }} 
            domain={['auto', 'auto']}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(11, 15, 25, 0.9)', 
              border: '1px solid #00FF87',
              borderRadius: '0',
              boxShadow: '0 0 10px rgba(0,255,135,0.3)',
              fontFamily: 'var(--font-jetbrains-mono)',
              fontSize: '12px',
              color: '#00FF87'
            }}
            itemStyle={{ color: '#00FF87' }}
          />
          <Line 
            type="monotone" 
            dataKey="consumption" 
            stroke="#00FF87" 
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
