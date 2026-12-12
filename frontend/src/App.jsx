import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { OverviewShellPage } from './pages/OverviewShellPage';
import { StagePlaceholderPage } from './pages/StagePlaceholderPage';
import { AuthPlaceholderPage } from './pages/AuthPlaceholderPage';

function CampaignDetailPlaceholder() {
  const { id } = useParams();
  return (
    <StagePlaceholderPage
      title={`Campaign ${id}`}
      subtitle="Campaign detail view with 7 sub-tabs (Stage 3)."
      breadcrumbLabel="Campaign Detail"
    />
  );
}

export default function App() {
  return (
    <Routes>
      {/* Auth & Onboarding */}
      <Route
        path="/login"
        element={
          <AuthPlaceholderPage
            title="Welcome back"
            subtitle="Log in to your account"
            linkLabel="Create one"
            linkTo="/register"
          />
        }
      />
      <Route
        path="/register"
        element={
          <AuthPlaceholderPage
            title="Create your account"
            subtitle="Sign up to get started"
            linkLabel="Log in"
            linkTo="/login"
          />
        }
      />
      <Route
        path="/forgot-password"
        element={
          <AuthPlaceholderPage
            title="Reset password"
            subtitle="We'll send you a link to reset it"
            linkLabel="Back to log in"
            linkTo="/login"
          />
        }
      />
      <Route
        path="/onboarding"
        element={
          <AuthPlaceholderPage
            title="Name your workspace"
            subtitle="Step 1 of 4 · Workspace onboarding"
            linkLabel="Skip setup"
            linkTo="/"
          />
        }
      />

      {/* Main Application Routes */}
      <Route path="/" element={<OverviewShellPage />} />
      <Route
        path="/campaigns"
        element={
          <StagePlaceholderPage
            title="Campaigns"
            subtitle="Every campaign in one place, with spend, confirmed outcomes and cost per outcome side by side."
          />
        }
      />
      <Route path="/campaigns/:id" element={<CampaignDetailPlaceholder />} />
      <Route
        path="/analytics"
        element={
          <StagePlaceholderPage
            title="Analytics"
            subtitle="A working view of spend, confirmed outcomes and efficiency across platforms, placements and variants."
          />
        }
      />
      <Route
        path="/creative-intelligence"
        element={
          <StagePlaceholderPage
            title="Creative Intelligence"
            subtitle="What each ad actually looks like, what it says, and where it can be improved."
          />
        }
      />
      <Route
        path="/experiments"
        element={
          <StagePlaceholderPage
            title="A/B Experiments"
            subtitle="Every test with its control, treatment, reporting window and guardrails."
          />
        }
      />
      <Route
        path="/budget-optimizer"
        element={
          <StagePlaceholderPage
            title="Budget Optimizer"
            subtitle="An evidence-weighted allocation for the next review cycle."
          />
        }
      />
      <Route
        path="/recommendations"
        element={
          <StagePlaceholderPage
            title="AI Recommendations"
            subtitle="Each recommendation carries the evidence behind it, an expected impact and a confidence score."
          />
        }
      />
      <Route
        path="/reports"
        element={
          <StagePlaceholderPage
            title="Reports"
            subtitle="Saved views you can preview, filter and export."
          />
        }
      />
      <Route
        path="/integrations"
        element={
          <StagePlaceholderPage
            title="Integrations"
            subtitle="Where CampaignPilot reads spend, revenue and outcome data from."
          />
        }
      />
      <Route
        path="/settings"
        element={
          <StagePlaceholderPage
            title="Settings"
            subtitle="Workspace configuration, team access and analysis preferences."
            stageNote="Application shell is active. Full Settings sections will be implemented in Stage 4."
          />
        }
      />
      <Route
        path="/design-system"
        element={
          <StagePlaceholderPage
            title="Design system"
            subtitle="Tokens and components that every screen in CampaignPilot AI is built from."
          />
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
