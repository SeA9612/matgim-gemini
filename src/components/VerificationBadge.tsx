import React from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  FileSearch,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type { BadgeType, VerificationDetail } from '../types';

export function getBadgeIcon(type: BadgeType, className = 'w-4 h-4') {
  switch (type) {
    case 'identity':
      return <UserCheck className={className} />;
    case 'certificate':
      return <Award className={className} />;
    case 'criminal':
      return <FileSearch className={className} />;
    case 'insurance':
      return <ShieldCheck className={className} />;
  }
}

interface BadgeChipProps {
  badge: VerificationDetail;
  size?: 'sm' | 'lg';
  onClick?: () => void;
}

export const VerificationBadge: React.FC<BadgeChipProps> = ({
  badge,
  size = 'sm',
  onClick,
}) => {
  if (size === 'lg') {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`group flex flex-col items-start justify-between text-left rounded-2xl p-4 border transition-all active:scale-[0.98] min-h-[112px] w-full ${
          badge.verified
            ? 'bg-white border-[#C8DDD0] hover:border-[#2F6B4F] hover:shadow-md'
            : 'bg-[#FDF8EE] border-dashed border-[#DFC08E] hover:border-[#B87A2B]'
        }`}
      >
        <div className="flex items-center justify-between w-full mb-2">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              badge.verified
                ? 'bg-[#EBF3EE] text-[#2F6B4F]'
                : 'bg-[#F8ECD6] text-[#A4681F]'
            }`}
          >
            {getBadgeIcon(badge.type, 'w-5 h-5')}
          </div>
          {badge.verified ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2F6B4F] bg-[#EBF3EE] px-2 py-0.5 rounded-full">
              <CheckCircle2 className="w-3 h-3" />
              검증 완료
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#A4681F] bg-[#F8ECD6] px-2 py-0.5 rounded-full">
              <Clock className="w-3 h-3" />
              진행 중
            </span>
          )}
        </div>
        <div>
          <p className="font-bold text-[15px] text-[#1F2923] leading-snug">
            {badge.shortLabel}
          </p>
          <p className="text-xs text-[#5C6B62] mt-1 group-hover:text-[#2F6B4F] transition-colors">
            눌러서 검증 상세 보기 →
          </p>
        </div>
      </button>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${
        badge.verified
          ? 'bg-[#EEF5F0] text-[#24563E] border-[#CBE0D2]'
          : 'bg-[#FDF7EB] text-[#9A631D] border-dashed border-[#E2C693]'
      }`}
    >
      {getBadgeIcon(badge.type, 'w-3.5 h-3.5 shrink-0')}
      <span>{badge.shortLabel}</span>
    </span>
  );
};
