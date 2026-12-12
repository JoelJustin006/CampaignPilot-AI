import { Routes, Route, Navigate } from 'react-router-dom';
import { OverviewPage } from './pages/OverviewPage';
import { CampaignsPage } from './pages/CampaignsPage';
import { CampaignDetailPage } from './pages/CampaignDetailPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CreativeIntelligencePage } from './pages/CreativeIntelligencePage';
import { ExperimentsPage } from './pages/ExperimentsPage';
import { BudgetOptimizerPage } from './pages/BudgetOptimizerPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { ReportsPage } from './pages/ReportsPage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { AgentPage } from './pages/AgentPage';
import { EvaluationPage } from './pages/EvaluationPage';
import { DatasetsPage } from './pages/DatasetsPage';
import { StagePlaceholderPage } from './pages/StagePlaceholderPage';
import { AuthPlaceholderPage } from './pages/AuthPlaceholderPage';

export default function App() {
  return (
    <Routes>
      {/* Auth & Onboarding (Stage 4) */}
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

      {/* Main Application Pages (Stage 3) */}
      <Route path="/" element={<OverviewPage />} />
      <Route path="/campaigns" element={<CampaignsPage />} />
      <Route path="/campaigns/:id" element={<CampaignDetailPage />} />
      <Route path="/analytics" element={<AnalyticsPage />} />
      <Route path="/creative-intelligence" element={<CreativeIntelligencePage />} />
      <Route path="/experiments" element={<ExperimentsPage />} />
      <Route path="/budget-optimizer" element={<BudgetOptimizerPage />} />
      <Route path="/recommendations" element={<RecommendationsPage />} />
      <Route path="/reports" element={<ReportsPage />} />
      <Route path="/integrations" element={<IntegrationsPage />} />
      <Route path="/agent" element={<AgentPage />} />
      <Route path="/evaluation" element={<EvaluationPage />} />
      <Route path="/datasets" element={<DatasetsPage />} />

      {/* Settings & Design System (Stage 4 / Reference) */}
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
