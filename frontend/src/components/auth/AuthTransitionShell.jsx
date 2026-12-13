import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { FloatingOrbCanvas } from '../landing/FloatingOrbCanvas';
import '../../styles/verso-auth-transition.css';

const AuthTransitionContext = createContext({
  switchAuthMode: () => {},
  isSweeping: false,
  revealDelayMs: 60,
});

export function useAuthTransition() {
  return useContext(AuthTransitionContext);
}

const COVER_MS = 470;
const SWEEP_MS = 1050;

export function AuthTransitionShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sweepDirection, setSweepDirection] = useState(null);
  const [sweepKey, setSweepKey] = useState(0);
  const [revealDelayMs, setRevealDelayMs] = useState(60);
  const timersRef = useRef([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const switchAuthMode = useCallback(
    (targetPath) => {
      if (targetPath === location.pathname || sweepDirection) {
        return;
      }

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced) {
        setRevealDelayMs(0);
        navigate(targetPath);
        return;
      }

      clearTimers();
      const direction = targetPath === '/register' ? 'to-register' : 'to-login';
      setSweepDirection(direction);
      setSweepKey((k) => k + 1);
      setRevealDelayMs(90);

      const navTimer = window.setTimeout(() => {
        navigate(targetPath);
      }, COVER_MS);

      const endTimer = window.setTimeout(() => {
        setSweepDirection(null);
      }, SWEEP_MS);

      timersRef.current.push(navTimer, endTimer);
    },
    [clearTimers, location.pathname, navigate, sweepDirection]
  );

  return (
    <AuthTransitionContext.Provider
      value={{
        switchAuthMode,
        isSweeping: Boolean(sweepDirection),
        revealDelayMs,
      }}
    >
      <div
        className="relative flex min-h-screen flex-col justify-between overflow-hidden text-[#f4f2ff]"
        style={{
          backgroundColor: '#0d0830',
          fontFamily: "'Inter Tight', 'Inter', system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            background:
              'radial-gradient(60% 50% at 70% 15%, rgba(111, 120, 255, 0.22) 0%, rgba(13, 8, 48, 0) 70%), radial-gradient(50% 45% at 20% 80%, rgba(141, 148, 255, 0.14) 0%, rgba(13, 8, 48, 0) 70%), linear-gradient(180deg, #0d0830 0%, #080420 100%)',
          }}
        />
        <FloatingOrbCanvas />

        <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[rgba(196,178,255,0.28)] bg-gradient-to-br from-[#6f78ff] to-[#4f46e5]">
              <Sparkles className="h-4 w-4 text-white" />
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#f4f2ff]">
              CampaignPilot <span className="text-[#8d94ff]">AI</span>
            </span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(196,178,255,0.2)] bg-[rgba(255,255,255,0.04)] px-3.5 py-1.5 text-[12.5px] text-[rgba(236,232,255,0.8)] transition-colors hover:border-[rgba(196,178,255,0.4)] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </header>

        <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 items-center px-4 py-10">
          <div
            className={`verso-card w-full rounded-3xl border border-[rgba(196,178,255,0.2)] bg-gradient-to-b from-[rgba(28,20,76,0.82)] to-[rgba(13,8,48,0.92)] p-7 shadow-[0_28px_80px_rgba(4,2,18,0.75)] backdrop-blur-2xl sm:p-8 ${
              sweepDirection ? 'pointer-events-none' : ''
            }`}
          >
            {sweepDirection && (
              <div
                key={sweepKey}
                aria-hidden="true"
                className={`verso-band verso-band--${sweepDirection}`}
              />
            )}
            <Outlet />
          </div>
        </main>

        <footer className="relative z-10 py-4 text-center text-[12px] text-[rgba(236,232,255,0.45)]">
          CampaignPilot AI
        </footer>
      </div>
    </AuthTransitionContext.Provider>
  );
}
