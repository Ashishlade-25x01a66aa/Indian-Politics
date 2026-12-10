import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  Award,
  CheckCircle2,
  Coins,
  Crown,
  FileText,
  Handshake,
  Megaphone,
  Play,
  Search,
  Sparkles,
  Users,
  Vote,
} from 'lucide-react';
import { ActiveCampaign, ElectionResultSummary, GameState, LocalIssue } from '../types/game';
import {
  applyElectionOutcome,
  computeActiveElectionNotifications,
  ensureStateMLAConstituencies,
  evaluateCoalitionProposal,
  getDifficultyModifiers,
  isElectionNotified,
  simulateElection,
} from '../engine/gameEngine';
import { formatTurnDate, validateElectionWithBackend } from '../lib/supabase';
import { generateFictionalName } from '../data/aiParties';
import { CharacterAvatar } from './CharacterAvatar';
import { ParliamentHemicycle } from './GameVisuals';

interface ElectionSuiteViewProps {
  mode: 'MLA' | 'MP';
  gameState: GameState;
  initialStateId: string;
  onUpdateState: (updated: GameState) => void;
  onAfterGovFormed: () => void;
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

export const ElectionSuiteView: React.FC<ElectionSuiteViewProps> = ({
  mode,
  gameState,
  initialStateId,
  onUpdateState,
  onAfterGovFormed,
}) => {
  const legislativeStates = useMemo(
    () =>
      Object.values(gameState.states)
        .filter((s) => s.assemblySeats > 0)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [gameState.states]
  );

  const [selectedStateId, setSelectedStateId] = useState<string>(
    gameState.states[initialStateId]?.assemblySeats > 0 ? initialStateId : legislativeStates[0]?.id ?? 'UP'
  );
  const [searchConstituency, setSearchConstituency] = useState('');
  const [newPromise, setNewPromise] = useState('');
  const [latestResult, setLatestResult] = useState<ElectionResultSummary | null>(
    gameState.pendingHungResult?.electionType === mode ? gameState.pendingHungResult : null
  );
  const [selectedPartners, setSelectedPartners] = useState<string[]>([]);
  const [offeredPortfolios, setOfferedPortfolios] = useState<number>(2);
  const [coalitionFeedback, setCoalitionFeedback] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isCountingVotes, setIsCountingVotes] = useState(false);

  useEffect(() => {
    if (mode === 'MLA' && initialStateId && gameState.states[initialStateId]?.assemblySeats > 0) {
      setSelectedStateId(initialStateId);
    }
  }, [mode, initialStateId]);

  useEffect(() => {
    if (mode === 'MLA' && selectedStateId && !gameState.mlaConstituencies[selectedStateId]) {
      onUpdateState(ensureStateMLAConstituencies(gameState, selectedStateId));
    }
  }, [mode, selectedStateId]);

  const activeNotifications = useMemo(
    () =>
      (gameState.electionNotifications ??
        computeActiveElectionNotifications(gameState.turn, gameState.states, gameState.nextLokSabhaTurn)
      ).filter((n) => n.electionType === mode),
    [gameState.electionNotifications, gameState.turn, gameState.states, gameState.nextLokSabhaTurn, mode]
  );

  const isCurrentElectionNotified = isElectionNotified(
    gameState,
    mode,
    mode === 'MLA' ? selectedStateId : undefined
  );

  const diffMods = getDifficultyModifiers(gameState.player.difficulty);
  const rallyCost = Math.round(12 * diffMods.campaignCostMultiplier);
  const meetingCost = Math.round(6 * diffMods.campaignCostMultiplier);

  const activeCampaign =
    gameState.activeCampaign &&
    gameState.activeCampaign.electionType === mode &&
    (mode === 'MP' || gameState.activeCampaign.stateId === selectedStateId)
      ? gameState.activeCampaign
      : null;

  const targetState = gameState.states[selectedStateId];
  const hasOfficeInState = mode === 'MLA' ? gameState.party.stateOffices.includes(selectedStateId) : true;

  const constituencies = useMemo(() => {
    if (mode === 'MP') return gameState.mpConstituencies;
    return gameState.mlaConstituencies[selectedStateId] ?? [];
  }, [mode, selectedStateId, gameState.mlaConstituencies, gameState.mpConstituencies]);

  const filteredConstituencies = useMemo(() => {
    if (!searchConstituency.trim()) return constituencies.slice(0, 50);
    const q = searchConstituency.toLowerCase();
    return constituencies
      .filter((c) => c.name.toLowerCase().includes(q) || c.stateId.toLowerCase().includes(q))
      .slice(0, 50);
  }, [constituencies, searchConstituency]);

