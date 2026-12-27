import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FolderX,
  Plus,
  Upload,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { CaseDetailTabs } from './components/CaseDetailTabs';
import { Header } from './components/Header';
import { KpiStrip } from './components/KpiStrip';
import {
  ReportDetailModal,
  ReportFormModal,
  UploadDocModal,
  VisitRequestModal,
} from './components/Modals';
import {
  MyCaseView,
  ReportsView,
  VisitsEvaluationView,
} from './components/SecondaryViews';
import { Sidebar } from './components/Sidebar';
import { WorkflowStepper } from './components/WorkflowStepper';
import { useInternshipStore } from './hooks/useInternshipStore';
import { DailyReport, WorkspaceState } from './types/internship';

const STATE_OPTIONS: { id: WorkspaceState; label: string }[] = [
  { id: 'normal', label: 'عادی' },
  { id: 'loading', label: 'بارگذاری' },
  { id: 'empty', label: 'خالی' },
  { id: 'error', label: 'خطا' },
  { id: 'success', label: 'موفقیت' },
];

export default function App() {
  const store = useInternshipStore();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [editingReport, setEditingReport] = useState<DailyReport | null>(null);
  const [focusRevision, setFocusRevision] = useState(false);
  const [detailReport, setDetailReport] = useState<DailyReport | null>(null);

  const [uploadModalState, setUploadModalState] = useState<{
    open: boolean;
    docId?: string;
    title?: string;
  }>({ open: false });

  const [visitModalOpen, setVisitModalOpen] = useState(false);

  const { activeCase } = store;
  const openRevisionsCount = activeCase.revisions.filter((r) => !r.resolved).length;
  const absentVisitsCount = activeCase.visits.filter((v) => v.status === 'absent').length;

  const statusBadgeClass =
    activeCase.statusTone === 'success'
      ? 'bg-success-container text-on-success-container'
      : activeCase.statusTone === 'warning'
        ? 'bg-warning-container text-on-warning-container'
        : activeCase.statusTone === 'danger'
          ? 'bg-danger-container text-on-danger-container'
          : 'bg-info-container text-on-info-container';

  const openNewReport = () => {
    setEditingReport(null);
    setFocusRevision(false);
    setReportModalOpen(true);
  };

  const openEditReport = (report: DailyReport, revisionFocus = false) => {
    setEditingReport(report);
    setFocusRevision(revisionFocus);
    setReportModalOpen(true);
  };

  const openUploadDoc = (docId?: string, title?: string) => {
    setUploadModalState({ open: true, docId, title });
  };

  const jumpToTab = (tab: typeof store.activeTab) => {
    store.setActiveNav('dashboard');
    store.setActiveTab(tab);
    store.setWorkspaceState('normal');
  };

  return (
    <div className="flex min-h-screen w-full bg-background text-on-background">
      <Sidebar
        activeNav={store.activeNav}
        onSelectNav={store.setActiveNav}
        caseId={activeCase.id}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        openRevisionsCount={openRevisionsCount}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          cases={store.cases}
          activeCase={activeCase}
          activeNav={store.activeNav}
          onSelectSemester={store.handleSelectSemester}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          notifications={store.notifications}
          unreadCount={store.unreadCount}
          onMarkNotificationRead={store.markNotificationRead}
          onMarkAllRead={store.markAllNotificationsRead}
          onJumpToTab={jumpToTab}
          onResetData={store.resetAllData}
        />

        <main className="flex-1 p-4 sm:p-6 space-y-5 max-w-[1100px] w-full mx-auto">
          {/* Active Navigation View */}
          {store.activeNav === 'case' && (
            <MyCaseView
              activeCase={activeCase}
              onOpenUploadDoc={openUploadDoc}
            />
          )}

          {store.activeNav === 'reports' && (
            <ReportsView
              activeCase={activeCase}
              onOpenNewReport={openNewReport}
              onEditReport={openEditReport}
              onViewReport={setDetailReport}
            />
          )}

          {store.activeNav === 'visits' && (
            <VisitsEvaluationView
              activeCase={activeCase}
              onOpenVisitModal={() => setVisitModalOpen(true)}
            />
          )}

          {store.activeNav === 'dashboard' && (
            <>
              {/* Student Header + State Preview Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="font-headline text-headline-lg text-on-surface">
                      {activeCase.pageTitle}
                    </h1>
                    <span
                      className={[
                        'px-2.5 py-1 rounded-full text-label-sm font-label whitespace-nowrap',
                        statusBadgeClass,
                      ].join(' ')}
                    >
                      {activeCase.statusLabel}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-body-sm text-on-surface-variant">
                    <span>
                      شماره دانشجویی:{' '}
                      <span
                        dir="ltr"
                        className="font-mono text-mono-md text-on-surface tabular-nums"
                      >
                        {activeCase.studentId}
                      </span>
                    </span>
                    <span>
                      ایمیل:{' '}
                      <span dir="ltr" className="font-mono text-mono-md text-on-surface">
                        {activeCase.studentEmail}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Interactive View State Switcher */}
                <div
                  className="flex items-center gap-1 bg-surface border border-outline-variant rounded-lg p-1 overflow-x-auto"
                  role="group"
                  aria-label="تغییر وضعیت نمایش"
                >
                  {STATE_OPTIONS.map((option) => {
                    const active = store.workspaceState === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => store.setWorkspaceState(option.id)}
                        className={[
                          'px-2.5 py-1 rounded text-label-sm font-label whitespace-nowrap transition-colors duration-150',
                          active
                            ? 'bg-primary text-on-primary'
                            : 'text-on-surface-variant hover:bg-surface-container',
                        ].join(' ')}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Prominent Alert Banner: Revision Requested + RenewalRequired Warning */}
              {(openRevisionsCount > 0 || absentVisitsCount > 0) && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-danger-container text-on-danger-container border border-outline-variant"
                >
                  <div className="flex items-start gap-3">
                    <AlertCircle
                      className="w-5 h-5 text-danger mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5">
                      <p className="font-label text-label-lg">
                        هشدار وضعیت بحرانی و درخواست اصلاح
                      </p>
                      <p className="font-body text-body-sm leading-6">
                        {openRevisionsCount > 0 && absentVisitsCount > 0 ? (
                          <>
                            ۱) گزارش هفته چهارم نیازمند اصلاح شرح فعالیت‌هاست. ۲) در صورت ثبت غیبت دوم بازدید استاد، وضعیت پرونده به{' '}
                            <span dir="ltr" className="font-mono font-semibold">
                              RenewalRequired
                            </span>{' '}
                            تغییر می‌یابد.
                          </>
                        ) : openRevisionsCount > 0 ? (
                          'گزارش هفته چهارم نیازمند اصلاح شرح فعالیت‌ها و ارسال مجدد برای تأیید استاد راهنماست.'
                        ) : (
                          <>
                            در صورت ثبت غیبت دوم بازدید استاد، وضعیت پرونده به{' '}
                            <span dir="ltr" className="font-mono font-semibold">
                              RenewalRequired
                            </span>{' '}
                            تغییر می‌یابد.
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      jumpToTab(openRevisionsCount > 0 ? 'revisions' : 'visits')
                    }
                    className="px-3.5 py-2 rounded-lg bg-danger text-on-danger text-label-md font-label hover:opacity-90 whitespace-nowrap transition-opacity"
                  >
                    {openRevisionsCount > 0
                      ? 'مشاهده موارد اصلاحی'
                      : 'مدیریت بازدیدها'}
                  </button>
                </div>
              )}

              {/* Next Action Banner */}
              <section className="bg-primary-container border border-outline-variant rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-label text-label-md text-on-primary-container block">
                      اقدام بعدی شما
                    </span>
                    <p className="font-body text-body-md text-on-surface">
                      {activeCase.nextActionText}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={openNewReport}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover text-label-lg font-label whitespace-nowrap transition-colors"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>ثبت گزارش روزانه جدید</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openUploadDoc()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface text-on-surface border border-outline-variant hover:bg-surface-container text-label-lg font-label whitespace-nowrap transition-colors"
                  >
                    <Upload className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
                    <span>بارگذاری مدرک</span>
                  </button>
                </div>
              </section>

              {/* Workflow Status Stepper (8 Steps) */}
              <WorkflowStepper steps={activeCase.steps} />

              {/* KPI Strip */}
              <KpiStrip activeCase={activeCase} onSelectTab={jumpToTab} />

              {/* State Feedback Banners */}
              {store.workspaceState === 'success' && (
                <div
                  role="status"
                  className="p-4 rounded-xl bg-success-container text-on-success-container border border-outline-variant flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-success shrink-0" aria-hidden="true" />
                    <span className="text-body-md">
                      {store.toastMessage ??
                        'تغییرات پرونده با موفقیت ذخیره و برای بررسی ارسال شد.'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => store.setWorkspaceState('normal')}
                    aria-label="بستن پیام موفقیت"
                    className="p-1 rounded hover:bg-on-success-container/10"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              {store.workspaceState === 'error' && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-danger-container text-on-danger-container border border-outline-variant flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <WifiOff className="w-5 h-5 text-danger shrink-0" aria-hidden="true" />
                    <span className="text-body-md">
                      خطا در دریافت اطلاعات پرونده از سرور دانشگاه. لطفاً دوباره تلاش کنید.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => store.setWorkspaceState('normal')}
                    className="px-3.5 py-1.5 rounded-lg bg-danger text-on-danger text-label-md font-label whitespace-nowrap"
                  >
                    تلاش مجدد
                  </button>
                </div>
              )}

              {store.workspaceState === 'loading' && (
                <div
                  className="bg-surface border border-outline-variant rounded-xl p-6 space-y-4 animate-pulse"
                  aria-busy="true"
                  aria-label="در حال بارگذاری اطلاعات پرونده"
                >
                  <div className="h-5 w-1/3 rounded bg-surface-container-high" />
                  <div className="h-4 w-full rounded bg-surface-container" />
                  <div className="h-4 w-5/6 rounded bg-surface-container" />
                  <div className="h-28 w-full rounded bg-surface-container-low" />
                </div>
              )}

              {store.workspaceState === 'empty' && (
                <div className="bg-surface border border-outline-variant rounded-xl p-10 flex flex-col items-center text-center gap-3">
                  <FolderX className="w-10 h-10 text-on-surface-variant" aria-hidden="true" />
                  <h2 className="font-title text-title-md text-on-surface">
                    هنوز گزارشی در این بخش ثبت نشده است
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant max-w-md">
                    برای شروع ثبت ساعات کارآموزی، اولین گزارش روزانه خود را ایجاد کنید.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      store.setWorkspaceState('normal');
                      openNewReport();
                    }}
                    className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover text-label-lg font-label"
                  >
                    ایجاد اولین گزارش
                  </button>
                </div>
              )}

              {/* Case Detail Tabs (shown in normal and success states) */}
              {(store.workspaceState === 'normal' ||
                store.workspaceState === 'success') && (
                <CaseDetailTabs
                  activeCase={activeCase}
                  activeTab={store.activeTab}
                  onSelectTab={store.setActiveTab}
                  onOpenNewReport={openNewReport}
                  onEditReport={openEditReport}
                  onViewReport={setDetailReport}
                  onOpenUploadDoc={openUploadDoc}
                  onRemoveDocument={store.removeDocument}
                  onAddComment={store.addComment}
                  onOpenVisitModal={() => setVisitModalOpen(true)}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Transient toast for secondary views */}
      {store.toastMessage && store.activeNav !== 'dashboard' && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-50 px-4 py-3 rounded-xl bg-on-surface text-surface shadow-lg flex items-center gap-3 text-body-sm animate-modal-in"
        >
          <CheckCircle2 className="w-4 h-4 text-success-container shrink-0" aria-hidden="true" />
          <span>{store.toastMessage}</span>
          <button
            type="button"
            onClick={() => store.setToastMessage(null)}
            aria-label="بستن اعلان"
            className="text-surface/75 hover:text-surface"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Modals */}
      <ReportFormModal
        open={reportModalOpen}
        initialReport={editingReport}
        focusRevision={focusRevision}
        onClose={() => setReportModalOpen(false)}
        onSaveNew={store.addDailyReport}
        onSaveEdit={store.saveReportEdit}
      />

      <ReportDetailModal
        report={detailReport}
        onClose={() => setDetailReport(null)}
        onDelete={store.deleteDailyReport}
      />

      <UploadDocModal
        open={uploadModalState.open}
        targetDocId={uploadModalState.docId}
        defaultTitle={uploadModalState.title}
        onClose={() => setUploadModalState({ open: false })}
        onUpload={store.uploadDocument}
      />

      <VisitRequestModal
        open={visitModalOpen}
        onClose={() => setVisitModalOpen(false)}
        onSubmit={store.requestFollowUpVisit}
      />
    </div>
  );
}
