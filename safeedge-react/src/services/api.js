import axios from 'axios';
import { generateInsights } from '../utils/riskEngine';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000,
});

export async function checkBackendHealth() {
  try {
    const { data } = await api.get('/api/health', { timeout: 15000 });
    return data?.status === 'ok' && data?.models_loaded;
  } catch {
    return false;
  }
}

export async function analyzeImage(file) {
  const formData = new FormData();
  formData.append('image', file);

  const { data } = await api.post('/api/analyze/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  const insights = generateInsights({
    personCount: data.personCount,
    helmetCount: data.helmetCount,
    vestCount: data.vestCount,
    fallCount: data.fallCount || 0,
    zoneViolations: data.zoneViolations || 0,
    compliance: data.compliance,
  });

  return {
    ...data,
    imageUrl: URL.createObjectURL(file),
    insights,
  };
}

export async function analyzeVideo(file) {
  const formData = new FormData();
  formData.append('video', file);

  const { data } = await api.post('/api/analyze/video', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 600000,
  });

  const compliance = data.compliance;
  const insights = generateInsights({
    personCount: data.persons,
    helmetCount: data.helmets,
    vestCount: data.vests,
    fallCount: data.fallCount || 0,
    zoneViolations: data.zoneViolations || 0,
    compliance,
  });

  const processedVideoUrl = data.processedVideoUrl
    ? `${API_BASE}${data.processedVideoUrl}?t=${Date.now()}`
    : null;

  return {
    ...data,
    videoUrl: URL.createObjectURL(file),
    processedVideoUrl,
    compliance,
    insights,
  };
}

export function downloadCSV(data, filename = 'safeedge_report.csv') {
  if (!data.length) return;
  const headers = Object.keys(data[0]).join(',');
  const rows = data.map((row) => Object.values(row).join(',')).join('\n');
  const blob = new Blob([`${headers}\n${rows}`], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadPDFReport(results) {
  const content = `
SafeEdge AI — Safety Analysis Report
Generated: ${new Date().toLocaleString()}
=====================================
Workers Detected: ${results.personCount || results.persons}
Helmets: ${results.helmetCount || results.helmets}
Vests: ${results.vestCount || results.vests}
Falls Detected: ${results.fallCount || 0}
Zone Violations: ${results.zoneViolations || 0}
Risk Score: ${results.riskScore}
Risk Level: ${results.riskLevel}
Compliance: ${results.compliance}%
  `.trim();

  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'SafeEdge_Report.txt';
  a.click();
  URL.revokeObjectURL(url);
}

export default api;
