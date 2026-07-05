export const dashboardStats = {
  totalWorkers: 47,
  helmetsDetected: 42,
  vestsDetected: 39,
  missingHelmets: 5,
  missingVests: 8,
  fallEvents: 2,
  zoneViolations: 3,
  compliance: 84,
};

export const helmetComplianceData = [
  { name: 'Compliant', value: 42, color: '#22C55E' },
  { name: 'Non-Compliant', value: 5, color: '#EF4444' },
];

export const vestComplianceData = [
  { name: 'Compliant', value: 39, color: '#22C55E' },
  { name: 'Non-Compliant', value: 8, color: '#F97316' },
];

export const workerDistribution = [
  { zone: 'Zone A', workers: 12 },
  { zone: 'Zone B', workers: 18 },
  { zone: 'Zone C', workers: 9 },
  { zone: 'Zone D', workers: 8 },
];

export const safetyTrend = [
  { day: 'Mon', compliance: 78, incidents: 4 },
  { day: 'Tue', compliance: 82, incidents: 3 },
  { day: 'Wed', compliance: 85, incidents: 2 },
  { day: 'Thu', compliance: 80, incidents: 5 },
  { day: 'Fri', compliance: 88, incidents: 1 },
  { day: 'Sat', compliance: 91, incidents: 0 },
  { day: 'Sun', compliance: 84, incidents: 2 },
];

export const dailyIncidents = [
  { hour: '06:00', falls: 0, violations: 1, missingPPE: 2 },
  { hour: '08:00', falls: 1, violations: 0, missingPPE: 3 },
  { hour: '10:00', falls: 0, violations: 2, missingPPE: 1 },
  { hour: '12:00', falls: 0, violations: 1, missingPPE: 4 },
  { hour: '14:00', falls: 1, violations: 0, missingPPE: 2 },
  { hour: '16:00', falls: 0, violations: 1, missingPPE: 1 },
  { hour: '18:00', falls: 0, violations: 0, missingPPE: 0 },
];

export const incidentHistory = [
  { id: 'INC-001', type: 'Missing Helmet', site: 'Site Alpha', time: '2026-06-25 08:14', severity: 'HIGH', status: 'Open' },
  { id: 'INC-002', type: 'Zone Violation', site: 'Site Beta', time: '2026-06-25 09:32', severity: 'CRITICAL', status: 'Investigating' },
  { id: 'INC-003', type: 'Fall Detected', site: 'Site Alpha', time: '2026-06-24 14:05', severity: 'CRITICAL', status: 'Resolved' },
  { id: 'INC-004', type: 'Missing Vest', site: 'Site Gamma', time: '2026-06-24 11:20', severity: 'MEDIUM', status: 'Resolved' },
  { id: 'INC-005', type: 'Missing Helmet', site: 'Site Delta', time: '2026-06-23 16:45', severity: 'HIGH', status: 'Resolved' },
  { id: 'INC-006', type: 'Zone Violation', site: 'Site Beta', time: '2026-06-23 10:18', severity: 'HIGH', status: 'Resolved' },
];

export const fallEvents = [
  { id: 'FALL-001', worker: 'Worker #12', location: 'Scaffolding B', time: '2026-06-24 14:05', response: 'EMS Notified' },
  { id: 'FALL-002', worker: 'Worker #7', location: 'Zone C', time: '2026-06-22 09:41', response: 'First Aid Applied' },
];

export const alertFeed = [
  { id: 1, message: 'Worker entered restricted zone — Zone B', time: '2 min ago', level: 'critical' },
  { id: 2, message: 'Helmet not detected — Camera 4', time: '5 min ago', level: 'warning' },
  { id: 3, message: 'Fall event detected — Site Alpha', time: '12 min ago', level: 'critical' },
  { id: 4, message: 'Safety vest missing — Zone A', time: '18 min ago', level: 'warning' },
  { id: 5, message: 'Compliance dropped below 80%', time: '25 min ago', level: 'info' },
];

export const multiSiteData = [
  { site: 'Site Alpha', health: 92, workers: 18, incidents: 1 },
  { site: 'Site Beta', health: 78, workers: 14, incidents: 4 },
  { site: 'Site Gamma', health: 85, workers: 9, incidents: 2 },
  { site: 'Site Delta', health: 71, workers: 6, incidents: 5 },
];

export const safetyLeaderboard = [
  { rank: 1, supervisor: 'Sarah Chen', site: 'Site Alpha', score: 96 },
  { rank: 2, supervisor: 'Marcus Rivera', site: 'Site Gamma', score: 91 },
  { rank: 3, supervisor: 'James Okonkwo', site: 'Site Beta', score: 84 },
  { rank: 4, supervisor: 'Elena Vasquez', site: 'Site Delta', score: 79 },
];

export const teamMembers = [
  { name: 'Sarah Chen', role: 'AI/ML Lead', avatar: 'SC' },
  { name: 'Marcus Rivera', role: 'Computer Vision Engineer', avatar: 'MR' },
  { name: 'James Okonkwo', role: 'Safety Systems Architect', avatar: 'JO' },
  { name: 'Elena Vasquez', role: 'Full-Stack Developer', avatar: 'EV' },
];

export const features = [
  { title: 'Real-Time PPE Detection', desc: 'YOLO-powered detection of helmets and safety vests with 95%+ accuracy.', icon: 'shield' },
  { title: 'Fall Detection', desc: 'Pose-based fall identification with instant emergency alerts.', icon: 'fall' },
  { title: 'Restricted Zone Monitoring', desc: 'Geofenced zones with intrusion detection and live overlays.', icon: 'zone' },
  { title: 'Risk Assessment Engine', desc: 'Multi-factor risk scoring with LOW to CRITICAL classification.', icon: 'risk' },
  { title: 'Multi-Site Dashboard', desc: 'Monitor multiple construction sites from a unified command center.', icon: 'sites' },
  { title: 'Automated Reports', desc: 'Generate PDF and CSV safety reports with one click.', icon: 'report' },
];
