import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface CaregiverAvatarProps {
  name: string;
  bg: string;
  accent: string;
  emoji: string;
  allVerified: boolean;
  size?: 'md' | 'lg';
}

export const CaregiverAvatar: React.FC<CaregiverAvatarProps> = ({
  name,
  bg,
  accent,
  emoji,
  allVerified,
  size = 'md',
}) => {
  const dim = size === 'lg' ? 'w-20 h-20 text-2xl' : 'w-16 h-16 text-xl';

  return (
    <div className="relative shrink-0">
      <div
        className={`${dim} rounded-2xl flex flex-col items-center justify-center border border-black/5 shadow-xs select-none`}
        style={{ backgroundColor: bg }}
        aria-label={`${name} 선생님 프로필 이미지`}
      >
        <span className="leading-none" aria-hidden="true">
          {emoji}
        </span>
        <span
          className="text-[11px] font-bold mt-1 tracking-tight"
          style={{ color: accent }}
        >
          {name.slice(1)}
        </span>
      </div>
      {allVerified && (
        <span
          title="4종 인증 완료"
          className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#2F6B4F] text-white flex items-center justify-center ring-2 ring-white shadow-xs"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
        </span>
      )}
    </div>
  );
};