  const eligibleCandidates = useMemo(() => {
    if (mode === 'MP') return gameState.partyMembers;
    return gameState.partyMembers.filter((m) => m.stateId === selectedStateId || m.role === 'National President');
  }, [mode, selectedStateId, gameState.partyMembers]);

  const getPartyMeta = (pid: string) => {
    if (pid === 'player-party') {
      return {
        name: gameState.party.name,
        abbr: gameState.party.abbreviation,
        color: gameState.party.color,
      };
    }
    const ai = gameState.aiParties.find((p) => p.id === pid);
    return {
      name: ai?.name ?? 'Independent',
      abbr: ai?.abbreviation ?? 'IND',
      color: ai?.color ?? '#64748b',
    };
  };

  const handleLaunchCampaign = () => {
    if (!isCurrentElectionNotified) {
      setStatusMessage(
        'Elections can only be contested once the Election Commission issues the 2-month pre-poll notification.'
      );
      return;
    }
    if (mode === 'MLA' && !hasOfficeInState) {
      setStatusMessage('Open a State Party Office in this state first (from Party or India Map tab).');
      return;
    }

    const campaign: ActiveCampaign = {
      id: `camp-${mode}-${selectedStateId}-${gameState.turn}`,
      electionType: mode,
      stateId: mode === 'MLA' ? selectedStateId : undefined,
      startedTurn: gameState.turn,
      electionTurn: mode === 'MLA' ? targetState?.nextAssemblyElectionTurn ?? gameState.turn + 1 : gameState.nextLokSabhaTurn,
      manifestoIssues: [...gameState.party.manifestoPromises],
      promises: ['Transparent Citizen Governance', 'Accelerated Local Development'],
      ralliesHeld: 0,
      publicMeetingsHeld: 0,
      totalBudgetSpentLakhs: 0,
      constituencyAssignments: {},
      constituencyBudgets: {},
      isCompleted: false,
    };

    // Ensure player is placed as a candidate in the first constituency by default
    if (constituencies[0]) {
      campaign.constituencyAssignments[constituencies[0].id] = 'mem-player-pres';
    }

    setLatestResult(null);
    setCoalitionFeedback(null);
    onUpdateState({
      ...gameState,
      activeCampaign: campaign,
    });
    setStatusMessage(
      mode === 'MLA'
        ? `Assembly election campaign launched in ${targetState?.name}!`
        : 'National Lok Sabha election campaign launched across all 543 constituencies!'
    );
  };

  const handleAutoRecruitAndAssign = () => {
    if (!activeCampaign) return;
    const updatedAssignments = { ...activeCampaign.constituencyAssignments };
    const newMembers = [...gameState.partyMembers];
    let createdCount = 0;

    constituencies.forEach((c, idx) => {
      if (updatedAssignments[c.id]) return;
      if (mode === 'MP' && !gameState.party.stateOffices.includes(c.stateId)) return;

      const existing = newMembers.find(
        (m) =>
          (m.stateId === c.stateId || m.role === 'National President') &&
          !Object.values(updatedAssignments).includes(m.id)
      );

      if (existing) {
        updatedAssignments[c.id] = existing.id;
      } else {
        const memId = `mem-auto-${c.id}-${gameState.turn}`;
        newMembers.push({
          id: memId,
          name: generateFictionalName(gameState.turn * 100 + idx * 13),
          role: mode === 'MLA' ? 'MLA Candidate' : 'MP Candidate',
          stateId: c.stateId,
          constituencyId: c.id,
          experience: 44 + (idx % 32),
          popularity: 46 + (idx % 28),
          loyalty: 75 + (idx % 20),
          leadership: 50 + (idx % 26),
          monthlySalary: 0.9,
          specialty: c.keyIssue,
        });
        updatedAssignments[c.id] = memId;
        createdCount++;
      }
    });

    onUpdateState({
      ...gameState,
      partyMembers: newMembers,
      activeCampaign: {
        ...activeCampaign,
        constituencyAssignments: updatedAssignments,
      },
    });
    setStatusMessage(
      `Assigned candidates across active constituencies (${createdCount} new local nominees inducted).`
    );
  };

  const handleAssignCandidate = (constituencyId: string, memberId: string) => {
    if (!activeCampaign) return;
    onUpdateState({
      ...gameState,
      activeCampaign: {
        ...activeCampaign,
        constituencyAssignments: {
          ...activeCampaign.constituencyAssignments,
          [constituencyId]: memberId,
        },
      },
    });
  };

