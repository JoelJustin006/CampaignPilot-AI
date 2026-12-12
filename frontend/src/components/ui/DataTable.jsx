import { ArrowDown, ArrowUp } from 'lucide-react';
import { EmptyState } from './EmptyState';

export function DataTable({
  columns,
  data,
  sortKey,
  sortDir = 'desc',
  onSort,
  onRowClick,
  emptyTitle = 'No rows found',
  emptyDescription = 'Adjust your filters to see matching records.',
}) {
  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border">
            {columns.map((col) => {
              const sortable = Boolean(col.sortable && onSort);
              const isSorted = sortKey === col.key;
              return (
                <th
                  key={col.key}
                  onClick={sortable ? () => onSort(col.key) : undefined}
                  className={`py-2.5 px-3 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground whitespace-nowrap ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  } ${sortable ? 'cursor-pointer select-none hover:text-foreground' : ''}`}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    {isSorted &&
                      (sortDir === 'asc' ? (
                        <ArrowUp className="h-3 w-3" />
                      ) : (
                        <ArrowDown className="h-3 w-3" />
                      ))}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {data.map((row, idx) => (
            <tr
              key={row.id ?? idx}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`transition-colors ${
                onRowClick ? 'cursor-pointer hover:bg-muted/50' : ''
              }`}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`py-3 px-3 text-[13px] text-foreground ${
                    col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                  }`}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
