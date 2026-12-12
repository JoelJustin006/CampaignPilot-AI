import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { CommandSearchModal } from './CommandSearchModal';

export function AppShell({ breadcrumbs = [], children }) {
  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader breadcrumbs={breadcrumbs} />
        <main className="flex-1 overflow-x-hidden">{children}</main>
      </div>
      <CommandSearchModal />
    </div>
  );
}
