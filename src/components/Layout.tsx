import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { ArrowLeft, HeartHandshake, ShieldCheck } from 'lucide-react';

interface LayoutProps {
  title?: string;
  showBack?: boolean;
  children: React.ReactNode;
}

const DEMO_STEPS = [
  { label: '1.검색', path: '/' },
  { label: '2.프로필', path: '/caregiver/cg-1' },
  { label: '3.예약결제', path: '/booking/cg-1' },
  { label: '4.돌봄진행', path: '/session/cg-1' },
  { label: '5.후기신고', path: '/review/cg-1' },
];

export const Layout: React.FC<LayoutProps> = ({
  title,
  showBack = false,
  children,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#1F2923] flex flex-col">
      {/* 상단 고정 헤더 */}
      <header className="sticky top-0 z-30 bg-[#FAF8F3]/95 backdrop-blur-md border-b border-[#E7E1D3]">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {showBack ? (
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="w-10 h-10 -ml-2 rounded-xl flex items-center justify-center text-[#1F2923] hover:bg-[#EFEADE] transition-colors"
                aria-label="뒤로 가기"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : null}

            <Link
              to="/"
              className="flex items-center gap-2 font-extrabold tracking-tight text-[#1D4733]"
            >
              <span className="w-8 h-8 rounded-xl bg-[#2F6B4F] text-white flex items-center justify-center shadow-xs">
                <HeartHandshake className="w-4 h-4" />
              </span>
              <span className="text-lg">맡김</span>
            </Link>

            {title && (
              <>
                <span className="text-[#C7C0B0]">/</span>
                <span className="text-sm font-semibold text-[#3C4A42] truncate">
                  {title}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="inline-flex items-center text-[11px] font-bold text-[#1D4733] bg-[#F3EFE5] px-2.5 py-1.5 rounded-full border border-[#DDD6C6]">
              Made by Gemini
            </span>
            <div className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#2F6B4F] bg-[#EBF3EE] px-2.5 py-1.5 rounded-full border border-[#CBE0D2]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>안심 에스크로</span>
            </div>
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-5 pb-28">
        {children}
      </main>

      {/* 발표 시연용 하단 퀵 네비게이션 */}
      <footer className="border-t border-[#E7E1D3] bg-[#F4EFE4] py-4 px-4 mt-auto">
        <div className="max-w-3xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-bold text-[#2F6B4F]">
              발표 시연 퀵 이동 (김서연 선생님 기준)
            </span>
            <span className="text-[11px] text-[#66756C]">
              사람 대 사람 · 신뢰와 책임의 돌봄 매칭 &ldquo;맡김&rdquo;
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {DEMO_STEPS.map((step) => {
              const isActive =
                step.path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(step.path.split('/cg-1')[0]);
              return (
                <Link
                  key={step.path}
                  to={step.path}
                  className={`text-center py-2 px-1 rounded-xl text-[11px] sm:text-xs font-semibold transition-colors border ${
                    isActive
                      ? 'bg-[#2F6B4F] text-white border-[#2F6B4F]'
                      : 'bg-white text-[#3F4E45] border-[#E0D9C8] hover:border-[#2F6B4F] hover:text-[#2F6B4F]'
                  }`}
                >
                  {step.label}
                </Link>
              );
            })}
          </div>
        </div>
      </footer>
    </div>
  );
};
