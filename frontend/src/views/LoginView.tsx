import React from 'react';
import { Lock, Cloud, ShieldCheck } from 'lucide-react';

const LoginView: React.FC = () => {
    const handleLogin = async () => {
        try {
            // Get the signed Miele Auth URL (with PKCE params) from backend
            const response = await fetch('/api/auth/url');
            const { url } = await response.json();
            window.location.href = url;
        } catch (err) {
            console.error('Failed to get Auth URL:', err);
        }
    };

    return (
        <div className="min-h-screen bg-[#050510] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
            {/* Background Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[80%] h-[80%] opacity-20 bg-blue-600/10 blur-[130px] rounded-full" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] opacity-20 bg-purple-600/10 blur-[130px] rounded-full" />

            <div className="glass-card max-w-md w-full p-8 sm:p-12 flex flex-col items-center text-center space-y-10 animate-in fade-in zoom-in duration-700 animate-glow">
                <div className="relative">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 bg-blue-500/10 rounded-[2rem] flex items-center justify-center border border-blue-500/20 shadow-[0_0_40px_rgba(59,130,246,0.1)]">
                        <Cloud size={40} className="text-blue-400 sm:w-12 sm:h-12" />
                    </div>
                    <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500/10 rounded-full flex items-center justify-center border border-green-500/30 backdrop-blur-md">
                        <ShieldCheck size={16} className="text-green-400" />
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="space-y-1">
                        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tighter">
                            api<span className="text-blue-500">Super</span>Vision
                        </h1>
                        <p className="text-[10px] text-slate-500 uppercase tracking-[0.3em] font-bold">
                            Industrial IoT Interface
                        </p>
                    </div>
                    <p className="text-slate-400 text-sm leading-relaxed max-w-[280px]">
                        Authentication required to monitor and control your Miele fleet.
                    </p>
                </div>

                <div className="w-full space-y-4">
                    <button
                        onClick={handleLogin}
                        className="group relative w-full bg-white text-black font-black py-4 rounded-2xl transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3 overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 opacity-0 group-hover:opacity-10 transition-opacity" />
                        <Lock size={18} className="text-black" />
                        <span>CONNECT CLOUD</span>
                    </button>

                    <div className="flex items-center justify-center gap-6 py-2">
                        <div className="flex flex-col items-center gap-1">
                            <div className="w-1 h-1 rounded-full bg-blue-500" />
                            <span className="text-[8px] text-slate-600 font-bold uppercase tracking-widest">OAuth 2.0</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <div className="w-1 h-1 rounded-full bg-purple-500" />
                            <span className="text-[8px] text-slate-600 font-bold uppercase tracking-widest">PKCE Sync</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <div className="w-1 h-1 rounded-full bg-green-500" />
                            <span className="text-[8px] text-slate-600 font-bold uppercase tracking-widest">Secure TLS</span>
                        </div>
                    </div>
                </div>

                <div className="pt-4 border-t border-white/5 w-full">
                    <p className="text-[9px] text-slate-500 uppercase tracking-widest leading-relaxed">
                        By connecting, you authorize API access to<br />your Miele 3rd Party Appliance state
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginView;
