import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Flag, Sparkles, UserCheck } from 'lucide-react';
import {
  Difficulty,
  FlagPattern,
  LocalIssue,
  PartyIdeology,
  PartyLogoId,
  PoliticalBackground,
} from '../types/game';
import { createInitialStates } from '../data/indiaStates';
import { getBackgroundBonus, getDifficultyModifiers, NewGameConfig } from '../engine/gameEngine';
import { PartyEmblem, PartyFlag } from './PartyBadge';
import { CharacterAvatar } from './CharacterAvatar';
import { PartyColorStudio } from './PartyColorStudio';
import { getPartyBannerStyle } from '../data/partyThemes';

interface NewGameWizardProps {
  onCancel: () => void;
  onComplete: (config: NewGameConfig) => void;
}

const BACKGROUNDS: Array<{ id: PoliticalBackground; desc: string }> = [
  { id: 'Grassroots Activist', desc: '+5% starting popularity, strong civic trust & +12 influence' },
  { id: 'Youth Leader', desc: '+4% popularity, energized campus volunteers & +10 influence' },
  { id: 'Policy Technocrat', desc: '+2% popularity, +₹25L funds & +14 governance influence' },
  { id: 'Social Reformer', desc: '+4.5% popularity, welfare credibility & +11 influence' },
  { id: 'Business Entrepreneur', desc: '+₹90L starting war-chest & +8 influence' },
  { id: 'Legal Advocate', desc: '+₹35L funds, constitutional credibility & +12 influence' },
];

const IDEOLOGIES: PartyIdeology[] = [
  'Development-focused',
  'Economic reform',
  'Social welfare',
  'Agriculture-focused',
  'Industrial development',
  'Environmental protection',
  'Mixed ideology',
];

