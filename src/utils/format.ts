import { ReportStatus } from '../types/internship';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${toPersianDigits(bytes)} بایت`;
  if (bytes < 1024 * 1024) return `${toPersianDigits((bytes / 1024).toFixed(0))} کیلوبایت`;
  return `${toPersianDigits((bytes / (1024 * 1024)).toFixed(1))} مگابایت`;
}

export function getCurrentJalaliLikeDate(): string {
  // Deterministic academic-term-aligned format matching the design (1404/08/xx)
  const day = new Date().getDate();
  const normalizedDay = String(Math.max(15, Math.min(30, day))).padStart(2, '0');
  return `1404/08/${normalizedDay}`;
}

export const REPORT_STATUS_META: Record<
  ReportStatus,
  { label: string; badgeClass: string; actionLabel: string }
> = {
  approved: {
    label: 'تأییدشده',
    badgeClass: 'bg-success-container text-on-success-container',
    actionLabel: 'جزئیات',
  },
  revision: {
    label: 'نیازمند اصلاح',
    badgeClass: 'bg-warning-container text-on-warning-container',
    actionLabel: 'ویرایش',
  },
  pending: {
    label: 'در انتظار تأیید',
    badgeClass: 'bg-info-container text-on-info-container',
    actionLabel: 'مشاهده',
  },
  draft: {
    label: 'پیش‌نویس',
    badgeClass: 'bg-surface-container text-on-surface-variant',
    actionLabel: 'ویرایش',
  },
};

export function calcApprovedHours(
  baselineApprovedHours: number,
  reports: { status: ReportStatus; hours: number }[],
): number {
  const reportApproved = reports
    .filter((r) => r.status === 'approved')
    .reduce((acc, r) => acc + r.hours, 0);
  return baselineApprovedHours + reportApproved;
}
