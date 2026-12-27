import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Plus,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CaseTabId,
  DailyReport,
  InternshipCase,
  ReportStatus,
} from '../types/internship';
import {
  REPORT_STATUS_META,
  calcApprovedHours,
  toPersianDigits,
} from '../utils/format';

interface CaseDetailTabsProps {
  activeCase: InternshipCase;
  activeTab: CaseTabId;
  onSelectTab: (tab: CaseTabId) => void;
  onOpenNewReport: () => void;
  onEditReport: (report: DailyReport, focusRevision?: boolean) => void;
  onViewReport: (report: DailyReport) => void;
  onOpenUploadDoc: (documentId?: string, title?: string) => void;
  onRemoveDocument: (docId: string) => void;
  onAddComment: (message: string) => void;
  onOpenVisitModal: () => void;
}

export function CaseDetailTabs({
  activeCase,
  activeTab,
  onSelectTab,
  onOpenNewReport,
  onEditReport,
  onViewReport,
  onOpenUploadDoc,
  onRemoveDocument,
  onAddComment,
  onOpenVisitModal,
}: CaseDetailTabsProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | ReportStatus>('all');
  const [commentText, setCommentText] = useState('');

  const openRevisionsCount = activeCase.revisions.filter((r) => !r.resolved).length;
  const approvedHours = calcApprovedHours(
    activeCase.baselineApprovedHours,
    activeCase.reports,
  );
  const filteredReports =
    statusFilter === 'all'
      ? activeCase.reports
      : activeCase.reports.filter((r) => r.status === statusFilter);

  const tabs: { id: CaseTabId; label: string }[] = [
    { id: 'reports', label: 'گزارش‌های روزانه' },
    { id: 'summary', label: 'خلاصه و محل کارآموزی' },
    { id: 'schedule', label: 'برنامه زمان‌بندی' },
    { id: 'visits', label: 'بازدیدها' },
    { id: 'docs', label: 'مدارک و گزارش نهایی' },
    {
      id: 'revisions',
      label:
        openRevisionsCount > 0
          ? `اصلاحات (${toPersianDigits(openRevisionsCount)})`
          : 'اصلاحات',
    },
    { id: 'comments', label: 'نظرات' },
    { id: 'evaluation', label: 'ارزیابی' },
  ];

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(commentText);
    setCommentText('');
  };

  return (
    <section className="bg-surface border border-outline-variant rounded-xl overflow-hidden">
      {/* Tablist */}
      <div
        role="tablist"
        aria-label="بخش‌های پرونده کارآموزی"
        className="flex items-center overflow-x-auto border-b border-outline-variant bg-surface-container-low px-2"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectTab(tab.id)}
              className={[
                'px-4 py-3 text-label-md font-label border-b-2 whitespace-nowrap shrink-0 transition-colors duration-150',
                active
                  ? 'border-primary text-primary'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface',
              ].join(' ')}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Daily Reports */}
      {activeTab === 'reports' && (
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-title text-title-md text-on-surface">
                فهرست گزارش‌های روزانه
              </h2>
              <span className="text-body-sm text-on-surface-variant tabular-nums">
                نمایش {toPersianDigits(filteredReports.length)} گزارش از{' '}
                {toPersianDigits(activeCase.reports.length)} گزارش ثبت‌شده
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-container border border-outline-variant">
                {(
                  [
                    ['all', 'همه'],
                    ['revision', 'نیازمند اصلاح'],
                    ['pending', 'در انتظار'],
                    ['approved', 'تأییدشده'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setStatusFilter(value)}
                    className={[
                      'px-2.5 py-1 rounded text-label-sm font-label whitespace-nowrap transition-colors',
                      statusFilter === value
                        ? 'bg-surface text-on-surface shadow-xs'
                        : 'text-on-surface-variant hover:text-on-surface',
                    ].join(' ')}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onOpenNewReport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-on-primary hover:bg-primary-hover text-label-md font-label whitespace-nowrap transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>ثبت گزارش</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-outline-variant rounded-lg">
            <table className="w-full text-right border-collapse min-w-[600px]">
              <thead className="bg-surface-container border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">
                    تاریخ
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">
                    شرح فعالیت
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">
                    ساعت
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">
                    وضعیت
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredReports.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-body-sm text-on-surface-variant">
                      گزارشی با این فیلتر یافت نشد.
                    </td>
                  </tr>
                ) : (
                  filteredReports.map((report) => {
                    const meta = REPORT_STATUS_META[report.status];
                    const isEditable =
                      report.status === 'revision' || report.status === 'draft';
                    return (
                      <tr key={report.id} className="hover:bg-surface-container-low transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span dir="ltr" className="font-mono text-mono-md text-on-surface tabular-nums">
                            {report.date}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-body-md text-on-surface">
                          {report.activity}
                        </td>
                        <td className="px-4 py-3 text-body-md text-on-surface tabular-nums whitespace-nowrap">
                          {toPersianDigits(report.hours)} ساعت
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={[
                              'inline-block px-2.5 py-0.5 rounded-full text-label-sm font-label',
                              meta.badgeClass,
                            ].join(' ')}
                          >
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              isEditable
                                ? onEditReport(report, report.status === 'revision')
                                : onViewReport(report)
                            }
                            className={[
                              'font-label text-label-md hover:underline',
                              isEditable ? 'text-primary' : 'text-on-surface-variant',
                            ].join(' ')}
                          >
                            {meta.actionLabel}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Summary & Workplace */}
      {activeTab === 'summary' && (
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="font-title text-title-md text-on-surface">
              مشخصات محل کارآموزی
            </h3>
            <dl className="space-y-2 text-body-sm">
              <div className="flex justify-between gap-4 py-1.5 border-b border-outline-variant">
                <dt className="text-on-surface-variant shrink-0">نام شرکت:</dt>
                <dd className="text-on-surface font-semibold text-left">
                  {activeCase.companyName}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-1.5 border-b border-outline-variant">
                <dt className="text-on-surface-variant shrink-0">سرپرست صنعت:</dt>
                <dd className="text-on-surface text-left">
                  {activeCase.industrySupervisor}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-1.5 border-b border-outline-variant">
                <dt className="text-on-surface-variant shrink-0">ایمیل سرپرست:</dt>
                <dd dir="ltr" className="font-mono text-mono-md text-on-surface">
                  {activeCase.industrySupervisorEmail}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-1.5">
                <dt className="text-on-surface-variant shrink-0">نشانی:</dt>
                <dd className="text-on-surface text-left">{activeCase.companyAddress}</dd>
              </div>
            </dl>
          </div>

          <div className="space-y-3">
            <h3 className="font-title text-title-md text-on-surface">
              مشخصات استاد راهنما و دوره
            </h3>
            <dl className="space-y-2 text-body-sm">
              <div className="flex justify-between gap-4 py-1.5 border-b border-outline-variant">
                <dt className="text-on-surface-variant shrink-0">نام استاد:</dt>
                <dd className="text-on-surface font-semibold text-left">
                  {activeCase.advisorName}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-1.5 border-b border-outline-variant">
                <dt className="text-on-surface-variant shrink-0">گروه آموزشی:</dt>
                <dd className="text-on-surface text-left">{activeCase.department}</dd>
              </div>
              <div className="flex justify-between gap-4 py-1.5 border-b border-outline-variant">
                <dt className="text-on-surface-variant shrink-0">ایمیل دانشگاهی:</dt>
                <dd dir="ltr" className="font-mono text-mono-md text-on-surface">
                  {activeCase.advisorEmail}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-1.5">
                <dt className="text-on-surface-variant shrink-0">بازه زمانی:</dt>
                <dd dir="ltr" className="font-mono text-mono-md text-on-surface tabular-nums">
                  {activeCase.startDate} — {activeCase.endDate}
                </dd>
              </div>
            </dl>
          </div>

          <div className="md:col-span-2 pt-3 border-t border-outline-variant">
            <span className="text-label-md font-label text-on-surface-variant">
              موضوع پروژه کارآموزی:
            </span>
            <p className="mt-1 text-body-md text-on-surface">
              {activeCase.projectTitle}
            </p>
          </div>
        </div>
      )}

      {/* Tab 3: Schedule */}
      {activeTab === 'schedule' && (
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-body-md text-on-surface">
              برنامه زمان‌بندی هفتگی: شنبه‌ها تا چهارشنبه‌ها، ساعت ۰۸:۳۰ تا ۱۶:۳۰ (جمعاً{' '}
              <span className="tabular-nums font-semibold">
                {toPersianDigits(activeCase.targetHours)}
              </span>{' '}
              ساعت).
            </p>
            <span className="text-label-sm text-on-surface-variant tabular-nums">
              مجموع هفتگی:{' '}
              {toPersianDigits(
                activeCase.schedule.reduce((acc, row) => acc + row.hours, 0),
              )}{' '}
              ساعت
            </span>
          </div>

          <div className="overflow-x-auto border border-outline-variant rounded-lg">
            <table className="w-full text-right border-collapse">
              <thead className="bg-surface-container border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">روز هفته</th>
                  <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">ساعت حضور</th>
                  <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">مدت</th>
                  <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">نوع همکاری</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {activeCase.schedule.map((row) => (
                  <tr key={row.day} className="hover:bg-surface-container-low">
                    <td className="px-4 py-3 text-body-md font-semibold text-on-surface">{row.day}</td>
                    <td className="px-4 py-3">
                      <span dir="ltr" className="font-mono text-mono-md text-on-surface tabular-nums">
                        {row.time}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-body-md text-on-surface tabular-nums">
                      {toPersianDigits(row.hours)} ساعت
                    </td>
                    <td className="px-4 py-3 text-body-sm text-on-surface-variant">{row.mode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Visits */}
      {activeTab === 'visits' && (
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-title text-title-md text-on-surface">
                سوابق بازدیدهای استاد راهنما
              </h3>
              <p className="text-body-sm text-on-surface-variant">
                در صورت ثبت دو غیبت در بازدیدهای استاد، پرونده به وضعیت{' '}
                <span dir="ltr" className="font-mono font-semibold text-danger">
                  RenewalRequired
                </span>{' '}
                تغییر می‌یابد.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenVisitModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover text-label-md font-label whitespace-nowrap"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span>درخواست بازدید جبرانی</span>
            </button>
          </div>

          <div className="divide-y divide-outline-variant border border-outline-variant rounded-lg overflow-hidden">
            {activeCase.visits.map((visit) => (
              <div
                key={visit.id}
                className="p-4 flex flex-wrap items-start justify-between gap-4 hover:bg-surface-container-low"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-label text-label-lg text-on-surface">
                      {visit.title}
                    </span>
                    <span className="text-outline" aria-hidden="true">·</span>
                    <span dir="ltr" className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                      {visit.date}
                    </span>
                    <span className="text-outline" aria-hidden="true">·</span>
                    <span className="text-body-sm text-on-surface-variant">
                      {visit.type === 'in_person' ? 'حضوری' : 'آنلاین'}
                    </span>
                  </div>
                  <p className="text-body-sm text-on-surface-variant">{visit.note}</p>
                  <p className="text-label-sm text-on-surface-variant">
                    ارزیاب: {visit.inspector}
                  </p>
                </div>

                <span
                  className={[
                    'px-2.5 py-1 rounded-full text-label-sm font-label whitespace-nowrap',
                    visit.status === 'present'
                      ? 'bg-success-container text-on-success-container'
                      : visit.status === 'absent'
                        ? 'bg-danger-container text-on-danger-container'
                        : 'bg-info-container text-on-info-container',
                  ].join(' ')}
                >
                  {visit.status === 'present'
                    ? 'حضور تأییدشده'
                    : visit.status === 'absent'
                      ? 'غیبت ثبت‌شده'
                      : 'در انتظار هماهنگی'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Documents & Final Report */}
      {activeTab === 'docs' && (
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-title text-title-md text-on-surface">
                مدارک و گزارش نهایی
              </h3>
              <p className="text-body-sm text-on-surface-variant">
                فرم شماره ۶ و گزارش نهایی پس از تکمیل{' '}
                {toPersianDigits(activeCase.targetHours)} ساعت فعال می‌شوند (فعلی:{' '}
                <span className="tabular-nums font-semibold">
                  {toPersianDigits(approvedHours)}
                </span>{' '}
                ساعت).
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenUploadDoc()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-outline-variant bg-surface text-on-surface hover:bg-surface-container text-label-md font-label whitespace-nowrap"
            >
              <Upload className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
              <span>بارگذاری مدرک جدید</span>
            </button>
          </div>

          <div className="divide-y divide-outline-variant border border-outline-variant rounded-lg overflow-hidden">
            {activeCase.documents.map((doc) => {
              const isLocked =
                doc.status === 'locked' && approvedHours < doc.requiredHours;
              return (
                <div
                  key={doc.id}
                  className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-surface-container-low"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {isLocked ? (
                      <Lock className="w-5 h-5 text-on-surface-variant mt-0.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <FileText className="w-5 h-5 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                    )}
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-label text-label-lg text-on-surface">
                        {doc.name}
                      </p>
                      {doc.fileName ? (
                        <div className="flex flex-wrap items-center gap-2 text-body-sm text-on-surface-variant">
                          <span dir="ltr" className="font-mono text-mono-md">
                            {doc.fileName}
                          </span>
                          <span className="text-outline" aria-hidden="true">·</span>
                          <span>{doc.fileSize}</span>
                          <span className="text-outline" aria-hidden="true">·</span>
                          <span dir="ltr" className="font-mono text-mono-md tabular-nums">
                            {doc.uploadedAt}
                          </span>
                        </div>
                      ) : (
                        <p className="text-body-sm text-on-surface-variant">
                          {isLocked
                            ? `نیازمند تکمیل ${toPersianDigits(doc.requiredHours)} ساعت کارآموزی`
                            : 'هنوز فایلی برای این مدرک بارگذاری نشده است'}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {doc.status === 'approved' && (
                      <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-label-sm font-label">
                        تأییدشده
                      </span>
                    )}
                    {doc.status === 'uploaded' && (
                      <span className="px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container text-label-sm font-label">
                        ارسال‌شده
                      </span>
                    )}
                    {isLocked && (
                      <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-label-sm font-label">
                        قفل‌شده
                      </span>
                    )}
                    {doc.fileName && (
                      <button
                        type="button"
                        onClick={() => {
                          const blob = new Blob(
                            [`سند آزمایشی سامانه الماس\nعنوان: ${doc.name}\nنام فایل: ${doc.fileName}\nتاریخ: ${doc.uploadedAt ?? '-'}`],
                            { type: 'text/plain;charset=utf-8' },
                          );
                          const url = URL.createObjectURL(blob);
                          const link = document.createElement('a');
                          link.href = url;
                          link.download = `${doc.fileName}.txt`;
                          link.click();
                          URL.revokeObjectURL(url);
                        }}
                        aria-label={`دانلود ${doc.name}`}
                        className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                    {doc.category === 'attachment' && (
                      <button
                        type="button"
                        onClick={() => onRemoveDocument(doc.id)}
                        aria-label={`حذف ${doc.name}`}
                        className="p-1.5 rounded-lg text-danger hover:bg-danger-container/50"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                    {!isLocked && doc.status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => onOpenUploadDoc(doc.id, doc.name)}
                        className="text-label-md font-label text-primary hover:underline px-2"
                      >
                        {doc.fileName ? 'جایگزینی' : 'بارگذاری'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 6: Revisions */}
      {activeTab === 'revisions' && (
        <div className="p-5 space-y-4">
          {activeCase.revisions.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-success mx-auto" aria-hidden="true" />
              <p className="font-title text-title-md text-on-surface">
                مورد اصلاحی فعالی وجود ندارد
              </p>
              <p className="text-body-sm text-on-surface-variant">
                تمامی گزارش‌های ارسال‌شده شما مورد تأیید قرار گرفته‌اند یا در صف بررسی هستند.
              </p>
            </div>
          ) : (
            activeCase.revisions.map((rev) => {
              const targetReport = activeCase.reports.find(
                (r) => r.id === rev.reportId,
              );
              return (
                <div
                  key={rev.id}
                  className={[
                    'p-4 rounded-lg border flex flex-wrap items-start justify-between gap-4',
                    rev.resolved
                      ? 'bg-success-container/30 border-outline-variant'
                      : 'bg-danger-container/35 border-outline-variant',
                  ].join(' ')}
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      {rev.resolved ? (
                        <CheckCircle2 className="w-4 h-4 text-success" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-danger" aria-hidden="true" />
                      )}
                      <span
                        className={[
                          'font-label text-label-md',
                          rev.resolved ? 'text-success' : 'text-danger',
                        ].join(' ')}
                      >
                        درخواست اصلاح گزارش{' '}
                        <span dir="ltr" className="font-mono">
                          {rev.reportDate}
                        </span>
                      </span>
                      <span className="text-outline" aria-hidden="true">·</span>
                      <span className="text-label-sm text-on-surface-variant">
                        ثبت توسط {rev.advisorName}
                      </span>
                    </div>
                    <p className="text-body-sm text-on-surface">
                      توضیح استاد راهنما: {rev.message}
                    </p>
                    {rev.resolved && rev.studentResponse && (
                      <p className="text-body-sm text-on-success-container">
                        پاسخ دانشجو ({rev.resolvedAt}): {rev.studentResponse}
                      </p>
                    )}
                  </div>

                  {!rev.resolved && targetReport ? (
                    <button
                      type="button"
                      onClick={() => onEditReport(targetReport, true)}
                      className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover text-label-md font-label whitespace-nowrap"
                    >
                      اصلاح و ارسال مجدد
                    </button>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-label-sm font-label">
                      ارسال مجدد شده
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 7: Comments */}
      {activeTab === 'comments' && (
        <div className="p-5 space-y-5">
          <div className="space-y-3">
            {activeCase.comments.map((comment) => {
              const isStudent = comment.role === 'student';
              return (
                <div
                  key={comment.id}
                  className={[
                    'p-4 rounded-lg border border-outline-variant space-y-1.5',
                    isStudent ? 'bg-primary-container/25' : 'bg-surface-container-low',
                  ].join(' ')}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-label text-label-md text-on-surface">
                        {comment.author}
                      </span>
                      <span className="text-outline" aria-hidden="true">·</span>
                      <span className="text-label-sm text-on-surface-variant">
                        {isStudent ? 'دانشجو' : 'استاد راهنما'}
                      </span>
                    </div>
                    <span dir="ltr" className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                      {comment.date}
                    </span>
                  </div>
                  <p className="text-body-md text-on-surface">{comment.message}</p>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleCommentSubmit} className="space-y-2 pt-2 border-t border-outline-variant">
            <label htmlFor="new-comment" className="block font-label text-label-md text-on-surface">
              ارسال پیام جدید به استاد راهنما
            </label>
            <textarea
              id="new-comment"
              rows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="سؤال یا توضیح خود را درباره روند کارآموزی بنویسید..."
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-label-md font-label"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>ارسال نظر</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab 8: Evaluation */}
      {activeTab === 'evaluation' && (
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-body-md text-on-surface-variant max-w-2xl">
              {activeCase.evaluation.summaryNote}
            </p>
            {activeCase.evaluation.finalGrade !== null && (
              <div className="px-4 py-2 rounded-lg bg-success-container text-on-success-container flex items-baseline gap-1.5">
                <span className="text-label-md font-label">نمره نهایی:</span>
                <span className="font-headline text-headline-md tabular-nums">
                  {toPersianDigits(activeCase.evaluation.finalGrade)}
                </span>
                <span className="text-body-sm">از ۲۰</span>
              </div>
            )}
          </div>

          <div className="overflow-x-auto border border-outline-variant rounded-lg">
            <table className="w-full text-right border-collapse">
              <thead className="bg-surface-container border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">شاخص ارزیابی</th>
                  <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">ارزیاب</th>
                  <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">وزن</th>
                  <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">امتیاز (از ۲۰)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {activeCase.evaluation.criteria.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-container-low">
                    <td className="px-4 py-3 text-body-md text-on-surface">{item.title}</td>
                    <td className="px-4 py-3 text-body-sm text-on-surface-variant">{item.evaluator}</td>
                    <td className="px-4 py-3 text-body-md tabular-nums text-on-surface">
                      {toPersianDigits(item.weight)}٪
                    </td>
                    <td className="px-4 py-3 text-body-md tabular-nums text-on-surface">
                      {item.score !== null ? (
                        <span className="font-semibold text-success">
                          {toPersianDigits(item.score)}
                        </span>
                      ) : (
                        <span className="text-on-surface-variant">در انتظار تکمیل</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
