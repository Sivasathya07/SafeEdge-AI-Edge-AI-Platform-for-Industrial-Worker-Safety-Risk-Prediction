import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiShield,
  FiArrowRight,
  FiMail,
  FiMapPin,
  FiPhone,
  FiActivity,
  FiAlertTriangle,
  FiLayers,
  FiTrendingUp,
  FiFileText,
} from 'react-icons/fi';
import { features} from '../utils/mockData';

const iconMap = {
  shield: FiShield,
  fall: FiAlertTriangle,
  zone: FiLayers,
  risk: FiActivity,
  sites: FiTrendingUp,
  report: FiFileText,
};

function ConstructionBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-gradient-to-b from-brand-dark via-brand-dark/95 to-brand-dark" />
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-px bg-gradient-to-b from-transparent via-brand-orange/20 to-transparent"
          style={{ left: `${(i * 5) + 2}%`, height: '100%' }}
          animate={{ opacity: [0.1, 0.4, 0.1], scaleY: [0.8, 1, 0.8] }}
          transition={{ duration: 3 + i * 0.2, repeat: Infinity, delay: i * 0.1 }}
        />
      ))}
      <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-brand-orange/5 to-transparent" />
      <svg className="absolute bottom-0 w-full h-48 opacity-10" viewBox="0 0 1440 200" preserveAspectRatio="none">
        <path fill="#F97316" d="M0,200 L0,120 L80,80 L160,120 L240,60 L320,100 L400,40 L480,90 L560,50 L640,110 L720,70 L800,100 L880,60 L960,90 L1040,40 L1120,80 L1200,50 L1280,100 L1360,60 L1440,90 L1440,200 Z" />
      </svg>
    </div>
  );
}

const teamMembers = [
  {
    name: "SIVASATHYA S",
    role: "AI & Full Stack Developer",
    avatar: "SS",
  },
  {
    name: "THARIKA SHREE S",
    role: "Frontend Developer",
    avatar: "TS",
  },
  {
    name: "SRIMATHI N",
    role: "Backend Developer",
    avatar: "SN",
  },
  {
    name: "LATHIKA SRI R",
    role: "Computer Vision Engineer",
    avatar: "LR",
  },
  {
    name: "CHRISTY R",
    role: "UI/UX Designer",
    avatar: "CR",
  },
];


