import { ReactNode } from 'react';
import { AppSidebar } from './AppSidebar';
import { MobileNavigation } from './MobileNavigation';
import { Header } from './Header';
import { SearchDialog } from '@/components/navigation/SearchDialog';

interface AppShellProps {
  children: ReactNode;
  fullWidth?: boolean;
}

export function AppShell({ children, fullWidth = false }: AppShellProps) {
  return (
    <div className="flex min-h-screen w-full bg-[#101116] text-[#F4F4F5]">
      <AppSidebar />
      <MobileNavigation />
      <SearchDialog />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main
          className={
            fullWidth
              ? 'flex-1 min-w-0'
              : 'mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8'
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
}
