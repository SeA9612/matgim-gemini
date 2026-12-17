import React, { useState } from 'react';
import { Link, useParams } from 'react-router';
import {
  AlertCircle,
  ArrowRight,
  Baby,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import caregiversData from '../data/caregivers.json';
import type { BookingRecord, Caregiver } from '../types';
import { Layout } from '../components/Layout';
import { CaregiverAvatar } from '../components/CaregiverAvatar';
import {
  calculateHours,
  formatWon,
  loadSearchFilter,
  saveBooking,
} from '../utils/storage';

const caregivers = caregiversData as Caregiver[];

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

const QUICK_NOTES = [
  '견과류 알레르기 있음',
  '달걀·우유 주의',
  '처음엔 낯가림 있음',
  '오후 간식 냉장고 준비됨',
  '스마트폰 시청 금지',
];

export const BookingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const caregiver = caregivers.find((c) => c.id === id) ?? caregivers[0];
  const savedSearch = loadSearchFilter();

  const [date, setDate] = useState(savedSearch.date);
  const [startTime, setStartTime] = useState(savedSearch.startTime);
  const [endTime, setEndTime] = useState(savedSearch.endTime);
  const [childName, setChildName] = useState('김민준');
  const [childAge, setChildAge] = useState(
    savedSearch.childAge === '전체' ? '유아 (3~5세)' : savedSearch.childAge,
  );
  const [notes, setNotes] = useState(
    '견과류 알레르기가 있어 준비해 둔 사과·우유 간식만 부탁드립니다.',
  );
  const [isPaying, setIsPaying] = useState(false);
  const [completedBooking, setCompletedBooking] =
    useState<BookingRecord | null>(null);

  const hours = calculateHours(startTime, endTime);
  const totalAmount = Math.round(caregiver.hourlyRate * hours);
  const allVerified = caregiver.badges.every((b) => b.verified);

  const appendQuickNote = (chip: string) => {
    if (notes.includes(chip)) return;
    setNotes((prev) => (prev.trim() ? `${prev.trim()} / ${chip}` : chip));
  };

  const handleFakePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!childName.trim()) return;
    setIsPaying(true);

    setTimeout(() => {
      const record: BookingRecord = {
        id: `MG-${Date.now().toString().slice(-6)}`,
        caregiverId: caregiver.id,
        caregiverName: caregiver.name,
        date,
        startTime,
        endTime,
        hours,
        hourlyRate: caregiver.hourlyRate,
        totalAmount,
        childName: childName.trim(),
        childAge,
        notes: notes.trim() || '특이사항 없음',
        escrowStatus: 'held',
        sessionStage: 0,
        createdAt: new Date().toLocaleDateString('ko-KR'),
      };
      saveBooking(record);
      setCompletedBooking(record);
      setIsPaying(false);
    }, 650);
  };

  if (completedBooking) {
    return (
      <Layout title="예약 완료" showBack>
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#D4E4DA] shadow-sm text-center">
          <div className="w-16 h-16 rounded-full bg-[#EBF3EE] text-[#2F6B4F] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <p className="text-xs font-bold text-[#2F6B4F] mb-1">
            예약 번호 {completedBooking.id}
          </p>
          <h1 className="text-2xl font-extrabold text-[#1F2923]">
            예약 및 에스크로 예치가 완료되었습니다
          </h1>
          <p className="text-sm text-[#5C6B62] mt-2 leading-relaxed">
            결제 금액{' '}
            <strong className="text-[#2F6B4F]">
              {formatWon(completedBooking.totalAmount)}
            </strong>
            은 맡김 에스크로 계좌에 안전하게 보관되었으며, 돌봄 완료 후 부모님
            확인 시 {completedBooking.caregiverName} 선생님께 지급됩니다.
          </p>

          <div className="mt-6 text-left bg-[#FAF8F3] rounded-2xl p-4 border border-[#EAE4D6] space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#66756C]">담당 선생님</span>
              <span className="font-bold text-[#1F2923]">
                {completedBooking.caregiverName} 선생님
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#66756C]">돌봄 일시</span>
              <span className="font-bold text-[#1F2923]">
                {completedBooking.date} · {completedBooking.startTime}~
                {completedBooking.endTime} ({completedBooking.hours}시간)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#66756C]">아이 정보</span>
              <span className="font-bold text-[#1F2923]">
                {completedBooking.childName} ({completedBooking.childAge})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#66756C]">결제 상태</span>
              <span className="font-bold text-[#2F6B4F]">
                에스크로 보관 중 (지급 대기)
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <Link
              to={`/session/${caregiver.id}`}
              className="flex-1 min-h-[52px] rounded-2xl bg-[#2F6B4F] hover:bg-[#255740] text-white font-bold text-base flex items-center justify-center gap-2 transition-colors"
            >
              돌봄 진행 화면으로 이동
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/"
              className="min-h-[52px] px-5 rounded-2xl bg-[#F3EFE5] text-[#39473F] font-semibold text-sm flex items-center justify-center"
            >
              홈으로
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout title="예약 · 결제" showBack>
      {/* 선생님 요약 카드 */}
      <section className="bg-white rounded-3xl p-4 border border-[#E7E1D3] shadow-xs mb-5 flex items-center gap-3.5">
        <CaregiverAvatar
          name={caregiver.name}
          bg={caregiver.avatarBg}
          accent={caregiver.avatarAccent}
          emoji={caregiver.avatarEmoji}
          allVerified={allVerified}
        />
        <div className="flex-1 min-w-0">
          <h1 className="text-base font-extrabold text-[#1F2923]">
            {caregiver.name} 선생님 예약
          </h1>
          <p className="text-xs text-[#5C6B62] mt-0.5">
            대전 {caregiver.district} · 경력 {caregiver.experienceYears}년 ·{' '}
            {formatWon(caregiver.hourlyRate)}/시간
          </p>
        </div>
      </section>

      <form onSubmit={handleFakePayment} className="space-y-5">
        {/* 날짜 및 시간 */}
        <section className="bg-white rounded-3xl p-5 border border-[#E7E1D3] shadow-xs">
          <h2 className="text-base font-extrabold text-[#1F2923] flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4 text-[#2F6B4F]" />
            돌봄 날짜 · 시간 선택
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-[#5C6B62] block mb-1.5">
                날짜
              </span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[46px] rounded-2xl border border-[#DDD6C6] bg-[#FAF8F3] px-3.5 text-sm font-medium focus:outline-none focus:border-[#2F6B4F]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#5C6B62] flex items-center gap-1 mb-1.5">
                <Clock className="w-3.5 h-3.5 text-[#2F6B4F]" />
                시작 시간
              </span>
              <select
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full min-h-[46px] rounded-2xl border border-[#DDD6C6] bg-[#FAF8F3] px-3.5 text-sm font-medium focus:outline-none focus:border-[#2F6B4F]"
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#5C6B62] flex items-center gap-1 mb-1.5">
                <Clock className="w-3.5 h-3.5 text-[#2F6B4F]" />
                종료 시간
              </span>
              <select
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full min-h-[46px] rounded-2xl border border-[#DDD6C6] bg-[#FAF8F3] px-3.5 text-sm font-medium focus:outline-none focus:border-[#2F6B4F]"
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {/* 아이 정보 입력 */}
        <section className="bg-white rounded-3xl p-5 border border-[#E7E1D3] shadow-xs">
          <h2 className="text-base font-extrabold text-[#1F2923] flex items-center gap-2 mb-4">
            <Baby className="w-4 h-4 text-[#2F6B4F]" />
            아이 정보 및 특이사항
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <label className="block">
              <span className="text-xs font-semibold text-[#5C6B62] block mb-1.5">
                아이 이름 *
              </span>
              <input
                type="text"
                required
                placeholder="예: 김민준"
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                className="w-full min-h-[46px] rounded-2xl border border-[#DDD6C6] bg-[#FAF8F3] px-3.5 text-sm font-medium focus:outline-none focus:border-[#2F6B4F]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#5C6B62] block mb-1.5">
                아이 나이 *
              </span>
              <select
                value={childAge}
                onChange={(e) => setChildAge(e.target.value)}
                className="w-full min-h-[46px] rounded-2xl border border-[#DDD6C6] bg-[#FAF8F3] px-3.5 text-sm font-medium focus:outline-none focus:border-[#2F6B4F]"
              >
                <option value="영아 (0~2세)">영아 (0~2세)</option>
                <option value="유아 (3~5세)">유아 (3~5세)</option>
                <option value="초등 저학년 (6~9세)">초등 저학년 (6~9세)</option>
                <option value="초등 고학년 (10~12세)">초등 고학년 (10~12세)</option>
              </select>
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-[#5C6B62] flex items-center gap-1 mb-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-[#C97A2B]" />
              특이사항 · 알레르기 · 주의사항
            </span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="식품 알레르기, 복용 중인 약, 아이 성향 등을 자세히 적어 주세요."
              className="w-full rounded-2xl border border-[#DDD6C6] bg-[#FAF8F3] p-3.5 text-sm leading-relaxed focus:outline-none focus:border-[#2F6B4F]"
            />
          </label>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {QUICK_NOTES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => appendQuickNote(chip)}
                className="px-2.5 py-1.5 rounded-xl bg-[#F3EFE5] hover:bg-[#E6DFCF] text-xs font-medium text-[#3F4E45] transition-colors"
              >
                + {chip}
              </button>
            ))}
          </div>
        </section>

        {/* 금액 계산 */}
        <section className="bg-white rounded-3xl p-5 border border-[#E7E1D3] shadow-xs">
          <h2 className="text-base font-extrabold text-[#1F2923] flex items-center gap-2 mb-3">
            <CreditCard className="w-4 h-4 text-[#2F6B4F]" />
            결제 금액 확인
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-[#5C6B62]">
              <span>
                돌봄 시급 ({formatWon(caregiver.hourlyRate)} × {hours}시간)
              </span>
              <span className="font-semibold text-[#1F2923]">
                {formatWon(totalAmount)}
              </span>
            </div>
            <div className="flex justify-between text-[#5C6B62]">
              <span>에스크로 안전 보호 · 배상책임보험</span>
              <span className="font-semibold text-[#2F6B4F]">플랫폼 포함 (0원)</span>
            </div>
            <div className="pt-3 mt-2 border-t border-[#ECE7DB] flex justify-between items-baseline">
              <span className="font-bold text-[#1F2923]">최종 결제 금액</span>
              <span className="text-2xl font-extrabold text-[#2F6B4F]">
                {formatWon(totalAmount)}
              </span>
            </div>
          </div>
        </section>

        {/* 에스크로 안내 박스 */}
        <section className="rounded-3xl bg-[#EBF3EE] border-2 border-[#BBD6C6] p-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#2F6B4F] text-white flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#1C4331] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                맡김 에스크로 안심 결제 보호
              </h3>
              <p className="text-sm font-semibold text-[#255740] mt-1 leading-relaxed">
                &ldquo;결제 금액은 돌봄 완료 후 부모님 확인 시 선생님께
                지급됩니다&rdquo;
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
                <div className="bg-white/90 rounded-xl p-2 text-[#2F6B4F]">
                  1. 부모 결제 예치
                </div>
                <div className="bg-white/90 rounded-xl p-2 text-[#2F6B4F]">
                  2. 돌봄 안전 진행
                </div>
                <div className="bg-white/90 rounded-xl p-2 text-[#2F6B4F]">
                  3. 확인 후 지급
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 결제 버튼 */}
        <button
          type="submit"
          disabled={isPaying}
          className="w-full min-h-[54px] rounded-2xl bg-[#2F6B4F] hover:bg-[#255740] disabled:opacity-60 text-white font-extrabold text-base shadow-sm transition-colors flex items-center justify-center gap-2"
        >
          {isPaying
            ? '에스크로 안전 결제 처리 중...'
            : `${formatWon(totalAmount)} 에스크로 결제하기 (시연용)`}
        </button>
      </form>
    </Layout>
  );
};
