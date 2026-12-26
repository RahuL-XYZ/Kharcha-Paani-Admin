import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { LazyMotion, domMax, m, useReducedMotion } from 'motion/react';
import * as Dialog from '@radix-ui/react-dialog';
import * as Tooltip from '@radix-ui/react-tooltip';
import { X } from 'lucide-react';
import { Toaster } from 'sonner';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import Button from '../components/ui/Button';
import { useAuth } from '../features/auth/useAuth';
import { useTheme } from '../context/useTheme';
import ProtectedRoute from '../features/auth/ProtectedRoute';

function subscribe(cb) {
  const query = window.matchMedia('(min-width: 1024px)');
  query.addEventListener('change', cb);
  return () => query.removeEventListener('change', cb);
}
const desktopSnapshot = () => window.matchMedia('(min-width: 1024px)').matches;

function AdminShell() {
  const { isFirebaseConfigured } = useAuth();
  const { theme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('kp_admin_sidebar') === 'collapsed');
  const isDesktop = useSyncExternalStore(subscribe, desktopSnapshot);
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const main = useRef(null);
  const previousPath = useRef(pathname);
  const navigatedFromDrawer = useRef(false);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)');
    const close = ({ matches }) => { if (matches) setDrawerOpen(false); };
    query.addEventListener('change', close);
    return () => query.removeEventListener('change', close);
  }, []);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    main.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  function toggleSidebar() {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem('kp_admin_sidebar', next ? 'collapsed' : 'expanded');
  }

  return (
    <LazyMotion features={domMax}>
      <Tooltip.Provider delayDuration={200}>
        <Dialog.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
          <div className="shell min-h-screen" data-collapsed={collapsed || undefined}>
            <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[90] focus:rounded-lg focus:bg-card focus:px-3 focus:py-2">Skip to content</a>
            <aside id="desktop-sidebar" className="desktop-sidebar fixed inset-y-0 left-0 z-40 hidden flex-col overflow-hidden border-r border-border bg-sidebar md:flex">
              <Sidebar rail={!isDesktop || collapsed} />
            </aside>
            <div className="shell-content min-w-0">
              <Header collapsed={collapsed} onToggleSidebar={toggleSidebar} />
              <main id="main-content" ref={main} tabIndex={-1} className="mx-auto w-full max-w-[1512px] px-4 py-6 outline-none md:px-6 md:py-7 xl:px-8">
                {!isFirebaseConfigured && <p className="mb-4 rounded-lg bg-info px-3 py-2 text-sm text-info-foreground">Local preview · Firebase is unconfigured.</p>}
                <m.div key={pathname} initial={reduced ? false : { opacity: .65, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .25 }}>
                  <Outlet />
                </m.div>
              </main>
            </div>
            <Toaster theme={theme} position="bottom-right" toastOptions={{
              style: { background: 'var(--card)', color: 'var(--foreground)', borderColor: 'var(--border)' },
            }} />
          </div>
          <Dialog.Portal>
            <Dialog.Overlay className="overlay-backdrop" />
            <Dialog.Content
              aria-describedby={undefined}
              onCloseAutoFocus={(event) => {
                if (!navigatedFromDrawer.current) return;
                event.preventDefault();
                navigatedFromDrawer.current = false;
                main.current?.focus({ preventScroll: true });
              }}
              className="mobile-sheet fixed inset-y-0 left-0 z-[60] flex w-[min(18rem,calc(100vw-3rem))] flex-col border-r border-border bg-sidebar shadow-overlay"
            >
              <Dialog.Title className="sr-only">Navigation</Dialog.Title>
              <Dialog.Close asChild>
                <Button iconOnly variant="quiet" aria-label="Close navigation" className="absolute right-2 top-2"><X size={20} aria-hidden="true" /></Button>
              </Dialog.Close>
              <Sidebar onNavigate={() => { navigatedFromDrawer.current = true; setDrawerOpen(false); }} />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </Tooltip.Provider>
    </LazyMotion>
  );
}

export default function AdminLayout() {
  return <ProtectedRoute><AdminShell /></ProtectedRoute>;
}
