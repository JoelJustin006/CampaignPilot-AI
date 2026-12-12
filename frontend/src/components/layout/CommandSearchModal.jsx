import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { ModalDialog } from '../ui/ModalDialog';
import { useShell } from '../../context/ShellContext';

const SEARCH_ITEMS = [
  { group: 'Pages', label: 'Overview', to: '/' },
  { group: 'Pages', label: 'Campaigns', to: '/campaigns' },
  { group: 'Pages', label: 'Analytics', to: '/analytics' },
  { group: 'Pages', label: 'Creative Intelligence', to: '/creative-intelligence' },
  { group: 'Pages', label: 'A/B Experiments', to: '/experiments' },
  { group: 'Pages', label: 'Budget Optimizer', to: '/budget-optimizer' },
  { group: 'Pages', label: 'AI Recommendations', to: '/recommendations' },
  { group: 'Pages', label: 'Reports', to: '/reports' },
  { group: 'Pages', label: 'Integrations', to: '/integrations' },
  { group: 'Pages', label: 'Settings', to: '/settings' },
  { group: 'Campaigns', label: 'Retargeting — Cart Recovery', meta: 'Meta', to: '/campaigns/cmp-101' },
  { group: 'Campaigns', label: 'Prospecting — Q4 Broad Reach', meta: 'Google', to: '/campaigns/cmp-102' },
  { group: 'Campaigns', label: 'Brand Search Defense', meta: 'Google', to: '/campaigns/cmp-103' },
  { group: 'Campaigns', label: 'LinkedIn — Enterprise ABM', meta: 'LinkedIn', to: '/campaigns/cmp-104' },
];

export function CommandSearchModal() {
  const navigate = useNavigate();
  const { searchOpen, setSearchOpen } = useShell();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCH_ITEMS;
    return SEARCH_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.meta && item.meta.toLowerCase().includes(q))
    );
  }, [query]);

  const groups = useMemo(() => {
    const map = new Map();
    for (const item of filtered) {
      if (!map.has(item.group)) map.set(item.group, []);
      map.get(item.group).push(item);
    }
    return Array.from(map.entries());
  }, [filtered]);

  function handleSelect(to) {
    setSearchOpen(false);
    setQuery('');
    navigate(to);
  }

  return (
    <ModalDialog open={searchOpen} onClose={() => setSearchOpen(false)} maxWidth="max-w-xl">
      <div className="flex items-center gap-2.5 border-b border-border pb-3">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search pages, campaigns, experiments, recommendations..."
          className="w-full bg-transparent text-[13.5px] text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
      </div>

      <div className="mt-3 max-h-80 space-y-4 overflow-y-auto">
        {groups.length === 0 ? (
          <div className="py-8 text-center text-[13px] text-muted-foreground">
            No matching results for “{query}”.
          </div>
        ) : (
          groups.map(([group, items]) => (
            <div key={group}>
              <div className="px-2 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                {group}
              </div>
              <div className="space-y-0.5">
                {items.map((item) => (
                  <button
                    key={`${item.group}-${item.label}`}
                    type="button"
                    onClick={() => handleSelect(item.to)}
                    className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-[13px] text-foreground transition-colors hover:bg-muted"
                  >
                    <span>{item.label}</span>
                    <span className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
                      {item.meta}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </ModalDialog>
  );
}
