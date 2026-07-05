export const RISK_LEVELS = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
};

export function calculateRiskScore({ personCount, helmetCount, vestCount, fallCount = 0, zoneViolations = 0 }) {
  const missingHelmets = Math.max(0, personCount - helmetCount);
  const missingVests = Math.max(0, personCount - vestCount);
  const riskScore =
    missingHelmets * 50 + missingVests * 30 + fallCount * 100 + zoneViolations * 75;
  return { riskScore, missingHelmets, missingVests };
}

export function getRiskLevel(riskScore) {
  if (riskScore >= 200) return RISK_LEVELS.CRITICAL;
  if (riskScore >= 150) return RISK_LEVELS.HIGH;
  if (riskScore >= 70) return RISK_LEVELS.MEDIUM;
  return RISK_LEVELS.LOW;
}

export function getCompliancePercent(personCount, helmetCount, vestCount) {
  if (personCount === 0) return 100;
  const helmetRate = helmetCount / personCount;
  const vestRate = vestCount / personCount;
  return Math.round(((helmetRate + vestRate) / 2) * 100);
}

export function getRiskColor(level) {
  switch (level) {
    case RISK_LEVELS.CRITICAL:
      return '#EF4444';
    case RISK_LEVELS.HIGH:
      return '#F97316';
    case RISK_LEVELS.MEDIUM:
      return '#FACC15';
    default:
      return '#22C55E';
  }
}

export function generateInsights({ personCount, helmetCount, vestCount, fallCount, zoneViolations, compliance }) {
  const insights = [];
  const missingHelmets = Math.max(0, personCount - helmetCount);
  const missingVests = Math.max(0, personCount - vestCount);

  if (personCount > 0 && missingHelmets > 0) {
    insights.push({
      type: 'warning',
      message: `${missingHelmets} worker${missingHelmets > 1 ? 's' : ''} detected without helmet.`,
    });
  }
  if (personCount > 0 && missingVests > 0) {
    insights.push({
      type: 'warning',
      message: `${missingVests} worker${missingVests > 1 ? 's' : ''} detected without safety vest.`,
    });
  }
  if (fallCount > 0) {
    insights.push({ type: 'critical', message: 'Fall risk identified. Immediate response required.' });
  }
  if (zoneViolations > 0) {
    insights.push({
      type: 'critical',
      message: `${zoneViolations} restricted zone violation${zoneViolations > 1 ? 's' : ''} detected.`,
    });
  }
  if (personCount >= 5) {
    insights.push({ type: 'info', message: 'High-density work environment detected. Enhanced monitoring recommended.' });
  }
  if (compliance < 70) {
    insights.push({ type: 'warning', message: 'Safety compliance below recommended threshold.' });
  }
  if (missingHelmets > 0 || fallCount > 0 || zoneViolations > 0) {
    insights.push({ type: 'critical', message: 'Immediate supervisor intervention recommended.' });
  }
  if (insights.length === 0) {
    insights.push({ type: 'success', message: 'All workers appear compliant. Site safety standards met.' });
  }
  return insights;
}
