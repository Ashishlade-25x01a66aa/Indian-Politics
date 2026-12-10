import React from 'react';

export interface AvatarTraits {
  skinTone: string;
  hairColor: string;
  hairStyle: number;
  jacketColor: string;
  shirtColor: string;
  hasGlasses: boolean;
  hasTurban: boolean;
  hasBindi: boolean;
  hasMustache: boolean;
  isFemale: boolean;
}

const SKIN_TONES = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#d99b66'];
const HAIR_COLORS = ['#1e293b', '#0f172a', '#334155', '#64748b', '#94a3b8'];
const JACKET_COLORS = ['#1e293b', '#334155', '#7c2d12', '#14532d', '#1e3a8a', '#78350f', '#4c1d95'];

const FEMALE_FIRST_NAMES = new Set([
  'Aditi', 'Ananya', 'Asha', 'Bhavna', 'Devika', 'Geeta', 'Indira', 'Jaya', 'Kavita',
  'Lakshmi', 'Meera', 'Meenakshi', 'Nandini', 'Nirmala', 'Pooja', 'Pratibha', 'Priya',
  'Rashmi', 'Rekha', 'Sarita', 'Seema', 'Shilpa', 'Sneha', 'Subhashree', 'Sudha',
  'Suman', 'Swati', 'Uma', 'Vandana',
]);

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function deriveAvatarTraits(name: string, partyColor = '#f97316'): AvatarTraits {
  const cleanName = name.trim() || 'Leader';
  const firstWord = cleanName.split(/\s+/)[0] ?? '';
  const isFemale = FEMALE_FIRST_NAMES.has(firstWord);
  const h = hashString(cleanName);

  return {
    skinTone: SKIN_TONES[h % SKIN_TONES.length],
    hairColor: HAIR_COLORS[(h >> 3) % HAIR_COLORS.length],
    hairStyle: (h >> 5) % 4,
    jacketColor: h % 3 === 0 ? partyColor : JACKET_COLORS[(h >> 7) % JACKET_COLORS.length],
    shirtColor: h % 2 === 0 ? '#f8fafc' : '#fef3c7',
    hasGlasses: (h >> 9) % 3 === 0,
    hasTurban: !isFemale && (h >> 11) % 7 === 0,
    hasBindi: isFemale && (h >> 12) % 2 === 0,
    hasMustache: !isFemale && (h >> 13) % 3 === 0,
    isFemale,
  };
}

