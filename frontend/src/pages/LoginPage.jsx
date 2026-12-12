import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, Sparkles } from 'lucide-react';
import { FloatingOrbCanvas } from '../components/landing/FloatingOrbCanvas';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from?.pathname || '/overview';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: trimmedEmail, password });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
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
        <div className="w-full rounded-3xl border border-[rgba(196,178,255,0.2)] bg-gradient-to-b from-[rgba(28,20,76,0.82)] to-[rgba(13,8,48,0.92)] p-7 shadow-[0_28px_80px_rgba(4,2,18,0.75)] backdrop-blur-2xl sm:p-8">
          <div
            className="text-[11px] uppercase tracking-[0.12em] text-[#8d94ff]"
            style={{ fontFamily: "'Fira Code', monospace" }}
          >
            WORKSPACE ACCESS
          </div>
          <h1 className="mt-2 text-[28px] font-semibold tracking-[-0.03em] text-[#f4f2ff]">
            Welcome{' '}
            <span
              className="font-normal italic text-[#b9beff]"
              style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
            >
              back.
            </span>
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[rgba(236,232,255,0.68)]">
            Sign in to access your campaign operations, evaluations, and analytics.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-3 text-[13px] text-rose-100"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-[12px] font-medium text-[rgba(236,232,255,0.82)]"
              >
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgba(196,178,255,0.55)]" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-[rgba(196,178,255,0.2)] bg-[rgba(10,6,36,0.72)] py-2.5 pl-10 pr-3.5 text-[14px] text-[#f4f2ff] placeholder:text-[rgba(236,232,255,0.35)] focus:border-[#8d94ff] focus:outline-none focus:ring-2 focus:ring-[#6f78ff]/35"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-[12px] font-medium text-[rgba(236,232,255,0.82)]"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-[12px] text-[#8d94ff] hover:text-[#c4b2ff]"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgba(196,178,255,0.55)]" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[rgba(196,178,255,0.2)] bg-[rgba(10,6,36,0.72)] py-2.5 pl-10 pr-10 text-[14px] text-[#f4f2ff] placeholder:text-[rgba(236,232,255,0.35)] focus:border-[#8d94ff] focus:outline-none focus:ring-2 focus:ring-[#6f78ff]/35"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[rgba(236,232,255,0.55)] hover:text-[#f4f2ff]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#6f78ff] px-4 py-2.5 text-[14px] font-medium text-white shadow-[0_0_24px_rgba(111,120,255,0.4)] transition-all hover:bg-[#8d94ff] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-[13px] text-[rgba(236,232,255,0.68)]">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-medium text-[#8d94ff] hover:text-[#c4b2ff]">
              Create one
            </Link>
          </p>
        </div>
      </main>

      <footer className="relative z-10 py-4 text-center text-[12px] text-[rgba(236,232,255,0.45)]">
        CampaignPilot AI
      </footer>
    </div>
  );
}
