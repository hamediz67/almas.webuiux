export type NavSection = 'dashboard' | 'case' | 'reports' | 'visits';

export type WorkspaceState = 'normal' | 'loading' | 'empty' | 'error' | 'success';

export type CaseTabId =
  | 'reports'
  | 'summary'
  | 'schedule'
  | 'visits'
  | 'docs'
  | 'revisions'
  | 'comments'
  | 'evaluation';

export type ReportStatus = 'approved' | 'revision' | 'pending' | 'draft';

export interface DailyReport {
  id: string;
  date: string; // e.g., 1404/08/14
  activity: string;
  details: string;
  hours: number;
  status: ReportStatus;
  advisorNote?: string;
}

export interface WorkflowStep {
  number: number;
  title: string;
  status: 'completed' | 'active' | 'upcoming';
  date?: string;
  reviewer?: string;
  note: string;
}

export interface VisitRecord {
  id: string;
  title: string;
  date: string;
  type: 'in_person' | 'online';
  status: 'present' | 'absent' | 'scheduled';
  note: string;
  inspector: string;
}

export interface CaseDocument {
  id: string;
  name: string;
  category: 'referral' | 'schedule' | 'form6' | 'final_report' | 'attachment';
  requiredHours: number;
  uploadedAt?: string;
  fileName?: string;
  fileSize?: string;
  status: 'approved' | 'uploaded' | 'missing' | 'locked';
}

export interface RevisionRequest {
  id: string;
  reportId: string;
  reportDate: string;
  title: string;
  advisorName: string;
  requestedAt: string;
  message: string;
  resolved: boolean;
  resolvedAt?: string;
  studentResponse?: string;
}

export interface CaseComment {
  id: string;
  author: string;
  role: 'advisor' | 'student' | 'office';
  date: string;
  message: string;
}

export interface ScheduleRow {
  day: string;
  time: string;
  hours: number;
  mode: string;
}

export interface EvaluationCriterion {
  id: string;
  title: string;
  weight: number;
  score: number | null;
  evaluator: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  targetTab: CaseTabId;
}

export interface InternshipCase {
  id: string; // e.g. INT-1404-0812
  semesterLabel: string;
  pageTitle: string;
  statusLabel: string;
  statusTone: 'warning' | 'success' | 'info' | 'danger';
  studentName: string;
  studentInitial: string;
  studentId: string;
  studentEmail: string;
  projectTitle: string;
  companyName: string;
  industrySupervisor: string;
  industrySupervisorEmail: string;
  companyAddress: string;
  advisorName: string;
  department: string;
  advisorEmail: string;
  startDate: string;
  endDate: string;
  targetHours: number;
  baselineApprovedHours: number;
  nextActionText: string;
  hasCriticalAlert: boolean;
  steps: WorkflowStep[];
  reports: DailyReport[];
  schedule: ScheduleRow[];
  visits: VisitRecord[];
  documents: CaseDocument[];
  revisions: RevisionRequest[];
  comments: CaseComment[];
  evaluation: {
    unlocked: boolean;
    finalGrade: number | null;
    summaryNote: string;
    criteria: EvaluationCriterion[];
  };
}
