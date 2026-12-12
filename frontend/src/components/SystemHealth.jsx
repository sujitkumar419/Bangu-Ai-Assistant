import React from 'react';
import { Cpu, HardDrive, BatteryCharging, Activity } from 'lucide-react';

export default function SystemHealth({ telemetry }) {
  const cpu = telemetry?.cpu_percent ?? 0;
  const ram = telemetry?.ram_percent ?? 0;
  const battery = telemetry?.battery_percent ?? 100;

  const Bar = ({ label, value, icon: Icon, color }) => (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 font-medium">
          <Icon className="w-3.5 h-3.5" style={{ color }} /> {label}
        </span>
        <span className="font-bold">{value}%</span>
      </div>
      <div className="w-full h-2 rounded-full bg-black/30 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );

  return (
    <div className="bangu-card p-5 rounded-2xl shadow-lg space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <Activity className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
          Live Hardware Telemetry
        </h3>
        <span className="text-[10px] px-2 py-0.5 rounded-full bangu-elevated">
          {telemetry?.ram_used_gb || 0} / {telemetry?.ram_total_gb || 0} GB RAM
        </span>
      </div>
      <Bar label="CPU Load" value={cpu} icon={Cpu} color="#6366f1" />
      <Bar label="Memory (RAM)" value={ram} icon={HardDrive} color="#10b981" />
      <Bar label="Battery" value={battery} icon={BatteryCharging} color="#f59e0b" />
    </div>
  );
}



