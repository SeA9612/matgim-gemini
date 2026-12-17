import type {
  BookingRecord,
  SearchFilterState,
  SessionFeedItem,
  SubmittedReport,
  SubmittedReview,
} from '../types';

const KEYS = {
  SEARCH: 'matgim_search_filter_v1',
  BOOKINGS: 'matgim_bookings_v1',
  REVIEWS: 'matgim_reviews_v1',
  REPORTS: 'matgim_reports_v1',
  PARENT_MSGS: 'matgim_parent_msgs_v1',
};

export const DEFAULT_SEARCH: SearchFilterState = {
  district: '전체',
  date: '2026-12-18',
  startTime: '15:00',
  endTime: '18:00',
  childAge: '유아 (3~5세)',
  verifiedOnly: false,
  sortBy: 'recommended',
};

export function loadSearchFilter(): SearchFilterState {
  try {
    const raw = localStorage.getItem(KEYS.SEARCH);
    if (!raw) return DEFAULT_SEARCH;
    return { ...DEFAULT_SEARCH, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SEARCH;
  }
}

export function saveSearchFilter(state: SearchFilterState): void {
  try {
    localStorage.setItem(KEYS.SEARCH, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function loadBookings(): Record<string, BookingRecord> {
  try {
    const raw = localStorage.getItem(KEYS.BOOKINGS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getBookingByCaregiver(caregiverId: string): BookingRecord | null {
  const all = loadBookings();
  return all[caregiverId] ?? null;
}

export function saveBooking(record: BookingRecord): void {
  const all = loadBookings();
  all[record.caregiverId] = record;
  try {
    localStorage.setItem(KEYS.BOOKINGS, JSON.stringify(all));
  } catch {
    // ignore
  }
}

export function loadParentMessages(caregiverId: string): SessionFeedItem[] {
  try {
    const raw = localStorage.getItem(KEYS.PARENT_MSGS);
    const all: Record<string, SessionFeedItem[]> = raw ? JSON.parse(raw) : {};
    return all[caregiverId] ?? [];
  } catch {
    return [];
  }
}

export function appendParentMessage(caregiverId: string, item: SessionFeedItem): SessionFeedItem[] {
  try {
    const raw = localStorage.getItem(KEYS.PARENT_MSGS);
    const all: Record<string, SessionFeedItem[]> = raw ? JSON.parse(raw) : {};
    const list = [...(all[caregiverId] ?? []), item];
    all[caregiverId] = list;
    localStorage.setItem(KEYS.PARENT_MSGS, JSON.stringify(all));
    return list;
  } catch {
    return [item];
  }
}

export function saveReview(review: SubmittedReview): void {
  try {
    const raw = localStorage.getItem(KEYS.REVIEWS);
    const all: Record<string, SubmittedReview[]> = raw ? JSON.parse(raw) : {};
    const list = [review, ...(all[review.caregiverId] ?? [])];
    all[review.caregiverId] = list;
    localStorage.setItem(KEYS.REVIEWS, JSON.stringify(all));
  } catch {
    // ignore
  }
}

export function loadReviewsByCaregiver(caregiverId: string): SubmittedReview[] {
  try {
    const raw = localStorage.getItem(KEYS.REVIEWS);
    const all: Record<string, SubmittedReview[]> = raw ? JSON.parse(raw) : {};
    return all[caregiverId] ?? [];
  } catch {
    return [];
  }
}

export function saveReport(report: SubmittedReport): void {
  try {
    const raw = localStorage.getItem(KEYS.REPORTS);
    const all: Record<string, SubmittedReport> = raw ? JSON.parse(raw) : {};
    all[report.caregiverId] = report;
    localStorage.setItem(KEYS.REPORTS, JSON.stringify(all));
  } catch {
    // ignore
  }
}

export function loadReportByCaregiver(caregiverId: string): SubmittedReport | null {
  try {
    const raw = localStorage.getItem(KEYS.REPORTS);
    const all: Record<string, SubmittedReport> = raw ? JSON.parse(raw) : {};
    return all[caregiverId] ?? null;
  } catch {
    return null;
  }
}

export function calculateHours(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if (Number.isNaN(sh) || Number.isNaN(eh)) return 3;
  const diff = (eh * 60 + (em || 0) - (sh * 60 + (sm || 0))) / 60;
  return diff > 0 ? Math.round(diff * 2) / 2 : 1;
}

export function formatWon(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`;
}
