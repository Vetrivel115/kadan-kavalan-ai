import { PERMISSION_DEFINITIONS } from '@/data/permissions';
import type { BilingualText, PermissionAnalysisResult, PermissionKey, RiskLevel } from '@/types';

export function analyzePermissions(
  appName: string,
  statedPurpose: string,
  selected: PermissionKey[]
): PermissionAnalysisResult {
  const selectedDefs = PERMISSION_DEFINITIONS.filter((d) => selected.includes(d.key));
  const excessivePermissions = selectedDefs.filter((d) => !d.typicallyNeededForLoanApp);
  const proportionatePermissions = selectedDefs.filter((d) => d.typicallyNeededForLoanApp);

  const totalWeight = selectedDefs.reduce((acc, d) => acc + d.weight, 0);
  const riskScore = Math.min(100, totalWeight);

  let riskLevel: RiskLevel;
  if (selectedDefs.length === 0) {
    riskLevel = 'INCONCLUSIVE';
  } else if (
    riskScore >= 45 ||
    excessivePermissions.some((p) => p.key === 'ACCESSIBILITY' || p.key === 'SMS')
  ) {
    riskLevel = 'HIGH RISK';
  } else if (riskScore >= 20 || excessivePermissions.length > 0) {
    riskLevel = 'MEDIUM RISK';
  } else {
    riskLevel = 'LOW RISK';
  }

  const recommendations: BilingualText[] = [];
  if (excessivePermissions.some((p) => p.key === 'ACCESSIBILITY' || p.key === 'OVERLAY')) {
    recommendations.push({
      en: 'Immediately avoid or revoke Accessibility / Display-Over-Apps permissions for lending apps; they can capture screen content and OTPs.',
      ta: 'கடன் செயலிகளுக்கு Accessibility / Overlay அனுமதிகளை உடனே தவிர்க்கவும் அல்லது நீக்கவும்.',
    });
  }
  if (excessivePermissions.some((p) => p.key === 'CONTACTS' || p.key === 'CALL_LOGS' || p.key === 'STORAGE')) {
    recommendations.push({
      en: 'Deny Contacts, Call Logs, and full Storage access — predatory apps abuse these to harass borrowers and access personal photos.',
      ta: 'Contacts, Call Logs மற்றும் முழு Storage அனுமதியை மறுக்கவும்; இவை மிரட்டலுக்கு தவறாகப் பயன்படுத்தப்படும் அபாயம் உள்ளது.',
    });
  }
  if (excessivePermissions.some((p) => p.key === 'SMS')) {
    recommendations.push({
      en: 'Broad SMS inbox permission is unnecessary for legitimate lending. Do not grant full SMS read access.',
      ta: 'முழு SMS அனுமதி உண்மையான கடன் செயலிகளுக்குத் தேவையில்லை; அதை வழங்க வேண்டாம்.',
    });
  }
  if (recommendations.length === 0 && selectedDefs.length > 0) {
    recommendations.push({
      en: 'Selected permissions appear broadly proportionate. Still grant Camera/Location as "Only while using the app".',
      ta: 'தேர்ந்தெடுக்கப்பட்ட அனுமதிகள் பொருத்தமானதாகத் தெரிகிறது. Camera/Location அனுமதிகளைப் பயன்பாட்டின் போது மட்டும் வழங்கவும்.',
    });
  }

  return {
    appName: appName.trim() || 'Unspecified Loan App',
    statedPurpose: statedPurpose.trim() || 'Personal / digital loan application',
    selectedPermissions: selected,
    riskLevel,
    riskScore,
    excessivePermissions,
    proportionatePermissions,
    recommendations,
    disclaimer:
      'User-provided manual assessment only. A browser-based PWA cannot scan or read installed Android application permissions on your device.',
  };
}
