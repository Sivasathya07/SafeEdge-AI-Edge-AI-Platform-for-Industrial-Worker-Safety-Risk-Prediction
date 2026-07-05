import { motion } from 'framer-motion';
import { getRiskColor } from '../../utils/riskEngine';

export default function RiskMeter({ level, score, size = 'md' }) {
  const color = getRiskColor(level);
  const percentage = Math.min(100, (score / 250) * 100);
  const heights = { sm: 'h-2', md: 'h-3', lg: 'h-4' };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs text-slate-400 uppercase tracking-wider">Risk Level</span>
        <motion.span
          key={level}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-sm font-bold uppercase"
          style={{ color }}
        >
          {level}
        </motion.span>
      </div>
      <div className={`w-full ${heights[size]} bg-slate-800 rounded-full overflow-hidden`}>
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-xs text-slate-500">LOW</span>
        <span className="text-xs text-slate-500">CRITICAL</span>
      </div>
    </div>
  );
}
