export type BadgeType = 'identity' | 'certificate' | 'criminal' | 'insurance';

export interface VerificationDetail {
  type: BadgeType;
  verified: boolean;
  label: string;
  shortLabel: string;
  verifiedAt?: string;
  verifiedBy: string;
  method: string;
  summary: string;
  pendingReason?: string;
}

export interface ReviewItem {
  id: string;
  parentName: string;
  childAge: string;
  date: string;
  rating: number;
  punctuality: number;
  communication: number;
  childReaction: number;
  content: string;
}

export interface CareerEntry {
  period: string;
  organization: string;
  role: string;
}

export interface Caregiver {
  id: string;
  name: string;
  age: number;
  district: string;
  neighborhood: string;
  avatarBg: string;
  avatarAccent: string;
  avatarEmoji: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  hourlyRate: number;
  tagline: string;
  bio: string;
  specialties: string[];
  availableDays: string[];
  availableTime: string;
  ageGroups: string[];
  aiMatchReason: string;
  badges: VerificationDetail[];
  careers: CareerEntry[];
  reviews: ReviewItem[];
}

export interface SearchFilterState {
  district: string;
  date: string;
  startTime: string;
  endTime: string;
  childAge: string;
  verifiedOnly: boolean;
  sortBy: 'recommended' | 'rating' | 'rateAsc' | 'rateDesc';
}

export interface BookingRecord {
  id: string;
  caregiverId: string;
  caregiverName: string;
  date: string;
  startTime: string;
  endTime: string;
  hours: number;
  hourlyRate: number;
  totalAmount: number;
  childName: string;
  childAge: string;
  notes: string;
  escrowStatus: 'held' | 'released' | 'frozen';
  sessionStage: 0 | 1 | 2 | 3; // 0: 예약확정, 1: 도착(출근체크), 2: 돌봄중, 3: 종료(퇴근체크)
  createdAt: string;
}

export interface SessionFeedItem {
  id: string;
  stage: number;
  time: string;
  sender: 'caregiver' | 'system' | 'parent';
  message: string;
  photoTitle?: string;
  photoCaption?: string;
  photoPalette?: string;
  photoScene?: 'arrival' | 'reading' | 'snack' | 'play';
}

export interface SubmittedReview {
  bookingId: string;
  caregiverId: string;
  rating: number;
  punctuality: number;
  communication: number;
  childReaction: number;
  comment: string;
  createdAt: string;
}

export interface SubmittedReport {
  reportNumber: string;
  caregiverId: string;
  category: '안전사고' | '시간 미준수' | '기타';
  description: string;
  contactPhone: string;
  managerName: string;
  insuranceCaseId: string;
  createdAt: string;
}
