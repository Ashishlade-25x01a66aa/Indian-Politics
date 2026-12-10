import React from 'react';
import { motion } from 'framer-motion';
import { Palette, Sparkles } from 'lucide-react';
import { FlagPattern } from '../types/game';
import { FLAG_PATTERN_OPTIONS, PARTY_COLOR_THEMES } from '../data/partyThemes';

interface PartyColorStudioProps {
  primaryColor: string;
  secondaryColor: string;
  flagPattern: FlagPattern;
  onChangeColors: (primary: string, secondary: string) => void;
  onChangeFlagPattern: (pattern: FlagPattern) => void;
}

export const PartyColorStudio: React.FC<PartyColorStudioProps> = ({
  primaryColor,
  secondaryColor,
  flagPattern,
  onChangeColors,
  onChangeFlagPattern,
}) => {
  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-saffron-400" />
            Signature Party Palettes
          </label>
          <span className="text-[10px] text-slate-400">Dual-tone heritage &amp; modern styles</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {PARTY_COLOR_THEMES.map((theme) => {
            const isSelected =
              theme.primary.toLowerCase() === primaryColor.toLowerCase() &&
              theme.secondary.toLowerCase() === secondaryColor.toLowerCase();
            return (
              <motion.button
                key={theme.id}
                type="button"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onChangeColors(theme.primary, theme.secondary)}
                className={`p-2 rounded-xl border text-left transition ${
                  isSelected
                    ? 'bg-navy-800/90 border-gold-400 shadow-md'
                    : 'bg-navy-950/80 border-slate-800 hover:border-slate-600'
                }`}
                title={theme.tagline}
              >
                <div
                  className="h-4 w-full rounded-md mb-1.5 border border-white/10"
                  style={{
                    background: `linear-gradient(110deg, ${theme.primary} 0%, ${theme.primary} 54%, ${theme.secondary} 56%, ${theme.secondary} 100%)`,
                  }}
                />
                <p className="text-[11px] font-semibold text-slate-100 truncate">{theme.name}</p>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Custom Hex Pickers */}
      <div className="grid grid-cols-2 gap-3">
        <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-navy-950/80 border border-slate-800 text-xs cursor-pointer">
          <span className="flex items-center gap-1.5 text-slate-300">
            <Palette className="w-3.5 h-3.5 text-saffron-400" />
            Primary
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-slate-400 uppercase">{primaryColor}</span>
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => onChangeColors(e.target.value, secondaryColor)}
              className="w-7 h-7 rounded-md bg-transparent border-0 cursor-pointer"
            />
          </div>
        </label>

        <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-navy-950/80 border border-slate-800 text-xs cursor-pointer">
          <span className="flex items-center gap-1.5 text-slate-300">
            <Palette className="w-3.5 h-3.5 text-gold-400" />
            Secondary
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-slate-400 uppercase">{secondaryColor}</span>
            <input
              type="color"
              value={secondaryColor}
              onChange={(e) => onChangeColors(primaryColor, e.target.value)}
              className="w-7 h-7 rounded-md bg-transparent border-0 cursor-pointer"
            />
          </div>
        </label>
      </div>

      <div>
        <label className="text-xs font-medium text-slate-300">Party Flag Pattern</label>
        <select
          value={flagPattern}
          onChange={(e) => onChangeFlagPattern(e.target.value as FlagPattern)}
          className="mt-1 w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 text-slate-100 text-xs"
        >
          {FLAG_PATTERN_OPTIONS.map((fp) => (
            <option key={fp.id} value={fp.id}>
              {fp.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
