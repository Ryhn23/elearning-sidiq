import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { cn } from '@/lib/utils';

interface AppShellProps {
  children: React.ReactNode;
}

/**
 * Kerangka tata letak terpadu persis standar SIDIQ ERP:
 * - Background utama bg-background
 * - Sidebar collapsible desktop (w-20 / w-64) + mobile drawer
 * - Header fixed h-16 sejajar dengan lebar sidebar
 * - Main content area p-4 md:p-8 pt-20 md:pt-24
 */
export function AppShell({ children }: AppShellProps) {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('elearning_sidebar_collapsed');
      if (saved !== null) return saved === 'true';
      return typeof window !== 'undefined' ? window.innerWidth < 1024 : false;
    } catch {
      return false;
    }
  });

  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleSidebar = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('elearning_sidebar_collapsed', String(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar
        isCollapsed={isCollapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div
        className={cn(
          'transition-all duration-300',
          isCollapsed ? 'pl-0 lg:pl-20' : 'pl-0 lg:pl-64',
        )}
      >
        <Header
          isSidebarCollapsed={isCollapsed}
          toggleSidebar={toggleSidebar}
          openMobileSidebar={() => setMobileOpen(true)}
        />

        <main className="p-4 md:p-8 pt-20 md:pt-24 max-w-[100vw] overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppShell;
