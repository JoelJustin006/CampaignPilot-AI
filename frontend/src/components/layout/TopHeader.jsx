import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Calendar,
  Bell,
  Moon,
  Sun,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Check,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useShell, DATE_WINDOWS } from '../../context/ShellContext';
import { useAuth } from '../../context/AuthContext';
import { Breadcrumb } from './Breadcrumb';

const SAMPLE_NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Budget recommendation ready',
    body: 'Shift $4,200 from LinkedIn ABM to Retargeting — 91% confidence.',
    time: '12 min ago',
  },
  {
    id: 'n2',
    title: 'Experiment reached significance',
    body: '“Headline CTA” completed with 99% confidence.',
    time: '5 hrs ago',
  },
  {
    id: 'n3',
    title: 'Snowflake credentials expiring',
    body: 'The warehouse connection expires in 3 days.',
    time: 'Yesterday',
  },
];

export function TopHeader({ breadcrumbs = [] }) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { setMobileNavOpen, setSearchOpen, dateWindow, setDateWindow } = useShell();
  const { user, logout } = useAuth();
  const initials = user?.full_name
    ? user.full_name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'PR';

  const [openMenu, setOpenMenu] = useState(null);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header
      ref={menuRef}
      className="sticky top-0 z-30 flex h-[56.8px] shrink-0 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur-sm lg:px-6"
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open navigation"
          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Breadcrumb items={breadcrumbs} />
      </div>

      <div className="flex items-center gap-2">
        {/* Search trigger */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Search campaigns, ads"
          className="flex h-9 items-center justify-between gap-3 rounded-full border border-input bg-background px-3 text-[12.5px] text-muted-foreground transition-colors hover:border-ring/50 hover:text-foreground sm:w-56 md:w-64"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden truncate sm:inline">Search campaigns, ads…</span>
          </span>
          <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-block">
            ⌘K
          </kbd>
        </button>

        {/* Date range selector */}
        <div className="relative hidden sm:block">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'date' ? null : 'date')}
            className="flex h-9 items-center gap-2 rounded-full border border-input bg-card px-3 text-[12.5px] font-medium text-foreground transition-colors hover:bg-muted/60"
          >
            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="whitespace-nowrap">{dateWindow}</span>
          </button>

          {openMenu === 'date' && (
            <div className="absolute right-0 mt-1.5 w-44 rounded-lg border border-border bg-popover p-1 shadow-pop">
              <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Reporting Window
              </div>
              {DATE_WINDOWS.map((win) => (
                <button
                  key={win}
                  type="button"
                  onClick={() => {
                    setDateWindow(win);
                    setOpenMenu(null);
                  }}
                  className="flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-[12.5px] text-foreground hover:bg-muted"
                >
                  <span>{win}</span>
                  {dateWindow === win && <Check className="h-3.5 w-3.5 text-primary" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => setOpenMenu(openMenu === 'notif' ? null : 'notif')}
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />
          </button>

          {openMenu === 'notif' && (
            <div className="absolute right-0 mt-1.5 w-80 rounded-lg border border-border bg-popover p-3 shadow-pop">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <span className="font-heading text-[13.5px] font-semibold text-foreground">
                  Notifications
                </span>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">
                  3 new
                </span>
              </div>
              <div className="divide-y divide-border">
                {SAMPLE_NOTIFICATIONS.map((n) => (
                  <div key={n.id} className="py-2.5">
                    <div className="text-[12.5px] font-medium text-foreground">{n.title}</div>
                    <div className="mt-0.5 text-[12px] text-muted-foreground">{n.body}</div>
                    <div className="mt-1 text-[11px] text-muted-foreground/80">{n.time}</div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  navigate('/settings');
                }}
                className="mt-1 w-full rounded-md border border-border py-1.5 text-center text-[12px] font-medium text-foreground hover:bg-muted"
              >
                Notification preferences
              </button>
            </div>
          )}
        </div>

        {/* Theme toggle */}
        <button
          type="button"
          aria-label="Toggle theme"
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Profile menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'profile' ? null : 'profile')}
            className="flex items-center gap-1 rounded-full py-0.5 pl-0.5 pr-1.5 transition-colors hover:bg-muted"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-secondary-foreground">
              {initials}
            </span>
            <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
          </button>

          {openMenu === 'profile' && (
            <div className="absolute right-0 mt-1.5 w-52 rounded-lg border border-border bg-popover p-1.5 shadow-pop">
              <div className="border-b border-border px-2.5 py-2">
                <div className="truncate text-[12.5px] font-semibold text-foreground">{user?.full_name || 'Account'}</div>
                <div className="truncate text-[11px] text-muted-foreground">{user?.email || ''}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  navigate('/settings');
                }}
                className="mt-1 flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-[12.5px] text-foreground hover:bg-muted"
              >
                <User className="h-3.5 w-3.5 text-muted-foreground" />
                Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  navigate('/settings');
                }}
                className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-[12.5px] text-foreground hover:bg-muted"
              >
                <Settings className="h-3.5 w-3.5 text-muted-foreground" />
                Workspace settings
              </button>
              <div className="my-1 border-t border-border" />
              <button
                type="button"
                onClick={async () => {
                  setOpenMenu(null);
                  await logout();
                  navigate('/login');
                }}
                className="flex w-full items-center gap-2 rounded-sm px-2.5 py-1.5 text-[12.5px] text-destructive hover:bg-muted"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
