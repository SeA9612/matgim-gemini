import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  Headphones,
  Lock,
  Phone,
  PhoneCall,
  Send,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import caregiversData from '../data/caregivers.json';
import sessionFeedData from '../data/sessionFeed.json';
import type { BookingRecord, Caregiver, SessionFeedItem } from '../types';
import { Layout } from '../components/Layout';
import { CaregiverAvatar } from '../components/CaregiverAvatar';
import {
  appendParentMessage,
  formatWon,
  getBookingByCaregiver,
  loadParentMessages,
  saveBooking,
} from '../utils/storage';

const caregivers = caregiversData as Caregiver[];
const baseFeed = sessionFeedData as SessionFeedItem[];

const STAGES = [
  { id: 0, label: '예약 확정', sub: '에스크로 예치 완료' },
  { id: 1, label: '선생님 도착', sub: '출근 체크 완료' },
  { id: 2, label: '돌봄 중', sub: '실시간 사진 공유' },
  { id: 3, label: '종료', sub: '퇴근 체크 완료' },
] as const;

const PhotoIllustration: React.FC<{
  scene?: SessionFeedItem['photoScene'];
  palette?: string;
  title: string;
  caption?: string;
}> = ({ scene, palette = '#E3EFE7', title, caption }) => {
  const emojiMap = {
    arrival: '🏠🧼',
    reading: '📖🚂',
    snack: '🍎🥛',
    play: '🧸✨',
  };
  const icon = scene ? emojiMap[scene] : '📸';

  return (
    <div
      className="mt-2.5 rounded-2xl p-4 border border-black/5"
      style={{ backgroundColor: palette }}
    >
      <div className="flex items-center justify-between text-[11px] font-semibold text-[#3C4E44] mb-2">
        <span className="inline-flex items-center gap-1">
          <Camera className="w-3.5 h-3.5" />
          돌봄 현장 사진 알림
        </span>
        <span className="bg-white/75 px-2 py-0.5 rounded-full">실시간 전송</span>
      </div>
      <div className="h-28 rounded-xl bg-white/70 flex flex-col items-center justify-center border border-white/80">
        <span className="text-3xl mb-1" aria-hidden="true">
          {icon}
        </span>
        <p className="text-xs font-bold text-[#1F2923]">{title}</p>
        {caption && (
          <p className="text-[11px] text-[#5C6B62] mt-0.5">{caption}</p>
        )}
      </div>
    </div>
  );
};

