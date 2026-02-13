import React from 'react';
import { Settings, Circle } from 'lucide-react';

interface DeviceCardProps {
  device: {
    fabNumber: string;
    state: string;
    type: string;
    deviceName: string;
  };
  children: React.ReactNode;
}

const DeviceCard: React.FC<DeviceCardProps> = ({ device, children }) => {
  const isOff = device.state.toLowerCase() === 'off';
  const isActive = ['in use', 'active', 'running'].includes(device.state.toLowerCase());
  const isWarning = device.state.toLowerCase() === 'warning';

  const getStatusClass = () => {
    if (isOff) return 'status-off';
    if (isWarning) return 'status-warning';
    if (isActive) return 'status-active';
    return 'status-idle';
  };

  return (
    <div className={`glass-interactive group flex flex-col h-full overflow-hidden ${isOff ? 'opacity-50 grayscale-[0.5]' : ''}`}>
      <div className="flex justify-between items-start mb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className={`status-badge ${getStatusClass()}`}>
              {device.state}
            </span>
            {isActive && (
              <Circle size={8} className="text-green-500 fill-green-500 animate-pulse" />
            )}
          </div>
          <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-1">
            {device.deviceName}
          </h3>
          <p className="text-[10px] text-slate-500 font-mono tracking-tighter uppercase">
            ID: {device.fabNumber} • {device.type}
          </p>
        </div>

        <button className="p-2 sm:p-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/20 transition-all active:scale-90">
          <Settings size={18} className="text-slate-400" />
        </button>
      </div>

      <div className="flex-1">
        {children}
      </div>

      <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-green-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-600'}`} />
          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
            {isActive ? 'Telemetry Active' : 'Standby'}
          </span>
        </div>
        <div className="h-1 w-12 bg-white/5 rounded-full overflow-hidden">
          <div className={`h-full bg-blue-500 transition-all duration-1000 ${isActive ? 'w-full opacity-100' : 'w-0 opacity-0'}`} />
        </div>
      </div>
    </div>
  );
};

export default DeviceCard;
