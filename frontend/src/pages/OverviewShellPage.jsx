import { AppShell } from '../components/layout/AppShell';
import { PageContainer } from '../components/layout/PageContainer';
import { KpiCard } from '../components/ui/KpiCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useShell } from '../context/ShellContext';

export function OverviewShellPage() {
  const { backendStatus } = useShell();

  return (
    <AppShell breadcrumbs={[{ label: 'Overview' }]}>
      <PageContainer
        title="Overview"
        subtitle="Stage 2 application shell & design-system foundation. Full dashboard metrics and charts will be implemented in Stage 3."
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge
              status={
                backendStatus.checking
                  ? 'Learning'
                  : backendStatus.connected
                  ? 'Connected'
                  : 'Action required'
              }
            />
            <span className="text-[12px] text-muted-foreground">
              {backendStatus.checking
                ? 'Checking Flask API…'
                : backendStatus.connected
                ? 'Flask /api/health OK'
                : `Backend offline (${backendStatus.error || 'unreachable'})`}
            </span>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Shell Status"
            value="Ready"
            subtitle="264px sidebar · 56.8px header"
            delta="Stage 2"
          />
          <KpiCard
            title="Design Tokens"
            value="Inter Tight"
            subtitle="Light & dark HSL variables"
          />
          <KpiCard
            title="Routes Registered"
            value="16"
            subtitle="All Stage 1 audited paths"
          />
          <KpiCard
            title="Backend Health"
            value={backendStatus.connected ? 'OK' : backendStatus.checking ? '…' : 'Offline'}
            subtitle="GET /api/health via Vite proxy"
          />
        </div>
      </PageContainer>
    </AppShell>
  );
}
