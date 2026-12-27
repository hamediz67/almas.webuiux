import { Clock, FileWarning, MapPin } from 'lucide-react';
import { CaseTabId, InternshipCase } from '../types/internship';
import { calcApprovedHours, toPersianDigits } from '../utils/format';

interface KpiStripProps {
  activeCase: InternshipCase;
  onSelectTab: (tab: CaseTabId) => void;
}

export function KpiStrip({ activeCase, onSelectTab }: KpiStripProps) {
  const approvedHours = calcApprovedHours(
    activeCase.baselineApprovedHours,
    activeCase.reports,
  );
  const progressPct = Math.min(
    100,
    Math.round((approvedHours / activeCase.targetHours) * 100),
  );
  const completedVisits = activeCase.visits.filter(
    (v) => v.status === 'present' || v.status === 'absent',
  ).length;
  const absentVisits = activeCase.visits.filter((v) => v.status === 'absent').length;
  const openRevisions = activeCase.revisions.filter((r) => !r.resolved).length;

  return (
    <section
      aria-label="شاخص‌های کلیدی پرونده"
      className="grid grid-cols-1 md:grid-cols-3 gap-4"
    >
      {/* KPI 1: Approved Hours */}
      <button
        type="button"
        onClick={() => onSelectTab('reports')}
        className="text-right bg-surface border border-outline-variant rounded-xl p-4 space-y-2 hover:border-outline transition-colors"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-md text-on-surface-variant">
            ساعات تأییدشده روزانه
          </span>
          <Clock className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-headline text-headline-lg text-on-surface tabular-nums">
            {toPersianDigits(approvedHours)}
          </span>
          <span className="text-body-sm text-on-surface-variant tabular-nums">
            از {toPersianDigits(activeCase.targetHours)} ساعت ({toPersianDigits(progressPct)}٪)
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
          <div
            className={[
              'h-full rounded-full transition-[width] duration-300',
              progressPct >= 100 ? 'bg-success' : 'bg-primary',
            ].join(' ')}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </button>

      {/* KPI 2: Visits */}
      <button
        type="button"
        onClick={() => onSelectTab('visits')}
        className="text-right bg-surface border border-outline-variant rounded-xl p-4 space-y-2 hover:border-outline transition-colors"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-md text-on-surface-variant">
            بازدیدهای استاد راهنما
          </span>
          <MapPin className="w-5 h-5 text-info shrink-0" aria-hidden="true" />
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-headline text-headline-lg text-on-surface tabular-nums">
            {toPersianDigits(completedVisits)}
          </span>
          <span className="text-body-sm text-on-surface-variant tabular-nums">
            بازدید ثبت‌شده ({toPersianDigits(absentVisits)} غیبت)
          </span>
        </div>
        {absentVisits > 0 ? (
          <span className="inline-block text-label-sm font-label text-warning">
            هشدار: {toPersianDigits(Math.max(0, 2 - absentVisits))} غیبت تا تمدید اجباری
          </span>
        ) : (
          <span className="inline-block text-label-sm font-label text-success">
            وضعیت حضور در بازدیدها عادی است
          </span>
        )}
      </button>

      {/* KPI 3: Open Revisions */}
      <button
        type="button"
        onClick={() => onSelectTab('revisions')}
        className="text-right bg-surface border border-outline-variant rounded-xl p-4 space-y-2 hover:border-outline transition-colors"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-md text-on-surface-variant">
            موارد نیازمند اصلاح
          </span>
          <FileWarning
            className={[
              'w-5 h-5 shrink-0',
              openRevisions > 0 ? 'text-danger' : 'text-success',
            ].join(' ')}
            aria-hidden="true"
          />
        </div>
        <div className="flex items-baseline gap-2">
          <span
            className={[
              'font-headline text-headline-lg tabular-nums',
              openRevisions > 0 ? 'text-danger' : 'text-success',
            ].join(' ')}
          >
            {toPersianDigits(openRevisions)}
          </span>
          <span className="text-body-sm text-on-surface-variant">
            {openRevisions > 0 ? 'مورد باز در انتظار ویرایش' : 'مورد بازی وجود ندارد'}
          </span>
        </div>
        <span className="inline-block text-label-sm font-label text-on-surface-variant">
          {openRevisions > 0
            ? `ثبت‌شده توسط ${activeCase.advisorName}`
            : 'تمام گزارش‌ها بررسی یا ارسال شده‌اند'}
        </span>
      </button>
    </section>
  );
}
