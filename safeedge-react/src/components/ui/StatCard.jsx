import { motion } from 'framer-motion';

const colorMap = {
  orange: 'from-brand-orange/20 to-brand-orange/5 border-brand-orange/30 text-brand-orange',
  yellow: 'from-brand-yellow/20 to-brand-yellow/5 border-brand-yellow/30 text-brand-yellow',
  green: 'from-brand-green/20 to-brand-green/5 border-brand-green/30 text-brand-green',
  red: 'from-brand-red/20 to-brand-red/5 border-brand-red/30 text-brand-red',
  blue: 'from-blue-500/20 to-blue-500/5 border-blue-500/30 text-blue-400',
  purple: 'from-purple-500/20 to-purple-500/5 border-purple-500/30 text-purple-400',
};

export default function StatCard({ title, value, icon: Icon, color = 'orange', suffix = '', trend, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`glass-card rounded-xl p-5 border bg-gradient-to-br ${colorMap[color]} cursor-default`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">{title}</p>
          <p className="text-3xl font-bold text-white">
            {value}
            {suffix && <span className="text-lg text-slate-400">{suffix}</span>}
          </p>
          {trend && <p className="text-xs text-slate-500 mt-1">{trend}</p>}
        </div>
        {Icon && (
          <div className="p-2.5 rounded-lg bg-white/5">
            <Icon className="text-xl" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