interface CharacterAvatarProps {
  name: string;
  partyColor?: string;
  size?: number;
  roleBadge?: string;
  rankLevel?: 'leader' | 'minister' | 'candidate' | 'worker';
  className?: string;
}

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  name,
  partyColor = '#f97316',
  size = 56,
  roleBadge,
  rankLevel = 'candidate',
  className = '',
}) => {
  const t = deriveAvatarTraits(name, partyColor);
  const gradId = `av-bg-${hashString(name + partyColor)}`;

  return (
    <div
      className={`relative inline-flex shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
      title={roleBadge ? `${name} (${roleBadge})` : name}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        className="rounded-full shadow-lg overflow-hidden"
        aria-label={`Avatar for ${name}`}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor={partyColor} stopOpacity="0.42" />
          </linearGradient>
        </defs>

        {/* Backdrop */}
        <circle cx="40" cy="40" r="39" fill={`url(#${gradId})`} stroke={partyColor} strokeWidth="2.5" />

        {/* Back Hair for Female */}
        {t.isFemale && (
          <path
            d="M20 34 C18 52 22 64 28 67 L52 67 C58 64 62 52 60 34 C58 20 22 20 20 34 Z"
            fill={t.hairColor}
          />
        )}

        {/* Shoulders & Political Attire (Nehru Jacket / Kurta / Saree Shawl) */}
        <path
          d="M14 78 C16 61 27 55 40 55 C53 55 64 61 66 78 Z"
          fill={t.jacketColor}
        />
        {/* Inner Kurta / Shirt Collar */}
        <path d="M32 55 L40 67 L48 55 Z" fill={t.shirtColor} />
        {/* Angavastram / Sash in Party Color */}
        <path d="M23 58 L32 78 L38 78 L28 56 Z" fill={partyColor} opacity="0.9" />

        {/* Neck */}
        <rect x="34" y="45" width="12" height="13" rx="5" fill={t.skinTone} />

        {/* Ears */}
        <circle cx="24" cy="36" r="3.5" fill={t.skinTone} />
        <circle cx="56" cy="36" r="3.5" fill={t.skinTone} />

        {/* Face */}
        <path
          d="M25 32 C25 20 55 20 55 32 C55 45 48 51 40 51 C32 51 25 45 25 32 Z"
          fill={t.skinTone}
        />

        {/* Hair / Turban */}
        {t.hasTurban ? (
          <g>
            <path
              d="M21 31 C20 15 60 15 59 31 C52 25 28 25 21 31 Z"
              fill={partyColor}
            />
            <path d="M24 24 Q40 18 56 24" stroke="#fde047" strokeWidth="1.6" fill="none" opacity="0.7" />
          </g>
        ) : t.isFemale ? (
          <path
            d="M23 33 C23 19 57 19 57 33 C51 25 38 22 23 33 Z"
            fill={t.hairColor}
          />
        ) : (
          <path
            d={
              t.hairStyle % 2 === 0
                ? 'M24 33 C23 18 57 18 56 33 C52 24 33 23 24 33 Z'
                : 'M24 32 C24 19 42 15 56 26 C56 30 56 32 55 33 C47 24 31 25 24 32 Z'
            }
            fill={t.hairColor}
          />
        )}

        {/* Eyebrows */}
        <path d="M30 31 Q33 29.5 36 31" stroke="#1e293b" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M44 31 Q47 29.5 50 31" stroke="#1e293b" strokeWidth="1.4" fill="none" strokeLinecap="round" />

        {/* Eyes */}
        <circle cx="33" cy="34.5" r="1.8" fill="#0f172a" />
        <circle cx="47" cy="34.5" r="1.8" fill="#0f172a" />
        <circle cx="33.6" cy="33.9" r="0.5" fill="#ffffff" />
        <circle cx="47.6" cy="33.9" r="0.5" fill="#ffffff" />

        {/* Bindi */}
        {t.hasBindi && <circle cx="40" cy="29.5" r="1.3" fill="#dc2626" />}

        {/* Glasses */}
        {t.hasGlasses && (
          <g stroke="#e2e8f0" strokeWidth="1.3" fill="none">
            <rect x="28.5" y="31.5" width="9" height="6.5" rx="2" />
            <rect x="42.5" y="31.5" width="9" height="6.5" rx="2" />
            <line x1="37.5" y1="34.5" x2="42.5" y2="34.5" />
          </g>
        )}

        {/* Nose */}
        <path d="M40 35 L39 40 L41 40.5" stroke="#7c2d12" strokeWidth="1.1" fill="none" opacity="0.45" strokeLinecap="round" />

        {/* Mustache */}
        {t.hasMustache && (
          <path d="M34 42.5 Q40 40.5 46 42.5" stroke={t.hairColor} strokeWidth="2.1" fill="none" strokeLinecap="round" />
        )}

        {/* Warm Confident Smile */}
        <path d="M35 44.5 Q40 48 45 44.5" stroke="#7f1d1d" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </svg>

      {rankLevel === 'leader' && (
        <span
          className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-gradient-to-br from-gold-300 to-saffron-500 text-navy-950 text-[10px] font-black flex items-center justify-center border border-navy-950 shadow"
          title="Party Leader"
        >
          ★
        </span>
      )}
      {rankLevel === 'minister' && (
        <span
          className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-emerald-500 text-navy-950 text-[10px] font-black flex items-center justify-center border border-navy-950 shadow"
          title="Cabinet Minister"
        >
          ✦
        </span>
      )}
    </div>
  );
};
