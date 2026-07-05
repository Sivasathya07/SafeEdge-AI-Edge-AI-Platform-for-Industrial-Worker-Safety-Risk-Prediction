import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { FiWifi, FiWifiOff } from 'react-icons/fi';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import { useSafety } from '../../context/SafetyContext';

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { backendOnline, refreshBackendStatus } = useSafety();

  return (
    <div className="min-h-screen bg-brand-dark">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <div className="transition-all duration-300" style={{ marginLeft: collapsed ? 72 : 256 }}>
        {backendOnline === null && (
          <div className="bg-slate-800/50 border-b border-slate-700/50 px-6 py-1.5 flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 rounded-full bg-brand-yellow animate-pulse" />
            Connecting to AI backend...
          </div>
        )}
        {backendOnline === false && (
          <div className="bg-brand-red/10 border-b border-brand-red/30 px-6 py-2.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-brand-red">
              <FiWifiOff />
              <span>
                AI backend offline — start it with:{' '}
                <code className="text-xs bg-slate-800 px-2 py-0.5 rounded">uvicorn api_server:app --reload --port 8000</code>
              </span>
            </div>
            <button
              onClick={refreshBackendStatus}
              className="text-xs text-brand-orange hover:underline shrink-0"
            >
              Retry connection
            </button>
          </div>
        )}
        {backendOnline === true && (
          <div className="bg-brand-green/5 border-b border-brand-green/20 px-6 py-1.5 flex items-center gap-2 text-xs text-brand-green">
            <FiWifi />
            AI detection engine connected — results are from live YOLO models
          </div>
        )}
        <TopNav />
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