const LOGOS: PartyLogoId[] = [
  'lotus-sun',
  'chakra-wheel',
  'rising-torch',
  'banyan-tree',
  'scales-justice',
  'wheat-sheaf',
  'peacock-crest',
  'mountain-star',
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

export const NewGameWizard: React.FC<NewGameWizardProps> = ({ onCancel, onComplete }) => {
  const statesList = useMemo(() => {
    const s = createInitialStates('UP', 10);
    return Object.values(s).sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const [step, setStep] = useState<1 | 2>(1);

  // Step 1: Character
  const [characterName, setCharacterName] = useState('Aarav Deshmukh');
  const [startingStateId, setStartingStateId] = useState('MH');
  const [background, setBackground] = useState<PoliticalBackground>('Grassroots Activist');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [slotName, setSlotName] = useState('Campaign 2026');

  // Step 2: Party
  const [partyName, setPartyName] = useState('Navodaya Jan Shakti');
  const [partyAbbreviation, setPartyAbbreviation] = useState('NJS');
  const [partyLogo, setPartyLogo] = useState<PartyLogoId>('rising-torch');
  const [flagPattern, setFlagPattern] = useState<FlagPattern>('tricolor-horizontal');
  const [partyColor, setPartyColor] = useState('#FF6B1A');
  const [partySecondaryColor, setPartySecondaryColor] = useState('#10B981');
  const [ideology, setIdeology] = useState<PartyIdeology>('Development-focused');
  const [partyDescription, setPartyDescription] = useState(
    'A citizen-first democratic movement committed to transparent governance, infrastructure growth, and youth opportunity.'
  );
  const [manifestoPromises, setManifestoPromises] = useState<LocalIssue[]>([
    'Employment & Youth',
    'Roads & Infrastructure',
    'Education & Schools',
  ]);

  const diffPreview = getDifficultyModifiers(difficulty);
  const bgPreview = getBackgroundBonus(background);
  const startingFunds = diffPreview.startingFundsLakhs + bgPreview.fundsBonus;
  const startingPop = (diffPreview.startingPopularity + bgPreview.popularityBonus).toFixed(1);
  const selectedState = statesList.find((s) => s.id === startingStateId);

  const toggleManifestoIssue = (issue: LocalIssue) => {
    setManifestoPromises((prev) => {
      if (prev.includes(issue)) return prev.length > 1 ? prev.filter((x) => x !== issue) : prev;
      if (prev.length >= 3) return [...prev.slice(1), issue];
      return [...prev, issue];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({
      slotName: slotName.trim() || `${partyAbbreviation} Campaign`,
      characterName: characterName.trim() || 'Aarav Deshmukh',
      startingStateId,
      background,
      difficulty,
      partyName: partyName.trim() || 'Navodaya Jan Shakti',
      partyAbbreviation: (partyAbbreviation.trim() || 'NJS').toUpperCase().slice(0, 6),
      partyLogo,
      flagPattern,
      partyColor,
      partySecondaryColor,
      ideology,
      partyDescription,
      manifestoPromises,
    });
  };

  return (
    <div className="min-h-screen bg-navy-950 py-8 px-4 sm:px-6 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl w-full glass-panel rounded-2xl p-6 sm:p-8 space-y-6 border-gold-500/25"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <p className="text-xs text-saffron-400 font-semibold uppercase tracking-wider">
              Step {step} of 2 • {step === 1 ? 'Leader & Campaign Setup' : 'Establish Your Political Party'}
            </p>
            <h2 className="font-display text-2xl font-bold text-gold-300 mt-1">
              {step === 1 ? 'Create Your Political Leader' : 'Found Your Political Party'}
            </h2>
          </div>
          <button
            onClick={onCancel}
            className="text-xs px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-slate-300 border border-slate-700"
          >
            Back to Menu
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {step === 1 ? (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-navy-950/80 border border-gold-500/25 flex items-center gap-3.5">
                  <CharacterAvatar name={characterName} partyColor={partyColor} size={58} rankLevel="leader" />
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase tracking-wider text-saffron-400 font-semibold">
                      Live Leader Portrait
                    </span>
                    <p className="font-bold text-slate-100 truncate">{characterName || 'Your Leader'}</p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {background} • {selectedState?.name}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300">Political Character Name</label>
                  <input
                    type="text"
                    required
                    value={characterName}
                    onChange={(e) => setCharacterName(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-slate-100 focus:border-saffron-500 outline-none"
                    placeholder="Enter your leader's full name"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300">Save Slot Name</label>
                  <input
                    type="text"
                    value={slotName}
                    onChange={(e) => setSlotName(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-slate-100 focus:border-saffron-500 outline-none"
                    placeholder="e.g. Maharashtra Rise"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300">Starting State / Union Territory</label>
                  <select
                    value={startingStateId}
                    onChange={(e) => setStartingStateId(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-slate-100 focus:border-saffron-500 outline-none"
                  >
                    {statesList.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.type}) — {s.assemblySeats > 0 ? `${s.assemblySeats} MLA / ` : ''}
                        {s.lokSabhaSeats} MP seats
                      </option>
                    ))}
                  </select>
                  {selectedState && (
                    <p className="text-[11px] text-slate-400 mt-1.5">
                      Capital: {selectedState.capital} • Next Assembly Polls: Turn {selectedState.nextAssemblyElectionTurn}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300">Game Difficulty</label>
                  <div className="grid grid-cols-3 gap-2 mt-1.5">
                    {(['easy', 'normal', 'hard'] as Difficulty[]).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDifficulty(d)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-semibold capitalize transition ${
                          difficulty === d
                            ? 'bg-saffron-500/20 border-saffron-500 text-gold-300'
                            : 'bg-navy-950 border-slate-800 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-medium text-slate-300">Starting Political Background</label>
                <div className="space-y-2">
                  {BACKGROUNDS.map((bg) => (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => setBackground(bg.id)}
                      className={`w-full text-left p-3 rounded-xl border transition ${
                        background === bg.id
                          ? 'bg-saffron-500/15 border-saffron-500 text-slate-100'
                          : 'bg-navy-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs">{bg.id}</span>
                        {background === bg.id && <CheckCircle2 className="w-4 h-4 text-saffron-400" />}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{bg.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="text-xs font-medium text-slate-300">Party Name</label>
                    <input
                      type="text"
                      required
                      value={partyName}
                      onChange={(e) => setPartyName(e.target.value)}
                      className="mt-1 w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 text-slate-100 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300">Abbreviation</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={partyAbbreviation}
                      onChange={(e) => setPartyAbbreviation(e.target.value.toUpperCase())}
                      className="mt-1 w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 text-slate-100 text-sm font-mono uppercase"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300">Party Founder & National President</label>
                  <input
                    type="text"
                    readOnly
                    value={characterName}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-navy-900/60 border border-slate-800 text-gold-300 text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300">Party Ideology</label>
                  <select
                    value={ideology}
                    onChange={(e) => setIdeology(e.target.value as PartyIdeology)}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 text-slate-100 text-sm"
                  >
                    {IDEOLOGIES.map((id) => (
                      <option key={id} value={id}>
                        {id}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300">Party Description</label>
                  <textarea
                    rows={3}
                    value={partyDescription}
                    onChange={(e) => setPartyDescription(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-navy-950 border border-slate-700 text-slate-100 text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300">
                    Core Manifesto Priorities (Select up to 3)
                  </label>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {ISSUES.map((issue) => {
                      const active = manifestoPromises.includes(issue);
                      return (
                        <button
                          key={issue}
                          type="button"
                          onClick={() => toggleManifestoIssue(issue)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] border transition ${
                            active
                              ? 'bg-saffron-500/20 border-saffron-500 text-gold-300'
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

              <div className="space-y-4">
                <div
                  className="p-4 rounded-xl border flex items-center justify-between transition-all"
                  style={getPartyBannerStyle(partyColor, partySecondaryColor)}
                >
                  <div className="flex items-center gap-3">
                    <PartyEmblem
                      logo={partyLogo}
                      color={partyColor}
                      secondaryColor={partySecondaryColor}
                      size={48}
                    />
                    <div>
                      <p className="font-bold text-slate-100">{partyName || 'Your Party'}</p>
                      <p className="text-xs text-slate-300">
                        {partyAbbreviation} • {ideology}
                      </p>
                    </div>
                  </div>
                  <PartyFlag
                    pattern={flagPattern}
                    primaryColor={partyColor}
                    secondaryColor={partySecondaryColor}
                    logo={partyLogo}
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300">Party Logo Emblem</label>
                  <div className="grid grid-cols-4 gap-2 mt-1.5">
                    {LOGOS.map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => setPartyLogo(l)}
                        className={`p-2 rounded-xl border flex items-center justify-center ${
                          partyLogo === l
                            ? 'bg-saffron-500/20 border-saffron-500'
                            : 'bg-navy-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <PartyEmblem logo={l} color={partyColor} secondaryColor={partySecondaryColor} size={30} />
                      </button>
                    ))}
                  </div>
                </div>

                <PartyColorStudio
                  primaryColor={partyColor}
                  secondaryColor={partySecondaryColor}
                  flagPattern={flagPattern}
                  onChangeColors={(p, s) => {
                    setPartyColor(p);
                    setPartySecondaryColor(s);
                  }}
                  onChangeFlagPattern={setFlagPattern}
                />

                <div className="p-3 rounded-xl bg-navy-900/90 border border-gold-500/20 flex items-center justify-between text-xs">
                  <div>
                    <p className="text-slate-400">Starting Party Funds</p>
                    <p className="text-base font-bold text-gold-300">₹{startingFunds} Lakhs</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-400">Home State Support</p>
                    <p className="text-base font-bold text-saffron-400">{startingPop}%</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            {step === 1 ? (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <UserCheck className="w-4 h-4 text-saffron-400" />
                <span>Starting in {selectedState?.name} • Difficulty: {difficulty.toUpperCase()}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-200 text-sm font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </button>
            )}

            {step === 1 ? (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-saffron-500 hover:bg-saffron-400 text-navy-950 font-bold text-sm"
              >
                Next: Create Party
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-saffron-500 to-gold-500 hover:from-saffron-400 hover:to-gold-400 text-navy-950 font-bold text-sm shadow-lg shadow-saffron-500/20"
              >
                <Flag className="w-4 h-4" />
                Launch Political Journey
                <Sparkles className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>
      </motion.div>
    </div>
  );
};
