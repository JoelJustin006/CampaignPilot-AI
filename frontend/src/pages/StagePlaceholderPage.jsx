import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { EmptyState } from '../components/ui/EmptyState';
import { Layers } from 'lucide-react';

export function StagePlaceholderPage({ title, subtitle, breadcrumbLabel, stageNote }) {
  return (
    <AppShell breadcrumbs={[{ label: breadcrumbLabel || title }]}>
      <PageContainer title={title} subtitle={subtitle}>
        <EmptyState
          icon={Layers}
          title={`${title} — Stage 2 Route Shell`}
          description={
            stageNote ||
            'Application shell, routing, and design tokens are active. Full page implementation is scheduled for Stage 3/4.'
          }
        />
      </PageContainer>
    </AppShell>
  );
}
