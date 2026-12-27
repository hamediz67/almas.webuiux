import { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  FileText,
  Plus,
  Search,
  Upload,
} from 'lucide-react';
import { DailyReport, InternshipCase, ReportStatus } from '../types/internship';
import {
  REPORT_STATUS_META,
  calcApprovedHours,
  toPersianDigits,
} from '../utils/format';
import { WorkflowStepper } from './WorkflowStepper';

interface MyCaseViewProps {
  activeCase: InternshipCase;
  onOpenUploadDoc: (documentId?: string, title?: string) => void;
}

export function MyCaseView({ activeCase, onOpenUploadDoc }: MyCaseViewProps) {
  const approvedHours = calcApprovedHours(
    activeCase.baselineApprovedHours,
    activeCase.reports,
  );
  const progressPct = Math.min(
    100,
    Math.round((approvedHours / activeCase.targetHours) * 100),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">
            پرونده کارآموزی من
          </h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            شناسه پرونده:{' '}
            <span dir="ltr" className="font-mono text-mono-md text-on-surface">
              {activeCase.id}
            </span>{' '}
            · {activeCase.semesterLabel}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenUploadDoc()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover text-label-md font-label whitespace-nowrap"
        >
          <Upload className="w-4 h-4" aria-hidden="true" />
          <span>بارگذاری مدرک</span>
        </button>
      </div>

      <WorkflowStepper steps={activeCase.steps} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-surface border border-outline-variant rounded-xl p-5 space-y-3">
          <h2 className="font-title text-title-md text-on-surface">مشخصات محل کارآموزی</h2>
          <dl className="space-y-2.5 text-body-sm">
            <div className="flex justify-between gap-4 pb-2 border-b border-outline-variant">
              <dt className="text-on-surface-variant">نام شرکت</dt>
              <dd className="text-on-surface font-semibold">{activeCase.companyName}</dd>
            </div>
            <div className="flex justify-between gap-4 pb-2 border-b border-outline-variant">
              <dt className="text-on-surface-variant">سرپرست صنعت</dt>
              <dd className="text-on-surface">{activeCase.industrySupervisor}</dd>
            </div>
            <div className="flex justify-between gap-4 pb-2 border-b border-outline-variant">
              <dt className="text-on-surface-variant">ایمیل سرپرست</dt>
              <dd dir="ltr" className="font-mono text-mono-md text-on-surface">
                {activeCase.industrySupervisorEmail}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-on-surface-variant shrink-0">نشانی</dt>
              <dd className="text-on-surface text-left">{activeCase.companyAddress}</dd>
            </div>
          </dl>
        </section>

        <section className="bg-surface border border-outline-variant rounded-xl p-5 space-y-3">
          <h2 className="font-title text-title-md text-on-surface">اطلاعات استاد راهنما و دوره</h2>
          <dl className="space-y-2.5 text-body-sm">
            <div className="flex justify-between gap-4 pb-2 border-b border-outline-variant">
              <dt className="text-on-surface-variant">استاد راهنما</dt>
              <dd className="text-on-surface font-semibold">{activeCase.advisorName}</dd>
            </div>
            <div className="flex justify-between gap-4 pb-2 border-b border-outline-variant">
              <dt className="text-on-surface-variant">گروه آموزشی</dt>
              <dd className="text-on-surface">{activeCase.department}</dd>
            </div>
            <div className="flex justify-between gap-4 pb-2 border-b border-outline-variant">
              <dt className="text-on-surface-variant">بازه زمانی</dt>
              <dd dir="ltr" className="font-mono text-mono-md text-on-surface tabular-nums">
                {activeCase.startDate} — {activeCase.endDate}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-on-surface-variant">پیشرفت ساعات</dt>
              <dd className="text-on-surface font-semibold tabular-nums">
                {toPersianDigits(approvedHours)} از {toPersianDigits(activeCase.targetHours)} ساعت ({toPersianDigits(progressPct)}٪)
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="bg-surface border border-outline-variant rounded-xl p-5 space-y-3">
        <h2 className="font-title text-title-md text-on-surface">مدارک پیوست پرونده</h2>
        <div className="divide-y divide-outline-variant">
          {activeCase.documents.map((doc) => (
            <div key={doc.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-label text-label-lg text-on-surface">{doc.name}</p>
                  <p className="text-body-sm text-on-surface-variant">
                    {doc.fileName ?? `نیازمند تکمیل ${toPersianDigits(doc.requiredHours)} ساعت`}
                  </p>
                </div>
              </div>
              <span
                className={[
                  'px-2.5 py-0.5 rounded-full text-label-sm font-label',
                  doc.status === 'approved'
                    ? 'bg-success-container text-on-success-container'
                    : doc.status === 'uploaded'
                      ? 'bg-info-container text-on-info-container'
                      : 'bg-surface-container text-on-surface-variant',
                ].join(' ')}
              >
                {doc.status === 'approved'
                  ? 'تأییدشده'
                  : doc.status === 'uploaded'
                    ? 'ارسال‌شده'
                    : 'قفل‌شده'}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

interface ReportsViewProps {
  activeCase: InternshipCase;
  onOpenNewReport: () => void;
  onEditReport: (report: DailyReport, focusRevision?: boolean) => void;
  onViewReport: (report: DailyReport) => void;
}

export function ReportsView({
  activeCase,
  onOpenNewReport,
  onEditReport,
  onViewReport,
}: ReportsViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ReportStatus>('all');

  const approvedHours = calcApprovedHours(
    activeCase.baselineApprovedHours,
    activeCase.reports,
  );
  const pendingHours = activeCase.reports
    .filter((r) => r.status === 'pending' || r.status === 'revision')
    .reduce((acc, r) => acc + r.hours, 0);

  const filtered = activeCase.reports.filter((r) => {
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchesQuery =
      !query.trim() ||
      r.activity.includes(query.trim()) ||
      r.date.includes(query.trim()) ||
      r.details.includes(query.trim());
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">
            گزارش‌های روزانه
          </h1>
          <p className="text-body-sm text-on-surface-variant mt-1 tabular-nums">
            {toPersianDigits(approvedHours)} ساعت تأییدشده · {toPersianDigits(pendingHours)} ساعت در صف بررسی یا نیازمند اصلاح
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewReport}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover text-label-md font-label whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>ثبت گزارش روزانه جدید</span>
        </button>
      </div>

      <section className="bg-surface border border-outline-variant rounded-xl overflow-hidden">
        <div className="p-4 border-b border-outline-variant bg-surface-container-low flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search
              className="w-4 h-4 text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در شرح فعالیت یا تاریخ..."
              className="w-full rounded-lg border border-outline-variant bg-surface pr-9 pl-3 py-2 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-container border border-outline-variant overflow-x-auto">
            {(
              [
                ['all', 'همه'],
                ['revision', 'نیازمند اصلاح'],
                ['pending', 'در انتظار'],
                ['approved', 'تأییدشده'],
                ['draft', 'پیش‌نویس'],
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
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse min-w-[640px]">
            <thead className="bg-surface-container border-b border-outline-variant">
              <tr>
                <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">تاریخ</th>
                <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">شرح فعالیت</th>
                <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">ساعت</th>
                <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">وضعیت</th>
                <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-body-sm text-on-surface-variant">
                    هیچ گزارشی مطابق جستجو یا فیلتر انتخابی یافت نشد.
                  </td>
                </tr>
              ) : (
                filtered.map((report) => {
                  const meta = REPORT_STATUS_META[report.status];
                  const isEditable =
                    report.status === 'revision' || report.status === 'draft';
                  return (
                    <tr key={report.id} className="hover:bg-surface-container-low">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span dir="ltr" className="font-mono text-mono-md text-on-surface tabular-nums">
                          {report.date}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-body-md text-on-surface">{report.activity}</p>
                        {report.advisorNote && (
                          <p className="text-body-sm text-warning mt-0.5">{report.advisorNote}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-body-md tabular-nums whitespace-nowrap">
                        {toPersianDigits(report.hours)} ساعت
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-label-sm font-label ${meta.badgeClass}`}>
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
                          className={`font-label text-label-md hover:underline ${
                            isEditable ? 'text-primary' : 'text-on-surface-variant'
                          }`}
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
      </section>
    </div>
  );
}

interface VisitsEvaluationViewProps {
  activeCase: InternshipCase;
  onOpenVisitModal: () => void;
}

export function VisitsEvaluationView({
  activeCase,
  onOpenVisitModal,
}: VisitsEvaluationViewProps) {
  const absentVisits = activeCase.visits.filter((v) => v.status === 'absent').length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">
            بازدیدها و ارزیابی
          </h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            پیگیری وضعیت بازدیدهای استاد راهنما و شاخص‌های نمره‌دهی نهایی
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenVisitModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover text-label-md font-label whitespace-nowrap"
        >
          <Calendar className="w-4 h-4" aria-hidden="true" />
          <span>درخواست بازدید جبرانی</span>
        </button>
      </div>

      {absentVisits > 0 && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-danger-container text-on-danger-container border border-outline-variant flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-danger mt-0.5 shrink-0" aria-hidden="true" />
          <p className="text-body-sm">
            تاکنون {toPersianDigits(absentVisits)} غیبت در بازدید استاد ثبت شده است. در صورت ثبت غیبت دوم، وضعیت پرونده به{' '}
            <span dir="ltr" className="font-mono font-semibold">
              RenewalRequired
            </span>{' '}
            تغییر می‌یابد.
          </p>
        </div>
      )}

      <section className="bg-surface border border-outline-variant rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-outline-variant bg-surface-container-low">
          <h2 className="font-title text-title-md text-on-surface">تاریخچه بازدیدها</h2>
        </div>
        <div className="divide-y divide-outline-variant">
          {activeCase.visits.map((visit) => (
            <div
              key={visit.id}
              className="p-5 flex flex-wrap items-start justify-between gap-4"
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
      </section>

      <section className="bg-surface border border-outline-variant rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-outline-variant bg-surface-container-low flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title text-title-md text-on-surface">معیارهای ارزیابی نهایی</h2>
          {activeCase.evaluation.finalGrade !== null && (
            <span className="font-label text-label-md text-success tabular-nums">
              نمره نهایی: {toPersianDigits(activeCase.evaluation.finalGrade)} از ۲۰
            </span>
          )}
        </div>
        <div className="p-5 space-y-4">
          <p className="text-body-sm text-on-surface-variant">
            {activeCase.evaluation.summaryNote}
          </p>
          <div className="overflow-x-auto border border-outline-variant rounded-lg">
            <table className="w-full text-right border-collapse">
              <thead className="bg-surface-container border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">شاخص</th>
                  <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">ارزیاب</th>
                  <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">وزن</th>
                  <th className="px-4 py-2.5 text-label-md font-label text-on-surface-variant">نمره</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {activeCase.evaluation.criteria.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 text-body-md text-on-surface">{c.title}</td>
                    <td className="px-4 py-3 text-body-sm text-on-surface-variant">{c.evaluator}</td>
                    <td className="px-4 py-3 text-body-md tabular-nums">
                      {toPersianDigits(c.weight)}٪
                    </td>
                    <td className="px-4 py-3 text-body-md tabular-nums">
                      {c.score !== null ? (
                        <span className="font-semibold text-success">
                          {toPersianDigits(c.score)}
                        </span>
                      ) : (
                        <span className="text-on-surface-variant">ثبت‌نشده</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
