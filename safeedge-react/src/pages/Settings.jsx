import { useState } from 'react';
import { FiSave, FiBell, FiShield, FiGlobe } from 'react-icons/fi';
import PageTransition from '../components/ui/PageTransition';
import { useSafety } from '../context/SafetyContext';

export default function Settings() {
  const { selectedSite } = useSafety();
  const [settings, setSettings] = useState({
    notifications: true,
    autoAnalysis: true,
    riskThreshold: 70,
    alertEmail: 'supervisor@safeedge.ai',
    detectionConfidence: 0.5,
    restrictedZones: 4,
    multiSite: true,
    riskForecasting: true,
  });

  const update = (key, value) => setSettings((s) => ({ ...s, [key]: value }));

  return (
    <PageTransition>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-sm text-slate-400 mt-1">Configure SafeEdge AI monitoring preferences</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <FiBell className="text-brand-orange" />
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Notifications</h3>
          </div>

          {[
            { key: 'notifications', label: 'Real-time Alerts', desc: 'Push notifications for safety violations' },
            { key: 'autoAnalysis', label: 'Auto Analysis', desc: 'Automatically analyze uploaded media' },
            { key: 'multiSite', label: 'Multi-Site Monitoring', desc: 'Enable cross-site dashboard view' },
            { key: 'riskForecasting', label: 'Risk Forecasting', desc: 'AI-powered risk trend predictions' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white">{item.label}</p>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </div>
              <button
                onClick={() => update(item.key, !settings[item.key])}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  settings[item.key] ? 'bg-brand-orange' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                    settings[item.key] ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        <div className="glass-card rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <FiShield className="text-brand-orange" />
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Detection Settings</h3>
          </div>

          <div>
            <label className="text-sm text-slate-300 block mb-2">Risk Alert Threshold</label>
            <input
              type="range"
              min="30"
              max="200"
              value={settings.riskThreshold}
              onChange={(e) => update('riskThreshold', Number(e.target.value))}
              className="w-full accent-brand-orange"
            />
            <p className="text-xs text-slate-500 mt-1">Score: {settings.riskThreshold}</p>
          </div>

          <div>
            <label className="text-sm text-slate-300 block mb-2">Detection Confidence</label>
            <input
              type="range"
              min="0.3"
              max="0.9"
              step="0.1"
              value={settings.detectionConfidence}
              onChange={(e) => update('detectionConfidence', Number(e.target.value))}
              className="w-full accent-brand-orange"
            />
            <p className="text-xs text-slate-500 mt-1">{settings.detectionConfidence}</p>
          </div>

          <div>
            <label className="text-sm text-slate-300 block mb-2">Alert Email</label>
            <input
              type="email"
              value={settings.alertEmail}
              onChange={(e) => update('alertEmail', e.target.value)}
              className="w-full px-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-brand-orange/50"
            />
          </div>
        </div>

        <div className="glass-card rounded-xl p-6 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <FiGlobe className="text-brand-orange" />
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Enterprise Configuration</h3>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-slate-800/50">
              <p className="text-xs text-slate-500">Active Site</p>
              <p className="text-white font-medium mt-1">{selectedSite}</p>
            </div>
            <div className="p-4 rounded-lg bg-slate-800/50">
              <p className="text-xs text-slate-500">Restricted Zones</p>
              <p className="text-white font-medium mt-1">{settings.restrictedZones} zones configured</p>
            </div>
            <div className="p-4 rounded-lg bg-slate-800/50">
              <p className="text-xs text-slate-500">API Endpoint</p>
              <p className="text-white font-medium mt-1 text-xs">localhost:8000</p>
            </div>
          </div>
          <button className="mt-6 flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-brand-orange to-brand-yellow text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity">
            <FiSave /> Save Settings
          </button>
        </div>
      </div>
    </PageTransition>
  );
}
