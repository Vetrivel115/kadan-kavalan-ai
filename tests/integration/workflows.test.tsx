import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { MessageScannerPage } from '@/pages/MessageScanner/MessageScannerPage';
import { LinkIntelligencePage } from '@/pages/LinkIntelligence/LinkIntelligencePage';
import { LenderVerificationPage } from '@/pages/LenderVerification/LenderVerificationPage';
import { LoanAnalyzerPage } from '@/pages/LoanAnalyzer/LoanAnalyzerPage';
import { PermissionAnalyzerPage } from '@/pages/PermissionAnalyzer/PermissionAnalyzerPage';
import { LearningCenterPage } from '@/pages/LearningCenter/LearningCenterPage';
import { setModelArtifactForTest } from '@/engines/ml/mlEngine';
import { useAppStore } from '@/store/useAppStore';
import type { ModelArtifact } from '@/types';

const root = path.resolve(__dirname, '../..');
const modelArtifact = JSON.parse(
  readFileSync(path.join(root, 'public/models/scam_classifier_v1.json'), 'utf-8')
) as ModelArtifact;

describe('QA Integration Workflows (React Testing Library)', () => {
  it('WORKFLOW 01: Message Scanner detects advance-fee sample, blocks XSS, toggles Tamil, and clears', async () => {
    setModelArtifactForTest(modelArtifact);
    render(
      <MemoryRouter>
        <MessageScannerPage />
      </MemoryRouter>
    );

    const analyzeBtn = screen.getByRole('button', { name: /Analyze Message/i });
    expect(analyzeBtn).toBeDisabled(); // MSG-001: empty input cannot submit

    const sampleBtn = screen.getByRole('button', { name: /English Advance-Fee Loan SMS/i });
    fireEvent.click(sampleBtn);

    await waitFor(() => {
      expect(screen.getAllByText('HIGH RISK').length).toBeGreaterThan(0);
    });
    expect(screen.getByText(/Advance Payment/i)).toBeInTheDocument();

    // Switch explanation language to Tamil
    fireEvent.click(screen.getByRole('button', { name: /தமிழில் விளக்கம்/i }));
    await waitFor(() => {
      expect(screen.getByText(/முன்பணக் கோரிக்கை/i)).toBeInTheDocument();
    });

    // Clear resets view
    fireEvent.click(screen.getByRole('button', { name: /Clear/i }));
    expect(screen.queryByText('HIGH RISK')).not.toBeInTheDocument();

    // XSS payload renders as literal text (no script execution)
    const textarea = screen.getByPlaceholderText(/Paste or type an SMS/i);
    fireEvent.change(textarea, {
      target: { value: `<script>window.__xss=1</script> Pay Rs.999 processing fee immediately` },
    });
    fireEvent.click(screen.getByRole('button', { name: /Analyze Message/i }));
    await waitFor(() => {
      expect(screen.getAllByText('HIGH RISK').length).toBeGreaterThan(0);
    });
    expect((window as unknown as Record<string, unknown>).__xss).toBeUndefined();
  });

  it('WORKFLOW 02: Link Intelligence inspects suspicious IP URL without navigating', () => {
    useAppStore.getState().setExplanationLanguage('en');
    render(
      <MemoryRouter>
        <LinkIntelligencePage />
      </MemoryRouter>
    );
    const input = screen.getByPlaceholderText(/sbi-instant-loan-verify/i);
    fireEvent.change(input, { target: { value: 'http://198.51.100.44/loan-kyc?otp=verify' } });
    fireEvent.click(screen.getByRole('button', { name: /Inspect Safely/i }));
    expect(screen.getByText('HIGH RISK')).toBeInTheDocument();
    expect(screen.getByText(/Raw IP Address/i)).toBeInTheDocument();
  });

  it('WORKFLOW 03: Loan Terms Analyzer extracts offer & computes EMI', () => {
    render(
      <MemoryRouter>
        <LoanAnalyzerPage />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('button', { name: /LOAN-02/i }));
    expect(screen.getByText(/Estimated Monthly EMI/i)).toBeInTheDocument();
    expect(screen.getByText('₹9,368')).toBeInTheDocument();
  });

  it('WORKFLOW 04: Lender Verification flags impersonation & shows offline snapshot disclosure', () => {
    render(
      <MemoryRouter>
        <LenderVerificationPage />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('button', { name: 'BajajFastLoan' }));
    expect(screen.getByText('POSSIBLE NAME IMPERSONATION')).toBeInTheDocument();
    expect(screen.getByText(/Not Real-Time RBI Verification/i)).toBeInTheDocument();
  });

  it('WORKFLOW 05: Permission Analyzer evaluates predatory vs minimal preset honestly', () => {
    render(
      <MemoryRouter>
        <PermissionAnalyzerPage />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('button', { name: /Preset: Predatory App Pattern/i }));
    expect(screen.getByText('HIGH RISK')).toBeInTheDocument();
    expect(screen.getByText(/Manual Assessment Disclosure/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Preset: Minimal KYC Pattern/i }));
    expect(screen.getByText('LOW RISK')).toBeInTheDocument();
  });

  it('WORKFLOW 06: Learning Center renders Simulation badge and records quiz feedback', async () => {
    render(
      <MemoryRouter>
        <LearningCenterPage />
      </MemoryRouter>
    );
    expect(screen.getAllByText(/Simulation/i).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /Suspicious — contains advance fee/i }));
    await waitFor(() => {
      expect(screen.getByText(/Correct! Well spotted/i)).toBeInTheDocument();
    });
  });
});
