import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { BrainCircuit } from 'lucide-react';

export default function AnalyticsCharts({ analytics }) {
  const chartData = analytics?.hourly_activity || [
    { hour: '09:00', commands: 2 },
    { hour: '14:00', commands: 5 },
    { hour: '21:00', commands: 8 }
  ];

  return (
    <div className="bangu-card p-5 rounded-2xl shadow-lg space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <BrainCircuit className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />
          ML Behavioral Analytics
        </h3>

        <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 font-semibold">
          {analytics?.habit_cluster || 'Active Learner'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bangu-elevated p-3 rounded-xl">
          <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Total Commands</p>
          <p className="text-lg font-bold">{analytics?.total_commands ?? 0}</p>
        </div>

        <div className="bangu-elevated p-3 rounded-xl">
          <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Top Intent</p>
          <p className="text-sm font-bold truncate">
            {analytics?.top_intent || 'general_chat'}
          </p>
        </div>
      </div>

      <div className="h-36 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <XAxis
              dataKey="hour"
              tick={{ fontSize: 10, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                backgroundColor: '#111827',
                border: 'none',
                borderRadius: '8px',
                fontSize: '11px'
              }}
            />
            <Bar dataKey="commands" fill="var(--accent-primary)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}



