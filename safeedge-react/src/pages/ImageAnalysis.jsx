import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiDownload, FiUser, FiShield, FiAlertTriangle, FiCheckCircle, FiActivity, FiMapPin } from 'react-icons/fi';
import FileDropzone from '../components/ui/FileDropzone';
import RiskMeter from '../components/ui/RiskMeter';
import CircularProgress from '../components/ui/CircularProgress';
import AIInsightsPanel from '../components/ui/AIInsightsPanel';
import PageTransition from '../components/ui/PageTransition';
import EmptyState from '../components/ui/EmptyState';
import { CardSkeleton } from '../components/ui/LoadingSkeleton';
import { analyzeImage, downloadPDFReport } from '../services/api';
import { useSafety } from '../context/SafetyContext';
import { getRiskColor } from '../utils/riskEngine';

export default function ImageAnalysis() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const { updateFromAnalysis, backendOnline } = useSafety();

  const handleFile = async (file) => {
    setLoading(true);
    setResults(null);
    setError(null);
    try {
      const data = await analyzeImage(file);
      setResults(data);
      updateFromAnalysis(data);
    } catch (err) {
      const message =
        err.response?.data?.detail ||
        (backendOnline === false
          ? 'AI backend is not running. Start it with: uvicorn api_server:app --reload --port 8000'
          : 'Analysis failed. Please try again with a valid construction site image.');
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Image Analysis</h1>
        <p className="text-sm text-slate-400 mt-1">
          Upload a construction site image — detects workers, PPE, falls, and restricted zone intrusions
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-brand-red/10 border border-brand-red/30 text-sm text-brand-red">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <FileDropzone
            onFile={handleFile}
            accept="image/jpeg,image/png,image/jpg"
            label="Drop construction site image here"
          />

          {loading && (
            <div className="grid grid-cols-2 gap-4">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          )}

          {results?.imageUrl && !loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card rounded-xl p-4">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-3">Uploaded Image</p>
              <img src={results.imageUrl} alt="Uploaded construction site" className="w-full rounded-lg" />
            </motion.div>
          )}
        </div>

        <div className="space-y-6">
          {loading && (
            <div className="glass-card rounded-xl p-6 text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-10 h-10 border-2 border-brand-orange border-t-transparent rounded-full mx-auto mb-4"
              />
              <p className="text-sm text-slate-400">Running YOLO detection pipeline...</p>
              <p className="text-xs text-slate-600 mt-1">Person → PPE → Fall → Zone → Risk assessment</p>
            </div>
          )}

          {!loading && !results && (
            <EmptyState
              title="Awaiting image upload"
              description="Detection results will appear here after you upload an image. Counts reflect actual AI model output — not simulated data."
            />
          )}

          {results && !loading && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              {(results.fallCount > 0 || results.zoneViolations > 0) && (
                <div className="space-y-2">
                  {results.fallCount > 0 && (
                    <div className="p-4 rounded-xl bg-brand-red/10 border border-brand-red/30 flex items-center gap-3">
                      <FiActivity className="text-brand-red text-xl animate-pulse" />
                      <div>
                        <p className="text-brand-red font-semibold text-sm">Fall Detected — {results.fallCount} event(s)</p>
                        <p className="text-xs text-slate-400">Horizontal posture detected. Immediate supervisor response required.</p>
                      </div>
                    </div>
                  )}
                  {results.zoneViolations > 0 && (
                    <div className="p-4 rounded-xl bg-brand-orange/10 border border-brand-orange/30 flex items-center gap-3">
                      <FiMapPin className="text-brand-orange text-xl" />
                      <div>
                        <p className="text-brand-orange font-semibold text-sm">Restricted Zone Violation — {results.zoneViolations} worker(s)</p>
                        <p className="text-xs text-slate-400">Worker center point entered the marked danger zone.</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="glass-card rounded-xl p-6">
                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Detection Results</h3>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  {[
                    { label: 'Workers', value: results.personCount, icon: FiUser, color: 'text-brand-orange' },
                    { label: 'Helmets', value: results.helmetCount, icon: FiShield, color: 'text-brand-green' },
                    { label: 'Vests', value: results.vestCount, icon: FiShield, color: 'text-brand-green' },
                    { label: 'Falls', value: results.fallCount, icon: FiActivity, color: results.fallCount > 0 ? 'text-brand-red' : 'text-slate-500' },
                    { label: 'Zone Hits', value: results.zoneViolations, icon: FiMapPin, color: results.zoneViolations > 0 ? 'text-brand-orange' : 'text-slate-500' },
                  ].map((item) => (
                    <div key={item.label} className="text-center p-3 rounded-lg bg-slate-800/50">
                      <item.icon className={`${item.color} mx-auto mb-1`} />
                      <p className="text-2xl font-bold text-white">{item.value}</p>
                      <p className="text-xs text-slate-500">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="glass-card rounded-xl p-4">
                  <p className="text-xs text-slate-500 mb-2 uppercase tracking-wider">Person Detection</p>
                  <img
                    src={results.personDetectionImage || results.imageUrl}
                    alt="Person detection with bounding boxes"
                    className="w-full rounded-lg bg-slate-800"
                  />
                </div>
                <div className="glass-card rounded-xl p-4">
                  <p className="text-xs text-slate-500 mb-2 uppercase tracking-wider">PPE Detection</p>
                  <img
                    src={results.ppeDetectionImage || results.imageUrl}
                    alt="PPE detection with bounding boxes"
                    className="w-full rounded-lg bg-slate-800"
                  />
                </div>
                <div className="glass-card rounded-xl p-4">
                  <p className="text-xs text-slate-500 mb-2 uppercase tracking-wider">Fall Detection</p>
                  <img
                    src={results.fallDetectionImage || results.personDetectionImage || results.imageUrl}
                    alt="Fall detection visualization"
                    className="w-full rounded-lg bg-slate-800"
                  />
                  {results.fallCount === 0 && (
                    <p className="text-[10px] text-brand-green mt-2 text-center">No falls detected</p>
                  )}
                </div>
                <div className="glass-card rounded-xl p-4">
                  <p className="text-xs text-slate-500 mb-2 uppercase tracking-wider">Restricted Zone</p>
                  <img
                    src={results.zoneDetectionImage || results.imageUrl}
                    alt="Restricted zone overlay"
                    className="w-full rounded-lg bg-slate-800"
                  />
                  {results.zoneViolations === 0 && (
                    <p className="text-[10px] text-brand-green mt-2 text-center">No zone intrusions</p>
                  )}
                </div>
              </div>

              {results.violations?.length > 0 ? (
                <div className="glass-card rounded-xl p-6">
                  <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <FiAlertTriangle className="text-brand-red" /> Violations
                  </h3>
                  <div className="space-y-2">
                    {results.violations.map((v, i) => (
                      <div key={i} className="flex justify-between p-3 rounded-lg bg-brand-red/5 border border-brand-red/20">
                        <span className="text-sm text-slate-200">{v.type}</span>
                        <span className="text-sm font-bold text-brand-red">{v.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="glass-card rounded-xl p-4 flex items-center gap-3 border border-brand-green/30 bg-brand-green/5">
                  <FiCheckCircle className="text-brand-green text-xl" />
                  <p className="text-sm text-slate-300">No safety violations detected in this image.</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="glass-card rounded-xl p-6">
                  <RiskMeter level={results.riskLevel} score={results.riskScore} />
                  <p className="text-center mt-4 text-3xl font-bold" style={{ color: getRiskColor(results.riskLevel) }}>
                    {results.riskScore}
                  </p>
                  <p className="text-center text-xs text-slate-500">Risk Score</p>
                </div>
                <div className="glass-card rounded-xl p-6 flex flex-col items-center justify-center">
                  <CircularProgress
                    value={results.compliance}
                    color={results.compliance >= 80 ? '#22C55E' : '#F97316'}
                    label="Compliance"
                  />
                </div>
              </div>

              <AIInsightsPanel insights={results.insights} />

              <button
                onClick={() => downloadPDFReport(results)}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-brand-orange to-brand-yellow text-white font-semibold rounded-xl hover:opacity-90 transition-opacity"
              >
                <FiDownload /> Download Report
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
