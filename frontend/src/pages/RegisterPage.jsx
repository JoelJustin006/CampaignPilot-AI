import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { useAuthTransition } from '../components/auth/AuthTransitionShell';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const { switchAuthMode, revealDelayMs } = useAuthTransition();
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

  const handleSwitchToLogin = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    switchAuthMode('/login');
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
            CREATE ACCOUNT
          </div>
          <h1
            className="mt-2 text-[28px] font-semibold tracking-[-0.03em] text-[#f4f2ff]"
            style={{ '--i': 1 }}
          >
            Start with{' '}
            <span
              className="font-normal italic text-[#b9beff]"
              style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
            >
              CampaignPilot.
            </span>
          </h1>
          <p
            className="mt-1.5 text-[13.5px] text-[rgba(236,232,255,0.68)]"
            style={{ '--i': 2 }}
          >
            Create your workspace account to orchestrate and evaluate campaigns.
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

          <p className="mt-6 text-center text-[13px] text-[rgba(236,232,255,0.68)]" style={{ '--i': 4 }}>
            Already have an account?{' '}
            <Link
              to="/login"
              onClick={handleSwitchToLogin}
              className="font-medium text-[#8d94ff] hover:text-[#c4b2ff]"
            >
              Sign in
            </Link>
          </p>
    </div>
  );
}
