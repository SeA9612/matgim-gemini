import React, { useState } from 'react';
import { Link, useParams } from 'react-router';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileWarning,
  Heart,
  MessageSquare,
  ShieldCheck,
  Star,
  UserCheck,
} from 'lucide-react';
import caregiversData from '../data/caregivers.json';
import type { Caregiver, SubmittedReport } from '../types';
import { Layout } from '../components/Layout';
import { CaregiverAvatar } from '../components/CaregiverAvatar';
import {
  getBookingByCaregiver,
  loadReportByCaregiver,
  saveBooking,
  saveReport,
  saveReview,
} from '../utils/storage';

const caregivers = caregiversData as Caregiver[];

type ReportCategory = '안전사고' | '시간 미준수' | '기타';

const REPORT_CATEGORIES: {
  id: ReportCategory;
  title: string;
  desc: string;
}[] = [
  {
    id: '안전사고',
    title: '안전사고',
    desc: '아이 부상, 알레르기 사고, 가정 내 파손 등 배상책임보험 대상',
  },
  {
    id: '시간 미준수',
    title: '시간 미준수',
    desc: '무단 지각, 조기 퇴근, 사전 협의 없는 일정 변경',
  },
  {
    id: '기타',
    title: '기타 불편 사항',
    desc: '소통 불친절, 요청사항 미이행, 기타 서비스 문제',
  },
];

