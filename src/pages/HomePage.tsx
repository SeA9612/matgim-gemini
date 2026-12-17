import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Presentation,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Baby,
} from 'lucide-react';
import caregiversData from '../data/caregivers.json';
import type { Caregiver, SearchFilterState } from '../types';
import { Layout } from '../components/Layout';
import { CaregiverAvatar } from '../components/CaregiverAvatar';
import { VerificationBadge } from '../components/VerificationBadge';
import {
  calculateHours,
  formatWon,
  loadSearchFilter,
  saveSearchFilter,
} from '../utils/storage';

const DISTRICTS = ['전체', '유성구', '서구', '중구', '동구', '대덕구'];
const CHILD_AGES = [
  '전체',
  '영아 (0~2세)',
  '유아 (3~5세)',
  '초등 저학년 (6~9세)',
  '초등 고학년 (10~12세)',
];
const TIME_OPTIONS = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
];

const caregivers = caregiversData as Caregiver[];

export const HomePage: React.FC = () => {
  const [filter, setFilter] = useState<SearchFilterState>(() => loadSearchFilter());

  useEffect(() => {
    saveSearchFilter(filter);
  }, [filter]);

  const hours = calculateHours(filter.startTime, filter.endTime);

  const isFullyVerified = (cg: Caregiver) =>
    cg.badges.length === 4 && cg.badges.every((b) => b.verified);

  const filteredCaregivers = useMemo(() => {
    const list = caregivers.filter((cg) => {
      if (filter.district !== '전체' && cg.district !== filter.district) {
        return false;
      }
      if (
        filter.childAge !== '전체' &&
        !cg.ageGroups.includes(filter.childAge)
      ) {
        return false;
      }
      if (filter.verifiedOnly && !isFullyVerified(cg)) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (filter.sortBy === 'rating') {
        return b.rating - a.rating || b.reviewCount - a.reviewCount;
      }
      if (filter.sortBy === 'rateAsc') {
        return a.hourlyRate - b.hourlyRate;
      }
      if (filter.sortBy === 'rateDesc') {
        return b.hourlyRate - a.hourlyRate;
      }
      // recommended: 4종 인증 완료 우선 + 평점순
      const av = isFullyVerified(a) ? 1 : 0;
      const bv = isFullyVerified(b) ? 1 : 0;
      if (av !== bv) return bv - av;
      return b.rating - a.rating;
    });
  }, [filter]);

  const fullVerifiedCount = caregivers.filter(isFullyVerified).length;

  return (
    <Layout>
      {/* 서비스 핵심 가치 히어로 */}
      <section className="rounded-3xl bg-[#2F6B4F] text-white p-5 sm:p-6 shadow-sm mb-5 relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 px-3 py-1 rounded-full mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>사람 대 사람 · 신뢰와 책임의 1:1 돌봄</span>
          </div>
          <h1 className="text-2xl sm:text-[26px] font-extrabold leading-snug tracking-tight">
            검증된 선생님께 안심하고
            <br />
            우리 아이를 맡기세요
          </h1>
          <p className="text-sm text-[#DDECE3] mt-2 leading-relaxed">
            AI는 조건에 맞는 선생님 추천만 보조합니다. 신원·자격·범죄경력·보험
            검증과 에스크로 결제 보호는{' '}
            <strong className="text-white font-semibold">
              사람과 맡김 플랫폼
            </strong>
            이 끝까지 책임집니다.
          </p>
        </div>
        <div
          className="absolute -right-8 -bottom-10 w-36 h-36 rounded-full bg-white/10 pointer-events-none"
          aria-hidden="true"
        />
      </section>

      {/* 검색 조건 입력 카드 */}
      <section className="bg-white rounded-3xl p-5 border border-[#E7E1D3] shadow-xs mb-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-[#1F2923] flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-[#2F6B4F]" />
            돌봄 조건 검색 (대전광역시)
          </h2>
          <span className="text-xs font-semibold text-[#2F6B4F] bg-[#EBF3EE] px-2.5 py-1 rounded-full">
            예상 {hours}시간
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* 지역 */}
          <label className="block">
            <span className="text-xs font-semibold text-[#5C6B62] flex items-center gap-1 mb-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#2F6B4F]" />
              지역 (대전 구 단위)
            </span>
            <select
              value={filter.district}
              onChange={(e) =>
                setFilter((prev) => ({ ...prev, district: e.target.value }))
              }
              className="w-full min-h-[46px] rounded-2xl border border-[#DDD6C6] bg-[#FAF8F3] px-3.5 text-sm font-medium text-[#1F2923] focus:outline-none focus:border-[#2F6B4F]"
            >
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d === '전체' ? '대전 전체 지역' : `대전 ${d}`}
                </option>
              ))}
            </select>
          </label>

          {/* 날짜 */}
          <label className="block">
            <span className="text-xs font-semibold text-[#5C6B62] flex items-center gap-1 mb-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#2F6B4F]" />
              돌봄 날짜
            </span>
            <input
              type="date"
              value={filter.date}
              onChange={(e) =>
                setFilter((prev) => ({ ...prev, date: e.target.value }))
              }
              className="w-full min-h-[46px] rounded-2xl border border-[#DDD6C6] bg-[#FAF8F3] px-3.5 text-sm font-medium text-[#1F2923] focus:outline-none focus:border-[#2F6B4F]"
            />
          </label>

          {/* 시작·종료 시간 */}
          <div className="block">
            <span className="text-xs font-semibold text-[#5C6B62] flex items-center gap-1 mb-1.5">
              <Clock className="w-3.5 h-3.5 text-[#2F6B4F]" />
              시작 · 종료 시간
            </span>
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="시작 시간"
                value={filter.startTime}
                onChange={(e) =>
                  setFilter((prev) => ({ ...prev, startTime: e.target.value }))
                }
                className="w-full min-h-[46px] rounded-2xl border border-[#DDD6C6] bg-[#FAF8F3] px-3 text-sm font-medium text-[#1F2923] focus:outline-none focus:border-[#2F6B4F]"
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                aria-label="종료 시간"
                value={filter.endTime}
                onChange={(e) =>
                  setFilter((prev) => ({ ...prev, endTime: e.target.value }))
                }
                className="w-full min-h-[46px] rounded-2xl border border-[#DDD6C6] bg-[#FAF8F3] px-3 text-sm font-medium text-[#1F2923] focus:outline-none focus:border-[#2F6B4F]"
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 아이 나이 */}
          <label className="block">
            <span className="text-xs font-semibold text-[#5C6B62] flex items-center gap-1 mb-1.5">
              <Baby className="w-3.5 h-3.5 text-[#2F6B4F]" />
              아이 나이
            </span>
            <select
              value={filter.childAge}
              onChange={(e) =>
                setFilter((prev) => ({ ...prev, childAge: e.target.value }))
              }
              className="w-full min-h-[46px] rounded-2xl border border-[#DDD6C6] bg-[#FAF8F3] px-3.5 text-sm font-medium text-[#1F2923] focus:outline-none focus:border-[#2F6B4F]"
            >
              {CHILD_AGES.map((age) => (
                <option key={age} value={age}>
                  {age === '전체' ? '전 연령' : age}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* 필터 및 정렬 바 */}
        <div className="mt-4 pt-4 border-t border-[#EFEADF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[40px]">
            <input
              type="checkbox"
              checked={filter.verifiedOnly}
              onChange={(e) =>
                setFilter((prev) => ({
                  ...prev,
                  verifiedOnly: e.target.checked,
                }))
              }
              className="w-5 h-5 accent-[#2F6B4F] rounded-md cursor-pointer"
            />
            <span className="text-sm font-bold text-[#1F2923]">
              인증 완료 선생님만 보기
            </span>
            <span className="text-xs font-semibold text-[#2F6B4F] bg-[#EBF3EE] px-2 py-0.5 rounded-full">
              4/4 완료 {fullVerifiedCount}명
            </span>
          </label>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(
              [
                ['recommended', '추천순'],
                ['rating', '평점순'],
                ['rateAsc', '시급 낮은순'],
                ['rateDesc', '시급 높은순'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() =>
                  setFilter((prev) => ({ ...prev, sortBy: key }))
                }
                className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors min-h-[36px] ${
                  filter.sortBy === key
                    ? 'bg-[#2F6B4F] text-white'
                    : 'bg-[#F3EFE5] text-[#4C5A52] hover:bg-[#E7E1D3]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 검색 결과 헤더 */}
      <div className="flex items-center justify-between mb-3 px-1">
        <p className="text-sm font-bold text-[#1F2923]">
          검색 결과{' '}
          <span className="text-[#2F6B4F]">{filteredCaregivers.length}명</span>
        </p>
        <p className="text-xs text-[#66756C] flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-[#2F6B4F]" />
          AI 추천 보조 · 최종 선택은 부모님
        </p>
      </div>

      {/* 선생님 카드 목록 */}
      {filteredCaregivers.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 border border-[#E7E1D3] text-center">
          <p className="text-base font-bold text-[#1F2923] mb-1">
            조건에 맞는 선생님이 없습니다
          </p>
          <p className="text-sm text-[#5C6B62] mb-4">
            지역을 &lsquo;대전 전체&rsquo;로 넓히거나 필터를 조정해 보세요.
          </p>
          <button
            type="button"
            onClick={() =>
              setFilter((prev) => ({
                ...prev,
                district: '전체',
                childAge: '전체',
                verifiedOnly: false,
              }))
            }
            className="px-5 py-2.5 rounded-2xl bg-[#2F6B4F] text-white text-sm font-semibold"
          >
            필터 초기화
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCaregivers.map((cg) => {
            const verifiedCount = cg.badges.filter((b) => b.verified).length;
            const allVerified = verifiedCount === 4;
            return (
              <Link
                key={cg.id}
                to={`/caregiver/${cg.id}`}
                className="block bg-white rounded-3xl p-5 border border-[#E7E1D3] hover:border-[#2F6B4F] hover:shadow-md transition-all active:scale-[0.99]"
              >
                <div className="flex items-start gap-4">
                  <CaregiverAvatar
                    name={cg.name}
                    bg={cg.avatarBg}
                    accent={cg.avatarAccent}
                    emoji={cg.avatarEmoji}
                    allVerified={allVerified}
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-lg font-extrabold text-[#1F2923]">
                            {cg.name} 선생님
                          </h3>
                          <span className="text-xs font-semibold text-[#5C6B62] bg-[#F3EFE5] px-2 py-0.5 rounded-full">
                            경력 {cg.experienceYears}년
                          </span>
                        </div>
                        <p className="text-xs text-[#66756C] mt-0.5">
                          대전 {cg.district} · {cg.neighborhood}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-base font-extrabold text-[#2F6B4F]">
                          {formatWon(cg.hourlyRate)}
                        </p>
                        <p className="text-[11px] text-[#66756C]">시간당</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-2 text-xs">
                      <span className="inline-flex items-center gap-1 font-bold text-[#1F2923]">
                        <Star className="w-3.5 h-3.5 fill-[#E5A32E] text-[#E5A32E]" />
                        {cg.rating.toFixed(1)}
                      </span>
                      <span className="text-[#85948B]">
                        후기 {cg.reviewCount}개
                      </span>
                      <span className="text-[#D2CBB9]">|</span>
                      <span
                        className={`font-semibold ${
                          allVerified ? 'text-[#2F6B4F]' : 'text-[#A4681F]'
                        }`}
                      >
                        인증 {verifiedCount}/4
                      </span>
                    </div>

                    <p className="text-sm text-[#39473F] mt-2 line-clamp-2 leading-relaxed">
                      {cg.tagline}
                    </p>
                  </div>
                </div>

                {/* AI 추천 보조 한 줄 */}
                <div className="mt-3.5 px-3 py-2 rounded-2xl bg-[#F6F9F7] border border-[#E2ECE6] text-xs text-[#2E5E47] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    <strong>AI 추천 보조:</strong> {cg.aiMatchReason}
                  </span>
                </div>

                {/* 인증 배지 목록 */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {cg.badges.map((badge) => (
                    <VerificationBadge key={badge.type} badge={badge} />
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* 발표 시연 모드 바로가기 */}
      <section className="mt-7 rounded-3xl bg-[#EBF3EE] border border-[#C6DCCF] p-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#2F6B4F] text-white flex items-center justify-center shrink-0">
            <Presentation className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-[#2F6B4F] uppercase tracking-wider">
              Presentation Mode
            </p>
            <h3 className="text-base font-extrabold text-[#1F2923] mt-0.5">
              시연 모드: 예약 흐름 바로가기
            </h3>
            <p className="text-xs text-[#4C5E54] mt-1 leading-relaxed">
              조별 발표 시연 순서(프로필 검증 모달 → 예약·에스크로 결제 → 돌봄
              진행 타임라인·긴급 연락 → 후기·신고)를 한 번에 체험할 수 있습니다.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                to="/caregiver/cg-1"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#2F6B4F] hover:bg-[#255740] text-white text-sm font-bold transition-colors"
              >
                시연 모드: 예약 흐름 바로가기
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/session/cg-1"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white border border-[#BFD7C9] text-[#24563E] text-sm font-semibold hover:bg-[#F5FAF7]"
              >
                돌봄 진행 화면 바로 보기
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};
