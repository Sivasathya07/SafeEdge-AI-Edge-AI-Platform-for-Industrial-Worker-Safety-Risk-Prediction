import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlay, FiUsers, FiShield, FiActivity, FiMapPin } from 'react-icons/fi';
import FileDropzone from '../components/ui/FileDropzone';
import RiskMeter from '../components/ui/RiskMeter';
import AIInsightsPanel from '../components/ui/AIInsightsPanel';
import PageTransition from '../components/ui/PageTransition';
import EmptyState from '../components/ui/EmptyState';
import { analyzeVideo } from '../services/api';
import { useSafety } from '../context/SafetyContext';

export default function VideoAnalysis() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const { updateFromAnalysis, backendOnline } = useSafety();

  useEffect(() => {
    if (!loading) return;
    const start = Date.now();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [loading]);

  const handleFile = async (file) => {
    setLoading(true);
    setResults(null);
    setError(null);
    setElapsed(0);
    try {
      const data = await analyzeVideo(file);
      setResults(data);
      updateFromAnalysis(data);
    } catch (err) {
      const message =
        err.response?.data?.detail ||
        (backendOnline === false
          ? 'AI backend is not running. Start it with: uvicorn api_server:app --reload --port 8000'
          : 'Video analysis failed. Please try again with a valid MP4 file.');
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Video Analysis</h1>
        <p className="text-sm text-slate-400 mt-1">Process construction site footage with frame-by-frame YOLO detection</p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-brand-red/10 border border-brand-red/30 text-sm text-brand-red">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <FileDropzone
            onFile={handleFile}
            accept="video/mp4,video/avi,video/mov"
            label="Drop construction site video here"
          />

          {loading && (
            <div className="glass-card rounded-xl p-8 text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-12 h-12 border-2 border-brand-orange border-t-transparent rounded-full mx-auto mb-4"
              />
              <p className="text-white font-medium">Processing video frames...</p>
              <p className="text-xs text-slate-500 mt-2">
                {elapsed > 0 ? `${elapsed}s elapsed — ` : ''}
                YOLO is analyzing your video. Large files may take 2–5 minutes.
              </p>
              {backendOnline === false && (
                <p className="text-xs text-brand-red mt-3">
                  Backend appears offline. Start: uvicorn api_server:app --reload --port 8000
                </p>
              )}
            </div>
          )}

          {results?.videoUrl && !loading && (
            <>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="glass-card rounded-xl p-4">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">Original Video</p>
                  <video src={results.videoUrl} controls className="w-full rounded-lg bg-black" />
                </div>
                <div className="glass-card rounded-xl p-4">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">Processed Video (Fall & Zone Overlay)</p>
                  <div className="relative">
                    <video
                      key={results.processedVideoUrl}
                      src={results.processedVideoUrl || results.videoUrl}
                      controls
                      preload="metadata"
                      crossOrigin="anonymous"
                      className="w-full rounded-lg bg-black"
                    />
                    {results.processedVideoUrl && (
                      <div className="absolute top-2 left-2 px-2 py-1 bg-brand-orange/80 text-white text-[10px] rounded flex items-center gap-1">
                        <FiPlay className="text-[8px]" /> AI Overlay
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {results.timeline?.length > 0 && (
                <div className="glass-card rounded-xl p-6">
                  <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Detection Timeline</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {results.timeline.map((entry, i) => (
                      <div
                        key={i}
                        className={`flex items-center gap-4 p-3 rounded-lg ${
                          entry.event ? 'bg-brand-red/10 border border-brand-red/30' : 'bg-slate-800/30'
                        }`}
                      >
                        <span className="text-xs text-slate-500 w-12 shrink-0">{entry.timestamp}</span>
                        <div className="flex gap-3 flex-1 text-xs flex-wrap">
                          <span className="text-brand-orange">Workers {entry.workers}</span>
                          <span className="text-brand-green">Helmets {entry.helmets}</span>
                          <span className="text-brand-green">Vests {entry.vests}</span>
                          {entry.falls > 0 && <span className="text-brand-red">Falls {entry.falls}</span>}
                          {entry.zoneViolations > 0 && <span className="text-brand-orange">Zone {entry.zoneViolations}</span>}
                        </div>
                        {entry.event && (
                          <span className="text-xs text-brand-red font-semibold shrink-0">{entry.event}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="space-y-6">
          {!loading && !results && (
            <EmptyState
              title="Awaiting video upload"
              description="Worker, helmet, and vest counts will be computed from your actual video using the YOLO detection models."
            />
          )}

          {results && !loading && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <div className="glass-card rounded-xl p-6">
                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Detection Summary</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Worker Count', value: results.persons, icon: FiUsers, color: 'text-brand-orange' },
                    { label: 'Helmet Count', value: results.helmets, icon: FiShield, color: 'text-brand-green' },
                    { label: 'Vest Count', value: results.vests, icon: FiShield, color: 'text-brand-green' },
                    { label: 'Fall Events', value: results.fallCount || 0, icon: FiActivity, color: results.fallCount > 0 ? 'text-brand-red' : 'text-slate-500' },
                    { label: 'Zone Violations', value: results.zoneViolations || 0, icon: FiMapPin, color: results.zoneViolations > 0 ? 'text-brand-orange' : 'text-slate-500' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50">
                      <div className="flex items-center gap-2">
                        <item.icon className={item.color} />
                        <span className="text-sm text-slate-300">{item.label}</span>
                      </div>
                      <span className="text-xl font-bold text-white">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <FiActivity className="text-brand-orange" />
                  <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Risk Score</h3>
                </div>
                <RiskMeter level={results.riskLevel} score={results.riskScore} size="lg" />
                <p className="text-center text-3xl font-bold text-white mt-4">{results.riskScore}</p>
              </div>

              <AIInsightsPanel insights={results.insights} />
            </motion.div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