export const SessionPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const caregiver = caregivers.find((c) => c.id === id) ?? caregivers[0];

  const [booking, setBooking] = useState<BookingRecord>(() => {
    const existing = getBookingByCaregiver(caregiver.id);
    if (existing) return existing;
    const fallback: BookingRecord = {
      id: 'MG-261218',
      caregiverId: caregiver.id,
      caregiverName: caregiver.name,
      date: '2026-12-18',
      startTime: '15:00',
      endTime: '18:00',
      hours: 3,
      hourlyRate: caregiver.hourlyRate,
      totalAmount: caregiver.hourlyRate * 3,
      childName: '김민준',
      childAge: '유아 (3~5세)',
      notes: '견과류 알레르기 주의 · 준비된 사과/우유 간식 제공',
      escrowStatus: 'held',
      sessionStage: 2,
      createdAt: '2026.12.18',
    };
    saveBooking(fallback);
    return fallback;
  });

  const [parentMsgs, setParentMsgs] = useState<SessionFeedItem[]>(() =>
    loadParentMessages(caregiver.id),
  );
  const [replyText, setReplyText] = useState('');
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [callToast, setCallToast] = useState<string | null>(null);

  const updateStage = (nextStage: 0 | 1 | 2 | 3) => {
    const updated: BookingRecord = { ...booking, sessionStage: nextStage };
    setBooking(updated);
    saveBooking(updated);
  };

  const visibleFeed = useMemo(() => {
    const fromTeacher = baseFeed.filter((item) => item.stage <= booking.sessionStage);
    return [...fromTeacher, ...parentMsgs];
  }, [booking.sessionStage, parentMsgs]);

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;
    const newItem: SessionFeedItem = {
      id: `parent-${Date.now()}`,
      stage: booking.sessionStage,
      time: timeStr,
      sender: 'parent',
      message: replyText.trim(),
    };
    const next = appendParentMessage(caregiver.id, newItem);
    setParentMsgs(next);
    setReplyText('');
  };

  const handleTriggerCall = (targetLabel: string) => {
    setShowEmergencyModal(false);
    setCallToast(`${targetLabel} 연결을 시연 중입니다. (목업 알림)`);
    setTimeout(() => setCallToast(null), 3500);
  };

  const handleApproveEscrow = () => {
    const updated: BookingRecord = {
      ...booking,
      sessionStage: 3,
      escrowStatus: 'released',
    };
    setBooking(updated);
    saveBooking(updated);
    setShowConfirmModal(false);
    navigate(`/review/${caregiver.id}`);
  };

  const allVerified = caregiver.badges.every((b) => b.verified);

  return (
    <Layout title="돌봄 진행 중" showBack>
      {/* 긴급 연락 토스트 */}
      {callToast && (
        <div className="mb-4 rounded-2xl bg-[#FFF1F1] border border-[#F2B8B8] px-4 py-3 text-sm font-bold text-[#A52828] flex items-center gap-2">
          <PhoneCall className="w-4 h-4 shrink-0" />
          <span>{callToast}</span>
        </div>
      )}

      {/* 상단 돌봄 요약 + 빨간색 긴급 연락 버튼 */}
      <section className="bg-white rounded-3xl p-5 border border-[#E7E1D3] shadow-xs mb-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <CaregiverAvatar
              name={caregiver.name}
              bg={caregiver.avatarBg}
              accent={caregiver.avatarAccent}
              emoji={caregiver.avatarEmoji}
              allVerified={allVerified}
            />
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2F6B4F] bg-[#EBF3EE] px-2.5 py-0.5 rounded-full">
                <Clock className="w-3 h-3" />
                {STAGES[booking.sessionStage].label}
              </span>
              <h1 className="text-lg font-extrabold text-[#1F2923] mt-1">
                {caregiver.name} 선생님 돌봄
              </h1>
              <p className="text-xs text-[#5C6B62]">
                {booking.date} · {booking.startTime}~{booking.endTime} ·{' '}
                {booking.childName} ({booking.childAge})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowEmergencyModal(true)}
            className="shrink-0 min-h-[44px] px-3.5 py-2 rounded-2xl bg-[#C93B3B] hover:bg-[#AE2D2D] text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <AlertTriangle className="w-4 h-4" />
            긴급 연락
          </button>
        </div>

        {/* 에스크로 예치 상태 뱃지 */}
        <div className="mt-4 pt-3.5 border-t border-[#EFEADF] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#255740]">
            <Lock className="w-3.5 h-3.5" />
            에스크로 보관 금액: <strong>{formatWon(booking.totalAmount)}</strong>
          </span>
          <span
            className={`px-2.5 py-1 rounded-full font-bold ${
              booking.escrowStatus === 'released'
                ? 'bg-[#EBF3EE] text-[#2F6B4F]'
                : 'bg-[#FDF6E7] text-[#9A631D]'
            }`}
          >
            {booking.escrowStatus === 'released'
              ? '지급 승인 완료'
              : '부모 확인 전까지 안전 보관 중'}
          </span>
        </div>
      </section>

      {/* 진행 단계 타임라인 */}
      <section className="bg-white rounded-3xl p-5 border border-[#E7E1D3] shadow-xs mb-5">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-extrabold text-[#1F2923]">
            실시간 돌봄 타임라인
          </h2>
          {booking.sessionStage < 3 ? (
            <button
              type="button"
              onClick={() =>
                updateStage((booking.sessionStage + 1) as 0 | 1 | 2 | 3)
              }
              className="text-xs font-bold text-[#2F6B4F] bg-[#EBF3EE] hover:bg-[#DCECE2] px-3 py-1.5 rounded-xl transition-colors"
            >
              시연: 다음 단계로 →
            </button>
          ) : (
            <span className="text-xs font-bold text-[#2F6B4F]">
              퇴근 체크 완료
            </span>
          )}
        </div>

        <div className="grid grid-cols-4 gap-2">
          {STAGES.map((stage) => {
            const done = booking.sessionStage >= stage.id;
            const current = booking.sessionStage === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => updateStage(stage.id)}
                className={`rounded-2xl p-2.5 text-left border transition-all ${
                  current
                    ? 'bg-[#2F6B4F] text-white border-[#2F6B4F] shadow-xs'
                    : done
                      ? 'bg-[#EBF3EE] text-[#1D4733] border-[#C5DCCE]'
                      : 'bg-[#FAF8F3] text-[#8B9790] border-[#EAE4D7]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-bold">
                    0{stage.id + 1}
                  </span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                </div>
                <p className="text-xs font-extrabold leading-tight">
                  {stage.label}
                </p>
                <p
                  className={`text-[10px] mt-0.5 leading-tight ${
                    current ? 'text-[#DCECE3]' : 'opacity-80'
                  }`}
                >
                  {stage.sub}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 사진 알림 & 메시지 피드 */}
      <section className="bg-white rounded-3xl p-5 border border-[#E7E1D3] shadow-xs mb-6">
        <h2 className="text-base font-extrabold text-[#1F2923] mb-4">
          선생님 사진 알림 · 메시지 피드
        </h2>

        <div className="space-y-4">
          {visibleFeed.map((item) => {
            if (item.sender === 'system') {
              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[#F4F9F6] border border-[#D8E8DE] p-3.5 text-xs text-[#255740] flex items-start gap-2"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold leading-relaxed">
                      {item.message}
                    </p>
                    <p className="text-[11px] text-[#667F70] mt-1">
                      {item.time} · 맡김 안심 시스템
                    </p>
                  </div>
                </div>
              );
            }

            if (item.sender === 'parent') {
              return (
                <div key={item.id} className="flex justify-end">
                  <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-[#2F6B4F] text-white px-4 py-3 text-sm">
                    <p className="leading-relaxed">{item.message}</p>
                    <p className="text-[10px] text-[#CDE3D6] mt-1 text-right">
                      {item.time} · 부모님
                    </p>
                  </div>
                </div>
              );
            }

            return (
              <div key={item.id} className="flex items-start gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-sm shrink-0 border border-black/5"
                  style={{ backgroundColor: caregiver.avatarBg }}
                >
                  {caregiver.avatarEmoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-xs font-bold text-[#1F2923]">
                      {caregiver.name} 선생님
                    </span>
                    <span className="text-[11px] text-[#7D8C83]">
                      {item.time}
                    </span>
                  </div>
                  <div className="rounded-2xl rounded-tl-sm bg-[#FAF8F3] border border-[#EAE4D7] p-3.5 text-sm text-[#2C3831]">
                    <p className="leading-relaxed">{item.message}</p>
                    {item.photoTitle && (
                      <PhotoIllustration
                        scene={item.photoScene}
                        palette={item.photoPalette}
                        title={item.photoTitle}
                        caption={item.photoCaption}
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 부모님 간단 메시지 입력 */}
        <form onSubmit={handleSendReply} className="mt-5 flex gap-2">
          <input
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="선생님께 간단한 메시지를 남겨보세요..."
            className="flex-1 min-h-[46px] rounded-2xl border border-[#DDD6C6] bg-[#FAF8F3] px-4 text-sm focus:outline-none focus:border-[#2F6B4F]"
          />
          <button
            type="submit"
            className="min-h-[46px] px-4 rounded-2xl bg-[#2F6B4F] hover:bg-[#255740] text-white font-bold text-sm inline-flex items-center gap-1.5 transition-colors"
            aria-label="메시지 보내기"
          >
            <Send className="w-4 h-4" />
            전송
          </button>
        </form>
      </section>

      {/* 하단 액션 버튼 (돌봄 완료 확인) */}
      <div className="fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-[#E4DEC9] px-4 py-3 shadow-lg">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowEmergencyModal(true)}
            className="min-h-[50px] px-4 rounded-2xl bg-[#FFF1F1] border border-[#F0BABA] text-[#C93B3B] font-extrabold text-sm inline-flex items-center gap-1.5 shrink-0"
          >
            <AlertTriangle className="w-4 h-4" />
            긴급 연락
          </button>
          <button
            type="button"
            onClick={() => setShowConfirmModal(true)}
            className="flex-1 min-h-[50px] rounded-2xl bg-[#2F6B4F] hover:bg-[#255740] text-white font-extrabold text-base flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <CheckCircle2 className="w-5 h-5" />
            돌봄 완료 확인 (지급 승인)
          </button>
        </div>
      </div>

      {/* 긴급 연락 모달 */}
      {showEmergencyModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
          onClick={() => setShowEmergencyModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="긴급 연락 선택"
        >
          <div
            className="w-full sm:max-w-md bg-[#FAF8F3] rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-[#F1C6C6]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-11 h-11 rounded-2xl bg-[#FEEAEA] text-[#C93B3B] flex items-center justify-center">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-[#1F2923]">
                    긴급 연락 연결
                  </h3>
                  <p className="text-xs text-[#66756C]">
                    위급 상황 시 즉시 연결할 대상을 선택하세요
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEmergencyModal(false)}
                className="w-9 h-9 rounded-full bg-white border border-[#E5DFD2] flex items-center justify-center text-[#5C6B62]"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() =>
                  handleTriggerCall(`${caregiver.name} 선생님 안심번호`)
                }
                className="w-full min-h-[58px] rounded-2xl bg-white hover:bg-[#F3F8F5] border border-[#DCE5DF] p-4 flex items-center justify-between text-left transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-[#2F6B4F]" />
                  <div>
                    <p className="font-bold text-sm text-[#1F2923]">
                      {caregiver.name} 선생님 전화
                    </p>
                    <p className="text-xs text-[#5C6B62]">
                      0507-1234-5678 (안심번호 즉시 연결)
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#2F6B4F]">전화</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleTriggerCall('맡김 24시간 안심 고객센터 (1588-0000)')
                }
                className="w-full min-h-[58px] rounded-2xl bg-white hover:bg-[#F3F8F5] border border-[#DCE5DF] p-4 flex items-center justify-between text-left transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Headphones className="w-5 h-5 text-[#2F6B4F]" />
                  <div>
                    <p className="font-bold text-sm text-[#1F2923]">
                      맡김 24시간 긴급 고객센터
                    </p>
                    <p className="text-xs text-[#5C6B62]">
                      1588-0000 · 전담 안전 매니저 즉시 개입
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#2F6B4F]">연결</span>
              </button>

              <button
                type="button"
                onClick={() => handleTriggerCall('112 경찰청 / 119 구급대')}
                className="w-full min-h-[58px] rounded-2xl bg-[#C93B3B] hover:bg-[#B22F2F] text-white p-4 flex items-center justify-between text-left transition-colors"
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5" />
                  <div>
                    <p className="font-extrabold text-sm">112 / 119 긴급 신고</p>
                    <p className="text-xs text-[#FBDADA]">
                      응급 안전사고 발생 시 즉시 구조 요청
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold bg-white/20 px-2.5 py-1 rounded-lg">
                  즉시 신고
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 돌봄 완료 확인 (에스크로 지급 승인) 모달 */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
          onClick={() => setShowConfirmModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="돌봄 완료 및 지급 승인"
        >
          <div
            className="w-full sm:max-w-md bg-[#FAF8F3] rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-[#DCE5DF]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-[#EBF3EE] text-[#2F6B4F] flex items-center justify-center mb-3">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-[#1F2923]">
              돌봄을 완료하고 지급을 승인할까요?
            </h3>
            <p className="text-sm text-[#5C6B62] mt-2 leading-relaxed">
              완료 확인을 누르시면 에스크로에 보관된{' '}
              <strong className="text-[#2F6B4F]">
                {formatWon(booking.totalAmount)}
              </strong>
              이 {caregiver.name} 선생님께 지급되며, 후기 작성 화면으로
              이동합니다.
            </p>
            <p className="text-xs text-[#9A631D] bg-[#FDF7EB] border border-[#EAD4AA] rounded-xl p-3 mt-3">
              문제가 있었다면 후기 화면의 &lsquo;신고하기&rsquo;에서 즉시 지급
              보류 및 보험 처리를 접수할 수 있습니다.
            </p>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 min-h-[48px] rounded-2xl bg-white border border-[#DDD6C6] text-[#49574F] font-semibold text-sm"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleApproveEscrow}
                className="flex-1 min-h-[48px] rounded-2xl bg-[#2F6B4F] hover:bg-[#255740] text-white font-bold text-sm"
              >
                지급 승인 · 후기 쓰기
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};
