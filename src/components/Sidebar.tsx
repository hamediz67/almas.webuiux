import {
  ClipboardCheck,
  CalendarPlus,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  PanelRightClose,
  PanelRightOpen,
  X,
} from 'lucide-react';
import { NavSection } from '../types/internship';

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  caseId: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  openRevisionsCount: number;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'پیشخوان دانشجو', icon: LayoutDashboard },
  { id: 'case', label: 'پرونده کارآموزی من', icon: FolderOpen },
  { id: 'reports', label: 'گزارش‌های روزانه', icon: CalendarPlus },
  { id: 'visits', label: 'بازدیدها و ارزیابی', icon: ClipboardCheck },
];

export function Sidebar({
  activeNav,
  onSelectNav,
  caseId,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  openRevisionsCount,
}: SidebarProps) {
  const handleNavClick = (nav: NavSection) => {
    onSelectNav(nav);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="بستن منو"
          onClick={onCloseMobile}
          className="fixed inset-0 z-30 bg-on-background/40 lg:hidden"
        />
      )}

      <aside
        className={[
          'fixed lg:sticky top-0 right-0 z-40 h-screen shrink-0 bg-surface border-l border-outline-variant flex flex-col transition-transform duration-200 ease-out',
          collapsed ? 'lg:w-[76px]' : 'lg:w-[260px]',
          'w-[260px]',
          mobileOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0',
        ].join(' ')}
      >
        {/* Brand Header */}
        <div
          className={[
            'h-16 border-b border-outline-variant flex items-center',
            collapsed ? 'lg:justify-center lg:px-2 px-4 justify-between' : 'px-4 justify-between',
          ].join(' ')}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className={['flex flex-col min-w-0', collapsed ? 'lg:hidden' : ''].join(' ')}>
              <span className="font-title text-title-md text-on-surface leading-tight truncate">
                سامانه الماس
              </span>
              <span className="font-label text-label-sm text-on-surface-variant truncate">
                گردش‌کار کارآموزی
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'باز کردن منو' : 'جمع کردن منو'}
            title={collapsed ? 'باز کردن منو' : 'جمع کردن منو'}
            className={[
              'hidden lg:inline-flex p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors',
              collapsed ? 'lg:hidden' : '',
            ].join(' ')}
          >
            <PanelRightClose className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="بستن منو"
            className="lg:hidden inline-flex p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Expand button when collapsed on desktop */}
        {collapsed && (
          <div className="hidden lg:flex justify-center pt-3">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="باز کردن منو"
              title="باز کردن منو"
              className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors"
            >
              <PanelRightOpen className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Primary Nav */}
        <nav aria-label="منوی اصلی" className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            const showDot = item.id === 'reports' && openRevisionsCount > 0;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
                title={collapsed ? item.label : undefined}
                className={[
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-right transition-colors duration-150 whitespace-nowrap',
                  collapsed ? 'lg:justify-center lg:px-2' : '',
                  active
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface',
                ].join(' ')}
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span
                  className={[
                    'font-label text-label-lg truncate flex-1',
                    collapsed ? 'lg:hidden' : '',
                  ].join(' ')}
                >
                  {item.label}
                </span>
                {showDot && !collapsed && (
                  <span className="px-1.5 py-0.5 rounded-full bg-warning-container text-on-warning-container text-[11px] font-semibold tabular-nums">
                    {openRevisionsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Case ID Footer */}
        <div
          className={[
            'p-4 border-t border-outline-variant bg-surface-container-low',
            collapsed ? 'lg:px-2 lg:text-center' : '',
          ].join(' ')}
        >
          {collapsed ? (
            <div className="hidden lg:block">
              <span
                dir="ltr"
                className="font-mono text-[10px] text-on-surface-variant block leading-tight"
                title={`شناسه پرونده: ${caseId}`}
              >
                {caseId.slice(-4)}
              </span>
            </div>
          ) : null}
          <div
            className={[
              'flex items-center justify-between gap-2',
              collapsed ? 'lg:hidden' : '',
            ].join(' ')}
          >
            <span className="font-label text-label-sm text-on-surface-variant whitespace-nowrap">
              شناسه پرونده
            </span>
            <span
              dir="ltr"
              className="font-mono text-mono-md text-on-surface tabular-nums whitespace-nowrap"
            >
              {caseId}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
