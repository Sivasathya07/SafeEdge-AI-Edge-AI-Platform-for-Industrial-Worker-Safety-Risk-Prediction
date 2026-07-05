import { FiDownload, FiFileText, FiAlertTriangle } from 'react-icons/fi';
import PageTransition from '../components/ui/PageTransition';
import EmptyState from '../components/ui/EmptyState';
import { useSafety } from '../context/SafetyContext';
import { downloadCSV, downloadPDFReport } from '../services/api';
import { getRiskLevel } from '../utils/riskEngine';

const severityColor = {
  CRITICAL: 'text-brand-red bg-brand-red/10 border-brand-red/30',
  HIGH: 'text-brand-orange bg-brand-orange/10 border-brand-orange/30',
  MEDIUM: 'text-brand-yellow bg-brand-yellow/10 border-brand-yellow/30',
  LOW: 'text-brand-green bg-brand-green/10 border-brand-green/30',
};

export default function Reports() {
  const { stats, incidents, lastAnalysis, hasData } = useSafety();
  const riskLevel = hasData
    ? getRiskLevel(stats.missingHelmets * 50 + stats.missingVests * 30 + stats.fallEvents * 100)
    : 'LOW';

  const handleExportCSV = () => {
    if (incidents.length) downloadCSV(incidents);
  };

  const handleExportPDF = () => {
    if (!lastAnalysis) return;
    downloadPDFReport(lastAnalysis);
  };

  if (!hasData) {
    return (
      <PageTransition>
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Reports</h1>
          <p className="text-sm text-slate-400 mt-1">Safety summaries and incident exports</p>
        </div>
        <EmptyState
          icon="chart"
          title="No reports available"
          description="Reports are generated from your AI analysis results. Upload an image or video first to create incident records and downloadable safety reports."
          actionLabel="Run Image Analysis"
          actionTo="/dashboard/image"
        />
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Reports</h1>
          <p className="text-sm text-slate-400 mt-1">Based on latest analysis results</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-brand-orange to-brand-yellow text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity"
          >
            <FiDownload /> Download PDF
          </button>
          <button
            onClick={handleExportCSV}
            disabled={!incidents.length}
            className="flex items-center gap-2 px-4 py-2 border border-slate-700 text-slate-300 text-sm font-semibold rounded-lg hover:border-brand-orange/50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FiFileText /> Export CSV
          </button>
        </div>
      </div>

      <div className="glass-card rounded-xl p-6 mb-6">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Safety Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Workers', value: stats.totalWorkers },
            { label: 'Compliance', value: `${stats.compliance}%` },
            { label: 'Risk Level', value: riskLevel },
            { label: 'Incidents', value: incidents.length },
          ].map((item) => (
            <div key={item.label} className="p-4 rounded-lg bg-slate-800/50 text-center">
              <p className="text-2xl font-bold text-white">{item.value}</p>
              <p className="text-xs text-slate-500 mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-800/50 flex items-center gap-2">
          <FiAlertTriangle className="text-brand-orange" />
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Incident History</h3>
        </div>
        {incidents.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No incidents recorded — latest analysis passed all safety checks.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 uppercase tracking-wider border-b border-slate-800/50">
                  <th className="px-6 py-3">ID</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Site</th>
                  <th className="px-6 py-3">Time</th>
                  <th className="px-6 py-3">Severity</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((incident) => (
                  <tr key={incident.id} className="border-b border-slate-800/30 hover:bg-slate-800/20 transition-colors">
                    <td className="px-6 py-4 text-slate-400 font-mono text-xs">{incident.id}</td>
                    <td className="px-6 py-4 text-white">{incident.type}</td>
                    <td className="px-6 py-4 text-slate-300">{incident.site}</td>
                    <td className="px-6 py-4 text-slate-400">{incident.time}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-semibold border ${severityColor[incident.severity]}`}>
                        {incident.severity}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs ${incident.status === 'Resolved' ? 'text-brand-green' : 'text-brand-yellow'}`}>
                        {incident.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
