import React from 'react';
import { FlagPattern, PartyLogoId } from '../types/game';

interface PartyEmblemProps {
  logo: PartyLogoId;
  color: string;
  secondaryColor?: string;
  size?: number;
  className?: string;
}

export const PartyEmblem: React.FC<PartyEmblemProps> = ({
  logo,
  color,
  secondaryColor = '#fde047',
  size = 36,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      style={{ filter: `drop-shadow(0 0 8px ${color}44)` }}
      aria-label={`Party emblem ${logo}`}
    >
      <circle cx="24" cy="24" r="22.5" fill="#070b14" stroke={color} strokeWidth="2.4" />
      <circle cx="24" cy="24" r="19" fill="none" stroke={secondaryColor} strokeWidth="0.9" strokeDasharray="3 2" opacity="0.65" />
      {logo === 'lotus-sun' && (
        <g stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 10 C28 16 28 24 24 30 C20 24 20 16 24 10 Z" fill={color} fillOpacity="0.3" />
          <path d="M24 30 C16 26 12 19 14 14 C19 17 22 22 24 30 Z" />
          <path d="M24 30 C32 26 36 19 34 14 C29 17 26 22 24 30 Z" />
          <path d="M13 33 H35" stroke={secondaryColor} />
        </g>
      )}
      {logo === 'chakra-wheel' && (
        <g stroke={color} strokeWidth="2">
          <circle cx="24" cy="24" r="11" />
          <circle cx="24" cy="24" r="3" fill={secondaryColor} stroke={secondaryColor} />
          <path d="M24 13 V35 M13 24 H35 M16.2 16.2 L31.8 31.8 M31.8 16.2 L16.2 31.8" />
        </g>
      )}
      {logo === 'rising-torch' && (
        <g stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 24 L27 24 L25 38 L23 38 Z" fill={secondaryColor} fillOpacity="0.4" />
          <path d="M24 10 C28 14 29 19 24 23 C19 19 20 14 24 10 Z" fill={color} />
          <path d="M16 14 L18 17 M32 14 L30 17" stroke={secondaryColor} />
        </g>
      )}
      {logo === 'banyan-tree' && (
        <g stroke={color} strokeWidth="2.2" strokeLinecap="round">
          <path d="M24 24 V37 M19 37 H29" stroke={secondaryColor} />
          <circle cx="24" cy="18" r="7" fill={color} fillOpacity="0.28" />
          <circle cx="17" cy="21" r="5" fill={color} fillOpacity="0.22" />
          <circle cx="31" cy="21" r="5" fill={color} fillOpacity="0.22" />
        </g>
      )}
      {logo === 'scales-justice' && (
        <g stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 12 V36 M17 36 H31 M14 17 H34" />
          <path d="M14 17 L11 26 H17 Z" fill={secondaryColor} fillOpacity="0.35" />
          <path d="M34 17 L31 26 H37 Z" fill={secondaryColor} fillOpacity="0.35" />
        </g>
      )}
      {logo === 'wheat-sheaf' && (
        <g stroke={color} strokeWidth="2.2" strokeLinecap="round">
          <path d="M24 11 V37" stroke={secondaryColor} />
          <path d="M24 16 C20 15 17 12 17 12 C17 12 19 17 24 19" />
          <path d="M24 16 C28 15 31 12 31 12 C31 12 29 17 24 19" />
          <path d="M24 23 C19 22 16 19 16 19 C16 19 18 24 24 26" />
          <path d="M24 23 C29 22 32 19 32 19 C32 19 30 24 24 26" />
        </g>
      )}
      {logo === 'peacock-crest' && (
        <g stroke={color} strokeWidth="2" strokeLinecap="round">
          <path d="M24 35 V21" />
          <circle cx="24" cy="15" r="3" fill={secondaryColor} stroke={secondaryColor} />
          <path d="M14 22 C15 14 20 11 24 11 C28 11 33 14 34 22" />
          <circle cx="16" cy="21" r="2" fill={color} />
          <circle cx="32" cy="21" r="2" fill={color} />
        </g>
      )}
      {logo === 'mountain-star' && (
        <g stroke={color} strokeWidth="2.2" strokeLinejoin="round">
          <path d="M11 33 L21 17 L27 26 L31 21 L37 33 Z" fill={color} fillOpacity="0.28" />
          <circle cx="29" cy="13" r="2.4" fill={secondaryColor} stroke={secondaryColor} />
        </g>
      )}
    </svg>
  );
};

interface PartyFlagProps {
  pattern: FlagPattern;
  primaryColor: string;
  secondaryColor: string;
  logo: PartyLogoId;
  className?: string;
}

export const PartyFlag: React.FC<PartyFlagProps> = ({
  pattern,
  primaryColor,
  secondaryColor,
  logo,
  className = 'w-24 h-14',
}) => {
  return (
    <div
      className={`relative rounded-md overflow-hidden border shadow-lg ${className}`}
      style={{
        borderColor: `${primaryColor}99`,
        boxShadow: `0 6px 18px ${primaryColor}30`,
      }}
    >
      {pattern === 'tricolor-horizontal' && (
        <div className="w-full h-full flex flex-col">
          <div className="flex-1" style={{ backgroundColor: primaryColor }} />
          <div className="flex-1 bg-slate-100" />
          <div className="flex-1" style={{ backgroundColor: secondaryColor }} />
        </div>
      )}
      {pattern === 'bicolor-diagonal' && (
        <div
          className="w-full h-full"
          style={{
            background: `linear-gradient(135deg, ${primaryColor} 50%, ${secondaryColor} 50%)`,
          }}
        />
      )}
      {pattern === 'saffron-band' && (
        <div className="w-full h-full flex">
          <div className="w-1/3 h-full" style={{ backgroundColor: secondaryColor }} />
          <div className="w-2/3 h-full" style={{ backgroundColor: primaryColor }} />
        </div>
      )}
      {pattern === 'rising-sun' && (
        <div
          className="w-full h-full"
          style={{
            background: `radial-gradient(circle at 50% 65%, ${secondaryColor} 0%, ${secondaryColor} 32%, ${primaryColor} 33%)`,
          }}
        />
      )}
      {pattern === 'quartered' && (
        <div className="w-full h-full grid grid-cols-2 grid-rows-2">
          <div style={{ backgroundColor: primaryColor }} />
          <div style={{ backgroundColor: secondaryColor }} />
          <div style={{ backgroundColor: secondaryColor }} />
          <div style={{ backgroundColor: primaryColor }} />
        </div>
      )}
      {pattern === 'tricolor-chevron' && (
        <div
          className="w-full h-full"
          style={{
            background: `linear-gradient(90deg, ${secondaryColor} 0%, ${secondaryColor} 32%, transparent 32%), linear-gradient(180deg, ${primaryColor} 50%, #0f172a 50%)`,
          }}
        />
      )}
      {pattern === 'chakra-sunburst' && (
        <div
          className="w-full h-full"
          style={{
            background: `repeating-conic-gradient(from 0deg, ${primaryColor} 0deg 18deg, ${secondaryColor} 18deg 36deg)`,
          }}
        />
      )}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="bg-navy-950/85 rounded-full p-0.5 shadow-md">
          <PartyEmblem logo={logo} color={primaryColor} secondaryColor={secondaryColor} size={22} />
        </div>
      </div>
    </div>
  );
};
