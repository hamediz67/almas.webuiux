import { useEffect, useState } from 'react';
import { Trash2, Upload, X } from 'lucide-react';
import { DailyReport } from '../types/internship';
import {
  REPORT_STATUS_META,
  formatFileSize,
  getCurrentJalaliLikeDate,
  toPersianDigits,
} from '../utils/format';

interface ReportModalProps {
  open: boolean;
  initialReport?: DailyReport | null;
  focusRevision?: boolean;
  onClose: () => void;
  onSaveNew: (input: {
    date: string;
    activity: string;
    details: string;
    hours: number;
    asDraft?: boolean;
  }) => void;
  onSaveEdit: (input: {
    id: string;
    date: string;
    activity: string;
    details: string;
    hours: number;
    resubmitRevision?: boolean;
    studentResponse?: string;
  }) => void;
}

export function ReportFormModal({
  open,
  initialReport,
  focusRevision,
  onClose,
  onSaveNew,
  onSaveEdit,
}: ReportModalProps) {
  const [date, setDate] = useState(getCurrentJalaliLikeDate());
  const [activity, setActivity] = useState('');
  const [details, setDetails] = useState('');
  const [hours, setHours] = useState(6);
  const [studentResponse, setStudentResponse] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialReport) {
      setDate(initialReport.date);
      setActivity(initialReport.activity);
      setDetails(initialReport.details);
      setHours(initialReport.hours);
      setStudentResponse('');
    } else {
      setDate(getCurrentJalaliLikeDate());
      setActivity('');
      setDetails('');
      setHours(6);
      setStudentResponse('');
    }
  }, [open, initialReport]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isEditing = Boolean(initialReport);

  const handleSubmit = (asDraft = false) => {
    if (!activity.trim()) return;
    if (isEditing && initialReport) {
      onSaveEdit({
        id: initialReport.id,
        date,
        activity,
        details,
        hours: Math.max(1, Math.min(12, Number(hours) || 1)),
        resubmitRevision: focusRevision || initialReport.status === 'revision',
        studentResponse,
      });
    } else {
      onSaveNew({
        date,
        activity,
        details,
        hours: Math.max(1, Math.min(12, Number(hours) || 1)),
        asDraft,
      });
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-background/45"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-surface border border-outline-variant rounded-xl shadow-xl overflow-hidden animate-modal-in">
        <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
          <h2 id="report-modal-title" className="font-title text-title-md text-on-surface">
            {focusRevision
              ? 'اصلاح و ارسال مجدد گزارش روزانه'
              : isEditing
                ? 'ویرایش گزارش روزانه'
                : 'ثبت گزارش روزانه جدید'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(false);
          }}
          className="p-5 space-y-4"
        >
          {initialReport?.advisorNote && (
            <div className="p-3 rounded-lg bg-warning-container text-on-warning-container text-body-sm">
              <span className="font-label font-semibold">بازخورد استاد راهنما: </span>
              {initialReport.advisorNote}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-label-md font-label text-on-surface">تاریخ</span>
              <input
                type="text"
                dir="ltr"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="1404/08/16"
                className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-label-md font-label text-on-surface">مدت (ساعت)</span>
              <input
                type="number"
                min={1}
                max={12}
                required
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
          </div>

          <label className="space-y-1.5 block">
            <span className="text-label-md font-label text-on-surface">عنوان فعالیت</span>
            <input
              type="text"
              required
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
              placeholder="مثلاً: تکمیل تست‌های واحد سرویس پرداخت"
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-label-md font-label text-on-surface">شرح کامل فعالیت و نتایج</span>
            <textarea
              rows={4}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="جزئیات فنی، خروجی‌ها و موارد تکمیل‌شده را درج کنید..."
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>

          {(focusRevision || initialReport?.status === 'revision') && (
            <label className="space-y-1.5 block">
              <span className="text-label-md font-label text-on-surface">
                توضیح اصلاحات انجام‌شده برای استاد
              </span>
              <input
                type="text"
                value={studentResponse}
                onChange={(e) => setStudentResponse(e.target.value)}
                placeholder="مثلاً: نتایج تست واحد و کدهای خطای ۴۰۱/۴۰۳ اضافه شد."
                className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5 border-t border-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container text-label-md font-label"
            >
              انصراف
            </button>
            {!isEditing && (
              <button
                type="button"
                onClick={() => handleSubmit(true)}
                className="px-4 py-2 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high text-label-md font-label"
              >
                ذخیره پیش‌نویس
              </button>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover text-label-md font-label"
            >
              {focusRevision || initialReport?.status === 'revision'
                ? 'ارسال مجدد برای تأیید'
                : isEditing
                  ? 'ذخیره تغییرات'
                  : 'ثبت و ارسال'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ReportDetailModalProps {
  report: DailyReport | null;
  onClose: () => void;
  onDelete: (id: string) => void;
}

export function ReportDetailModal({
  report,
  onClose,
  onDelete,
}: ReportDetailModalProps) {
  useEffect(() => {
    if (!report) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [report, onClose]);

  if (!report) return null;
  const meta = REPORT_STATUS_META[report.status];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-background/45"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-surface border border-outline-variant rounded-xl shadow-xl overflow-hidden animate-modal-in">
        <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
          <h2 id="detail-modal-title" className="font-title text-title-md text-on-surface">
            جزئیات گزارش روزانه
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span dir="ltr" className="font-mono text-mono-md text-on-surface-variant tabular-nums">
              {report.date}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-label-sm font-label ${meta.badgeClass}`}>
              {meta.label}
            </span>
          </div>

          <div className="space-y-1">
            <h3 className="font-title text-title-md text-on-surface">{report.activity}</h3>
            <p className="text-body-sm text-on-surface-variant tabular-nums">
              مدت فعالیت: {toPersianDigits(report.hours)} ساعت
            </p>
          </div>

          <p className="text-body-md text-on-surface leading-6 bg-surface-container-low p-3.5 rounded-lg border border-outline-variant">
            {report.details || 'توضیح تکمیلی برای این گزارش ثبت نشده است.'}
          </p>

          <div className="pt-2 flex items-center justify-between gap-2 border-t border-outline-variant">
            {report.status !== 'approved' ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(report.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-danger hover:bg-danger-container/50 text-label-md font-label"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>حذف گزارش</span>
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover text-label-md font-label"
            >
              بستن
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface UploadDocModalProps {
  open: boolean;
  targetDocId?: string;
  defaultTitle?: string;
  onClose: () => void;
  onUpload: (input: {
    documentId?: string;
    title: string;
    fileName: string;
    fileSize: string;
  }) => void;
}

export function UploadDocModal({
  open,
  targetDocId,
  defaultTitle,
  onClose,
  onUpload,
}: UploadDocModalProps) {
  const [title, setTitle] = useState(defaultTitle ?? '');
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('340 کیلوبایت');

  useEffect(() => {
    if (!open) return;
    setTitle(defaultTitle ?? '');
    setFileName('');
    setFileSize('340 کیلوبایت');
  }, [open, defaultTitle]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setFileSize(formatFileSize(file.size));
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, ''));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedName = fileName.trim() || 'internship-document.pdf';
    onUpload({
      documentId: targetDocId,
      title: title.trim() || resolvedName,
      fileName: resolvedName,
      fileSize,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-background/45"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-surface border border-outline-variant rounded-xl shadow-xl overflow-hidden animate-modal-in">
        <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
          <h2 id="upload-modal-title" className="font-title text-title-md text-on-surface">
            بارگذاری مدرک کارآموزی
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <label className="space-y-1.5 block">
            <span className="text-label-md font-label text-on-surface">عنوان مدرک</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً: گواهی حضور هفته چهارم"
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>

          <label className="block border border-dashed border-outline rounded-xl p-5 text-center hover:bg-surface-container-low cursor-pointer transition-colors">
            <Upload className="w-6 h-6 text-primary mx-auto mb-2" aria-hidden="true" />
            <span className="block text-body-md text-on-surface font-medium">
              {fileName ? fileName : 'انتخاب فایل از سیستم (PDF, PNG, DOCX)'}
            </span>
            <span className="block text-body-sm text-on-surface-variant mt-1">
              {fileName ? `حجم: ${fileSize}` : 'حداکثر حجم مجاز: ۱۰ مگابایت'}
            </span>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>

          <div className="pt-2 flex justify-end gap-2.5 border-t border-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container text-label-md font-label"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover text-label-md font-label"
            >
              بارگذاری و ثبت
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface VisitRequestModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: { date: string; type: 'in_person' | 'online'; note: string }) => void;
}

export function VisitRequestModal({ open, onClose, onSubmit }: VisitRequestModalProps) {
  const [date, setDate] = useState('1404/08/22');
  const [type, setType] = useState<'in_person' | 'online'>('in_person');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ date, type, note });
    setNote('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="visit-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-background/45"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-surface border border-outline-variant rounded-xl shadow-xl overflow-hidden animate-modal-in">
        <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
          <h2 id="visit-modal-title" className="font-title text-title-md text-on-surface">
            درخواست هماهنگی بازدید جبرانی
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <label className="space-y-1.5 block">
            <span className="text-label-md font-label text-on-surface">تاریخ پیشنهادی</span>
            <input
              type="text"
              dir="ltr"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 font-mono text-mono-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-label-md font-label text-on-surface">نحوه برگزاری</span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'in_person' | 'online')}
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="in_person">حضوری در محل شرکت</option>
              <option value="online">جلسه آنلاین</option>
            </select>
          </label>

          <label className="space-y-1.5 block">
            <span className="text-label-md font-label text-on-surface">توضیح برای استاد راهنما</span>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="علت غیبت قبلی یا بازه زمانی مناسب برای حضور سرپرست صنعت..."
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>

          <div className="pt-2 flex justify-end gap-2.5 border-t border-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container text-label-md font-label"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-hover text-label-md font-label"
            >
              ثبت درخواست
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
