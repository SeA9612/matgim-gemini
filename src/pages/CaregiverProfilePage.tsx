import React, { useState } from 'react';
import { Link, useParams } from 'react-router';
import {
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import caregiversData from '../data/caregivers.json';
import type { Caregiver, VerificationDetail } from '../types';
import { Layout } from '../components/Layout';
import { CaregiverAvatar } from '../components/CaregiverAvatar';
import { VerificationBadge } from '../components/VerificationBadge';
import { VerificationModal } from '../components/VerificationModal';
import { formatWon, loadReviewsByCaregiver } from '../utils/storage';

const caregivers = caregiversData as Caregiver[];

export const CaregiverProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const caregiver = caregivers.find((c) => c.id === id) ?? caregivers[0];
  const [selectedBadge, setSelectedBadge] = useState<VerificationDetail | null>(
    null,
  );

  const localReviews = loadReviewsByCaregiver(caregiver.id);
  const allReviews = [
    ...localReviews.map((r, idx) => ({
      id: `local-${idx}`,
      parentName: '우리 아이 부모님 (방금 작성)',
      childAge: '최근 돌봄 완료',
      date: r.createdAt,
      rating: r.rating,
      punctuality: r.punctuality,
      communication: r.communication,
      childReaction: r.childReaction,
      content: r.comment,
    })),
    ...caregiver.reviews,
  ];

  const verifiedCount = caregiver.badges.filter((b) => b.verified).length;
  const allVerified = verifiedCount === 4;

  return (
    <Layout title={`${caregiver.name} 선생님`} showBack>
      {/* 상단 기본 프로필 카드 */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7E1D3] shadow-xs mb-5">
        <div className="flex items-start gap-4">
          <CaregiverAvatar
            name={caregiver.name}
            bg={caregiver.avatarBg}
            accent={caregiver.avatarAccent}
            emoji={caregiver.avatarEmoji}
            allVerified={allVerified}
            size="lg"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#1F2923]">
                {caregiver.name} 선생님
              </h1>
              <span className="text-xs font-semibold text-[#5C6B62] bg-[#F3EFE5] px-2.5 py-1 rounded-full">
                {caregiver.age}세 · 경력 {caregiver.experienceYears}년
              </span>
            </div>
            <p className="text-sm text-[#5C6B62] flex items-center gap-1 mt-1">
              <MapPin className="w-4 h-4 text-[#2F6B4F] shrink-0" />
              대전 {caregiver.district} ({caregiver.neighborhood})
            </p>
            <div className="flex items-center gap-3 mt-2.5 text-sm">
              <span className="inline-flex items-center gap-1 font-extrabold text-[#1F2923]">
                <Star className="w-4 h-4 fill-[#E5A32E] text-[#E5A32E]" />
                {caregiver.rating.toFixed(1)}
              </span>
              <span className="text-[#66756C]">후기 {allReviews.length}개</span>
              <span className="font-extrabold text-[#2F6B4F] ml-auto">
                {formatWon(caregiver.hourlyRate)}/시간
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {caregiver.specialties.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F3EFE5] text-[#39473F]"
            >
              #{tag}
            </span>
          ))}
        </div>

        <div className="mt-4 p-3 rounded-2xl bg-[#F4F9F6] border border-[#D8E8DE] text-xs text-[#275740] flex items-start gap-2">
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>AI 추천 보조:</strong> {caregiver.aiMatchReason}. 최종 선택은
            아래 4종 검증 내역과 후기를 확인하신 뒤 직접 결정해 주세요.
          </span>
        </div>
      </section>

      {/* 인증 배지 4종 대형 섹션 */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7E1D3] shadow-xs mb-5">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-lg font-extrabold text-[#1F2923] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#2F6B4F]" />
            맡김 4대 신뢰 인증 ({verifiedCount}/4)
          </h2>
          <span className="text-xs font-semibold text-[#2F6B4F]">
            배지 클릭 시 검증 상세
          </span>
        </div>
        <p className="text-xs text-[#5C6B62] mb-4">
          각 배지를 누르면 <strong>언제, 누가, 어떻게 검증했는지</strong> 투명하게
          확인할 수 있습니다.
        </p>

        <div className="grid grid-cols-2 gap-3">
          {caregiver.badges.map((badge) => (
            <VerificationBadge
              key={badge.type}
              badge={badge}
              size="lg"
              onClick={() => setSelectedBadge(badge)}
            />
          ))}
        </div>
      </section>

      {/* 자기소개 */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7E1D3] shadow-xs mb-5">
        <h2 className="text-base font-extrabold text-[#1F2923] mb-2.5">
          선생님 자기소개
        </h2>
        <p className="text-sm text-[#39473F] leading-relaxed whitespace-pre-line">
          {caregiver.bio}
        </p>
      </section>

      {/* 가능한 요일 · 시간 & 돌봄 연령 */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7E1D3] shadow-xs mb-5">
        <h2 className="text-base font-extrabold text-[#1F2923] flex items-center gap-2 mb-3">
          <CalendarDays className="w-4 h-4 text-[#2F6B4F]" />
          돌봄 가능 요일 · 시간
        </h2>
        <div className="flex flex-wrap gap-2 mb-3">
          {['월', '화', '수', '목', '금', '토', '일'].map((day) => {
            const active = caregiver.availableDays.includes(day);
            return (
              <span
                key={day}
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold border ${
                  active
                    ? 'bg-[#2F6B4F] text-white border-[#2F6B4F]'
                    : 'bg-[#F6F3EB] text-[#A2ABA5] border-[#EAE4D7]'
                }`}
              >
                {day}
              </span>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm text-[#39473F] bg-[#FAF8F3] rounded-2xl p-3.5 border border-[#ECE7DB]">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Clock className="w-4 h-4 text-[#2F6B4F]" />
            {caregiver.availableTime}
          </span>
          <span className="text-[#C7C0B0]">|</span>
          <span className="text-xs sm:text-sm text-[#5C6B62]">
            가능 연령: {caregiver.ageGroups.join(', ')}
          </span>
        </div>
      </section>

      {/* 경력 상세 */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7E1D3] shadow-xs mb-5">
        <h2 className="text-base font-extrabold text-[#1F2923] flex items-center gap-2 mb-4">
          <Briefcase className="w-4 h-4 text-[#2F6B4F]" />
          주요 경력 상세
        </h2>
        <div className="space-y-4">
          {caregiver.careers.map((item, idx) => (
            <div key={idx} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span className="w-3 h-3 rounded-full bg-[#2F6B4F] mt-1.5" />
                {idx < caregiver.careers.length - 1 && (
                  <span className="w-0.5 flex-1 bg-[#D5E2DA] my-1" />
                )}
              </div>
              <div className="pb-1">
                <p className="text-xs font-semibold text-[#2F6B4F]">
                  {item.period}
                </p>
                <p className="text-sm font-bold text-[#1F2923] mt-0.5">
                  {item.organization}
                </p>
                <p className="text-xs text-[#5C6B62] mt-0.5">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 부모님 후기 목록 */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E7E1D3] shadow-xs mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-extrabold text-[#1F2923]">
            실제 돌봄 후기 ({allReviews.length})
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2F6B4F]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            에스크로 완료 인증 후기
          </span>
        </div>

        <div className="space-y-3.5">
          {allReviews.map((review) => (
            <article
              key={review.id}
              className="rounded-2xl bg-[#FAF8F3] p-4 border border-[#ECE7DB]"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div>
                  <span className="text-sm font-bold text-[#1F2923]">
                    {review.parentName}
                  </span>
                  <span className="text-xs text-[#66756C] ml-2">
                    {review.childAge}
                  </span>
                </div>
                <span className="text-xs text-[#7D8C83]">{review.date}</span>
              </div>
              <div className="flex items-center gap-2 text-xs mb-2">
                <span className="inline-flex items-center gap-0.5 font-bold text-[#1F2923]">
                  <Star className="w-3.5 h-3.5 fill-[#E5A32E] text-[#E5A32E]" />
                  {review.rating.toFixed(1)}
                </span>
                <span className="text-[#7D8C83]">
                  시간약속 {review.punctuality} · 소통 {review.communication} ·
                  아이반응 {review.childReaction}
                </span>
              </div>
              <p className="text-sm text-[#39473F] leading-relaxed">
                {review.content}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* 하단 고정 예약 바 */}
      <div className="fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-[#E4DEC9] px-4 py-3 shadow-lg">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#66756C]">에스크로 안전 결제</p>
            <p className="text-lg font-extrabold text-[#1F2923]">
              {formatWon(caregiver.hourlyRate)}
              <span className="text-xs font-medium text-[#66756C]"> / 시간</span>
            </p>
          </div>
          <Link
            to={`/booking/${caregiver.id}`}
            className="flex-1 max-w-xs min-h-[50px] rounded-2xl bg-[#2F6B4F] hover:bg-[#255740] text-white font-bold text-base flex items-center justify-center transition-colors shadow-sm"
          >
            예약하기
          </Link>
        </div>
      </div>

      <VerificationModal
        badge={selectedBadge}
        caregiverName={caregiver.name}
        onClose={() => setSelectedBadge(null)}
      />
    </Layout>
  );
};
