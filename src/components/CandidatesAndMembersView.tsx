import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Shield, Trash2, UserPlus, Users } from 'lucide-react';
import { GameState, LocalIssue, PartyMember, PartyRole } from '../types/game';
import { generateFictionalName } from '../data/aiParties';
import { CharacterAvatar } from './CharacterAvatar';
import { StatBar } from './GameVisuals';

interface CandidatesAndMembersViewProps {
  mode: 'candidates' | 'members';
  gameState: GameState;
  onUpdateState: (updated: GameState) => void;
}

const ROLES: PartyRole[] = [
  'State President',
  'District President',
  'Constituency Leader',
  'Party Worker',
  'MLA Candidate',
  'MP Candidate',
];

const ISSUES: LocalIssue[] = [
  'Employment & Youth',
  'Roads & Infrastructure',
  'Agriculture & Irrigation',
  'Healthcare & Hospitals',
  'Education & Schools',
  'Electricity & Water',
  'Industrial Growth',
  'Environment & Pollution',
];

export const CandidatesAndMembersView: React.FC<CandidatesAndMembersViewProps> = ({
  mode,
  gameState,
  onUpdateState,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [roleInput, setRoleInput] = useState<PartyRole>(mode === 'candidates' ? 'MLA Candidate' : 'Party Worker');
  const [stateInput, setStateInput] = useState(gameState.player.startingStateId);
  const [specialtyInput, setSpecialtyInput] = useState<LocalIssue>('Employment & Youth');
  const [filterRole, setFilterRole] = useState<string>('ALL');

  const recruitCost = roleInput === 'State President' ? 12 : roleInput.includes('Candidate') ? 8 : 4;

  const handleRecruit = (e: React.FormEvent) => {
    e.preventDefault();
    if (gameState.party.funds < recruitCost) return;

    const newMember: PartyMember = {
      id: `mem-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      name: nameInput.trim() || generateFictionalName(gameState.partyMembers.length * 31 + gameState.turn),
      role: roleInput,
      stateId: stateInput,
      experience: 40 + Math.floor(Math.random() * 35),
      popularity: 42 + Math.floor(Math.random() * 35),
      loyalty: 70 + Math.floor(Math.random() * 25),
      leadership: 45 + Math.floor(Math.random() * 35),
      monthlySalary: roleInput === 'State President' ? 2.4 : roleInput.includes('Candidate') ? 1.2 : 0.7,
      specialty: specialtyInput,
    };

    onUpdateState({
      ...gameState,
      party: { ...gameState.party, funds: Number((gameState.party.funds - recruitCost).toFixed(1)) },
      partyMembers: [newMember, ...gameState.partyMembers],
    });
    setNameInput('');
  };

  const handlePromoteRole = (memberId: string, newRole: PartyRole) => {
    onUpdateState({
      ...gameState,
      partyMembers: gameState.partyMembers.map((m) => (m.id === memberId ? { ...m, role: newRole } : m)),
    });
  };

  const handleRemoveMember = (memberId: string) => {
    if (memberId === 'mem-player-pres') return;
    onUpdateState({
      ...gameState,
      partyMembers: gameState.partyMembers.filter((m) => m.id !== memberId),
    });
  };

  const displayList = gameState.partyMembers.filter((m) => {
    if (mode === 'candidates' && filterRole === 'ALL') {
      return m.role === 'MLA Candidate' || m.role === 'MP Candidate' || m.role === 'National President' || m.role === 'Constituency Leader';
    }
    if (filterRole !== 'ALL') return m.role === filterRole;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 border-gold-500/25">
        <div>
          <h2 className="font-display text-2xl font-bold text-gold-300 flex items-center gap-2">
            {mode === 'candidates' ? <Award className="w-6 h-6 text-saffron-400" /> : <Users className="w-6 h-6 text-saffron-400" />}
            {mode === 'candidates' ? 'Election Candidates Roster' : 'Party Organization & Cadre Hierarchy'}
          </h2>
          <p className="text-xs text-slate-400">
            Recruit, promote, and manage National/State/District Presidents, Constituency Leaders, Party Workers, and MLA/MP Candidates.
          </p>
        </div>
        <div className="text-right text-xs">
          <p className="text-slate-400">Total Active Cadres</p>
          <p className="text-xl font-bold text-gold-300">{gameState.partyMembers.length}</p>
        </div>
      </div>

      {/* Recruit Form */}
      <form onSubmit={handleRecruit} className="glass-panel rounded-2xl p-5 grid md:grid-cols-5 gap-3 items-end">
        <div>
          <label className="text-xs text-slate-400">Member Name (blank = auto)</label>
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Fictional name..."
            className="mt-1 w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-slate-100"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400">Party Role</label>
          <select
            value={roleInput}
            onChange={(e) => setRoleInput(e.target.value as PartyRole)}
            className="mt-1 w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-slate-100"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-slate-400">State Unit</label>
          <select
            value={stateInput}
            onChange={(e) => setStateInput(e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-slate-100"
          >
            {gameState.party.stateOffices.map((sid) => (
              <option key={sid} value={sid}>
                {gameState.states[sid]?.name ?? sid}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-slate-400">Policy Specialty</label>
          <select
            value={specialtyInput}
            onChange={(e) => setSpecialtyInput(e.target.value as LocalIssue)}
            className="mt-1 w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 text-xs text-slate-100"
          >
            {ISSUES.map((is) => (
              <option key={is} value={is}>
                {is}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={gameState.party.funds < recruitCost}
          className="py-2.5 px-4 rounded-xl bg-saffron-500 hover:bg-saffron-400 disabled:opacity-40 text-navy-950 font-bold text-xs flex items-center justify-center gap-1.5"
        >
          <UserPlus className="w-4 h-4" />
          Recruit (₹{recruitCost}L)
        </button>
      </form>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {['ALL', 'National President', ...ROLES].map((r) => (
          <button
            key={r}
            onClick={() => setFilterRole(r)}
            className={`px-3 py-1.5 rounded-xl text-xs border transition ${
              filterRole === r
                ? 'bg-saffron-500 text-navy-950 border-saffron-400 font-bold'
                : 'bg-navy-900 border-slate-800 text-slate-300'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {/* Member Cards */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {displayList.map((m, idx) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(idx * 0.03, 0.35) }}
            whileHover={{ y: -3 }}
            className="glass-panel rounded-2xl p-4 space-y-3 text-xs game-card-hover"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <CharacterAvatar
                  name={m.name}
                  partyColor={gameState.party.color}
                  size={54}
                  roleBadge={m.role}
                  rankLevel={
                    m.role === 'National President'
                      ? 'leader'
                      : m.role.includes('Candidate') || m.role === 'State President'
                        ? 'candidate'
                        : 'worker'
                  }
                />
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-saffron-500/15 text-saffron-300 font-semibold text-[10px]">
                    <Shield className="w-3 h-3" />
                    {m.role}
                  </span>
                  <h4 className="font-bold text-base text-slate-100 mt-1 truncate">{m.name}</h4>
                  <p className="text-slate-400 truncate">
                    {gameState.states[m.stateId]?.name ?? m.stateId} • {m.specialty}
                  </p>
                </div>
              </div>
              {m.id !== 'mem-player-pres' && (
                <button
                  onClick={() => handleRemoveMember(m.id)}
                  className="p-1.5 rounded-lg bg-navy-950 hover:bg-rose-900/50 text-slate-400 hover:text-rose-300 shrink-0"
                  title="Remove member"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <StatBar label="Experience" value={m.experience} colorClass="from-sky-500 to-cyan-400" />
              <StatBar label="Popularity" value={m.popularity} colorClass="from-saffron-500 to-gold-400" />
              <StatBar label="Loyalty" value={m.loyalty} colorClass="from-emerald-500 to-green-400" />
              <StatBar label="Leadership" value={m.leadership} colorClass="from-amber-400 to-yellow-300" />
            </div>

            {m.id !== 'mem-player-pres' && (
              <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                <span className="text-slate-400">Salary: ₹{m.monthlySalary}L/mo</span>
                <select
                  value={m.role}
                  onChange={(e) => handlePromoteRole(m.id, e.target.value as PartyRole)}
                  className="px-2 py-1 rounded bg-navy-950 border border-slate-700 text-[11px] text-slate-200"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};
