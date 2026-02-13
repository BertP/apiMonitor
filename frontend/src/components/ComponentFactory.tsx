import React from 'react';
import { Thermometer, Timer, RefreshCw, Zap, Droplets } from 'lucide-react';

interface TelemetryProps {
    data: any;
}

const WashingMachineTelemetry: React.FC<TelemetryProps> = ({ data }) => {
    const telemetry = data || {};
    const remainingTime = telemetry.remainingTime?.[1] || 0;
    const progress = telemetry.progress || 0;

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-end">
                <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Progress</span>
                    <div className="text-2xl font-black text-white">{progress}%</div>
                </div>
                <div className="text-right space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Remaining</span>
                    <div className="text-sm font-bold text-blue-400 flex items-center justify-end gap-1">
                        <Timer size={14} />
                        {remainingTime}m
                    </div>
                </div>
            </div>

            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
                <div
                    className="bg-gradient-to-r from-blue-600 to-blue-400 h-full transition-all duration-1000 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <div className="flex justify-between text-[8px] text-slate-600 font-bold tracking-tighter uppercase">
                <span className={progress > 10 ? "text-blue-500" : ""}>Pre-Wash</span>
                <span className={progress > 40 ? "text-blue-500" : ""}>Main Wash</span>
                <span className={progress > 80 ? "text-blue-500" : ""}>Spinning</span>
            </div>
        </div>
    );
};

const RefrigeratorTelemetry: React.FC<TelemetryProps> = ({ data }) => {
    const telemetry = data || {};
    const temp = telemetry.temp || 4.0;
    const eco = telemetry.ecoMode || false;

    return (
        <div className="grid grid-cols-2 gap-3">
            <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-col justify-between aspect-square">
                <Thermometer size={18} className="text-cyan-400" />
                <div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Temp</div>
                    <div className="text-xl font-black text-white">{temp.toFixed(1)}°</div>
                </div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all flex flex-col justify-between aspect-square ${eco ? 'bg-green-500/10 border-green-500/20' : 'bg-white/5 border-white/5'}`}>
                <Zap size={18} className={eco ? "text-green-400" : "text-slate-500"} />
                <div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Eco Mode</div>
                    <div className={`text-sm font-black ${eco ? 'text-green-400' : 'text-slate-600'}`}>
                        {eco ? 'ACTIVE' : 'STANDBY'}
                    </div>
                </div>
            </div>
        </div>
    );
};

const DishwasherTelemetry: React.FC<TelemetryProps> = ({ data }) => {
    const telemetry = data || {};
    const salt = telemetry.saltLevel || 0;
    const rinse = telemetry.rinseAidLevel || 0;

    return (
        <div className="space-y-5">
            <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] font-bold tracking-widest uppercase">
                    <span className="text-slate-500 flex items-center gap-1.5"><Droplets size={12} className="text-amber-500" /> Salt</span>
                    <span className={salt < 20 ? "text-red-400" : "text-slate-300"}>{Math.round(salt)}%</span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden border border-white/5">
                    <div
                        className="bg-amber-500 h-full transition-all duration-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]"
                        style={{ width: `${salt}%` }}
                    />
                </div>
            </div>

            <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] font-bold tracking-widest uppercase">
                    <span className="text-slate-500 flex items-center gap-1.5"><Droplets size={12} className="text-blue-400" /> Rinse Aid</span>
                    <span className="text-slate-300">{Math.round(rinse)}%</span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden border border-white/5">
                    <div
                        className="bg-blue-400 h-full transition-all duration-500 shadow-[0_0_10px_rgba(96,165,250,0.3)]"
                        style={{ width: `${rinse}%` }}
                    />
                </div>
            </div>
        </div>
    );
};

const FallbackTelemetry: React.FC<TelemetryProps> = () => (
    <div className="flex flex-col items-center justify-center py-8 text-slate-600">
        <RefreshCw size={24} className="mb-2 opacity-20 animate-spin" />
        <span className="text-[10px] font-bold uppercase tracking-widest">Syncing Data...</span>
    </div>
);

const componentMap: Record<string, React.FC<TelemetryProps>> = {
    'Washing Machine': WashingMachineTelemetry,
    'Refrigerator': RefrigeratorTelemetry,
    'Dishwasher': DishwasherTelemetry,
};

export const createTelemetryComponent = (type: string, data: any) => {
    const Component = componentMap[type] || FallbackTelemetry;
    return <Component data={data} />;
};
