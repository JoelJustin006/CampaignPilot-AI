import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  Megaphone,
  BarChart3,
  Sparkles,
  FlaskConical,
  Wallet,
  Lightbulb,
  FileText,
  Plug,
  Settings,
  HelpCircle,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  Check,
  X,
  Bot,
  ShieldCheck,
  Database,
} from 'lucide-react';
import { useShell, WORKSPACES } from '../../context/ShellContext';

export const NAV_GROUPS = [
  {
    label: 'MARKETING',
    items: [
      { to: '/overview', label: 'Overview', icon: LayoutGrid, end: true },
      { to: '/campaigns', label: 'Campaigns', icon: Megaphone },
      { to: '/analytics', label: 'Analytics', icon: BarChart3 },
      { to: '/creative-intelligence', label: 'Creative Intelligence', icon: Sparkles },
    ],
  },
  {
    label: 'OPTIMIZE',
    items: [
      { to: '/experiments', label: 'A/B Experiments', icon: FlaskConical },
      { to: '/budget-optimizer', label: 'Budget Optimizer', icon: Wallet },
      { to: '/recommendations', label: 'AI Recommendations', icon: Lightbulb, badge: 4 },
      { to: '/agent', label: 'Campaign Agent', icon: Bot },
      { to: '/evaluation', label: 'Evaluation Center', icon: ShieldCheck },
    ],
  },
  {
    label: 'WORKSPACE',
    items: [
      { to: '/datasets', label: 'Datasets', icon: Database },
      { to: '/reports', label: 'Reports', icon: FileText },
      { to: '/integrations', label: 'Integrations', icon: Plug },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

function SidebarContent({ collapsed, onCloseMobile }) {
  const navigate = useNavigate();
  const { workspace, setWorkspace, backendStatus } = useShell();
  const [wsOpen, setWsOpen] = useState(false);

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Brand header */}
      <div className="flex h-[57px] items-center justify-between px-4">
        <NavLink
          to="/overview"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 overflow-hidden"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div className="leading-tight">
              <div className="font-heading text-[14px] font-bold tracking-[-0.02em] text-foreground">
                CampaignPilot
              </div>
              <div className="text-[10.5px] font-medium text-muted-foreground">AI</div>
            </div>
          )}
        </NavLink>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-sm p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3" aria-label="Main navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <div className="mb-1.5 px-2.5 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-muted-foreground/80">
                {group.label}
              </div>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={onCloseMobile}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `group flex items-center justify-between rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                          isActive
                            ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                            : 'text-sidebar-foreground hover:bg-muted/70 hover:text-foreground'
                        }`
                      }
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </span>
                      {!collapsed && item.badge !== undefined && (
                        <span className="ml-2 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-secondary px-1.5 text-[11px] font-semibold text-secondary-foreground tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-sidebar-border p-3 space-y-2">
        <button
          type="button"
          onClick={() => {
            navigate('/design-system');
            onCloseMobile?.();
          }}
          title={collapsed ? 'Help & documentation' : undefined}
          className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-[12.5px] font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
        >
          <span className="flex items-center gap-2.5 truncate">
            <HelpCircle className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Help &amp; documentation</span>}
          </span>
          {!collapsed && (
            <span
              title={
                backendStatus.checking
                  ? 'Checking Flask API...'
                  : backendStatus.connected
                  ? 'Flask API connected'
                  : `Flask API offline: ${backendStatus.error || 'unreachable'}`
              }
              className={`h-2 w-2 rounded-full ${
                backendStatus.checking
                  ? 'bg-amber-400'
                  : backendStatus.connected
                  ? 'bg-emerald-500'
                  : 'bg-red-500'
              }`}
            />
          )}
        </button>

        {/* Workspace switcher */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setWsOpen((o) => !o)}
            className="flex w-full items-center justify-between rounded-md px-2 py-2 text-left transition-colors hover:bg-muted/70"
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-foreground">
                {workspace.initials}
              </span>
              {!collapsed && (
                <div className="truncate">
                  <div className="truncate text-[12.5px] font-semibold text-foreground">
                    {workspace.name}
                  </div>
                  <div className="truncate text-[11px] text-muted-foreground">
                    {workspace.plan}
                  </div>
                </div>
              )}
            </div>
            {!collapsed && <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
          </button>

          {wsOpen && !collapsed && (
            <div className="absolute bottom-full left-0 z-30 mb-1.5 w-full rounded-md border border-border bg-popover p-1 shadow-pop">
              {WORKSPACES.map((ws) => (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => {
                    setWorkspace(ws);
                    setWsOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-left text-[12.5px] hover:bg-muted"
                >
                  <div>
                    <div className="font-medium text-foreground">{ws.name}</div>
                    <div className="text-[11px] text-muted-foreground">{ws.plan}</div>
                  </div>
                  {workspace.id === ws.id && <Check className="h-3.5 w-3.5 text-primary" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* User profile footer */}
        <button
          type="button"
          onClick={() => {
            navigate('/settings');
            onCloseMobile?.();
          }}
          className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-muted/70"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-secondary-foreground">
            PR
          </span>
          {!collapsed && (
            <div className="truncate">
              <div className="truncate text-[12.5px] font-semibold text-foreground">
                Priya Raghavan
              </div>
              <div className="truncate text-[11px] text-muted-foreground">
                priya@northwind.co
              </div>
            </div>
          )}
        </button>
      </div>
    </div>
  );
}

export function Sidebar() {
  const { sidebarCollapsed, setSidebarCollapsed, mobileNavOpen, setMobileNavOpen } = useShell();

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`relative hidden shrink-0 border-r border-sidebar-border bg-sidebar transition-[width] duration-200 lg:block ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[264px]'
        }`}
      >
        <SidebarContent collapsed={sidebarCollapsed} />

        {/* Collapse toggle button on right edge */}
        <button
          type="button"
          onClick={() => setSidebarCollapsed((c) => !c)}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute -right-3 top-[66px] z-20 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-card transition-colors hover:text-foreground"
        >
          {sidebarCollapsed ? (
            <ChevronsRight className="h-3.5 w-3.5" />
          ) : (
            <ChevronsLeft className="h-3.5 w-3.5" />
          )}
        </button>
      </aside>

      {/* Mobile / Tablet drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 h-full w-[264px] border-r border-sidebar-border bg-sidebar shadow-pop">
            <SidebarContent collapsed={false} onCloseMobile={() => setMobileNavOpen(false)} />
          </aside>
        </div>
      )}
    </>
  );
}