  const handleAllocateConstituencyBudget = (constituencyId: string, amountLakhs: number) => {
    if (!activeCampaign || amountLakhs <= 0 || gameState.party.funds < amountLakhs) return;
    const prev = activeCampaign.constituencyBudgets[constituencyId] ?? 0;
    onUpdateState({
      ...gameState,
      party: { ...gameState.party, funds: Number((gameState.party.funds - amountLakhs).toFixed(1)) },
      activeCampaign: {
        ...activeCampaign,
        totalBudgetSpentLakhs: activeCampaign.totalBudgetSpentLakhs + amountLakhs,
        constituencyBudgets: {
          ...activeCampaign.constituencyBudgets,
          [constituencyId]: prev + amountLakhs,
        },
      },
    });
  };

  const handleBulkCampaignFund = () => {
    if (!activeCampaign) return;
    const cost = mode === 'MLA' ? 30 : 75;
    if (gameState.party.funds < cost) return;
    const assignedIds = Object.keys(activeCampaign.constituencyAssignments);
    const targets = assignedIds.length > 0 ? assignedIds : constituencies.slice(0, 15).map((c) => c.id);
    const perSeat = Number((cost / Math.max(1, targets.length)).toFixed(2));
    const nextBudgets = { ...activeCampaign.constituencyBudgets };
    targets.forEach((cid) => {
      nextBudgets[cid] = Number(((nextBudgets[cid] ?? 0) + perSeat).toFixed(2));
    });
    onUpdateState({
      ...gameState,
      party: { ...gameState.party, funds: Number((gameState.party.funds - cost).toFixed(1)) },
      activeCampaign: {
        ...activeCampaign,
        totalBudgetSpentLakhs: activeCampaign.totalBudgetSpentLakhs + cost,
        constituencyBudgets: nextBudgets,
      },
    });
    setStatusMessage(`Distributed ₹${cost}L across ${targets.length} targeted constituencies.`);
  };

  const handleConductRally = (type: 'rally' | 'meeting') => {
    if (!activeCampaign) return;
    const cost = type === 'rally' ? rallyCost : meetingCost;
    if (gameState.party.funds < cost) return;

    const updatedStates = { ...gameState.states };
    if (mode === 'MLA' && activeCampaign.stateId && updatedStates[activeCampaign.stateId]) {
      const s = updatedStates[activeCampaign.stateId];
      updatedStates[s.id] = {
        ...s,
        playerPopularity: Math.min(92, Number((s.playerPopularity + (type === 'rally' ? 1.8 : 1.0)).toFixed(1))),
      };
    } else if (mode === 'MP') {
      gameState.party.stateOffices.forEach((sid) => {
        const s = updatedStates[sid];
        if (s) {
          updatedStates[sid] = {
            ...s,
            playerPopularity: Math.min(92, Number((s.playerPopularity + (type === 'rally' ? 0.9 : 0.5)).toFixed(1))),
          };
        }
      });
    }

    onUpdateState({
      ...gameState,
      party: { ...gameState.party, funds: Number((gameState.party.funds - cost).toFixed(1)) },
      states: updatedStates,
      activeCampaign: {
        ...activeCampaign,
        ralliesHeld: activeCampaign.ralliesHeld + (type === 'rally' ? 1 : 0),
        publicMeetingsHeld: activeCampaign.publicMeetingsHeld + (type === 'meeting' ? 1 : 0),
        totalBudgetSpentLakhs: activeCampaign.totalBudgetSpentLakhs + cost,
      },
    });
    setStatusMessage(
      type === 'rally'
        ? `Mega rally completed! Voter enthusiasm boosted.`
        : `Public townhall meeting held successfully!`
    );
  };

  const handleToggleManifesto = (issue: LocalIssue) => {
    if (!activeCampaign) return;
    const cur = activeCampaign.manifestoIssues;
    const next = cur.includes(issue)
      ? cur.length > 1
        ? cur.filter((x) => x !== issue)
        : cur
      : cur.length >= 3
        ? [...cur.slice(1), issue]
        : [...cur, issue];
    onUpdateState({
      ...gameState,
      activeCampaign: { ...activeCampaign, manifestoIssues: next },
    });
  };

  const handleAddPromise = () => {
    if (!activeCampaign || !newPromise.trim()) return;
    onUpdateState({
      ...gameState,
      activeCampaign: {
        ...activeCampaign,
        promises: [...activeCampaign.promises, newPromise.trim()],
      },
    });
    setNewPromise('');
  };

