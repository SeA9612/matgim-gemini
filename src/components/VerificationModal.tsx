import React from 'react';
import { Calendar, Building2, CheckCircle2, Clock, ShieldCheck, X } from 'lucide-react';
import type { VerificationDetail } from '../types';
import { getBadgeIcon } from './VerificationBadge';

interface VerificationModalProps {
  badge: VerificationDetail | null;
  caregiverName: string;
  onClose: () => void;
}

export const VerificationModal: React.FC<VerificationModalProps> = ({
  badge,
  caregiverName,
  onClose,
}) => {
  if (!badge) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="인증 검증 상세 정보"
    >
      <div
        className="w-full sm:max-w-md bg-[#FAF8F3] rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-[#E2DDD0] animate-in fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                badge.verified
                  ? 'bg-[#E5F1EA] text-[#2F6B4F]'
                  : 'bg-[#F8ECD6] text-[#A4681F]'
              }`}
            >
              {getBadgeIcon(badge.type, 'w-6 h-6')}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                {badge.verified ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2F6B4F]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    맡김 공식 검증 완료
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#A4681F]">
                    <Clock className="w-3.5 h-3.5" />
                    검증 진행 중
                  </span>
                )}
              </div>
              <h3 className="text-lg font-bold text-[#1F2923] mt-0.5">
                {badge.label}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white border border-[#E2DDD0] flex items-center justify-center text-[#5C6B62] hover:text-[#1F2923]"
            aria-label="닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#39473F] bg-white rounded-2xl p-4 border border-[#E8E3D6] leading-relaxed mb-4">
          {badge.summary}
        </p>

        <div className="space-y-3 text-sm">
          <div className="flex items-start gap-3 bg-white/80 rounded-xl p-3 border border-[#ECE7DB]">
            <Calendar className="w-4 h-4 text-[#2F6B4F] mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-[#5C6B62]">언제 검증했나요?</p>
              <p className="font-medium text-[#1F2923] mt-0.5">
                {badge.verifiedAt ? `${badge.verifiedAt} 검증 완료 (정기 재검증 대상)` : '현재 심사 진행 중 (완료 전 표시)'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-white/80 rounded-xl p-3 border border-[#ECE7DB]">
            <Building2 className="w-4 h-4 text-[#2F6B4F] mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-[#5C6B62]">누가 검증했나요?</p>
              <p className="font-medium text-[#1F2923] mt-0.5">{badge.verifiedBy}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-white/80 rounded-xl p-3 border border-[#ECE7DB]">
            <ShieldCheck className="w-4 h-4 text-[#2F6B4F] mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-[#5C6B62]">어떻게 검증했나요?</p>
              <p className="font-medium text-[#1F2923] mt-0.5 leading-relaxed">
                {badge.method}
              </p>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-[#6B7A70] mt-4 text-center">
          {caregiverName} 선생님의 검증 기록은 맡김 플랫폼의 책임 하에 보관됩니다.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full min-h-[48px] rounded-2xl bg-[#2F6B4F] hover:bg-[#255740] text-white font-semibold text-sm transition-colors"
        >
          확인했어요
        </button>
      </div>
    </div>
  );
};
