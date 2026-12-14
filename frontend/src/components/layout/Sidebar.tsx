import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useSidiqBranding } from '@/hooks/useSidiqBranding';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/ScrollArea';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Award,
  UserCog,
  BarChart3,
  PlusCircle,
  Tags,
  X,
  GraduationCap,
} from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

function navItemsForRole(role: string): NavItem[] {
  switch (role) {
    case 'student':
      return [
        { to: '/student', label: 'Dasbor', icon: LayoutDashboard, end: true },
        { to: '/student/courses', label: 'Kursus Saya', icon: ClipboardList },
        { to: '/student/grades', label: 'Nilai', icon: Award },
        { to: '/student/certificates', label: 'Sertifikat', icon: GraduationCap },
        { to: '/courses', label: 'Katalog', icon: BookOpen },
      ];
    case 'teacher':
      return [
        { to: '/teacher', label: 'Dasbor', icon: LayoutDashboard, end: true },
        { to: '/teacher/courses', label: 'Kursus Saya', icon: BookOpen },
        { to: '/teacher/courses/new', label: 'Buat Kursus', icon: PlusCircle },
        { to: '/courses', label: 'Katalog', icon: BookOpen },
      ];
    case 'admin':
      return [
        { to: '/admin', label: 'Dasbor', icon: LayoutDashboard, end: true },
        { to: '/admin/users', label: 'Pengguna', icon: UserCog },
        { to: '/admin/courses', label: 'Kursus', icon: BookOpen },
        { to: '/admin/categories', label: 'Kategori', icon: Tags },
        { to: '/admin/analytics', label: 'Analitik', icon: BarChart3 },
        { to: '/courses', label: 'Katalog', icon: BookOpen },
      ];
    default:
      return [{ to: '/courses', label: 'Katalog', icon: BookOpen }];
  }
}

interface SidebarProps {
  isCollapsed?: boolean;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  open?: boolean;
  onClose?: () => void;
}

export function Sidebar({
  isCollapsed = false,
  mobileOpen,
  onCloseMobile,
  open,
  onClose,
}: SidebarProps) {
  const isMobileOpen = mobileOpen ?? open ?? false;
  const handleClose = onCloseMobile ?? onClose;
  const user = useAuthStore((s) => s.user);
  const { pesantrenName } = useSidiqBranding();
  const items = navItemsForRole(user?.role ?? '');

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm transition-all duration-300 lg:hidden"
          onClick={handleClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-40 flex h-screen flex-col border-r bg-card transition-all duration-300 ease-in-out',
          isMobileOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0',
          isCollapsed ? 'lg:w-20' : 'lg:w-64',
        )}
      >
        {/* Brand Header (persis SIDIQ) */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b px-4">
          <Link
            to="/dashboard"
            className={cn(
              'flex items-center font-bold text-primary w-full overflow-hidden',
              isCollapsed && !isMobileOpen ? 'justify-center' : 'gap-3',
            )}
          >
            <img
              src="/logo.png"
              alt="Sidiq Logo"
              className="h-8 w-8 shrink-0 object-contain drop-shadow-sm"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            {(!isCollapsed || isMobileOpen) && (
              <div className="flex flex-col text-left truncate">
                <span className="text-xl leading-none">Sidiq</span>
                <span className="text-[0.65rem] text-muted-foreground truncate font-medium mt-1 leading-none">
                  {pesantrenName}
                </span>
              </div>
            )}
          </Link>

          <button
            onClick={handleClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground lg:hidden"
            aria-label="Tutup Menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <ScrollArea className="flex-1 py-4">
          <nav className="grid gap-1 px-3">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={handleClose}
                  title={isCollapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground',
                      isCollapsed && !isMobileOpen && 'justify-center',
                    )
                  }
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {(!isCollapsed || isMobileOpen) && (
                    <span className="truncate">{item.label}</span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </ScrollArea>
      </aside>
    </>
  );
}

export default Sidebar;
