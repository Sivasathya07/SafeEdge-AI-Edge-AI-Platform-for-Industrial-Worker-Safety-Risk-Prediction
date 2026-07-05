import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiUsers,
  FiHardDrive,
  FiShield,
  FiAlertTriangle,
  FiAlertCircle,
  FiActivity,
  FiMapPin,
  FiTrendingUp,
} from 'react-icons/fi';
import { useSafety } from '../context/SafetyContext';
import StatCard from '../components/ui/StatCard';
import AnimatedCounter from '../components/ui/AnimatedCounter';
import CircularProgress from '../components/ui/CircularProgress';
import RiskMeter from '../components/ui/RiskMeter';
import PageTransition from '../components/ui/PageTransition';
import EmptyState from '../components/ui/EmptyState';
import { getRiskLevel } from '../utils/riskEngine';

export default function Dashboard() {
  const { stats, hasData, lastAnalysis, alerts } = useSafety();
  const riskScore = stats.missingHelmets * 50 + stats.missingVests * 30 + stats.fallEvents * 100;
  const riskLevel = hasData ? getRiskLevel(riskScore) : 'LOW';

  if (!hasData) {
    return (
      <PageTransition>
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
          <p className="text-sm text-slate-400 mt-1">Real-time worker safety monitoring</p>
        </div>
        <EmptyState
          icon="chart"
          title="No safety data yet"
          description="Upload a construction site image or video to run AI detection. Dashboard metrics, alerts, and reports will populate from your actual analysis results."
          actionLabel="Start Image Analysis"
          actionTo="/dashboard/image"
        />
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
          <p className="text-sm text-slate-400 mt-1">
            Based on latest analysis · {lastAnalysis?.site} ·{' '}
            {lastAnalysis?.analyzedAt ? new Date(lastAnalysis.analyzedAt).toLocaleString() : ''}
          </p>
        </div>
        <Link
          to="/dashboard/image"
          className="text-sm text-brand-orange hover:underline"
        >
          Run new analysis →
        </Link>
      </div>

      {stats.fallEvents > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 rounded-xl bg-brand-red/10 border border-brand-red/30 flex items-center gap-3"
        >
          <FiAlertCircle className="text-brand-red text-xl animate-pulse" />
          <div>
            <p className="text-brand-red font-semibold text-sm">Emergency Alert — Fall Event Detected</p>
            <p className="text-xs text-slate-400">{stats.fallEvents} fall event(s) in latest analysis. Supervisor intervention required.</p>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Workers" value={<AnimatedCounter value={stats.totalWorkers} />} icon={FiUsers} color="orange" delay={0} />
        <StatCard title="Helmets Detected" value={<AnimatedCounter value={stats.helmetsDetected} />} icon={FiHardDrive} color="green" delay={0.05} />
        <StatCard title="Vests Detected" value={<AnimatedCounter value={stats.vestsDetected} />} icon={FiShield} color="green" delay={0.1} />
        <StatCard title="Compliance" value={<AnimatedCounter value={stats.compliance} suffix="%" />} icon={FiTrendingUp} color="blue" delay={0.15} />
        <StatCard title="Missing Helmets" value={<AnimatedCounter value={stats.missingHelmets} />} icon={FiAlertTriangle} color="red" delay={0.2} />
        <StatCard title="Missing Vests" value={<AnimatedCounter value={stats.missingVests} />} icon={FiAlertTriangle} color="yellow" delay={0.25} />
        <StatCard title="Fall Events" value={<AnimatedCounter value={stats.fallEvents} />} icon={FiActivity} color="red" delay={0.3} />
        <StatCard title="Zone Violations" value={<AnimatedCounter value={stats.zoneViolations} />} icon={FiMapPin} color="orange" delay={0.35} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Risk Assessment</h3>
          <RiskMeter level={riskLevel} score={riskScore} />
          <div className="mt-6 flex justify-center">
            <CircularProgress
              value={stats.compliance}
              color={stats.compliance >= 80 ? '#22C55E' : '#F97316'}
              label="Compliance"
            />
          </div>
        </div>

        <div className="glass-card rounded-xl p-6">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
            {alerts.some((a) => a.level === 'critical') && (
              <span className="w-2 h-2 rounded-full bg-brand-red animate-pulse" />
            )}
            Analysis Alerts
          </h3>
          {alerts.length === 0 ? (
            <p className="text-sm text-slate-500">No violations detected in latest analysis.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3 rounded-lg text-xs border ${
                    alert.level === 'critical'
                      ? 'border-brand-red/30 bg-brand-red/5'
                      : alert.level === 'warning'
                        ? 'border-brand-orange/30 bg-brand-orange/5'
                        : 'border-slate-700 bg-slate-800/30'
                  }`}
                >
                  <p className="text-slate-200">{alert.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card rounded-xl p-6">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Quick Actions</h3>
          <div className="space-y-3">
            {[
              { to: '/dashboard/image', label: 'Analyze Image', desc: 'Upload site photo' },
              { to: '/dashboard/video', label: 'Analyze Video', desc: 'Process site footage' },
              { to: '/dashboard/reports', label: 'View Reports', desc: 'Download safety reports' },
            ].map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className="block p-3 rounded-lg border border-slate-700/50 hover:border-brand-orange/30 hover:bg-brand-orange/5 transition-all"
              >
                <p className="text-sm text-white font-medium">{action.label}</p>
                <p className="text-xs text-slate-500">{action.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
