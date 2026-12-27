import { useEffect, useMemo, useState } from 'react';
import { SEED_CASES, SEED_NOTIFICATIONS } from '../data/seed';
import {
  CaseDocument,
  CaseTabId,
  DailyReport,
  InternshipCase,
  NavSection,
  NotificationItem,
  WorkspaceState,
} from '../types/internship';
import { calcApprovedHours, getCurrentJalaliLikeDate } from '../utils/format';

const STORAGE_KEY = 'almas_internship_workspace_v1';

interface PersistedState {
  cases: InternshipCase[];
  notifications: NotificationItem[];
  activeCaseId: string;
}

function loadPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        cases: SEED_CASES,
        notifications: SEED_NOTIFICATIONS,
        activeCaseId: SEED_CASES[0].id,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!Array.isArray(parsed.cases) || parsed.cases.length === 0) {
      throw new Error('Invalid persisted cases');
    }
    return {
      cases: parsed.cases,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : SEED_NOTIFICATIONS,
      activeCaseId: parsed.activeCaseId ?? parsed.cases[0].id,
    };
  } catch {
    return {
      cases: SEED_CASES,
      notifications: SEED_NOTIFICATIONS,
      activeCaseId: SEED_CASES[0].id,
    };
  }
}

export function useInternshipStore() {
  const initial = useMemo(() => loadPersistedState(), []);
  const [cases, setCases] = useState<InternshipCase[]>(initial.cases);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    initial.notifications,
  );
  const [activeCaseId, setActiveCaseId] = useState<string>(initial.activeCaseId);
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [activeTab, setActiveTab] = useState<CaseTabId>('reports');
  const [workspaceState, setWorkspaceState] = useState<WorkspaceState>('normal');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const payload: PersistedState = { cases, notifications, activeCaseId };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors in restricted iframe storage
    }
  }, [cases, notifications, activeCaseId]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const activeCase = useMemo(
    () => cases.find((c) => c.id === activeCaseId) ?? cases[0],
    [cases, activeCaseId],
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const updateActiveCase = (updater: (c: InternshipCase) => InternshipCase) => {
    setCases((prev) =>
      prev.map((item) => (item.id === activeCase.id ? updater(item) : item)),
    );
  };

  const addDailyReport = (input: {
    date: string;
    activity: string;
    details: string;
    hours: number;
    asDraft?: boolean;
  }) => {
    const newReport: DailyReport = {
      id: `rep-${Date.now()}`,
      date: input.date.trim() || getCurrentJalaliLikeDate(),
      activity: input.activity.trim(),
      details: input.details.trim(),
      hours: input.hours,
      status: input.asDraft ? 'draft' : 'pending',
    };

    updateActiveCase((c) => ({
      ...c,
      reports: [newReport, ...c.reports],
    }));

    setWorkspaceState('success');
    setToastMessage(
      input.asDraft
        ? 'پیش‌نویس گزارش روزانه با موفقیت ذخیره شد.'
        : 'گزارش روزانه جدید ثبت و برای تأیید استاد راهنما ارسال شد.',
    );
  };

  const saveReportEdit = (input: {
    id: string;
    date: string;
    activity: string;
    details: string;
    hours: number;
    resubmitRevision?: boolean;
    studentResponse?: string;
  }) => {
    updateActiveCase((c) => {
      const updatedReports = c.reports.map((r) =>
        r.id === input.id
          ? {
              ...r,
              date: input.date.trim() || r.date,
              activity: input.activity.trim(),
              details: input.details.trim(),
              hours: input.hours,
              status: input.resubmitRevision ? ('pending' as const) : r.status,
              advisorNote: input.resubmitRevision ? undefined : r.advisorNote,
            }
          : r,
      );

      const updatedRevisions = input.resubmitRevision
        ? c.revisions.map((rev) =>
            rev.reportId === input.id && !rev.resolved
              ? {
                  ...rev,
                  resolved: true,
                  resolvedAt: getCurrentJalaliLikeDate(),
                  studentResponse:
                    input.studentResponse?.trim() ||
                    'شرح فعالیت و جزئیات خواسته‌شده تکمیل و مجدداً ارسال شد.',
                }
              : rev,
          )
        : c.revisions;

      const openRevisions = updatedRevisions.filter((rev) => !rev.resolved).length;
      const absentVisits = c.visits.filter((v) => v.status === 'absent').length;
      const approvedHours = calcApprovedHours(
        c.baselineApprovedHours,
        updatedReports,
      );

      return {
        ...c,
        reports: updatedReports,
        revisions: updatedRevisions,
        statusLabel:
          openRevisions > 0
            ? 'نیازمند اصلاح'
            : approvedHours >= c.targetHours
              ? 'تکمیل‌شده'
              : 'در حال اجرا',
        statusTone:
          openRevisions > 0
            ? 'warning'
            : approvedHours >= c.targetHours
              ? 'success'
              : 'info',
        nextActionText:
          openRevisions > 0
            ? c.nextActionText
            : absentVisits === 1
              ? 'هماهنگی بازدید جبرانی با استاد راهنما و ادامه ثبت گزارش‌های روزانه تا تکمیل ۲۴۰ ساعت'
              : 'ادامه ثبت گزارش‌های روزانه تا تکمیل ۲۴۰ ساعت کارآموزی',
      };
    });

    setWorkspaceState('success');
    setToastMessage(
      input.resubmitRevision
        ? 'اصلاحات گزارش اعمال و مجدداً برای تأیید استاد راهنما ارسال شد.'
        : 'ویرایش گزارش روزانه با موفقیت ذخیره شد.',
    );
  };

  const deleteDailyReport = (reportId: string) => {
    updateActiveCase((c) => ({
      ...c,
      reports: c.reports.filter((r) => r.id !== reportId),
    }));
    setToastMessage('گزارش مورد نظر حذف شد.');
  };

  const uploadDocument = (input: {
    documentId?: string;
    title: string;
    fileName: string;
    fileSize: string;
    category?: CaseDocument['category'];
  }) => {
    const uploadedAt = getCurrentJalaliLikeDate();
    updateActiveCase((c) => {
      if (input.documentId) {
        return {
          ...c,
          documents: c.documents.map((doc) =>
            doc.id === input.documentId
              ? {
                  ...doc,
                  fileName: input.fileName,
                  fileSize: input.fileSize,
                  uploadedAt,
                  status: 'uploaded',
                }
              : doc,
          ),
        };
      }
      const newDoc: CaseDocument = {
        id: `doc-${Date.now()}`,
        name: input.title.trim() || input.fileName,
        category: input.category ?? 'attachment',
        requiredHours: 0,
        uploadedAt,
        fileName: input.fileName,
        fileSize: input.fileSize,
        status: 'uploaded',
      };
      return { ...c, documents: [...c.documents, newDoc] };
    });

    setWorkspaceState('success');
    setToastMessage(`مدرک «${input.fileName}» با موفقیت بارگذاری شد.`);
  };

  const removeDocument = (docId: string) => {
    updateActiveCase((c) => ({
      ...c,
      documents: c.documents.filter((d) => d.id !== docId),
    }));
    setToastMessage('مدرک از فهرست پیوست‌ها حذف شد.');
  };

  const addComment = (message: string) => {
    const trimmed = message.trim();
    if (!trimmed) return;
    updateActiveCase((c) => ({
      ...c,
      comments: [
        ...c.comments,
        {
          id: `com-${Date.now()}`,
          author: c.studentName,
          role: 'student',
          date: getCurrentJalaliLikeDate(),
          message: trimmed,
        },
      ],
    }));
    setToastMessage('نظر شما ثبت و برای استاد راهنما ارسال شد.');
  };

  const requestFollowUpVisit = (input: {
    date: string;
    type: 'in_person' | 'online';
    note: string;
  }) => {
    updateActiveCase((c) => ({
      ...c,
      visits: [
        ...c.visits,
        {
          id: `vis-${Date.now()}`,
          title: 'درخواست بازدید جبرانی',
          date: input.date.trim() || '1404/08/22',
          type: input.type,
          status: 'scheduled',
          note:
            input.note.trim() ||
            'درخواست هماهنگی بازدید جبرانی جهت جلوگیری از ورود پرونده به وضعیت RenewalRequired.',
          inspector: c.advisorName,
        },
      ],
    }));
    setWorkspaceState('success');
    setToastMessage('درخواست هماهنگی بازدید جدید برای استاد راهنما ثبت شد.');
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleSelectSemester = (caseId: string) => {
    setActiveCaseId(caseId);
    setWorkspaceState('normal');
    setActiveTab('reports');
  };

  const resetAllData = () => {
    setCases(SEED_CASES);
    setNotifications(SEED_NOTIFICATIONS);
    setActiveCaseId(SEED_CASES[0].id);
    setWorkspaceState('normal');
    setActiveTab('reports');
    setToastMessage('اطلاعات پرونده به وضعیت اولیه بازنشانی شد.');
  };

  return {
    cases,
    activeCase,
    activeCaseId,
    activeNav,
    setActiveNav,
    activeTab,
    setActiveTab,
    workspaceState,
    setWorkspaceState,
    notifications,
    unreadCount,
    toastMessage,
    setToastMessage,
    addDailyReport,
    saveReportEdit,
    deleteDailyReport,
    uploadDocument,
    removeDocument,
    addComment,
    requestFollowUpVisit,
    markNotificationRead,
    markAllNotificationsRead,
    handleSelectSemester,
    resetAllData,
  };
}
