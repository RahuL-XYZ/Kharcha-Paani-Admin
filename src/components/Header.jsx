import { Link, useLocation } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { ChevronDown, ChevronRight, LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, Settings, Sun, User } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../features/auth/useAuth';
import { useTheme } from '../context/useTheme';
import Button from './ui/Button';

const sections = {
  dashboard: ['Dashboard'],
  users: ['Users', 'User details'],
  groups: ['Groups', 'Group details'],
  expenses: ['Expenses', 'Expense details'],
  settings: ['Settings'],
};
const menuItemClass = 'flex min-h-10 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground';

export default function Header({ collapsed, onToggleSidebar }) {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [, section, detail] = pathname.split('/');
  const [sectionLabel, detailLabel] = sections[section] ?? ['Dashboard'];
  const name = user?.displayName || user?.email || 'Preview';
  const SidebarIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const ThemeIcon = isDark ? Sun : Moon;

  async function signOut() {
    try {
      await logout();
    } catch {
      toast.error('Sign-out failed. Try again.');
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-[var(--header-height)] items-center justify-between gap-2 border-b border-border bg-card px-3 sm:px-5 lg:px-7">
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
        <Dialog.Trigger asChild>
          <Button iconOnly variant="quiet" className="md:hidden" aria-label="Open navigation"><Menu size={20} aria-hidden="true" /></Button>
        </Dialog.Trigger>
        <Button
          iconOnly variant="quiet" className="hidden lg:inline-flex"
          onClick={onToggleSidebar} aria-controls="desktop-sidebar" aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <SidebarIcon size={19} aria-hidden="true" />
        </Button>
        <span className="hidden h-5 border-l border-border lg:block" aria-hidden="true" />
        <nav aria-label="Breadcrumb" className="min-w-0 text-sm text-muted-foreground">
          <ol className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <li className="hidden md:block"><Link to="/dashboard" className="inline-flex min-h-11 items-center rounded-sm hover:text-foreground">Workspace</Link></li>
            <li aria-hidden="true" className="hidden md:block"><ChevronRight size={13} /></li>
            {detail && detailLabel ? (
              <>
                <li><Link to={'/' + section} className="inline-flex min-h-11 items-center rounded-sm font-medium hover:text-foreground">{sectionLabel}</Link></li>
                <li aria-hidden="true"><ChevronRight size={14} /></li>
                <li aria-current="page" className="truncate font-semibold text-foreground">{detailLabel}</li>
              </>
            ) : <li aria-current="page" className="truncate font-semibold text-foreground">{sectionLabel}</li>}
          </ol>
        </nav>
      </div>
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
        <Button iconOnly variant="quiet" className="border-border bg-sidebar" onClick={toggleTheme} aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}>
          <ThemeIcon size={18} aria-hidden="true" />
        </Button>
        <span className="mx-0.5 h-6 border-l border-border" aria-hidden="true" />
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Button variant="quiet" className="gap-2 px-1.5 sm:px-2" aria-label="Open account menu">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-accent-foreground/15 bg-accent text-xs font-semibold text-accent-foreground">
                {user ? name.charAt(0).toUpperCase() : <User size={15} aria-hidden="true" />}
              </span>
              <span className="hidden max-w-36 text-left xl:block"><span className="block truncate text-[13px] text-foreground">{name}</span><span className="block text-[11px] font-medium text-muted-foreground">{user ? 'Administrator' : 'Local preview'}</span></span>
              <ChevronDown size={14} aria-hidden="true" />
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" sideOffset={9} collisionPadding={12} className="floating-panel z-[80] w-60 max-w-[calc(100vw-24px)] rounded-xl border border-border bg-popover p-1.5 shadow-overlay">
              <DropdownMenu.Label className="px-2.5 py-2">
                <p className="wrap-break-word text-sm font-semibold">{name}</p>
                {user?.email && user.email !== name && <p className="wrap-break-word text-xs text-muted-foreground">{user.email}</p>}
                {user && <p className="text-xs text-muted-foreground">Administrator</p>}
              </DropdownMenu.Label>
              <DropdownMenu.Separator className="my-1 border-t border-border" />
              <DropdownMenu.Item asChild className={menuItemClass}><Link to="/settings"><Settings size={16} aria-hidden="true" />Settings</Link></DropdownMenu.Item>
              {user && <DropdownMenu.Item onSelect={signOut} className={menuItemClass}><LogOut size={16} aria-hidden="true" />Sign out</DropdownMenu.Item>}
              {!user && <DropdownMenu.Item asChild className={menuItemClass}><Link to="/login"><User size={16} aria-hidden="true" />Sign in</Link></DropdownMenu.Item>}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}
