import React from 'react';
import { MousePointerClick } from 'lucide-react';

interface InteractiveCueProps {
  label: string;
  accent?: 'copper' | 'alpine' | 'neutral';
  variant?: 'pill' | 'inline';
  icon?: 'dot' | 'pointer';
  className?: string;
}

export const InteractiveCue: React.FC<InteractiveCueProps> = ({
  label,
  accent = 'neutral',
  variant = 'pill',
  icon = 'dot',
  className = '',
}) => {
  const dotColor =
    accent === 'copper'
      ? 'bg-[#F2845C]'
      : accent === 'alpine'
      ? 'bg-[#64C8F0]'
      : 'bg-[#F4F6F8]';

  const pingColor =
    accent === 'copper'
      ? 'bg-[#E0633C]/70'
      : accent === 'alpine'
      ? 'bg-[#3AA7D6]/70'
      : 'bg-[#F4F6F8]/55';

  const iconTextColor =
    accent === 'copper'
      ? 'text-[#F2845C]'
      : accent === 'alpine'
      ? 'text-[#64C8F0]'
      : 'text-[#D8E1E8]';

  const containerStyle =
    variant === 'pill'
      ? 'inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.06] px-3 py-1 text-[11px] font-medium tracking-wide text-[#E4EBF0]'
      : 'inline-flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-[#C4D0DA]';

  return (
    <span className={`${containerStyle} ${className}`}>
      {icon === 'pointer' ? (
        <MousePointerClick
          className={`h-3 w-3 shrink-0 ${iconTextColor}`}
          aria-hidden="true"
        />
      ) : (
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 motion-reduce:animate-none ${pingColor}`}
          />
          <span className={`relative inline-flex h-2 w-2 rounded-full ${dotColor}`} />
        </span>
      )}
      <span>{label}</span>
    </span>
  );
};
