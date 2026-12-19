import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { useAppStore } from '@/store/useAppStore';
import { DashboardPage } from '@/pages/Dashboard/DashboardPage';
import { MessageScannerPage } from '@/pages/MessageScanner/MessageScannerPage';
import { LinkIntelligencePage } from '@/pages/LinkIntelligence/LinkIntelligencePage';
import { ScreenshotScannerPage } from '@/pages/ScreenshotScanner/ScreenshotScannerPage';
import { LoanAnalyzerPage } from '@/pages/LoanAnalyzer/LoanAnalyzerPage';
import { LenderVerificationPage } from '@/pages/LenderVerification/LenderVerificationPage';
import { QRScannerPage } from '@/pages/QRScanner/QRScannerPage';
import { PermissionAnalyzerPage } from '@/pages/PermissionAnalyzer/PermissionAnalyzerPage';
import { ScamIntelligencePage } from '@/pages/ScamIntelligence/ScamIntelligencePage';
import { LearningCenterPage } from '@/pages/LearningCenter/LearningCenterPage';
import { ReportsPage } from '@/pages/Reports/ReportsPage';
import { PrivacyCenterPage } from '@/pages/PrivacyCenter/PrivacyCenterPage';
import { SettingsPage } from '@/pages/Settings/SettingsPage';
import { DemoModePage } from '@/pages/DemoMode/DemoModePage';

export default function App() {
  const initialize = useAppStore((s) => s.initialize);
  const setOnline = useAppStore((s) => s.setOnline);

  useEffect(() => {
    void initialize();
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [initialize, setOnline]);

  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/scanner" element={<MessageScannerPage />} />
          <Route path="/links" element={<LinkIntelligencePage />} />
          <Route path="/screenshot" element={<ScreenshotScannerPage />} />
          <Route path="/loan-analyzer" element={<LoanAnalyzerPage />} />
          <Route path="/lender-verify" element={<LenderVerificationPage />} />
          <Route path="/qr-scanner" element={<QRScannerPage />} />
          <Route path="/permissions" element={<PermissionAnalyzerPage />} />
          <Route path="/intelligence" element={<ScamIntelligencePage />} />
          <Route path="/learning" element={<LearningCenterPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/privacy" element={<PrivacyCenterPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/demo" element={<DemoModePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}
