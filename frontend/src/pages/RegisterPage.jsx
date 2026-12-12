import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { FloatingOrbCanvas } from '../components/landing/FloatingOrbCanvas';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/overview" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({ full_name: trimmedName, email: trimmedEmail, password });
      navigate('/overview', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to create account. Please try again.');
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
            CREATE ACCOUNT
          </div>
          <h1 className="mt-2 text-[28px] font-semibold tracking-[-0.03em] text-[#f4f2ff]">
            Start with{' '}
            <span
              className="font-normal italic text-[#b9beff]"
              style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
            >
              CampaignPilot.
            </span>
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[rgba(236,232,255,0.68)]">
            Create your workspace account to orchestrate and evaluate campaigns.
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
                htmlFor="register-name"
                className="block text-[12px] font-medium text-[rgba(236,232,255,0.82)]"
              >
                Full name
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgba(196,178,255,0.55)]" />
                <input
                  id="register-name"
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full rounded-xl border border-[rgba(196,178,255,0.2)] bg-[rgba(10,6,36,0.72)] py-2.5 pl-10 pr-3.5 text-[14px] text-[#f4f2ff] placeholder:text-[rgba(236,232,255,0.35)] focus:border-[#8d94ff] focus:outline-none focus:ring-2 focus:ring-[#6f78ff]/35"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-[12px] font-medium text-[rgba(236,232,255,0.82)]"
              >
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgba(196,178,255,0.55)]" />
                <input
                  id="register-email"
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
              <label
                htmlFor="register-password"
                className="block text-[12px] font-medium text-[rgba(236,232,255,0.82)]"
              >
                Password (min. 8 characters)
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgba(196,178,255,0.55)]" />
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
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

            <div>
              <label
                htmlFor="register-confirm-password"
                className="block text-[12px] font-medium text-[rgba(236,232,255,0.82)]"
              >
                Confirm password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgba(196,178,255,0.55)]" />
                <input
                  id="register-confirm-password"
                  name="confirm_password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full rounded-xl border border-[rgba(196,178,255,0.2)] bg-[rgba(10,6,36,0.72)] py-2.5 pl-10 pr-3.5 text-[14px] text-[#f4f2ff] placeholder:text-[rgba(236,232,255,0.35)] focus:border-[#8d94ff] focus:outline-none focus:ring-2 focus:ring-[#6f78ff]/35"
                />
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
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-[13px] text-[rgba(236,232,255,0.68)]">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-[#8d94ff] hover:text-[#c4b2ff]">
              Sign in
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
