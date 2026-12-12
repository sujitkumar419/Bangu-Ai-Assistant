import React from 'react';
import { Cpu, HardDrive, BatteryCharging } from 'lucide-react';

export default function SystemHealth({ telemetry }) {
  const cpu = telemetry?.cpu_usage ?? 24.5;
  const ram = telemetry?.ram_usage ?? 58.2;
  const battery = telemetry?.battery ?? 92;

  return (
    <div className="bangu-card p-5 rounded-2xl shadow-lg space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold tracking-wide flex items-center gap-2">
          <Cpu className="w-4 h-4 text-indigo-400" /> Live Cloud & System Telemetry
        </h3>
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-medium">
          {telemetry?.os || 'Cloud Linux'} Active
        </span>
      </div>

      <div className="space-y-3 text-xs">
        <div>
          <div className="flex justify-between mb-1">
            <span className="opacity-75 flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5" /> CPU Load</span>
            <span className="font-semibold">{cpu}%</span>
          </div>
          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${Math.min(cpu, 100)}%` }} />
          </div>
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="opacity-75 flex items-center gap-1.5"><HardDrive className="w-3.5 h-3.5" /> Memory (RAM)</span>
            <span className="font-semibold">{ram}%</span>
          </div>
          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-purple-500 transition-all duration-500" style={{ width: `${Math.min(ram, 100)}%` }} />
          </div>
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="opacity-75 flex items-center gap-1.5"><BatteryCharging className="w-3.5 h-3.5" /> Server Health / Power</span>
            <span className="font-semibold">{battery}%</span>
          </div>
          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-amber-400 transition-all duration-500" style={{ width: `${Math.min(battery, 100)}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
