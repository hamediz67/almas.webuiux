import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronLeft,
  Menu,
  RotateCcw,
  User,
} from 'lucide-react';
import {
  CaseTabId,
  InternshipCase,
  NavSection,
  NotificationItem,
} from '../types/internship';
import { toPersianDigits } from '../utils/format';

interface HeaderProps {
  cases: InternshipCase[];
  activeCase: InternshipCase;
  activeNav: NavSection;
  onSelectSemester: (caseId: string) => void;
  onOpenMobileMenu: () => void;
  notifications: NotificationItem[];
  unreadCount: number;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllRead: () => void;
  onJumpToTab: (tab: CaseTabId) => void;
  onResetData: () => void;
}

const BREADCRUMB_LABELS: Record<NavSection, string> = {
  dashboard: 'پیشخوان و پرونده کارآموزی',
  case: 'پرونده کارآموزی من',
  reports: 'گزارش‌های روزانه',
  visits: 'بازدیدها و ارزیابی',
};

export function Header({
  cases,
  activeCase,
  activeNav,
  onSelectSemester,
  onOpenMobileMenu,
  notifications,
  unreadCount,
  onMarkNotificationRead,
  onMarkAllRead,
  onJumpToTab,
  onResetData,
}: HeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <header className="h-16 bg-surface border-b border-outline-variant px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
      {/* Right side: Menu button (mobile) + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="باز کردن منو"
          className="lg:hidden p-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container shrink-0"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        <nav aria-label="مسیر صفحه" className="flex items-center gap-2 text-body-sm min-w-0">
          <span className="text-on-surface-variant whitespace-nowrap hidden sm:inline">
            الماس
          </span>
          <ChevronLeft
            className="w-4 h-4 text-on-surface-variant shrink-0 hidden sm:inline"
            aria-hidden="true"
          />
          <span className="text-on-surface font-label text-label-lg truncate">
            {BREADCRUMB_LABELS[activeNav]}
          </span>
        </nav>
      </div>

      {/* Left side: Semester selector, Notifications, Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <label className="hidden md:flex items-center">
          <span className="sr-only">انتخاب نیم‌سال تحصیلی</span>
          <select
            value={activeCase.id}
            onChange={(e) => onSelectSemester(e.target.value)}
            className="rounded-lg border border-outline-variant bg-surface-container-low px-3 py-1.5 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
          >
            {cases.map((item) => (
              <option key={item.id} value={item.id}>
                {item.semesterLabel}
              </option>
            ))}
          </select>
        </label>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setProfileOpen(false);
            }}
            aria-label={`اعلان‌ها (${toPersianDigits(unreadCount)} مورد جدید)`}
            aria-expanded={notifOpen}
            className="relative p-2 rounded-lg border border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container transition-colors"
          >
            <Bell className="w-5 h-5" aria-hidden="true" />
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-1.5 -left-1.5 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-danger text-on-danger text-[11px] font-semibold tabular-nums"
              >
                {toPersianDigits(unreadCount)}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute left-0 top-12 w-80 max-w-[calc(100vw-2rem)] bg-surface border border-outline-variant rounded-xl shadow-lg overflow-hidden z-30 animate-modal-in">
              <div className="px-4 py-3 border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
                <span className="font-label text-label-lg text-on-surface">اعلان‌ها</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-label-sm font-label text-primary hover:underline"
                  >
                    علامت‌گذاری همه
                  </button>
                )}
              </div>
              <div className="divide-y divide-outline-variant max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-body-sm text-on-surface-variant">
                    اعلان جدیدی وجود ندارد.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        onMarkNotificationRead(n.id);
                        onJumpToTab(n.targetTab);
                        setNotifOpen(false);
                      }}
                      className={[
                        'w-full text-right p-4 transition-colors hover:bg-surface-container-low space-y-1',
                        n.read ? 'opacity-75' : 'bg-primary-container/25',
                      ].join(' ')}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-md text-on-surface">
                          {n.title}
                        </span>
                        <span className="text-[11px] text-on-surface-variant whitespace-nowrap">
                          {n.time}
                        </span>
                      </div>
                      <p className="text-body-sm text-on-surface-variant leading-5">
                        {n.body}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Student Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((o) => !o);
              setNotifOpen(false);
            }}
            aria-expanded={profileOpen}
            className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-surface-container border border-outline-variant hover:bg-surface-container-high transition-colors"
          >
            <span className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center text-label-sm font-label shrink-0">
              {activeCase.studentInitial}
            </span>
            <span className="font-label text-label-md text-on-surface whitespace-nowrap hidden sm:inline">
              {activeCase.studentName}
            </span>
            <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container whitespace-nowrap hidden sm:inline">
              دانشجو
            </span>
          </button>

          {profileOpen && (
            <div className="absolute left-0 top-12 w-72 bg-surface border border-outline-variant rounded-xl shadow-lg overflow-hidden z-30 animate-modal-in">
              <div className="p-4 border-b border-outline-variant space-y-1">
                <div className="flex items-center gap-2 text-on-surface font-title text-title-md">
                  <User className="w-4 h-4 text-primary" aria-hidden="true" />
                  <span>{activeCase.studentName}</span>
                </div>
                <p className="text-body-sm text-on-surface-variant">
                  دانشجوی {activeCase.department}
                </p>
                <p dir="ltr" className="text-right font-mono text-mono-md text-on-surface-variant">
                  {activeCase.studentEmail}
                </p>
              </div>
              <div className="p-2 md:hidden border-b border-outline-variant">
                <label className="block px-2 py-1 text-label-sm text-on-surface-variant">
                  نیم‌سال تحصیلی
                </label>
                <select
                  value={activeCase.id}
                  onChange={(e) => {
                    onSelectSemester(e.target.value);
                    setProfileOpen(false);
                  }}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-2.5 py-1.5 text-body-sm text-on-surface"
                >
                  {cases.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.semesterLabel}
                    </option>
                  ))}
                </select>
              </div>
              <div className="p-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetData();
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-body-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>بازنشانی داده‌های نمونه</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
