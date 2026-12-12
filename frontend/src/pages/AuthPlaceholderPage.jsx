import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export function AuthPlaceholderPage({ title, subtitle, linkLabel, linkTo }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-sm">
          <Sparkles className="h-5 w-5" />
        </div>
        <h1 className="font-heading text-[24px] font-bold tracking-[-0.03em] text-foreground">
          {title}
        </h1>
        <p className="mt-1 text-[13.5px] text-muted-foreground">{subtitle}</p>
      </div>

      <div className="w-full max-w-[400px] rounded-lg border border-border bg-card p-6 shadow-card text-center">
        <p className="text-[13px] text-muted-foreground">
          Stage 2 route placeholder. Full authentication and onboarding flows will be implemented in Stage 4.
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          {linkTo && (
            <Link
              to={linkTo}
              className="rounded-md border border-border px-3.5 py-2 text-[13px] font-medium text-foreground hover:bg-muted"
            >
              {linkLabel}
            </Link>
          )}
          <Link
            to="/"
            className="rounded-md bg-primary px-3.5 py-2 text-[13px] font-medium text-primary-foreground hover:opacity-95"
          >
            Open App Shell
          </Link>
        </div>
      </div>
    </div>
  );
}