export const ReviewReportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const caregiver = caregivers.find((c) => c.id === id) ?? caregivers[0];
  const booking = getBookingByCaregiver(caregiver.id);

  const [tab, setTab] = useState<'review' | 'report'>('review');

  // 후기 상태
  const [rating, setRating] = useState(5);
  const [punctuality, setPunctuality] = useState(5);
  const [communication, setCommunication] = useState(5);
  const [childReaction, setChildReaction] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // 신고 상태
  const [reportCategory, setReportCategory] =
    useState<ReportCategory>('안전사고');
  const [reportDesc, setReportDesc] = useState('');
  const [contactPhone, setContactPhone] = useState('010-1234-5678');
  const [submittedReport, setSubmittedReport] =
    useState<SubmittedReport | null>(() => loadReportByCaregiver(caregiver.id));

  const allVerified = caregiver.badges.every((b) => b.verified);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    saveReview({
      bookingId: booking?.id ?? 'MG-DEMO',
      caregiverId: caregiver.id,
      rating,
      punctuality,
      communication,
      childReaction,
      comment:
        comment.trim() ||
        '시간 약속을 잘 지켜주시고 아이와 즐겁게 놀아주셔서 안심이 되었습니다.',
      createdAt: new Date().toLocaleDateString('ko-KR'),
    });
    setReviewSubmitted(true);
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDesc.trim()) return;
    const report: SubmittedReport = {
      reportNumber: `RPT-${Date.now().toString().slice(-6)}`,
      caregiverId: caregiver.id,
      category: reportCategory,
      description: reportDesc.trim(),
      contactPhone: contactPhone.trim() || '010-1234-5678',
      managerName: '김안심 전담 안전매니저',
      insuranceCaseId: `KB-INS-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toLocaleString('ko-KR'),
    };
    saveReport(report);
    if (booking) {
      saveBooking({ ...booking, escrowStatus: 'frozen' });
    }
    setSubmittedReport(report);
  };

  const renderMetricRow = (
    label: string,
    icon: React.ReactNode,
    value: number,
    onChange: (n: number) => void,
  ) => (
    <div className="flex items-center justify-between gap-3 py-2.5 border-b border-[#EFEADF] last:border-b-0">
      <span className="text-sm font-bold text-[#1F2923] flex items-center gap-2">
        {icon}
        {label}
      </span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
              n <= value
                ? 'bg-[#FDF4DF] text-[#E5A32E]'
                : 'bg-[#F4F1E8] text-[#C5C0B2]'
            }`}
            aria-label={`${label} ${n}점`}
          >
            <Star
              className={`w-4 h-4 ${n <= value ? 'fill-[#E5A32E]' : ''}`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <Layout title="후기 · 신고" showBack>
      {/* 상단 선생님 & 에스크로 상태 카드 */}
      <section className="bg-white rounded-3xl p-4 border border-[#E7E1D3] shadow-xs mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <CaregiverAvatar
            name={caregiver.name}
            bg={caregiver.avatarBg}
            accent={caregiver.avatarAccent}
            emoji={caregiver.avatarEmoji}
            allVerified={allVerified}
          />
          <div>
            <p className="text-xs font-bold text-[#2F6B4F]">
              {submittedReport
                ? '신고 접수 · 에스크로 지급 보류'
                : '돌봄 완료 확인 · 에스크로 지급 승인됨'}
            </p>
            <h1 className="text-base font-extrabold text-[#1F2923]">
              {caregiver.name} 선생님 돌봄
            </h1>
            <p className="text-xs text-[#5C6B62]">
              대전 {caregiver.district} · 경력 {caregiver.experienceYears}년
            </p>
          </div>
        </div>
      </section>

      {/* 탭 전환: 후기 작성 vs 신고하기 */}
      <div className="grid grid-cols-2 gap-2 bg-[#EFEADF] p-1.5 rounded-2xl mb-5">
        <button
          type="button"
          onClick={() => setTab('review')}
          className={`min-h-[44px] rounded-xl text-sm font-extrabold transition-all flex items-center justify-center gap-1.5 ${
            tab === 'review'
              ? 'bg-[#2F6B4F] text-white shadow-xs'
              : 'text-[#4F5D55]'
          }`}
        >
          <Star className="w-4 h-4" />
          후기 작성하기
        </button>
        <button
          type="button"
          onClick={() => setTab('report')}
          className={`min-h-[44px] rounded-xl text-sm font-extrabold transition-all flex items-center justify-center gap-1.5 ${
            tab === 'report'
              ? 'bg-[#C93B3B] text-white shadow-xs'
              : 'text-[#6A4A4A]'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          문제 신고하기
        </button>
      </div>

      {/* 후기 작성 탭 */}
      {tab === 'review' &&
        (reviewSubmitted ? (
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#D4E4DA] text-center shadow-xs">
            <div className="w-16 h-16 rounded-full bg-[#EBF3EE] text-[#2F6B4F] flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="text-xl font-extrabold text-[#1F2923]">
              소중한 후기가 등록되었습니다!
            </h2>
            <p className="text-sm text-[#5C6B62] mt-2 leading-relaxed">
              작성하신 후기는 {caregiver.name} 선생님의 프로필에 즉시 반영되어
              다른 부모님들의 신뢰 있는 선택에 큰 도움이 됩니다.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link
                to={`/caregiver/${caregiver.id}`}
                className="flex-1 min-h-[50px] rounded-2xl bg-[#2F6B4F] text-white font-bold text-sm flex items-center justify-center"
              >
                선생님 프로필에서 후기 확인
              </Link>
              <Link
                to="/"
                className="min-h-[50px] px-6 rounded-2xl bg-[#F3EFE5] text-[#39473F] font-semibold text-sm flex items-center justify-center"
              >
                메인으로 돌아가기
              </Link>
            </div>
          </section>
        ) : (
          <form onSubmit={handleSubmitReview} className="space-y-5">
            {/* 전체 별점 */}
            <section className="bg-white rounded-3xl p-5 border border-[#E7E1D3] shadow-xs text-center">
              <h2 className="text-base font-extrabold text-[#1F2923] mb-1">
                오늘 돌봄은 어떠셨나요?
              </h2>
              <p className="text-xs text-[#66756C] mb-4">
                별점을 눌러 종합 만족도를 평가해 주세요
              </p>
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className="w-12 h-12 rounded-2xl bg-[#FAF8F3] border border-[#E7E1D3] flex items-center justify-center transition-transform active:scale-95"
                    aria-label={`별점 ${n}점`}
                  >
                    <Star
                      className={`w-7 h-7 ${
                        n <= rating
                          ? 'fill-[#E5A32E] text-[#E5A32E]'
                          : 'text-[#CFC9BA]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-sm font-extrabold text-[#2F6B4F] mt-3">
                {rating}.0점 / 5.0점
              </p>
            </section>

            {/* 항목별 평가 */}
            <section className="bg-white rounded-3xl p-5 border border-[#E7E1D3] shadow-xs">
              <h3 className="text-base font-extrabold text-[#1F2923] mb-2">
                항목별 상세 평가
              </h3>
              {renderMetricRow(
                '시간 약속',
                <Clock className="w-4 h-4 text-[#2F6B4F]" />,
                punctuality,
                setPunctuality,
              )}
              {renderMetricRow(
                '소통',
                <MessageSquare className="w-4 h-4 text-[#2F6B4F]" />,
                communication,
                setCommunication,
              )}
              {renderMetricRow(
                '아이 반응',
                <Heart className="w-4 h-4 text-[#2F6B4F]" />,
                childReaction,
                setChildReaction,
              )}
            </section>

            {/* 후기 내용 */}
            <section className="bg-white rounded-3xl p-5 border border-[#E7E1D3] shadow-xs">
              <label className="block">
                <span className="text-sm font-extrabold text-[#1F2923] block mb-2">
                  자세한 후기 남기기
                </span>
                <textarea
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="선생님의 돌봄 방식, 아이의 반응, 좋았던 점을 솔직하게 적어 주세요."
                  className="w-full rounded-2xl border border-[#DDD6C6] bg-[#FAF8F3] p-4 text-sm leading-relaxed focus:outline-none focus:border-[#2F6B4F]"
                />
              </label>
            </section>

            <button
              type="submit"
              className="w-full min-h-[54px] rounded-2xl bg-[#2F6B4F] hover:bg-[#255740] text-white font-extrabold text-base shadow-sm transition-colors"
            >
              후기 등록 완료하기
            </button>
          </form>
        ))}

      {/* 신고하기 탭 */}
      {tab === 'report' &&
        (submittedReport ? (
          <section className="bg-white rounded-3xl p-6 border-2 border-[#EBC5C5] shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FEEAEA] text-[#C93B3B] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#C93B3B]">
                  접수 번호 {submittedReport.reportNumber}
                </p>
                <h2 className="text-xl font-extrabold text-[#1F2923]">
                  보험 처리 및 담당자 배정 안내
                </h2>
              </div>
            </div>

            <p className="text-sm text-[#39473F] bg-[#FFF8F8] border border-[#F5D6D6] rounded-2xl p-4 leading-relaxed mb-4">
              신고가 정상 접수되어{' '}
              <strong className="text-[#C93B3B]">
                에스크로 지급이 즉시 보류
              </strong>
              되었으며, 전담 안전 매니저 배정 및 배상책임보험 사전 접수가
              시작되었습니다.
            </p>

            <div className="space-y-3 text-sm bg-[#FAF8F3] rounded-2xl p-4 border border-[#EAE4D7]">
              <div className="flex justify-between gap-2">
                <span className="text-[#66756C]">신고 유형</span>
                <span className="font-bold text-[#C93B3B]">
                  {submittedReport.category}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#66756C]">배정 담당자</span>
                <span className="font-bold text-[#1F2923] inline-flex items-center gap-1">
                  <UserCheck className="w-4 h-4 text-[#2F6B4F]" />
                  {submittedReport.managerName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#66756C]">배상책임보험 접수</span>
                <span className="font-bold text-[#2F6B4F]">
                  KB손해보험 ({submittedReport.insuranceCaseId})
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#66756C]">연락 예정 번호</span>
                <span className="font-bold text-[#1F2923]">
                  {submittedReport.contactPhone} (30분 이내 전화)
                </span>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-[#EBF3EE] p-4 text-xs text-[#24563E] space-y-1.5 leading-relaxed">
              <p className="font-bold text-sm">향후 플랫폼 책임 처리 절차</p>
              <p>1. 전담 매니저가 30분 이내에 부모님께 직접 사실관계를 확인합니다.</p>
              <p>2. 안전사고·파손 시 KB손해보험 배상책임보험(최대 1억 원) 청구를 대행합니다.</p>
              <p>3. 분쟁 해결 시까지 에스크로 결제 금액은 안전하게 보류됩니다.</p>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => setSubmittedReport(null)}
                className="flex-1 min-h-[48px] rounded-2xl bg-[#F3EFE5] text-[#39473F] font-semibold text-sm"
              >
                추가 신고 작성
              </button>
              <Link
                to="/"
                className="flex-1 min-h-[48px] rounded-2xl bg-[#2F6B4F] text-white font-bold text-sm flex items-center justify-center"
              >
                메인으로 돌아가기
              </Link>
            </div>
          </section>
        ) : (
          <form onSubmit={handleSubmitReport} className="space-y-5">
            <section className="bg-white rounded-3xl p-5 border border-[#E7E1D3] shadow-xs">
              <h2 className="text-base font-extrabold text-[#1F2923] flex items-center gap-2 mb-1">
                <FileWarning className="w-5 h-5 text-[#C93B3B]" />
                신고 유형 선택
              </h2>
              <p className="text-xs text-[#5C6B62] mb-4">
                신고 접수 즉시 에스크로 정산이 보류되고 플랫폼 전담 담당자가
                배정됩니다.
              </p>

              <div className="space-y-2.5">
                {REPORT_CATEGORIES.map((cat) => {
                  const active = reportCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setReportCategory(cat.id)}
                      className={`w-full text-left rounded-2xl p-4 border transition-all ${
                        active
                          ? 'bg-[#FFF5F5] border-[#C93B3B] ring-1 ring-[#C93B3B]'
                          : 'bg-[#FAF8F3] border-[#E5DFD2] hover:border-[#C9A5A5]'
                      }`}
                    >
                      <p className="font-extrabold text-sm text-[#1F2923]">
                        {cat.title}
                      </p>
                      <p className="text-xs text-[#5C6B62] mt-0.5">
                        {cat.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="bg-white rounded-3xl p-5 border border-[#E7E1D3] shadow-xs space-y-4">
              <label className="block">
                <span className="text-sm font-extrabold text-[#1F2923] block mb-2">
                  발생 내용 상세 입력 *
                </span>
                <textarea
                  rows={4}
                  required
                  value={reportDesc}
                  onChange={(e) => setReportDesc(e.target.value)}
                  placeholder="발생 시간, 상황, 피해 내용 등을 구체적으로 적어 주시면 담당자가 신속히 보험 처리 및 조치를 도와드립니다."
                  className="w-full rounded-2xl border border-[#DDD6C6] bg-[#FAF8F3] p-4 text-sm leading-relaxed focus:outline-none focus:border-[#C93B3B]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-bold text-[#5C6B62] block mb-1.5">
                  담당자 연락받을 전화번호
                </span>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full min-h-[46px] rounded-2xl border border-[#DDD6C6] bg-[#FAF8F3] px-4 text-sm font-medium focus:outline-none focus:border-[#C93B3B]"
                />
              </label>
            </section>

            <button
              type="submit"
              className="w-full min-h-[54px] rounded-2xl bg-[#C93B3B] hover:bg-[#AF2E2E] text-white font-extrabold text-base shadow-sm transition-colors"
            >
              신고 접수 및 담당자 배정 요청
            </button>
          </form>
        ))}
    </Layout>
  );
};