export default function Landing() {
  return (
    <div className="min-h-screen bg-brand-dark text-slate-200">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-orange to-brand-yellow flex items-center justify-center">
              <FiShield className="text-white" />
            </div>
            <span className="font-bold text-white text-lg">SafeEdge AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-400">
            <a href="#features" className="hover:text-brand-orange transition-colors">Features</a>
            <a href="#demo" className="hover:text-brand-orange transition-colors">Demo</a>
            <a href="#team" className="hover:text-brand-orange transition-colors">Team</a>
            <a href="#contact" className="hover:text-brand-orange transition-colors">Contact</a>
          </div>
          <Link
            to="/dashboard"
            className="px-5 py-2 bg-gradient-to-r from-brand-orange to-brand-yellow text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity"
          >
            Start Safety Analysis
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center pt-16">
        <ConstructionBackground />
        <div className="relative max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-orange/10 border border-brand-orange/30 text-brand-orange text-xs font-medium mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-pulse" />
              AI-Powered Construction Safety
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Predict Risks{' '}
              <span className="bg-gradient-to-r from-brand-orange to-brand-yellow bg-clip-text text-transparent">
                Before
              </span>{' '}
              Accidents Happen
            </h1>
            <p className="text-lg text-slate-400 mb-8 max-w-lg">
              SafeEdge AI uses computer vision to detect workers, PPE compliance, falls, and restricted zone violations — protecting lives on every construction site.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-orange to-brand-yellow text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-brand-orange/25 transition-all"
              >
                Start Safety Analysis <FiArrowRight />
              </Link>
              <a
                href="#demo"
                className="inline-flex items-center gap-2 px-6 py-3 border border-slate-700 text-slate-300 font-semibold rounded-xl hover:border-brand-orange/50 hover:text-white transition-all"
              >
                View Demo
              </a>
            </div>
            <div className="flex gap-8 mt-12">
              {[
                { val: '95%', label: 'Detection Accuracy' },
                { val: '<2s', label: 'Analysis Time' },
                { val: '24/7', label: 'Monitoring' },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-bold text-white">{s.val}</p>
                  <p className="text-xs text-slate-500">{s.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="glass-card rounded-2xl p-1 border border-slate-700/50 shadow-2xl shadow-brand-orange/10">
              <div className="bg-slate-900 rounded-xl overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800">
                  <div className="w-3 h-3 rounded-full bg-brand-red" />
                  <div className="w-3 h-3 rounded-full bg-brand-yellow" />
                  <div className="w-3 h-3 rounded-full bg-brand-green" />
                  <span className="text-xs text-slate-500 ml-2">SafeEdge Dashboard</span>
                </div>
                <div className="p-4 grid grid-cols-2 gap-3">
                  {[
                    { label: 'Workers', val: '12', color: 'text-brand-orange' },
                    { label: 'Helmets', val: '10', color: 'text-brand-green' },
                    { label: 'Vests', val: '9', color: 'text-brand-green' },
                    { label: 'Risk', val: 'MED', color: 'text-brand-yellow' },
                  ].map((c) => (
                    <div key={c.label} className="bg-slate-800/50 rounded-lg p-3">
                      <p className="text-xs text-slate-500">{c.label}</p>
                      <p className={`text-xl font-bold ${c.color}`}>{c.val}</p>
                    </div>
                  ))}
                </div>
                <div className="px-4 pb-4">
                  <div className="h-24 bg-gradient-to-r from-brand-orange/20 via-brand-yellow/10 to-brand-green/20 rounded-lg flex items-center justify-center border border-slate-700/50">
                    <div className="text-center">
                      <FiActivity className="text-brand-orange text-2xl mx-auto mb-1" />
                      <p className="text-xs text-slate-400">Live Detection Preview</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute -top-4 -right-4 glass-card rounded-lg px-3 py-2 border border-brand-green/30"
            >
              <p className="text-xs text-brand-green font-medium">✓ PPE Compliant</p>
            </motion.div>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 3.5, repeat: Infinity }}
              className="absolute -bottom-4 -left-4 glass-card rounded-lg px-3 py-2 border border-brand-red/30"
            >
              <p className="text-xs text-brand-red font-medium">⚠ Helmet Missing</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Enterprise Safety Intelligence</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Comprehensive computer vision platform built for construction site safety at scale.
            </p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => {
              const Icon = iconMap[f.icon];
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -4 }}
                  className="glass-card rounded-xl p-6 border border-slate-800/50 hover:border-brand-orange/30 transition-all"
                >
                  <div className="w-12 h-12 rounded-lg bg-brand-orange/10 flex items-center justify-center mb-4">
                    <Icon className="text-brand-orange text-xl" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-400">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Demo */}
      <section id="demo" className="py-24 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-white mb-4">See It In Action</h2>
              <p className="text-slate-400 mb-6">
                Upload construction site images or videos and get instant AI-powered safety analysis with detection overlays, risk scoring, and compliance reports.
              </p>
              <ul className="space-y-3">
                {['Person & PPE Detection', 'Fall & Zone Monitoring', 'Risk Assessment Engine', 'PDF/CSV Reports'].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-slate-300">
                    <span className="w-5 h-5 rounded-full bg-brand-green/20 flex items-center justify-center text-brand-green text-xs">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass-card rounded-2xl p-6 border border-slate-700/50">
              <div className="aspect-video bg-slate-800 rounded-xl flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(249,115,22,0.05)_50%,transparent_75%)] bg-[length:20px_20px]" />
                <div className="text-center z-10">
                  <FiShield className="text-5xl text-brand-orange mx-auto mb-3" />
                  <p className="text-white font-semibold">AI Detection Pipeline</p>
                  <p className="text-xs text-slate-500 mt-1">YOLOv8 → Risk Engine → Insights</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section id="team" className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-white text-center mb-12">Our Team</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {teamMembers.map((member, i) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card rounded-xl p-6 text-center border border-slate-800/50"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-orange to-brand-yellow flex items-center justify-center text-white font-bold text-lg mx-auto mb-4">
                  {member.avatar}
                </div>
                <h3 className="text-white font-semibold">{member.name}</h3>
                
                <p className="text-sm text-slate-400 mt-1">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-24 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl font-bold text-white mb-4">Get In Touch</h2>
              <p className="text-slate-400 mb-8">Ready to transform construction site safety? Contact our team for a demo.</p>
              <div className="space-y-4">
                {[
                  { icon: FiMail, text: 'contact@safeedge.ai' },
                  { icon: FiPhone, text: '+91 98765 43210' },
                  { icon: FiMapPin, text: 'Coimbatore, TAMILNADU' },
                ].map((c) => (
                  <div key={c.text} className="flex items-center gap-3 text-slate-300">
                    <c.icon className="text-brand-orange" />
                    <span className="text-sm">{c.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <form className="glass-card rounded-xl p-6 border border-slate-800/50 space-y-4" onSubmit={(e) => e.preventDefault()}>
              <input type="text" placeholder="Name" className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-orange/50" />
              <input type="email" placeholder="Email" className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-orange/50" />
              <textarea rows={4} placeholder="Message" className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-orange/50 resize-none" />
              <button type="submit" className="w-full py-3 bg-gradient-to-r from-brand-orange to-brand-yellow text-white font-semibold rounded-lg hover:opacity-90 transition-opacity">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="py-16 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">SafeEdge AI — Predict Risks Before Accidents Happen.</h2>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-brand-orange to-brand-yellow text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-brand-orange/25 transition-all"
          >
            Start Safety Analysis <FiArrowRight />
          </Link>
          <p className="text-xs text-slate-600 mt-8">© 2026 SafeEdge AI. All rights reserved.</p>
        </div>
      </section>
    </div>
  );
}
