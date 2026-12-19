import { useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  BadgeCheck,
  Calculator,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  Link2,
  Lock,
  Menu,
  MessageSquareWarning,
  QrCode,
  Settings,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/utils/cn';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/scanner', label: 'Message Scanner', icon: MessageSquareWarning },
  { to: '/links', label: 'Link Intelligence', icon: Link2 },
  { to: '/screenshot', label: 'Screenshot OCR', icon: ImageIcon },
  { to: '/loan-analyzer', label: 'Loan Terms', icon: Calculator },
  { to: '/lender-verify', label: 'Lender Verify', icon: BadgeCheck },
  { to: '/qr-scanner', label: 'QR Scanner', icon: QrCode },
  { to: '/permissions', label: 'App Permissions', icon: Smartphone },
  { to: '/intelligence', label: 'Scam Intelligence', icon: Activity },
  { to: '/learning', label: 'Learning Center', icon: GraduationCap },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/privacy', label: 'Privacy Center', icon: Lock },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const { isOnline, modelStatus, preferences, setExplanationLanguage } = useAppStore();

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col border-r border-white/[0.07] bg-[#0D0A17] text-slate-300">
      {/* Brand header */}
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C084FC] via-[#8B5CF6] to-[#6366F1] shadow-glow">
          <ShieldCheck className="h-5 w-5 text-white" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[15px] font-bold tracking-tight text-white">Kadan Kavalan</span>
          </div>
          <p className="truncate text-[10px] font-medium text-royal-300/80">
            கடன் காவலன் · FIN07
          </p>
        </div>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={cn(
                'relative flex items-center gap-2.5 rounded-xl px-3 py-1.5 text-[12.5px] font-medium transition',
                active
                  ? 'bg-nav-active text-white shadow-[0_0_24px_-6px_rgba(139,92,246,0.65)] ring-1 ring-inset ring-royal-400/30'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
              )}
            >
              <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-royal-300' : 'text-slate-500')} />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Orca-style glowing card */}
      <div className="space-y-2.5 p-3.5">
        <NavLink
          to="/demo"
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'block rounded-2xl border border-royal-400/30 bg-gradient-to-br from-[#3B1F7A]/70 via-[#25154D]/80 to-[#150E2A] p-3.5 text-center transition hover:border-royal-300/50 hover:shadow-glow',
              isActive && 'ring-2 ring-royal-400/60'
            )
          }
        >
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-white">
            <Sparkles className="h-3.5 w-3.5 text-royal-300" />
            <span>Hackathon Demo Mode</span>
          </div>
          <p className="mt-1 text-[10px] text-royal-200/75">5 guided live scenarios</p>
        </NavLink>

        <div className="rounded-xl border border-white/[0.07] bg-[#131021] px-3 py-2.5 text-[11px]">
          <div className="flex items-center justify-between text-emerald-300">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Shield className="h-3 w-3" /> On-Device Mode
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34D399]" />
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] text-slate-500">
            <span>ML: {modelStatus === 'ready' ? 'Loaded' : 'Rules Only'}</span>
            <span className="font-mono text-slate-400">{preferences.rulesetVersion}</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#0A0812] text-slate-100">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 lg:block">{renderSidebarContent()}</aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative h-full w-64 max-w-[85vw] shadow-2xl">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent(() => setDrawerOpen(false))}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#0A0812]/80 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-xl p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Zero Cloud Uploads
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Explanation language toggle */}
            <div className="inline-flex rounded-xl border border-white/[0.1] bg-[#131021] p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setExplanationLanguage('en')}
                className={cn(
                  'rounded-lg px-2.5 py-1 transition',
                  preferences.explanationLanguage === 'en'
                    ? 'bg-royal-500/30 text-white ring-1 ring-inset ring-royal-400/40'
                    : 'text-slate-400 hover:text-slate-200'
                )}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setExplanationLanguage('ta')}
                className={cn(
                  'rounded-lg px-2.5 py-1 transition',
                  preferences.explanationLanguage === 'ta'
                    ? 'bg-royal-500/30 text-white ring-1 ring-inset ring-royal-400/40'
                    : 'text-slate-400 hover:text-slate-200'
                )}
              >
                தமிழ்
              </button>
            </div>

            {/* Online/Offline status */}
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold',
                isOnline
                  ? 'border-royal-400/30 bg-royal-500/15 text-royal-200'
                  : 'border-amber-400/35 bg-amber-500/15 text-amber-300'
              )}
              title={isOnline ? 'Connected — analysis still runs 100% locally' : 'Offline mode — full local detection active'}
            >
              {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{isOnline ? 'ONLINE' : 'OFFLINE'}</span>
            </span>

            <NavLink
              to="/scanner"
              className="hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-[#A855F7] to-[#7C3AED] px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_0_20px_-4px_rgba(168,85,247,0.7)] transition hover:brightness-110 sm:inline-flex"
            >
              + New Scan
            </NavLink>
          </div>
        </header>

        {/* Main page content */}
        <main className="dark-surface-fix mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-white/[0.06] bg-[#0A0812]/80 px-4 py-3 text-center text-[11px] text-slate-500 sm:px-6">
          Kadan Kavalan (கடன் காவலன்) · HACKDAY 2.0 (FIN07) · On-device processing only. Demonstration datasets are labeled{' '}
          <strong className="font-semibold text-royal-300">SYNTHETIC</strong>. Risk scores are advisory indicators, not legal proof of fraud.
        </footer>
      </div>
    </div>
  );
}
