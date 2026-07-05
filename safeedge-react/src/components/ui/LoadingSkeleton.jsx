import { motion } from 'framer-motion';

export default function LoadingSkeleton({ className = '', lines = 1 }) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <motion.div
          key={i}
          className="h-4 bg-slate-800 rounded animate-pulse"
          style={{ width: `${100 - i * 15}%` }}
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
        />
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="glass-card rounded-xl p-6 space-y-4">
      <div className="h-4 w-24 bg-slate-800 rounded animate-pulse" />
      <div className="h-8 w-16 bg-slate-800 rounded animate-pulse" />
      <div className="h-3 w-full bg-slate-800 rounded animate-pulse" />
    </div>
  );
}
