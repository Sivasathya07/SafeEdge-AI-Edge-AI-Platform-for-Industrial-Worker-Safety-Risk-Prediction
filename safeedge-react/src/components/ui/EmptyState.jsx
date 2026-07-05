import { FiUploadCloud, FiServer, FiBarChart2 } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const icons = {
  upload: FiUploadCloud,
  server: FiServer,
  chart: FiBarChart2,
};

export default function EmptyState({
  icon = 'upload',
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) {
  const Icon = icons[icon] || FiUploadCloud;

  return (
    <div className="glass-card rounded-xl p-10 text-center border border-dashed border-slate-700/60">
      <div className="w-14 h-14 rounded-2xl bg-slate-800/80 flex items-center justify-center mx-auto mb-4">
        <Icon className="text-2xl text-slate-500" />
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-brand-orange to-brand-yellow text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-brand-orange to-brand-yellow text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
