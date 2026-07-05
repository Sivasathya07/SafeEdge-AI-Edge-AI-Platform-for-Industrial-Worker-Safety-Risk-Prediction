import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBell, FiSearch, FiUser, FiLogOut } from 'react-icons/fi';
import { useSafety } from '../../context/SafetyContext';
import EmptyState from '../ui/EmptyState';

export default function TopNav() {
  const { selectedSite, setSelectedSite, alerts } = useSafety();
  const [showAlerts, setShowAlerts] = useState(false);

  return (
    <header className="h-16 glass border-b border-slate-800/50 flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <div className="relative hidden md:block">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search incidents, workers..."
            className="pl-10 pr-4 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-sm text-slate-300 placeholder-slate-500 w-64 focus:outline-none focus:border-brand-orange/50"
          />
        </div>
        <select
          value={selectedSite}
          onChange={(e) => setSelectedSite(e.target.value)}
          className="bg-slate-800/50 border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-brand-orange/50"
        >
          <option>Site Alpha</option>
          <option>Site Beta</option>
          <option>Site Gamma</option>
          <option>Site Delta</option>
        </select>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <button
            onClick={() => setShowAlerts(!showAlerts)}
            className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors"
          >
            <FiBell className="text-lg" />
            {alerts.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-brand-red rounded-full animate-pulse" />
            )}
          </button>
          {showAlerts && (
            <div className="absolute right-0 top-12 w-80 glass-card rounded-xl p-4 shadow-2xl border border-slate-700/50">
              <h4 className="text-sm font-semibold text-white mb-3">Live Alerts</h4>
              {alerts.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">No alerts yet. Run an analysis to generate safety alerts.</p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`p-2.5 rounded-lg text-xs border ${
                        alert.level === 'critical'
                          ? 'border-brand-red/30 bg-brand-red/10'
                          : alert.level === 'warning'
                            ? 'border-brand-orange/30 bg-brand-orange/10'
                            : 'border-slate-700 bg-slate-800/50'
                      }`}
                    >
                      <p className="text-slate-200">{alert.message}</p>
                      <p className="text-slate-500 mt-1">{alert.time}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 pl-4 border-l border-slate-800">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-orange to-brand-yellow flex items-center justify-center">
            <FiUser className="text-white text-sm" />
          </div>
          <div className="hidden md:block">
            <p className="text-sm text-white font-medium">Supervisor</p>
            <p className="text-xs text-slate-500">Admin</p>
          </div>
        </div>

        <Link
          to="/"
          className="p-2 rounded-lg text-slate-400 hover:text-brand-red hover:bg-slate-800/50 transition-colors"
          title="Exit Dashboard"
        >
          <FiLogOut />
        </Link>
      </div>
    </header>
  );
}
