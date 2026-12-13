import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { RequireAuth } from './components/auth/RequireAuth';
import { AuthTransitionShell } from './components/auth/AuthTransitionShell';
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
      {/* Public Homepage & Auth */}
      <Route path="/" element={<HomePage />} />
      <Route element={<AuthTransitionShell />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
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
          <RequireAuth>
            <AuthPlaceholderPage
              title="Name your workspace"
              subtitle="Step 1 of 4 · Workspace onboarding"
              linkLabel="Skip setup"
              linkTo="/overview"
            />
          </RequireAuth>
        }
      />

      {/* Protected Application Workspace */}
      <Route path="/overview" element={<RequireAuth><OverviewPage /></RequireAuth>} />
      <Route path="/campaigns" element={<RequireAuth><CampaignsPage /></RequireAuth>} />
      <Route path="/campaigns/:id" element={<RequireAuth><CampaignDetailPage /></RequireAuth>} />
      <Route path="/analytics" element={<RequireAuth><AnalyticsPage /></RequireAuth>} />
      <Route path="/creative-intelligence" element={<RequireAuth><CreativeIntelligencePage /></RequireAuth>} />
      <Route path="/experiments" element={<RequireAuth><ExperimentsPage /></RequireAuth>} />
      <Route path="/budget-optimizer" element={<RequireAuth><BudgetOptimizerPage /></RequireAuth>} />
      <Route path="/recommendations" element={<RequireAuth><RecommendationsPage /></RequireAuth>} />
      <Route path="/reports" element={<RequireAuth><ReportsPage /></RequireAuth>} />
      <Route path="/integrations" element={<RequireAuth><IntegrationsPage /></RequireAuth>} />
      <Route path="/agent" element={<RequireAuth><AgentPage /></RequireAuth>} />
      <Route path="/evaluation" element={<RequireAuth><EvaluationPage /></RequireAuth>} />
      <Route path="/datasets" element={<RequireAuth><DatasetsPage /></RequireAuth>} />

      {/* Settings & Design System */}
      <Route
        path="/settings"
        element={
          <RequireAuth>
            <StagePlaceholderPage
              title="Settings"
              subtitle="Workspace configuration, team access and analysis preferences."
              stageNote="Application shell is active. Full Settings sections will be implemented in Stage 4."
            />
          </RequireAuth>
        }
      />
      <Route
        path="/design-system"
        element={
          <RequireAuth>
            <StagePlaceholderPage
              title="Design system"
              subtitle="Tokens and components that every screen in CampaignPilot AI is built from."
            />
          </RequireAuth>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