  const handleConductElectionDay = async () => {
    if (!activeCampaign || isCountingVotes) return;
    setIsCountingVotes(true);
    await new Promise((resolve) => setTimeout(resolve, 850));
    const result = simulateElection(gameState, activeCampaign);

    await validateElectionWithBackend({
      sessionId: gameState.id,
      electionType: result.electionType,
      stateId: result.stateId,
      totalSeats: result.totalSeats,
      partySeats: result.partySeats,
      budgetSpentLakhs: activeCampaign.totalBudgetSpentLakhs,
      availableFundsLakhs: gameState.party.funds + activeCampaign.totalBudgetSpentLakhs,
    });

    setIsCountingVotes(false);
    setLatestResult(result);
    setSelectedPartners([]);
    setCoalitionFeedback(null);

    const playerSeats = result.partySeats['player-party'] ?? 0;
    if (!result.isHung && result.winningPartyId !== 'player-party') {
      // AI won outright majority
      const next = applyElectionOutcome(gameState, result, [result.winningPartyId], false);
      onUpdateState(next);
    } else if (result.isHung) {
      onUpdateState({
        ...gameState,
        pendingHungResult: result,
      });
    }
    setStatusMessage(`Election voting complete! ${gameState.party.abbreviation} won ${playerSeats} / ${result.totalSeats} seats.`);
  };

  const handleFormMajorityGov = () => {
    if (!latestResult) return;
    const next = applyElectionOutcome(gameState, latestResult, ['player-party'], true);
    onUpdateState(next);
    setLatestResult(null);
    onAfterGovFormed();
  };

  const handleAttemptCoalition = () => {
    if (!latestResult) return;
    const evalRes = evaluateCoalitionProposal(gameState, latestResult, selectedPartners, offeredPortfolios);
    setCoalitionFeedback(evalRes.reason);
    if (evalRes.accepted) {
      const next = applyElectionOutcome(
        gameState,
        latestResult,
        ['player-party', ...selectedPartners],
        true
      );
      onUpdateState(next);
      setLatestResult(null);
      onAfterGovFormed();
    }
  };

  const handleConcedeToAI = () => {
    if (!latestResult) return;
    const aiLead = Object.entries(latestResult.partySeats)
      .filter(([pid]) => pid !== 'player-party')
      .sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'ai-bjp-sim';
    const next = applyElectionOutcome(gameState, latestResult, [aiLead], false);
    onUpdateState(next);
    setLatestResult(null);
  };

  const resultChartData = useMemo(() => {
    if (!latestResult) return [];
    return Object.entries(latestResult.partySeats)
      .map(([pid, seats]) => {
        const meta = getPartyMeta(pid);
        return {
          partyId: pid,
          name: meta.abbr,
          fullName: meta.name,
          seats,
          voteShare: latestResult.partyVoteShares[pid] ?? 0,
          fill: meta.color,
        };
      })
      .sort((a, b) => b.seats - a.seats);
  }, [latestResult]);

  const playerWonSeats = latestResult?.partySeats['player-party'] ?? 0;
  const playerHasOutrightMajority = Boolean(latestResult && playerWonSeats >= latestResult.majorityMark);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 border-gold-500/25">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-saffron-400">
            {mode === 'MLA' ? 'Vidhan Sabha Elections' : 'Parliament of India • 543 Constituencies'}
          </span>
          <h2 className="font-display text-2xl font-bold text-gold-300 mt-0.5">
            {mode === 'MLA' ? 'State Assembly Elections (MLA)' : 'Lok Sabha General Elections (MP)'}
          </h2>
          <p className="text-xs text-slate-400">
            {mode === 'MLA'
              ? 'Select a state, recruit candidates, allocate campaign funds, release manifestos, and simulate voting.'
              : `Expand across states (${gameState.party.stateOffices.length}/36 offices active), contest 543 seats, majority mark: 272.`}
          </p>
        </div>

