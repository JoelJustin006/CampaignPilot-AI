import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useShell } from '../../context/ShellContext';

export function Breadcrumb({ items = [] }) {
  const { workspace } = useShell();

  return (
    <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-[12.5px] sm:flex">
      <Link
        to="/overview"
        className="truncate max-w-[130px] text-muted-foreground transition-colors hover:text-foreground"
      >
        {workspace.name}
      </Link>
      {items.map((item, idx) => (
        <span key={item.label} className="flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
          {item.to && idx < items.length - 1 ? (
            <Link
              to={item.to}
              className="truncate max-w-[140px] text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ) : (
            <span className="truncate max-w-[180px] font-medium text-foreground">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
