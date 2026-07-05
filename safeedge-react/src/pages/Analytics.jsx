import { motion } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import PageTransition from '../components/ui/PageTransition';
import EmptyState from '../components/ui/EmptyState';
import { useSafety } from '../context/SafetyContext';

const tooltipStyle = {
  contentStyle: { background: '#1E293B', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' },
  labelStyle: { color: '#94A3B8' },
};

function ChartCard({ title, children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl p-6">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">{title}</h3>
      {children}
    </motion.div>
  );
}

function buildAnalyticsFromHistory(history) {
  if (!history.length) return null;

  const latest = history[0];
  const workers = latest.personCount || latest.persons || 0;
  const helmets = latest.helmetCount || latest.helmets || 0;
  const vests = latest.vestCount || latest.vests || 0;

  const helmetCompliance = [
    { name: 'Compliant', value: helmets, color: '#22C55E' },
    { name: 'Non-Compliant', value: Math.max(0, workers - helmets), color: '#EF4444' },
  ];

  const vestCompliance = [
    { name: 'Compliant', value: vests, color: '#22C55E' },
    { name: 'Non-Compliant', value: Math.max(0, workers - vests), color: '#F97316' },
  ];

  const trend = history
    .slice()
    .reverse()
    .map((entry, i) => ({
      label: `#${i + 1}`,
      compliance: entry.compliance || 0,
      risk: entry.riskScore || 0,
    }));

  const incidents = history.map((entry, i) => ({
    label: `Run ${i + 1}`,
    missingPPE: (entry.missingHelmets || 0) + (entry.missingVests || 0),
    falls: entry.fallCount || 0,
    violations: entry.zoneViolations || 0,
  }));

  return { helmetCompliance, vestCompliance, trend, incidents, workers, helmets, vests };
}

export default function Analytics() {
  const { analysisHistory, hasData } = useSafety();
  const data = buildAnalyticsFromHistory(analysisHistory);

  if (!hasData || !data) {
    return (
      <PageTransition>
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
          <p className="text-sm text-slate-400 mt-1">Safety compliance trends from your analyses</p>
        </div>
        <EmptyState
          icon="chart"
          title="No analytics data yet"
          description="Charts are generated from your actual image and video analyses. Run at least one analysis to see compliance trends and incident breakdowns."
          actionLabel="Run Image Analysis"
          actionTo="/dashboard/image"
        />
      </PageTransition>
    );
  }

  const workerDistribution = [
    { zone: 'Detected Workers', workers: data.workers },
    { zone: 'With Helmets', workers: data.helmets },
    { zone: 'With Vests', workers: data.vests },
  ];

  return (
    <PageTransition>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-sm text-slate-400 mt-1">
          Based on {analysisHistory.length} analysis run{analysisHistory.length !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <ChartCard title="Helmet Compliance (Latest)">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={data.helmetCompliance} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" animationDuration={1200}>
                {data.helmetCompliance.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip {...tooltipStyle} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Vest Compliance (Latest)">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={data.vestCompliance} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" animationDuration={1200}>
                {data.vestCompliance.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip {...tooltipStyle} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <ChartCard title="Detection Breakdown">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={workerDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="zone" stroke="#64748B" fontSize={11} />
              <YAxis stroke="#64748B" fontSize={12} allowDecimals={false} />
              <Tooltip {...tooltipStyle} />
              <Bar dataKey="workers" fill="#F97316" radius={[4, 4, 0, 0]} animationDuration={1200} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Compliance Across Analyses">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data.trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="label" stroke="#64748B" fontSize={12} />
              <YAxis stroke="#64748B" fontSize={12} />
              <Tooltip {...tooltipStyle} />
              <Line type="monotone" dataKey="compliance" stroke="#22C55E" strokeWidth={2} dot={{ fill: '#22C55E' }} animationDuration={1500} />
              <Line type="monotone" dataKey="risk" stroke="#EF4444" strokeWidth={2} dot={{ fill: '#EF4444' }} animationDuration={1500} />
              <Legend />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {analysisHistory.length > 1 && (
        <ChartCard title="Incident Breakdown by Analysis">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.incidents}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="label" stroke="#64748B" fontSize={12} />
              <YAxis stroke="#64748B" fontSize={12} allowDecimals={false} />
              <Tooltip {...tooltipStyle} />
              <Bar dataKey="missingPPE" fill="#FACC15" radius={[2, 2, 0, 0]} />
              <Bar dataKey="falls" fill="#EF4444" radius={[2, 2, 0, 0]} />
              <Bar dataKey="violations" fill="#F97316" radius={[2, 2, 0, 0]} />
              <Legend />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}
    </PageTransition>
  );
}
