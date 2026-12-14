import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Moon,
  Sun,
  User,
  Search,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from './ThemeProvider';
import { Button } from '@/components/ui/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { NotificationBell } from './NotificationBell';
import { cn } from '@/lib/utils';

interface HeaderProps {
  isSidebarCollapsed?: boolean;
  toggleSidebar: () => void;
  openMobileSidebar: () => void;
}

export function Header({
  isSidebarCollapsed = false,
  toggleSidebar,
  openMobileSidebar,
}: HeaderProps) {
  const { setTheme, isDark } = useTheme();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const roleLabel =
    user?.role === 'admin'
      ? 'Administrator'
      : user?.role === 'teacher'
        ? 'Guru'
        : 'Santri';

  const initials = user?.name ? user.name.substring(0, 2).toUpperCase() : 'U';

  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-30 flex h-16 items-center justify-between border-b bg-background/95 backdrop-blur px-4 transition-all duration-300 left-0',
        isSidebarCollapsed ? 'lg:left-20' : 'lg:left-64',
      )}
    >
      <div className="flex items-center gap-4 flex-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            if (window.innerWidth < 1024) {
              openMobileSidebar();
            } else {
              toggleSidebar();
            }
          }}
          aria-label="Toggle Sidebar"
        >
          <Menu className="h-5 w-5 text-muted-foreground" />
        </Button>

        <form onSubmit={handleSearchSubmit} className="hidden md:flex relative w-96 max-w-md group">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kursus, materi..."
            className="flex h-9 w-full rounded-md border border-input bg-muted/50 pl-9 pr-12 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:bg-background focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
          <kbd className="pointer-events-none absolute right-2 top-2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex group-focus-within:hidden">
            <span className="text-xs">⌘</span>K
          </kbd>
        </form>
      </div>

      <div className="flex items-center gap-4">
        <NotificationBell />

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="text-muted-foreground"
          title={isDark ? 'Mode Terang' : 'Mode Gelap'}
          aria-label="Toggle Theme"
        >
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="relative h-9 w-9 rounded-full bg-primary/10 hover:bg-primary/20 p-0 overflow-hidden"
              aria-label="Menu Pengguna"
            >
              <span className="font-semibold text-primary">{initials}</span>
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user?.name ?? 'Pengguna'}</p>
                <p className="text-xs leading-none text-muted-foreground truncate">
                  {roleLabel} | {user?.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />

            <DropdownMenuItem onClick={() => navigate('/profile')} className="cursor-pointer">
              <User className="mr-2 h-4 w-4" />
              <span>Profil Saya</span>
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => {
                const sidiqUrl = import.meta.env.VITE_SIDIQ_URL || 'https://staging.sidiq.pages.dev';
                window.location.href = sidiqUrl;
              }}
              className="cursor-pointer"
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              <span>Kembali ke SIDIQ</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={logout}
              className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export default Header;
