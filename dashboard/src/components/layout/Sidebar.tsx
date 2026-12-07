import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  DollarSign,
  FileText,
  Home,
  Lightbulb,
  Menu,
  Package,
  Settings,
  TrendingUp,
  X
} from 'lucide-react';
import '../../styles/tokens.css';

interface SidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

const menuItems = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'pricing', label: 'Property Pricing', icon: DollarSign },
  { id: 'management', label: 'Property Management', icon: Package },
  { id: 'analytics', label: 'Historical Analytics', icon: TrendingUp },
  { id: 'intelligence', label: 'Pricing Intelligence', icon: Lightbulb },
  { id: 'logs', label: 'Collection Logs', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings }
];

const COLLAPSE_STORAGE_KEY = 'housr-sidebar-collapsed';

function readCollapsedPreference() {
  try {
    return window.localStorage.getItem(COLLAPSE_STORAGE_KEY) === 'true';
  } catch (error) {
    console.warn('Unable to read the saved sidebar preference.', error);
    return false;
  }
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, onPageChange }) => {
  const [collapsed, setCollapsed] = useState(readCollapsedPreference);
  const [mobileOpen, setMobileOpen] = useState(false);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(COLLAPSE_STORAGE_KEY, String(collapsed));
    } catch (error) {
      console.warn('Unable to save the sidebar preference.', error);
    }
  }, [collapsed]);

  useEffect(() => {
    if (!mobileOpen) {
      if (wasOpen.current) openButtonRef.current?.focus();
      wasOpen.current = false;
      return;
    }

    wasOpen.current = true;
    drawerRef.current?.querySelector<HTMLButtonElement>('[data-page-link]')?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        return;
      }

      if (event.key !== 'Tab' || !drawerRef.current) return;
      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const changePage = (page: string) => {
    onPageChange(page);
    setMobileOpen(false);
  };

  const renderNavigation = (mobile = false) => (
    <nav aria-label="Primary navigation" className="flex-1 space-y-2 overflow-y-auto px-3 py-4">
      {menuItems.map(item => {
        const Icon = item.icon;
        const isActive = currentPage === item.id;

        return (
          <button
            key={item.id}
            type="button"
            data-page-link
            data-page={item.id}
            data-active={isActive ? 'true' : 'false'}
            aria-current={isActive ? 'page' : undefined}
            title={!mobile && collapsed ? item.label : undefined}
            onClick={() => changePage(item.id)}
            style={isActive ? { backgroundColor: 'var(--color-brand-subtle)' } : undefined}
            className={`group relative flex h-10 w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors duration-150 ${
              isActive
                ? 'bg-surface-selected text-brand-text'
                : 'text-ink-secondary hover:bg-surface-hover hover:text-ink-primary'
            } ${!mobile && collapsed ? 'justify-center px-0' : ''}`}
          >
            {isActive && (
              <span aria-hidden="true" className="absolute inset-y-2 left-0 w-0.5 rounded-r bg-brand" />
            )}
            <Icon aria-hidden="true" size={18} strokeWidth={1.8} className="shrink-0" />
            <span className={!mobile && collapsed ? 'sr-only' : 'flex-1 truncate text-left'}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <>
      <button
        ref={openButtonRef}
        type="button"
        aria-label="Open navigation"
        aria-expanded={mobileOpen}
        aria-controls="mobile-primary-navigation"
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface-1 text-ink-primary shadow-sm focus-visible:outline-offset-2 lg:hidden"
      >
        <Menu aria-hidden="true" size={18} />
      </button>

      <aside
        aria-label="Primary navigation"
        className={`hidden h-screen shrink-0 border-r border-line bg-surface-1 transition-[width] duration-150 ease-out lg:flex ${
          collapsed ? 'w-sidebar-sm' : 'w-sidebar'
        }`}
      >
        <div className="flex min-w-0 flex-1 flex-col">
          <div className={`flex h-16 items-center gap-3 border-b border-line px-4 ${collapsed ? 'justify-center px-2' : ''}`}>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand text-sm font-semibold text-brand-contrast">
              H
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink-primary">housr</p>
                <p className="truncate text-xs text-ink-muted">Pricing Intelligence</p>
              </div>
            )}
          </div>

          {renderNavigation()}

          <div className="border-t border-line p-3">
            <button
              type="button"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed(value => !value)}
              className={`flex min-h-10 w-full items-center gap-3 rounded-md px-3 text-sm text-ink-secondary hover:bg-surface-hover hover:text-ink-primary ${
                collapsed ? 'justify-center px-0' : ''
              }`}
            >
              {collapsed
                ? <ChevronRight aria-hidden="true" size={18} />
                : <ChevronLeft aria-hidden="true" size={18} />}
              {!collapsed && <span>Collapse sidebar</span>}
            </button>
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] isolate lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 h-full w-full bg-gray-950/40"
          />
          <aside
            ref={drawerRef}
            id="mobile-primary-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Primary navigation"
            className="absolute inset-y-0 left-0 z-10 flex w-72 max-w-full flex-col border-r border-line bg-surface-1 shadow-xl"
            style={{ backgroundColor: 'var(--color-panel)' }}
          >
            <div className="flex h-16 items-center justify-between border-b border-line px-4">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand text-sm font-semibold text-brand-contrast">
                  H
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink-primary">housr</p>
                  <p className="text-xs text-ink-muted">Pricing Intelligence</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-ink-secondary hover:bg-surface-hover"
              >
                <X aria-hidden="true" size={18} />
              </button>
            </div>
            {renderNavigation(true)}
          </aside>
        </div>
      )}
    </>
  );
};
