import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiGrid,
  FiImage,
  FiVideo,
  FiBarChart2,
  FiFileText,
  FiSettings,
  FiShield,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi';

const navItems = [
  { to: '/dashboard', icon: FiGrid, label: 'Overview' },
  { to: '/dashboard/image', icon: FiImage, label: 'Image Analysis' },
  { to: '/dashboard/video', icon: FiVideo, label: 'Video Analysis' },
  { to: '/dashboard/analytics', icon: FiBarChart2, label: 'Analytics' },
  { to: '/dashboard/reports', icon: FiFileText, label: 'Reports' },
  { to: '/dashboard/settings', icon: FiSettings, label: 'Settings' },
];

export default function Sidebar({ collapsed, onToggle }) {
  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 256 }}
      className="fixed left-0 top-0 h-screen glass border-r border-slate-800/50 z-40 flex flex-col"
    >
      <div className="flex items-center gap-3 px-4 h-16 border-b border-slate-800/50">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-orange to-brand-yellow flex items-center justify-center shrink-0">
          <FiShield className="text-white text-lg" />
        </div>
        {!collapsed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="font-bold text-white text-sm">SafeEdge AI</h1>
            <p className="text-[10px] text-slate-500">Safety Command</p>
          </motion.div>
        )}
      </div>

      <nav className="flex-1 py-4 px-2 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/dashboard'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActive
                  ? 'bg-brand-orange/15 text-brand-orange border border-brand-orange/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`
            }
          >
            <item.icon className="text-lg shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={onToggle}
        className="m-2 p-2 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800/50 transition-colors"
      >
        {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
      </button>
    </motion.aside>
  );
}