        {mode === 'MLA' && (
          <div className="flex items-center gap-2">
            <select
              value={selectedStateId}
              onChange={(e) => setSelectedStateId(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-navy-950 border border-slate-700 text-sm text-slate-100"
            >
              {legislativeStates.map((s) => {
                const isNotified = activeNotifications.some((n) => n.stateId === s.id);
                return (
                  <option key={s.id} value={s.id}>
                    {isNotified ? '🟢 [OPEN] ' : ''}
                    {s.name} ({s.assemblySeats} seats) {gameState.party.stateOffices.includes(s.id) ? '✓' : '(No Office)'}
                  </option>
                );
              })}
            </select>
          </div>
        )}
      </div>

      {statusMessage && (
        <div className="p-3 rounded-xl bg-saffron-500/15 border border-saffron-500/40 text-xs text-gold-200 flex items-center justify-between">
          <span>{statusMessage}</span>
          <button onClick={() => setStatusMessage(null)} className="text-slate-400 hover:text-white">
            Dismiss
          </button>
        </div>
      )}

      {/* Results View (when election was just conducted or hung assembly awaiting coalition) */}
      {latestResult && (
        <div className="glass-panel rounded-2xl p-6 space-y-6 border-gold-500/40">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-saffron-500/20 text-saffron-300">
                {latestResult.isHung ? 'HUNG ASSEMBLY / PARLIAMENT' : 'CLEAR MAJORITY VERDICT'}
              </span>
              <h3 className="font-display text-2xl font-bold text-gold-300 mt-1">{latestResult.title}</h3>
              <p className="text-xs text-slate-400">
                Total Seats: {latestResult.totalSeats} • Majority Mark: {latestResult.majorityMark} • Conducted:{' '}
                {latestResult.dateLabel}
              </p>
            </div>

            {playerHasOutrightMajority && (
              <button
                onClick={handleFormMajorityGov}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg"
              >
                <Crown className="w-4 h-4" />
                Form Majority Government &amp; Become {mode === 'MLA' ? 'Chief Minister' : 'Prime Minister'}
              </button>
            )}
          </div>

          {/* Parliament / Assembly Hemicycle + Seat & Vote Share Charts */}
          <div className="p-4 rounded-xl bg-navy-950/70 border border-slate-800 flex flex-col items-center">
            <h4 className="text-xs font-semibold uppercase text-slate-400 mb-2">
              Chamber Seat Hemicycle ({latestResult.totalSeats} Seats)
            </h4>
            <ParliamentHemicycle
              partySeats={latestResult.partySeats}
              partyColors={Object.fromEntries(
                Object.keys(latestResult.partySeats).map((pid) => [pid, getPartyMeta(pid).color])
              )}
              partyNames={Object.fromEntries(
                Object.keys(latestResult.partySeats).map((pid) => [pid, getPartyMeta(pid).name])
              )}
              totalSeats={latestResult.totalSeats}
              majorityMark={latestResult.majorityMark}
            />
          </div>

          <div className="grid lg:grid-cols-2 gap-5">
            <div className="p-4 rounded-xl bg-navy-950/70 border border-slate-800">
              <h4 className="text-xs font-semibold uppercase text-slate-400 mb-3">Party-Wise Seats Won</h4>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={resultChartData}>
                    <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0b1221', borderColor: '#334155', fontSize: '12px' }} />
                    <Bar dataKey="seats" radius={[6, 6, 0, 0]}>
                      {resultChartData.map((entry) => (
                        <Cell key={entry.partyId} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-navy-950/70 border border-slate-800">
              <h4 className="text-xs font-semibold uppercase text-slate-400 mb-3">Vote Share Breakdown (%)</h4>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={resultChartData}
                      dataKey="voteShare"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={78}
                      label={(e) => `${e.name}: ${e.voteShare}%`}
                    >
                      {resultChartData.map((entry) => (
                        <Cell key={entry.partyId} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0b1221', borderColor: '#334155', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Hung Coalition Negotiation Panel */}
          {latestResult.isHung && (
            <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/35 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h4 className="font-display text-lg font-bold text-gold-300 flex items-center gap-2">
                    <Handshake className="w-5 h-5 text-saffron-400" />
                    Coalition Negotiations Required
                  </h4>
                  <p className="text-xs text-slate-300">
                    Your party won {playerWonSeats} seats. Combine with AI allies to cross the {latestResult.majorityMark}-seat majority mark.
                  </p>
                </div>
                <div className="text-right text-xs">
                  <span className="text-slate-400">Proposed Coalition Strength: </span>
                  <strong className="text-gold-300 text-base">
                    {playerWonSeats + selectedPartners.reduce((s, pid) => s + (latestResult.partySeats[pid] ?? 0), 0)} /{' '}
                    {latestResult.majorityMark}
                  </strong>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {gameState.aiParties.map((ai) => {
                  const seats = latestResult.partySeats[ai.id] ?? 0;
                  if (seats === 0) return null;
                  const picked = selectedPartners.includes(ai.id);
                  return (
                    <button
                      key={ai.id}
                      onClick={() =>
                        setSelectedPartners((prev) =>
                          prev.includes(ai.id) ? prev.filter((x) => x !== ai.id) : [...prev, ai.id]
                        )
                      }
                      className={`p-3 rounded-xl border text-left text-xs transition ${
                        picked
                          ? 'bg-saffron-500/20 border-saffron-500 text-slate-100'
                          : 'bg-navy-950/70 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex justify-between font-bold">
                        <span>
                          {ai.name} ({ai.abbreviation})
                        </span>
                        <span className="text-gold-300">{seats} seats</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {ai.ideology} • {ai.strategy}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-slate-300">Cabinet Portfolios Offered to Allies:</span>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    value={offeredPortfolios}
                    onChange={(e) => setOfferedPortfolios(Number(e.target.value))}
                    className="accent-saffron-500"
                  />
                  <span className="font-bold text-gold-300">{offeredPortfolios} Ministries</span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleConcedeToAI}
                    className="px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-300 text-xs font-semibold"
                  >
                    Sit in Opposition
                  </button>
                  <button
                    onClick={handleAttemptCoalition}
                    className="px-5 py-2 rounded-xl bg-saffron-500 hover:bg-saffron-400 text-navy-950 font-bold text-xs"
                  >
                    Propose Coalition Pact
                  </button>
                </div>
              </div>
              {coalitionFeedback && <p className="text-xs text-saffron-300 font-medium">{coalitionFeedback}</p>}
            </div>
          )}

          {/* State-wise breakdown for Lok Sabha */}
          {latestResult.stateWiseSeats && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase text-slate-400">State-Wise Seat Distribution (543)</h4>
              <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-800">
                <table className="w-full text-xs text-left">
                  <thead className="bg-navy-950 text-slate-400 sticky top-0">
                    <tr>
                      <th className="p-2.5">State / UT</th>
                      <th className="p-2.5">Your Party ({gameState.party.abbreviation})</th>
                      <th className="p-2.5">Leading Rival</th>
                      <th className="p-2.5">Total LS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {Object.entries(latestResult.stateWiseSeats).map(([sid, pMap]) => {
                      const st = gameState.states[sid];
                      const topAI = Object.entries(pMap)
                        .filter(([pid]) => pid !== 'player-party')
                        .sort((a, b) => b[1] - a[1])[0];
                      return (
                        <tr key={sid} className="bg-navy-900/40">
                          <td className="p-2.5 font-medium text-slate-200">{st?.name ?? sid}</td>
                          <td className="p-2.5 font-bold text-saffron-400">{pMap['player-party'] ?? 0}</td>
                          <td className="p-2.5 text-slate-300">
                            {topAI ? `${getPartyMeta(topAI[0]).abbr}: ${topAI[1]}` : '—'}
                          </td>
                          <td className="p-2.5 text-slate-400">{st?.lokSabhaSeats}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Constituency-level Winners */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase text-slate-400">Constituency-Wise Results</h4>
            <div className="max-h-60 overflow-y-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {latestResult.constituencyResults.slice(0, 60).map((cr, idx) => {
                const winMeta = getPartyMeta(cr.winnerPartyId);
                return (
                  <motion.div
                    key={cr.constituencyId}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(idx * 0.015, 0.3) }}
                    className="p-3 rounded-xl bg-navy-950/70 border border-slate-800 text-xs flex items-center gap-3 game-card-hover"
                  >
                    <CharacterAvatar
                      name={cr.winnerCandidateName}
                      partyColor={winMeta.color}
                      size={44}
                      rankLevel="candidate"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-semibold text-slate-100 truncate">{cr.constituencyName}</span>
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold text-navy-950 shrink-0"
                          style={{ backgroundColor: winMeta.color }}
                        >
                          {winMeta.abbr}
                        </span>
                      </div>
                      <p className="text-slate-300 mt-0.5 truncate">{cr.winnerCandidateName}</p>
                      <p className="text-[11px] text-slate-400">
                        {cr.voteShares[cr.winnerPartyId]}% • +{cr.winningMargin.toLocaleString()} votes
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Active Campaign Control Room OR Start New Campaign */}
      {!activeCampaign ? (
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                    isCurrentElectionNotified
                      ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                      : 'bg-navy-950 border border-slate-700 text-slate-400'
                  }`}
                >
                  {isCurrentElectionNotified ? 'EC Notification Active (Polls Open)' : 'Awaiting 2-Month EC Notification'}
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-gold-300">
                {mode === 'MLA'
                  ? `${targetState?.name} (${targetState?.assemblySeats} Assembly Constituencies)`
                  : 'National Parliamentary Campaign (543 Lok Sabha Seats)'}
              </h3>
              {(() => {
                const scheduledTurn =
                  mode === 'MLA' ? targetState?.nextAssemblyElectionTurn ?? gameState.turn + 60 : gameState.nextLokSabhaTurn;
                const notifyTurn = Math.max(1, scheduledTurn - 2);
                const monthsToPoll = Math.max(0, scheduledTurn - gameState.turn);
                const monthsToNotify = Math.max(0, notifyTurn - gameState.turn);
                return (
                  <p className="text-xs text-slate-400">
                    {mode === 'MLA'
                      ? `Majority: ${Math.floor((targetState?.assemblySeats ?? 0) / 2) + 1} seats • Support: ${targetState?.playerPopularity}%`
                      : `Majority: 272 seats • National Popularity: ${gameState.party.nationalPopularity}%`}
                    {' • '}
                    Polling: <strong className="text-gold-300">{formatTurnDate(scheduledTurn)}</strong> ({monthsToPoll} mo)
                    {!isCurrentElectionNotified && (
                      <>
                        {' • '}Notification opens: <strong className="text-saffron-400">{formatTurnDate(notifyTurn)}</strong> (in {monthsToNotify} mo)
                      </>
                    )}
                  </p>
                );
              })()}
            </div>

            {isCurrentElectionNotified ? (
              <button
                onClick={handleLaunchCampaign}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg"
              >
                <Play className="w-4 h-4 fill-current" />
                Launch {mode === 'MLA' ? 'Assembly' : 'Lok Sabha'} Election Campaign
              </button>
            ) : (
              <div className="px-4 py-2.5 rounded-xl bg-navy-950/80 border border-slate-700 text-xs text-slate-300">
                5-Year Statutory Cycle • Advance months until EC notification opens
              </div>
            )}
          </div>

          {mode === 'MLA' && activeNotifications.length > 0 && (
            <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-emerald-300 font-semibold">Currently Notified States:</span>
              {activeNotifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => n.stateId && setSelectedStateId(n.stateId)}
                  className={`px-3 py-1 rounded-lg border transition ${
                    n.stateId === selectedStateId
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 font-bold'
                      : 'bg-navy-950 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10'
                  }`}
                >
                  {n.title.replace(' Assembly Elections', '')} ({formatTurnDate(n.pollingTurn)})
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Campaign Actions Bar */}
          <div className="grid lg:grid-cols-3 gap-4">
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="font-semibold text-sm text-gold-300 flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-saffron-400" />
                Campaign Operations
              </h3>
              <p className="text-xs text-slate-400">
                Rallies: <strong className="text-slate-100">{activeCampaign.ralliesHeld}</strong> • Meetings:{' '}
                <strong className="text-slate-100">{activeCampaign.publicMeetingsHeld}</strong> • Spent:{' '}
                <strong className="text-gold-300">₹{activeCampaign.totalBudgetSpentLakhs}L</strong>
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  disabled={gameState.party.funds < rallyCost}
                  onClick={() => handleConductRally('rally')}
                  className="py-2 px-3 rounded-xl bg-saffron-500 hover:bg-saffron-400 disabled:opacity-40 text-navy-950 font-bold text-xs"
                >
                  Mega Rally (₹{rallyCost}L)
                </button>
                <button
                  disabled={gameState.party.funds < meetingCost}
                  onClick={() => handleConductRally('meeting')}
                  className="py-2 px-3 rounded-xl bg-navy-800 hover:bg-navy-700 disabled:opacity-40 border border-slate-700 text-slate-100 font-semibold text-xs"
                >
                  Public Meeting (₹{meetingCost}L)
                </button>
              </div>
              <button
                onClick={handleBulkCampaignFund}
                className="w-full py-2 rounded-xl bg-navy-950 hover:bg-navy-800 border border-gold-500/30 text-gold-300 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Coins className="w-3.5 h-3.5" />
                Allocate Bulk Campaign War-Chest (₹{mode === 'MLA' ? 30 : 75}L)
              </button>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="font-semibold text-sm text-gold-300 flex items-center gap-2">
                <FileText className="w-4 h-4 text-saffron-400" />
                Election Manifesto &amp; Promises
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {ALL_ISSUES.map((issue) => {
                  const active = activeCampaign.manifestoIssues.includes(issue);
                  return (
                    <button
                      key={issue}
                      onClick={() => handleToggleManifesto(issue)}
                      className={`px-2 py-1 rounded-lg text-[11px] border ${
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
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newPromise}
                  onChange={(e) => setNewPromise(e.target.value)}
                  placeholder="Add development promise..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-navy-950 border border-slate-700 text-xs text-slate-100"
                />
                <button
                  onClick={handleAddPromise}
                  className="px-3 py-1.5 rounded-lg bg-navy-800 text-gold-300 text-xs font-semibold"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between space-y-3 border-emerald-500/30">
              <div>
                <h3 className="font-semibold text-sm text-emerald-300 flex items-center gap-2">
                  <Vote className="w-4 h-4" />
                  Election Day Simulation
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Assigned Nominees:{' '}
                  <strong className="text-slate-100">
                    {Object.keys(activeCampaign.constituencyAssignments).length} / {constituencies.length}
                  </strong>
                </p>
              </div>
              <div className="space-y-2">
                <button
                  onClick={handleAutoRecruitAndAssign}
                  className="w-full py-2 rounded-xl bg-navy-800 hover:bg-navy-700 border border-slate-700 text-slate-100 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Users className="w-3.5 h-3.5 text-saffron-400" />
                  Auto-Recruit &amp; Field Candidates
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  disabled={isCountingVotes}
                  onClick={handleConductElectionDay}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 disabled:opacity-70 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg"
                >
                  <Sparkles className={`w-4 h-4 ${isCountingVotes ? 'animate-spin' : ''}`} />
                  {isCountingVotes ? 'Counting EVM Ballots Across Constituencies...' : 'Conduct Election Day Voting'}
                </motion.button>
              </div>
            </div>
          </div>

          {/* Constituency Candidate & Budget Table */}
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-gold-300">
                Constituency Ticket &amp; Budget Allocation ({constituencies.length} Total)
              </h3>
              <div className="relative w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchConstituency}
                  onChange={(e) => setSearchConstituency(e.target.value)}
                  placeholder="Filter constituencies..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-navy-950 border border-slate-700 text-xs text-slate-100"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[430px] overflow-y-auto pr-1">
              {filteredConstituencies.map((c) => {
                const assignedId = activeCampaign.constituencyAssignments[c.id] ?? '';
                const assignedMember = gameState.partyMembers.find((m) => m.id === assignedId);
                const allocated = activeCampaign.constituencyBudgets[c.id] ?? 0;
                const stateOfficeOpen = gameState.party.stateOffices.includes(c.stateId);

                return (
                  <motion.div
                    key={c.id}
                    whileHover={{ y: -2 }}
                    className="p-3.5 rounded-xl bg-navy-950/75 border border-slate-800 space-y-2.5 text-xs game-card-hover"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {assignedMember ? (
                          <CharacterAvatar
                            name={assignedMember.name}
                            partyColor={gameState.party.color}
                            size={40}
                            rankLevel="candidate"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-navy-900 border border-dashed border-slate-700 flex items-center justify-center text-slate-500 text-[10px] shrink-0">
                            ?
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-slate-100 truncate">
                            #{c.number} {c.name}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {c.stateId} • Voters: {(c.voters / 1000).toFixed(0)}K
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-navy-800 text-gold-300 text-[10px] shrink-0">
                        {c.keyIssue}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Rural {c.ruralShare}%</span>
                        <span>Urban {c.urbanShare}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-navy-800 overflow-hidden flex">
                        <div className="h-full bg-emerald-500/80" style={{ width: `${c.ruralShare}%` }} />
                        <div className="h-full bg-sky-400/80" style={{ width: `${c.urbanShare}%` }} />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 text-[10px] text-slate-400">
                      <span>Dev: {c.development}</span>
                      <span>Jobs: {c.employment}</span>
                      <span>Agri: {c.agriculture}</span>
                    </div>

                    {!stateOfficeOpen ? (
                      <p className="text-[11px] text-amber-400">Open state office in {c.stateId} to field candidate</p>
                    ) : (
                      <>
                        <select
                          value={assignedId}
                          onChange={(e) => handleAssignCandidate(c.id, e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-navy-900 border border-slate-700 text-xs text-slate-100"
                        >
                          <option value="">-- Select Candidate --</option>
                          {eligibleCandidates.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} ({m.role} • Pop {m.popularity})
                            </option>
                          ))}
                        </select>

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] text-slate-400">
                            Budget: <strong className="text-gold-300">₹{allocated}L</strong>
                          </span>
                          <button
                            disabled={gameState.party.funds < 3}
                            onClick={() => handleAllocateConstituencyBudget(c.id, 3)}
                            className="px-2.5 py-1 rounded bg-navy-800 hover:bg-navy-700 disabled:opacity-40 text-saffron-300 font-semibold text-[11px]"
                          >
                            +₹3L Fund
                          </button>
                        </div>
                      </>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Past Elections */}
      {gameState.electionHistory.length > 0 && (
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <h3 className="font-display text-lg font-bold text-gold-300 flex items-center gap-2">
            <Award className="w-4 h-4 text-saffron-400" />
            Election History Archive
          </h3>
          <div className="grid md:grid-cols-2 gap-3">
            {gameState.electionHistory.slice(0, 6).map((eh) => (
              <div key={eh.id} className="p-3.5 rounded-xl bg-navy-950/70 border border-slate-800 text-xs flex justify-between items-center">
                <div>
                  <p className="font-bold text-slate-100">{eh.title}</p>
                  <p className="text-slate-400">
                    {eh.dateLabel} • {gameState.party.abbreviation}: {eh.partySeats['player-party'] ?? 0} / {eh.totalSeats} seats
                  </p>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
