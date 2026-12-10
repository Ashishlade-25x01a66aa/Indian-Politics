import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Building2, CheckCircle2, Coins, Flag, Megaphone, Palette, PlusCircle } from 'lucide-react';
import { FlagPattern, GameState, LocalIssue } from '../types/game';
import { PartyEmblem, PartyFlag } from './PartyBadge';
import { CharacterAvatar } from './CharacterAvatar';
import { StatBar } from './GameVisuals';
import { PartyColorStudio } from './PartyColorStudio';
import { getPartyBannerStyle } from '../data/partyThemes';

interface PartyDashboardViewProps {
  gameState: GameState;
  onOpenStateOffice: (stateId: string) => void;
  onHoldFundraiser: () => void;
  onUpdateManifesto: (issues: LocalIssue[]) => void;
  onUpdatePartyStyle: (color: string, secondaryColor: string, flagPattern: FlagPattern) => void;
}

const ALL_ISSUES: LocalIssue[] = [
  'Employment & Youth',
  'Roads & Infrastructure',
  'Agriculture & Irrigation',
  'Healthcare & Hospitals',
  'Education & Schools',
  'Electricity & Water',
  'Industrial Growth',
  'Environment & Pollution',
];

export const PartyDashboardView: React.FC<PartyDashboardViewProps> = ({
  gameState,
  onOpenStateOffice,
  onHoldFundraiser,
  onUpdateManifesto,
  onUpdatePartyStyle,
}) => {
  const [expandStateId, setExpandStateId] = useState(
    Object.values(gameState.states).find((s) => !gameState.party.stateOffices.includes(s.id))?.id ?? 'UP'
  );

  const nonOfficeStates = Object.values(gameState.states)
    .filter((s) => !gameState.party.stateOffices.includes(s.id))
    .sort((a, b) => a.name.localeCompare(b.name));

  const toggleManifesto = (issue: LocalIssue) => {
    const cur = gameState.party.manifestoPromises;
    if (cur.includes(issue)) {
      if (cur.length > 1) onUpdateManifesto(cur.filter((i) => i !== issue));
    } else {
      const next = cur.length >= 3 ? [...cur.slice(1), issue] : [...cur, issue];
      onUpdateManifesto(next);
    }
  };

  return (
    <div className="space-y-6">
      <div
        className="glass-panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 transition-all"
        style={getPartyBannerStyle(gameState.party.color, gameState.party.secondaryColor)}
      >
        <div className="flex items-center gap-4">
          <CharacterAvatar
            name={gameState.party.president}
            partyColor={gameState.party.color}
            size={64}
            roleBadge="National President"
            rankLevel="leader"
          />
          <PartyEmblem
            logo={gameState.party.logo}
            color={gameState.party.color}
            secondaryColor={gameState.party.secondaryColor}
            size={52}
          />
          <div>
            <h2 className="font-display text-2xl font-bold text-gold-300">
              {gameState.party.name} ({gameState.party.abbreviation})
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Founder &amp; National President: <strong className="text-saffron-400">{gameState.party.president}</strong> •
              Ideology: {gameState.party.ideology}
            </p>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">{gameState.party.description}</p>
          </div>
        </div>
        <PartyFlag
          pattern={gameState.party.flagPattern}
          primaryColor={gameState.party.color}
          secondaryColor={gameState.party.secondaryColor}
          logo={gameState.party.logo}
          className="w-32 h-20"
        />
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm text-gold-300 flex items-center gap-2">
              <Coins className="w-4 h-4 text-gold-400" />
              Party Treasury
            </h3>
            <span className="text-xl font-bold text-slate-100">₹{gameState.party.funds.toFixed(1)}L</span>
          </div>
          <p className="text-xs text-slate-400">
            Monthly payroll: ₹{gameState.partyMembers.reduce((s, m) => s + m.monthlySalary, 0).toFixed(1)}L across{' '}
            {gameState.partyMembers.length} members.
          </p>
          <button
            onClick={onHoldFundraiser}
            className="w-full py-2 rounded-xl bg-saffron-500 hover:bg-saffron-400 text-navy-950 font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <Megaphone className="w-3.5 h-3.5" />
            Organize Public Small-Donor Drive (+₹22L)
          </button>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <h3 className="font-semibold text-sm text-gold-300 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-saffron-400" />
            National Expansion ({gameState.party.stateOffices.length}/36)
          </h3>
          <p className="text-xs text-slate-400">
            Open State Party Offices (₹45L each) to contest Assembly &amp; Lok Sabha seats effectively across India.
          </p>
          {nonOfficeStates.length > 0 ? (
            <div className="flex gap-2">
              <select
                value={expandStateId}
                onChange={(e) => setExpandStateId(e.target.value)}
                className="flex-1 px-2.5 py-2 rounded-lg bg-navy-950 border border-slate-700 text-xs text-slate-100"
              >
                {nonOfficeStates.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.lokSabhaSeats} LS)
                  </option>
                ))}
              </select>
              <button
                disabled={gameState.party.funds < 45}
                onClick={() => onOpenStateOffice(expandStateId)}
                className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Open
              </button>
            </div>
          ) : (
            <p className="text-xs text-emerald-400 font-semibold">All 36 States &amp; UTs have active party units!</p>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <h3 className="font-semibold text-sm text-gold-300 flex items-center gap-2">
            <Flag className="w-4 h-4 text-saffron-400" />
            National Manifesto Priorities
          </h3>
          <p className="text-xs text-slate-400">Select up to 3 core promises that boost constituency alignment.</p>
          <div className="flex flex-wrap gap-1.5">
            {ALL_ISSUES.map((issue) => {
              const active = gameState.party.manifestoPromises.includes(issue);
              return (
                <button
                  key={issue}
                  onClick={() => toggleManifesto(issue)}
                  className={`px-2 py-1 rounded-lg text-[11px] border transition ${
                    active
                      ? 'bg-saffron-500/20 border-saffron-500 text-gold-200'
                      : 'bg-navy-950 border-slate-800 text-slate-400'
                  }`}
                >
                  {issue}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Party Colour & Flag Studio */}
      <div className="glass-panel rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-gold-300 flex items-center gap-2">
            <Palette className="w-4 h-4 text-saffron-400" />
            Party Colours &amp; Flag Identity Studio
          </h3>
          <span className="text-xs text-slate-400">Changes update your Party Flag, Emblems, Map &amp; HUD live</span>
        </div>
        <PartyColorStudio
          primaryColor={gameState.party.color}
          secondaryColor={gameState.party.secondaryColor}
          flagPattern={gameState.party.flagPattern}
          onChangeColors={(p, s) => onUpdatePartyStyle(p, s, gameState.party.flagPattern)}
          onChangeFlagPattern={(fp) => onUpdatePartyStyle(gameState.party.color, gameState.party.secondaryColor, fp)}
        />
      </div>

      {/* Active State Units */}
      <div className="glass-panel rounded-2xl p-5 space-y-3">
        <h3 className="font-display text-lg font-bold text-gold-300 flex items-center gap-2">
          <Award className="w-4 h-4 text-saffron-400" />
          Active State &amp; UT Party Chapters
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {gameState.party.stateOffices.map((sid) => {
            const st = gameState.states[sid];
            if (!st) return null;
            return (
              <motion.div
                key={sid}
                whileHover={{ y: -3 }}
                className="p-3 rounded-xl bg-navy-950/70 border border-slate-800 text-xs space-y-2 game-card-hover"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100">{st.name}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <p className="text-slate-400">
                  MLA: {st.assemblySeats} | LS: {st.lokSabhaSeats}
                </p>
                <StatBar label="Party Support" value={st.playerPopularity} colorClass="from-saffron-500 to-gold-400" />
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
