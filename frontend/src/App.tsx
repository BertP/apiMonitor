import { useState, useEffect } from 'react';
import { Activity, LayoutDashboard, Cloud, Wifi } from 'lucide-react';
import DeviceCard from './components/DeviceCard';
import { createTelemetryComponent } from './components/ComponentFactory';
import LoginView from './views/LoginView';

interface Device {
  fabNumber: string;
  state: string;
  type: string;
  deviceName: string;
  telemetry?: any;
}

function App() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [connected, setConnected] = useState(false);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check initial auth status
    fetch('/api/')
      .then(res => res.json())
      .then(data => {
        setAuthenticated(data.authenticated);
        if (data.authenticated) {
          // SSE Effect will kick in now that authenticated is true
        }
      })
      .catch(() => {
        setError('Backend unavailable');
        setAuthenticated(false);
      });
  }, []);

  useEffect(() => {
    if (authenticated === true) {
      // 1. Initial Discovery
      fetch('/api/devices/short')
        .then(res => res.json())
        .then(data => {
          setDevices(data);
          setError(null);
        })
        .catch(err => {
          console.error('Discovery failed:', err);
          setError('Discovery failed. Please re-authenticate.');
          setAuthenticated(false);
        });

      // 2. Establish SSE Stream
      // Using absolute URL in development to bypass Vite proxy buffering
      // Using relative path in production for Nginx SSE optimization
      const ssePath = import.meta.env.DEV ? 'http://localhost:8000/events' : '/api/events';
      const eventSource = new EventSource(ssePath);

      eventSource.onopen = () => {
        setConnected(true);
        console.log('SSE: Stream connected');
      };

      eventSource.onmessage = (event) => {
        try {
          const shadow = JSON.parse(event.data);
          if (Array.isArray(shadow)) {
            setDevices(() => {
              const updatedDevices = shadow.map((shadowDev: any) => {
                return {
                  fabNumber: shadowDev.fabNumber,
                  state: shadowDev.state,
                  type: shadowDev.type,
                  deviceName: shadowDev.deviceName,
                  telemetry: shadowDev.telemetry
                };
              });

              return updatedDevices;
            });
          }
        } catch (err) {
          console.error('SSE: Parse Error:', err);
        }
      };

      eventSource.onerror = (err) => {
        console.error('SSE: Stream error:', err);
        setConnected(false);
      };

      return () => {
        console.log('SSE: Closing stream');
        eventSource.close();
      };
    }
  }, [authenticated]);

  // Sorting logic: Active/In Use first, Off last
  const sortedDevices = [...devices].sort((a, b) => {
    const aOff = a.state.toLowerCase() === 'off';
    const bOff = b.state.toLowerCase() === 'off';
    if (aOff && !bOff) return 1;
    if (!aOff && bOff) return -1;
    return 0;
  });

  if (authenticated === false) {
    return <LoginView />;
  }

  if (authenticated === null) {
    return (
      <div className="min-h-screen bg-[#050510] flex items-center justify-center">
        <div className="animate-spin text-blue-500">
          <Activity size={48} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050510] text-slate-200 selection:bg-blue-500/30">
      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[-20%] left-[-10%] w-[80%] h-[80%] opacity-20 bg-blue-600/10 blur-[130px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] opacity-20 bg-purple-600/10 blur-[130px] rounded-full" />
      </div>

      <header className="sticky top-0 z-50 glass bg-[#050510]/60 backdrop-blur-2xl border-b border-white/5">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-tr from-blue-600 to-blue-400 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Cloud className="text-white" size={18} />
            </div>
            <div>
              <h1 className="text-base sm:text-xl font-bold tracking-tight text-white leading-none">apiSuperVision</h1>
              <p className="text-[8px] sm:text-[10px] text-slate-500 uppercase tracking-widest mt-1">Industrial Intelligence</p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/5">
              <Wifi size={12} className={connected ? "text-green-500" : "text-red-500"} />
              <span className="text-[9px] font-bold uppercase hidden xs:inline">
                {connected ? "Live" : "Reconnecting"}
              </span>
            </div>
            <button className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors active:scale-95">
              <LayoutDashboard size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {error && (
          <div className="mb-8 p-3 sm:p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs sm:text-sm flex items-center gap-3 animate-in slide-in-from-top-4">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shrink-0" />
            {error}
          </div>
        )}

        <div className="mb-8 sm:mb-10 text-center sm:text-left">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">Device Fleet</h2>
          <p className="text-slate-400 text-sm">Managing {devices.length} appliances across Miele Cloud</p>
        </div>

        <div className="device-grid staggered-entry">
          {sortedDevices.map((device) => (
            <DeviceCard key={device.fabNumber} device={device}>
              {createTelemetryComponent(device.type, device.telemetry)}
            </DeviceCard>
          ))}

          {devices.length === 0 && !error && (
            <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-500">
              <Activity size={40} className="mb-4 opacity-20 animate-pulse" />
              <p className="text-base font-medium">Scanning fleet...</p>
            </div>
          )}
        </div>
      </main>

      <footer className="mt-auto py-8 sm:py-12 border-t border-white/5">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-slate-500 text-[10px] sm:text-xs text-center sm:text-left">
          <p>© 2026 apiSuperVision • Contract-Driven IoT Infrastructure</p>
          <div className="flex gap-4 sm:gap-8">
            <a href="#" className="hover:text-white transition-colors">Health</a>
            <a href="#" className="hover:text-white transition-colors">API</a>
            <a href="#" className="hover:text-white transition-colors">Docs</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
