export const OPPORTUNITY_TYPE_LABELS: Record<string, string> = {
  INTERNSHIP: 'تدريب',
  FULL_TIME_JOB: 'دوام كامل',
  PART_TIME_JOB: 'دوام جزئي',
  TEMPORARY_ROLE: 'عمل مؤقت',
  REMOTE_LEGAL_SUPPORT: 'دعم قانوني عن بُعد',
  LEGAL_RESEARCH_SUPPORT: 'بحث قانوني',
  LEGAL_DRAFTING_SUPPORT: 'صياغة قانونية',
  TRANSLATION_SUPPORT: 'ترجمة قانونية',
  COURT_COVERAGE: 'تغطية جلسات',
  PROCEDURE_SUPPORT: 'إنهاء إجراءات',
  DOCUMENT_COLLECTION: 'جمع مستندات',
  CORPORATE_PROCEDURES: 'إجراءات شركات',
  OTHER: 'أخرى',
};

export const WORK_MODE_LABELS: Record<string, string> = {
  ONSITE: 'من مقر العمل',
  REMOTE: 'عن بُعد',
  HYBRID: 'هجين',
};

export const COMPENSATION_TYPE_LABELS: Record<string, string> = {
  MONTHLY_SALARY: 'راتب شهري',
  DAILY_RATE: 'أجر يومي',
  FIXED_TASK_FEE: 'مقابل ثابت للمهمة',
  HOURLY_RATE: 'أجر بالساعة',
  PAID_INTERNSHIP: 'تدريب مدفوع',
  UNPAID_INTERNSHIP: 'تدريب غير مدفوع',
  NEGOTIABLE: 'قابل للتفاوض',
};

export const OPPORTUNITY_STATUS_LABELS: Record<string, string> = {
  DRAFT: 'مسودة',
  PENDING_REVIEW: 'قيد المراجعة',
  PUBLISHED: 'منشورة',
  PAUSED: 'متوقفة',
  FILLED: 'اكتمل العدد',
  EXPIRED: 'منتهية',
  REJECTED: 'مرفوضة',
  ARCHIVED: 'مؤرشفة',
};

export const APPLICATION_STATUS_LABELS: Record<string, string> = {
  SUBMITTED: 'تم التقديم',
  VIEWED: 'تمت المشاهدة',
  UNDER_REVIEW: 'قيد المراجعة',
  SHORTLISTED: 'القائمة المختصرة',
  CONTACT_REQUESTED: 'طلب تواصل',
  CONTACT_APPROVED: 'تمت الموافقة على التواصل',
  CONTACT_DECLINED: 'تم رفض التواصل',
  INTERVIEW: 'مقابلة',
  OFFERED: 'تم تقديم عرض',
  HIRED: 'تم التعيين',
  NOT_SELECTED: 'لم يتم الاختيار',
  WITHDRAWN: 'تم السحب',
  CLOSED: 'مغلق',
};

export const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'مدير أعلى',
  ADMIN: 'مدير',
  MODERATOR: 'مراجع محتوى',
  SUPPORT_AGENT: 'دعم فني',
  LAW_STUDENT: 'طالب حقوق',
  LAW_GRADUATE: 'خريج حقوق',
  TRAINEE_LAWYER: 'محامٍ تحت التدريب',
  REGISTERED_LAWYER: 'محامٍ مقيد',
  OFFICE_OWNER: 'مالك مكتب',
  OFFICE_RECRUITER: 'مسؤول توظيف',
  OFFICE_REVIEWER: 'مراجع طلبات',
};

export function statusTone(status: string): string {
  if (['PUBLISHED', 'ACTIVE', 'HIRED', 'APPROVED', 'CONTACT_APPROVED', 'VERIFIED'].includes(status)) {
    return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  }
  if (['REJECTED', 'NOT_SELECTED', 'DECLINED', 'CONTACT_DECLINED', 'SUSPENDED', 'DELETED'].includes(status)) {
    return 'bg-red-100 text-red-800 border-red-200';
  }
  if (['PENDING_REVIEW', 'UNDER_REVIEW', 'SUBMITTED', 'PENDING', 'CONTACT_REQUESTED'].includes(status)) {
    return 'bg-amber-100 text-amber-800 border-amber-200';
  }
  if (['DRAFT', 'PAUSED', 'ARCHIVED', 'WITHDRAWN', 'CLOSED', 'EXPIRED'].includes(status)) {
    return 'bg-slate-100 text-slate-700 border-slate-200';
  }
  return 'bg-blue-100 text-blue-800 border-blue-200';
}

export const CONTACT_STATUS_LABELS: Record<string, string> = {
  PENDING: 'بانتظار الرد',
  APPROVED: 'تمت الموافقة',
  DECLINED: 'مرفوض',
  EXPIRED: 'منتهي الصلاحية',
};

export const REPORT_STATUS_LABELS: Record<string, string> = {
  PENDING: 'قيد الانتظار',
  UNDER_REVIEW: 'قيد المراجعة',
  RESOLVED: 'تم الحل',
  DISMISSED: 'تم الاستبعاد',
};

export const BAR_DEGREE_LABELS: Record<string, string> = {
  NOT_REGISTERED: 'غير مقيد',
  GENERAL_ROLL: 'القائمة العامة',
  TRAINEE: 'متدرب',
  PRIMARY: 'الدرجة الأولى',
  APPEAL: 'الاستئناف',
  CASSATION: 'النقض',
};

export const REPORT_TYPE_LABELS: Record<string, string> = {
  INAPPROPRIATE_CONTENT: 'محتوى غير مناسب',
  FAKE_PROFILE: 'حساب مزيف',
  SPAM: 'محتوى مزعج',
  HARASSMENT: 'مضايقة',
  FRAUD: 'احتيال',
  OTHER: 'أخرى',
};
