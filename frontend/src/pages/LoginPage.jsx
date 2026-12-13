import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { useAuthTransition } from '../components/auth/AuthTransitionShell';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { switchAuthMode, revealDelayMs } = useAuthTransition();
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

  const handleSwitchToRegister = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    switchAuthMode('/register');
  };

  return (
    <div
      className="verso-pane--reveal"
      style={{ '--verso-stagger-base': `${revealDelayMs}ms` }}
    >
          <div
            className="text-[11px] uppercase tracking-[0.12em] text-[#8d94ff]"
            style={{ fontFamily: "'Fira Code', monospace", '--i': 0 }}
          >
            WORKSPACE ACCESS
          </div>
          <h1
            className="mt-2 text-[28px] font-semibold tracking-[-0.03em] text-[#f4f2ff]"
            style={{ '--i': 1 }}
          >
            Welcome{' '}
            <span
              className="font-normal italic text-[#b9beff]"
              style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
            >
              back.
            </span>
          </h1>
          <p
            className="mt-1.5 text-[13.5px] text-[rgba(236,232,255,0.68)]"
            style={{ '--i': 2 }}
          >
            Sign in to access your campaign operations, evaluations, and analytics.
          </p>

          {error && (
            <div
              role="alert"
              style={{ '--i': 2 }}
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-3 text-[13px] text-rose-100"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" style={{ '--i': 3 }} noValidate>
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

          <p className="mt-6 text-center text-[13px] text-[rgba(236,232,255,0.68)]" style={{ '--i': 4 }}>
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              onClick={handleSwitchToRegister}
              className="font-medium text-[#8d94ff] hover:text-[#c4b2ff]"
            >
              Create one
            </Link>
          </p>
    </div>
  );
}
