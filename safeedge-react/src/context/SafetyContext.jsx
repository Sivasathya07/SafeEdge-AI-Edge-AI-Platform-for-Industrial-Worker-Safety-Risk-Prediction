import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { generateInsights } from '../utils/riskEngine';
import { checkBackendHealth } from '../services/api';

export const EMPTY_STATS = {
  totalWorkers: 0,
  helmetsDetected: 0,
  vestsDetected: 0,
  missingHelmets: 0,
  missingVests: 0,
  fallEvents: 0,
  zoneViolations: 0,
  compliance: 0,
};

const SafetyContext = createContext(null);

function buildIncidentFromAnalysis(results, site) {
  const incidents = [];
  const time = new Date().toLocaleString();
  const id = () => `INC-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  if (results.missingHelmets > 0) {
    incidents.push({
      id: id(),
      type: 'Missing Helmet',
      site,
      time,
      severity: results.missingHelmets >= 2 ? 'HIGH' : 'MEDIUM',
      status: 'Open',
    });
  }
  if (results.missingVests > 0) {
    incidents.push({
      id: id(),
      type: 'Missing Vest',
      site,
      time,
      severity: 'MEDIUM',
      status: 'Open',
    });
  }
  if (results.fallCount > 0) {
    incidents.push({
      id: id(),
      type: 'Fall Detected',
      site,
      time,
      severity: 'CRITICAL',
      status: 'Investigating',
    });
  }
  if (results.zoneViolations > 0) {
    incidents.push({
      id: id(),
      type: 'Zone Violation',
      site,
      time,
      severity: 'HIGH',
      status: 'Open',
    });
  }
  return incidents;
}

function buildAlertsFromAnalysis(results) {
  const insights = generateInsights({
    personCount: results.personCount || results.persons || 0,
    helmetCount: results.helmetCount || results.helmets || 0,
    vestCount: results.vestCount || results.vests || 0,
    fallCount: results.fallCount || 0,
    zoneViolations: results.zoneViolations || 0,
    compliance: results.compliance || 0,
  });

  return insights.map((insight, i) => ({
    id: `${Date.now()}-${i}`,
    message: insight.message,
    time: 'Just now',
    level: insight.type === 'critical' ? 'critical' : insight.type === 'warning' ? 'warning' : 'info',
  }));
}

export function SafetyProvider({ children }) {
  const [stats, setStats] = useState(EMPTY_STATS);
  const [incidents, setIncidents] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [analysisHistory, setAnalysisHistory] = useState([]);
  const [lastAnalysis, setLastAnalysis] = useState(null);
  const [selectedSite, setSelectedSite] = useState('Site Alpha');
  const [backendOnline, setBackendOnline] = useState(null);

  const refreshBackendStatus = useCallback(async () => {
    const online = await checkBackendHealth();
    setBackendOnline(online);
    return online;
  }, []);

  useEffect(() => {
    refreshBackendStatus();
    const interval = setInterval(refreshBackendStatus, 30000);
    return () => clearInterval(interval);
  }, [refreshBackendStatus]);

  const updateFromAnalysis = useCallback(
    (results) => {
      const enriched = {
        ...results,
        insights: results.insights ||
          generateInsights({
            personCount: results.personCount || results.persons || 0,
            helmetCount: results.helmetCount || results.helmets || 0,
            vestCount: results.vestCount || results.vests || 0,
            fallCount: results.fallCount || 0,
            zoneViolations: results.zoneViolations || 0,
            compliance: results.compliance || 0,
          }),
        analyzedAt: new Date().toISOString(),
        site: selectedSite,
      };

      setLastAnalysis(enriched);
      setAnalysisHistory((prev) => [enriched, ...prev]);

      setStats({
        totalWorkers: enriched.personCount || enriched.persons || 0,
        helmetsDetected: enriched.helmetCount || enriched.helmets || 0,
        vestsDetected: enriched.vestCount || enriched.vests || 0,
        missingHelmets: enriched.missingHelmets || 0,
        missingVests: enriched.missingVests || 0,
        fallEvents: enriched.fallCount || 0,
        zoneViolations: enriched.zoneViolations || 0,
        compliance: enriched.compliance || 0,
      });

      const newIncidents = buildIncidentFromAnalysis(enriched, selectedSite);
      if (newIncidents.length > 0) {
        setIncidents((prev) => [...newIncidents, ...prev]);
      }

      setAlerts(buildAlertsFromAnalysis(enriched));
    },
    [selectedSite]
  );

  const hasData = analysisHistory.length > 0;

  return (
    <SafetyContext.Provider
      value={{
        stats,
        incidents,
        alerts,
        analysisHistory,
        lastAnalysis,
        selectedSite,
        setSelectedSite,
        updateFromAnalysis,
        setIncidents,
        hasData,
        backendOnline,
        refreshBackendStatus,
      }}
    >
      {children}
    </SafetyContext.Provider>
  );
}

export function useSafety() {
  const ctx = useContext(SafetyContext);
  if (!ctx) throw new Error('useSafety must be used within SafetyProvider');
  return ctx;
}
