import { motion } from 'framer-motion';
import { FiAlertTriangle, FiAlertCircle, FiInfo, FiCheckCircle } from 'react-icons/fi';

const iconMap = {
  critical: FiAlertCircle,
  warning: FiAlertTriangle,
  info: FiInfo,
  success: FiCheckCircle,
};

const styleMap = {
  critical: 'border-brand-red/40 bg-brand-red/10 text-brand-red',
  warning: 'border-brand-orange/40 bg-brand-orange/10 text-brand-orange',
  info: 'border-brand-yellow/40 bg-brand-yellow/10 text-brand-yellow',
  success: 'border-brand-green/40 bg-brand-green/10 text-brand-green',
};

export default function AIInsightsPanel({ insights = [] }) {
  if (!insights.length) return null;

  return (
    <div className="glass-card rounded-xl p-5">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-brand-orange animate-pulse" />
        AI Safety Insights
      </h3>
      <div className="space-y-3">
        {insights.map((insight, i) => {
          const Icon = iconMap[insight.type] || FiInfo;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`flex items-start gap-3 p-3 rounded-lg border ${styleMap[insight.type]}`}
            >
              <Icon className="mt-0.5 shrink-0" />
              <p className="text-sm text-slate-200">{insight.message}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
