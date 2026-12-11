interface AppLogoProps {
  isLight: boolean;
  size?: number;
  className?: string;
}

/**
 * In Threes brand mark (three calm horizontal bars in warm ochre, sage green, and horizon blue):
 * Three equal-length bars (ochre, distinct green, blue) inside a quiet,
 * light/dark-aware plain tile with crisp edge separation over photography.
 */
export function AppLogo({ isLight, size = 28, className = '' }: AppLogoProps) {
  const colors = isLight
    ? ['#914916', '#256338', '#285f8a']
    : ['#efb25f', '#9ad776', '#8ac5e8'];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 rounded-[6px] border ${
        isLight
          ? 'bg-[#f5eddd] border-[#d8cdbb] shadow-[0_1px_4px_rgba(0,0,0,0.12)]'
          : 'bg-[#30343a] border-[#59615d]/80 shadow-[0_2px_7px_rgba(0,0,0,0.28)]'
      } ${className}`}
      style={{ width: size, height: Math.round(size * 0.93), padding: Math.max(3, Math.round(size * 0.12)) }}
    >
      <svg viewBox="0 0 32 28" fill="none" className="w-full h-full">
        <path
          d="M3 5H29"
          stroke={colors[0]}
          strokeWidth="4.8"
          strokeLinecap="round"
        />
        <path
          d="M3 14H29"
          stroke={colors[1]}
          strokeWidth="4.8"
          strokeLinecap="round"
        />
        <path
          d="M3 23H29"
          stroke={colors[2]}
          strokeWidth="4.8"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
