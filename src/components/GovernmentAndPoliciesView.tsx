import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  Building2,
  CheckCircle2,
  Coins,
  Crown,
  Factory,
  Globe,
  Hammer,
  HeartPulse,
  Landmark,
  ScrollText,
  Shield,
  TrendingUp,
  UserCheck,
  Zap,
} from 'lucide-react';
import { GameState, PolicyOption } from '../types/game';
import { NATIONAL_POLICIES, STATE_POLICIES } from '../data/policiesAndEvents';
import { formatTurnDate } from '../lib/supabase';
import { CharacterAvatar } from './CharacterAvatar';

interface GovernmentAndPoliciesViewProps {
  tab: 'government' | 'policies' | 'economy';
  gameState: GameState;
  onUpdateState: (updated: GameState) => void;
}

export const GovernmentAndPoliciesView: React.FC<GovernmentAndPoliciesViewProps> = ({
  tab,
  gameState,
  onUpdateState,
}) => {
  const playerCMStateId = gameState.player.isCMOfStateId ?? gameState.player.startingStateId;
  const cmState = gameState.states[playerCMStateId];
  const cmGov = gameState.stateGovernments[playerCMStateId];
  const isPlayerCM = Boolean(gameState.player.isCMOfStateId && cmGov?.isPlayerLed);
  const isPlayerPM = Boolean(gameState.player.isPM && gameState.centralGovernment.isPlayerLed);

  const [govScope, setGovScope] = useState<'STATE' | 'CENTRAL'>(isPlayerPM && !isPlayerCM ? 'CENTRAL' : 'STATE');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleAppointMinister = (scope: 'STATE' | 'CENTRAL', portfolio: string, memberId: string) => {
    const member = gameState.partyMembers.find((m) => m.id === memberId);
    if (!member) return;

    if (scope === 'STATE' && cmGov && isPlayerCM) {
      const updatedMinisters = cmGov.ministers.map((m) =>
        m.portfolio === portfolio
          ? {
              ...m,
              ministerName: member.name,
              memberId: member.id,
              partyId: 'player-party',
              competence: Math.min(99, Math.round((member.experience + member.leadership) / 2)),
            }
          : m
      );
      onUpdateState({
        ...gameState,
        stateGovernments: {
          ...gameState.stateGovernments,
          [playerCMStateId]: { ...cmGov, ministers: updatedMinisters },
        },
      });
      setFeedback(`Appointed ${member.name} as State Minister for ${portfolio}.`);
    } else if (scope === 'CENTRAL' && isPlayerPM) {
      const updatedMinisters = gameState.centralGovernment.ministers.map((m) =>
        m.portfolio === portfolio
          ? {
              ...m,
              ministerName: member.name,
              memberId: member.id,
              partyId: 'player-party',
              competence: Math.min(99, Math.round((member.experience + member.leadership) / 2)),
            }
          : m
      );
      onUpdateState({
        ...gameState,
        centralGovernment: { ...gameState.centralGovernment, ministers: updatedMinisters },
      });
      setFeedback(`Appointed ${member.name} as Union Minister for ${portfolio}.`);
    }
  };

  const handleEnactPolicy = (policy: PolicyOption) => {
    if (policy.level === 'State') {
      if (!isPlayerCM || !cmState || !cmGov) return;
      if (cmGov.activePolicies.includes(policy.id)) return;
      if (cmState.stats.budgetCrores < policy.costCrores) {
        setFeedback(`Insufficient state budget (need ₹${policy.costCrores} Cr).`);
        return;
      }

      const st = cmState.stats;
      const eff = policy.effects;
      const clamp = (v: number) => Math.min(99, Math.max(10, Number(v.toFixed(1))));

      const updatedState = {
        ...cmState,
        playerPopularity: clamp(cmState.playerPopularity + (eff.popularity ?? 1.5)),
        stats: {
          ...st,
          budgetCrores: st.budgetCrores - policy.costCrores,
          publicSatisfaction: clamp(st.publicSatisfaction + (eff.satisfaction ?? 0)),
          economy: clamp(st.economy + (eff.economy ?? 0)),
          employment: clamp(st.employment + (eff.employment ?? 0)),
          agriculture: clamp(st.agriculture + (eff.agriculture ?? 0)),
          education: clamp(st.education + (eff.education ?? 0)),
          healthcare: clamp(st.healthcare + (eff.healthcare ?? 0)),
          infrastructure: clamp(st.infrastructure + (eff.infrastructure ?? 0)),
          electricity: clamp(st.electricity + (eff.electricity ?? 0)),
          drinkingWater: clamp(st.drinkingWater + (eff.drinkingWater ?? 0)),
          development: clamp(st.development + 2),
        },
      };

      onUpdateState({
        ...gameState,
        states: { ...gameState.states, [cmState.id]: updatedState },
        stateGovernments: {
          ...gameState.stateGovernments,
          [cmState.id]: { ...cmGov, activePolicies: [...cmGov.activePolicies, policy.id] },
        },
        news: [
          {
            id: `news-pol-${gameState.turn}-${policy.id}`,
            turn: gameState.turn,
            dateLabel: formatTurnDate(gameState.turn),
            headline: `${cmState.name} CM ${gameState.player.name} Launches "${policy.name}"`,
            summary: policy.description,
            category: 'Government' as const,
            impact: 'positive' as const,
            stateId: cmState.id,
          },
          ...gameState.news,
        ].slice(0, 60),
      });
      setFeedback(`Enacted "${policy.name}" in ${cmState.name}!`);
    } else {
      if (!isPlayerPM) return;
      if (gameState.centralGovernment.activePolicies.includes(policy.id)) return;
      if (gameState.centralGovernment.unionBudgetCrores < policy.costCrores) {
        setFeedback(`Insufficient Union Budget (need ₹${policy.costCrores} Cr).`);
        return;
      }

      const cg = gameState.centralGovernment;
      const eff = policy.effects;
      const clamp = (v: number) => Math.min(99, Math.max(10, Number(v.toFixed(1))));

      const updatedStates = { ...gameState.states };
      Object.values(updatedStates).forEach((s) => {
        updatedStates[s.id] = {
          ...s,
          playerPopularity: clamp(s.playerPopularity + (eff.popularity ?? 1) * 0.6),
          stats: {
            ...s.stats,
            publicSatisfaction: clamp(s.stats.publicSatisfaction + (eff.satisfaction ?? 0) * 0.6),
            infrastructure: clamp(s.stats.infrastructure + (eff.infrastructure ?? 0) * 0.6),
            healthcare: clamp(s.stats.healthcare + (eff.healthcare ?? 0) * 0.6),
            education: clamp(s.stats.education + (eff.education ?? 0) * 0.6),
            agriculture: clamp(s.stats.agriculture + (eff.agriculture ?? 0) * 0.6),
          },
        };
      });

      onUpdateState({
        ...gameState,
        states: updatedStates,
        centralGovernment: {
          ...cg,
          unionBudgetCrores: cg.unionBudgetCrores - policy.costCrores,
          gdpGrowthRate: Number((cg.gdpGrowthRate + (eff.gdpGrowth ?? 0)).toFixed(2)),
          defenceReadiness: clamp(cg.defenceReadiness + (eff.defence ?? 0)),
          internationalRelations: clamp(cg.internationalRelations + (eff.diplomacy ?? 0)),
          nationalDevelopment: clamp(cg.nationalDevelopment + 3),
          activePolicies: [...cg.activePolicies, policy.id],
        },
        news: [
          {
            id: `news-natpol-${gameState.turn}-${policy.id}`,
            turn: gameState.turn,
            dateLabel: formatTurnDate(gameState.turn),
            headline: `Prime Minister ${gameState.player.name} Unveils National "${policy.name}"`,
            summary: policy.description,
            category: 'National' as const,
            impact: 'positive' as const,
          },
          ...gameState.news,
        ].slice(0, 60),
      });
      setFeedback(`Enacted national policy "${policy.name}"!`);
    }
  };

  const handleStateDirectProject = (
    label: string,
    costCrores: number,
    updater: (s: typeof cmState.stats) => typeof cmState.stats,
    popBoost: number
  ) => {
    if (!isPlayerCM || !cmState) return;
    if (cmState.stats.budgetCrores < costCrores) {
      setFeedback(`Need ₹${costCrores} Cr in State Budget.`);
      return;
    }
    const nextStats = updater({ ...cmState.stats, budgetCrores: cmState.stats.budgetCrores - costCrores });
    onUpdateState({
      ...gameState,
      states: {
        ...gameState.states,
        [cmState.id]: {
          ...cmState,
          playerPopularity: Math.min(95, Number((cmState.playerPopularity + popBoost).toFixed(1))),
          stats: nextStats,
        },
      },
      news: [
        {
          id: `news-proj-${gameState.turn}-${Date.now()}`,
          turn: gameState.turn,
          dateLabel: formatTurnDate(gameState.turn),
          headline: `${cmState.name} Government Completes ${label}`,
          summary: `₹${costCrores} Cr invested directly into public infrastructure & welfare.`,
          category: 'Government' as const,
          impact: 'positive' as const,
          stateId: cmState.id,
        },
        ...gameState.news,
      ].slice(0, 60),
    });
    setFeedback(`Completed ${label} in ${cmState.name}!`);
  };

  const handleManageDebt = (action: 'repay' | 'bond' | 'tax-boost') => {
    if (!isPlayerCM || !cmState) return;
    const st = cmState.stats;
    if (action === 'repay') {
      const amt = Math.min(800, st.budgetCrores, st.debtCrores);
      if (amt <= 0) return;
      onUpdateState({
        ...gameState,
        states: {
          ...gameState.states,
          [cmState.id]: {
            ...cmState,
            stats: { ...st, budgetCrores: st.budgetCrores - amt, debtCrores: st.debtCrores - amt, economy: Math.min(99, st.economy + 1.5) },
          },
        },
      });
      setFeedback(`Repaid ₹${amt} Cr of state debt.`);
    } else if (action === 'bond') {
      onUpdateState({
        ...gameState,
        states: {
          ...gameState.states,
          [cmState.id]: {
            ...cmState,
            stats: { ...st, budgetCrores: st.budgetCrores + 1200, debtCrores: st.debtCrores + 1320 },
          },
        },
      });
      setFeedback('Issued ₹1,200 Cr State Development Bonds (+₹1,320 Cr debt).');
    } else {
      onUpdateState({
        ...gameState,
        states: {
          ...gameState.states,
          [cmState.id]: {
            ...cmState,
            stats: {
              ...st,
              monthlyRevenueCrores: Math.round(st.monthlyRevenueCrores * 1.06),
              publicSatisfaction: Math.max(15, Number((st.publicSatisfaction - 2.5).toFixed(1))),
            },
          },
        },
      });
      setFeedback('Increased state excise & commercial revenue collection (+6% monthly revenue, -2.5% satisfaction).');
    }
  };

  const budgetChartData = cmState
    ? [
        { name: 'Monthly Revenue', amount: cmState.stats.monthlyRevenueCrores },
        { name: 'Monthly Spending', amount: cmState.stats.monthlyExpenditureCrores },
        { name: 'Reserve Budget', amount: cmState.stats.budgetCrores },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Scope Switcher */}
      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 border-gold-500/25">
        <div>
          <h2 className="font-display text-2xl font-bold text-gold-300">
            {tab === 'government' && (govScope === 'STATE' ? 'State Government & Chief Minister' : 'Central Government & Prime Minister')}
            {tab === 'policies' && 'State & National Policy Reform Engine'}
            {tab === 'economy' && 'Public Finance, Budget & Infrastructure Works'}
          </h2>
          <p className="text-xs text-slate-400">
            {govScope === 'STATE'
              ? `${cmState?.name ?? 'State'} • CM: ${cmGov?.chiefMinisterName ?? 'N/A'} (${isPlayerCM ? 'You Control' : 'AI Governed'})`
              : `Union of India • PM: ${gameState.centralGovernment.primeMinisterName} (${isPlayerPM ? 'You Control' : 'AI Governed'})`}
          </p>
        </div>

        <div className="flex rounded-xl bg-navy-950 border border-slate-700 p-1 text-xs">
          <button
            onClick={() => setGovScope('STATE')}
            className={`px-3.5 py-1.5 rounded-lg font-semibold ${
              govScope === 'STATE' ? 'bg-saffron-500 text-navy-950' : 'text-slate-300'
            }`}
          >
            State Government (CM)
          </button>
          <button
            onClick={() => setGovScope('CENTRAL')}
            className={`px-3.5 py-1.5 rounded-lg font-semibold ${
              govScope === 'CENTRAL' ? 'bg-saffron-500 text-navy-950' : 'text-slate-300'
            }`}
          >
            Central Government (PM)
          </button>
        </div>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-300">
            Dismiss
          </button>
        </div>
      )}

      {/* GOVERNMENT TAB */}
      {tab === 'government' && govScope === 'STATE' && cmState && cmGov && (
        <div className="space-y-5">
          {!isPlayerCM && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
              You are currently in the opposition in {cmState.name}. Win a State Assembly majority or coalition in{' '}
              <strong>State Elections</strong> to become Chief Minister and unlock full Cabinet &amp; Budget control!
            </div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              ['Development', cmState.stats.development, Building2],
              ['Economy', cmState.stats.economy, TrendingUp],
              ['Employment', cmState.stats.employment, Factory],
              ['Agriculture', cmState.stats.agriculture, Globe],
              ['Education', cmState.stats.education, ScrollText],
              ['Healthcare', cmState.stats.healthcare, HeartPulse],
              ['Infrastructure', cmState.stats.infrastructure, Hammer],
              ['Public Satisfaction', cmState.stats.publicSatisfaction, UserCheck],
              ['State Budget', `₹${cmState.stats.budgetCrores.toLocaleString()} Cr`, Coins],
              ['Opposition Strength', `${100 - Math.round(cmState.playerPopularity)}%`, Shield],
            ].map(([label, val, IconComp]: any) => (
              <div key={label} className="glass-panel rounded-xl p-3.5 text-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span>{label}</span>
                  <IconComp className="w-3.5 h-3.5 text-saffron-400" />
                </div>
                <p className="text-lg font-bold text-gold-300 mt-1">{val}</p>
              </div>
            ))}
          </div>

          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-gold-300 flex items-center gap-2">
              <Crown className="w-4 h-4 text-saffron-400" />
              State Council of Ministers ({cmState.name})
            </h3>
            <div className="grid md:grid-cols-3 gap-3">
              {cmGov.ministers.map((min) => (
                <motion.div
                  key={min.portfolio}
                  whileHover={{ y: -2 }}
                  className="p-3.5 rounded-xl bg-navy-950/75 border border-slate-800 space-y-2 text-xs game-card-hover"
                >
                  <div className="flex items-center gap-3">
                    <CharacterAvatar
                      name={min.ministerName}
                      partyColor={min.partyId === 'player-party' ? gameState.party.color : '#f97316'}
                      size={44}
                      rankLevel="minister"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-saffron-400 truncate">{min.portfolio}</span>
                        <span className="text-[11px] text-slate-400 shrink-0">Skill: {min.competence}</span>
                      </div>
                      <p className="font-semibold text-slate-100 truncate mt-0.5">{min.ministerName}</p>
                    </div>
                  </div>
                  {isPlayerCM && (
                    <select
                      value={min.memberId ?? ''}
                      onChange={(e) => handleAppointMinister('STATE', min.portfolio, e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg bg-navy-900 border border-slate-700 text-[11px] text-slate-200"
                    >
                      <option value="">-- Appoint Party Member --</option>
                      {gameState.partyMembers.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} (Exp {m.experience}, Lead {m.leadership})
                        </option>
                      ))}
                    </select>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'government' && govScope === 'CENTRAL' && (
        <div className="space-y-5">
          {!isPlayerPM && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
              You are not currently Prime Minister. Win a majority (272+) or form a coalition in{' '}
              <strong>Lok Sabha Elections</strong> to take charge of the Union Cabinet!
            </div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              ['Union Budget', `₹${gameState.centralGovernment.unionBudgetCrores.toLocaleString()} Cr`],
              ['GDP Growth', `${gameState.centralGovernment.gdpGrowthRate}%`],
              ['Unemployment', `${gameState.centralGovernment.nationalUnemployment}%`],
              ['Defence Readiness', `${gameState.centralGovernment.defenceReadiness}/100`],
              ['Int. Relations', `${gameState.centralGovernment.internationalRelations}/100`],
              ['National Dev.', `${gameState.centralGovernment.nationalDevelopment}/100`],
              ['Inflation', `${gameState.centralGovernment.nationalInflation}%`],
              ['Ruling PM', gameState.centralGovernment.primeMinisterName],
              ['Coalition Size', `${gameState.centralGovernment.coalitionPartyIds.length} Party(ies)`],
              ['Active Nat. Policies', `${gameState.centralGovernment.activePolicies.length}`],
            ].map(([label, val]) => (
              <div key={String(label)} className="glass-panel rounded-xl p-3.5 text-xs">
                <span className="text-slate-400 block">{label}</span>
                <p className="text-lg font-bold text-gold-300 mt-1">{val}</p>
              </div>
            ))}
          </div>

          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-gold-300 flex items-center gap-2">
              <Landmark className="w-4 h-4 text-saffron-400" />
              Union Council of Ministers (New Delhi)
            </h3>
            <div className="grid md:grid-cols-3 gap-3">
              {gameState.centralGovernment.ministers.map((min) => (
                <motion.div
                  key={min.portfolio}
                  whileHover={{ y: -2 }}
                  className="p-3.5 rounded-xl bg-navy-950/75 border border-slate-800 space-y-2 text-xs game-card-hover"
                >
                  <div className="flex items-center gap-3">
                    <CharacterAvatar
                      name={min.ministerName}
                      partyColor={min.partyId === 'player-party' ? gameState.party.color : '#f97316'}
                      size={44}
                      rankLevel="minister"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-saffron-400 truncate">{min.portfolio}</span>
                        <span className="text-[11px] text-slate-400 shrink-0">Skill: {min.competence}</span>
                      </div>
                      <p className="font-semibold text-slate-100 truncate mt-0.5">{min.ministerName}</p>
                    </div>
                  </div>
                  {isPlayerPM && (
                    <select
                      value={min.memberId ?? ''}
                      onChange={(e) => handleAppointMinister('CENTRAL', min.portfolio, e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg bg-navy-900 border border-slate-700 text-[11px] text-slate-200"
                    >
                      <option value="">-- Appoint Union Minister --</option>
                      {gameState.partyMembers.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} (Exp {m.experience}, Lead {m.leadership})
                        </option>
                      ))}
                    </select>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* POLICIES TAB */}
      {tab === 'policies' && (
        <div className="grid md:grid-cols-2 gap-4">
          {(govScope === 'STATE' ? STATE_POLICIES : NATIONAL_POLICIES).map((pol) => {
            const active =
              govScope === 'STATE'
                ? cmGov?.activePolicies.includes(pol.id)
                : gameState.centralGovernment.activePolicies.includes(pol.id);
            const canEnact = govScope === 'STATE' ? isPlayerCM : isPlayerPM;

            return (
              <div key={pol.id} className="glass-panel rounded-2xl p-5 space-y-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-navy-800 text-saffron-300 text-[10px] font-semibold">
                      {pol.category}
                    </span>
                    <h4 className="font-bold text-base text-slate-100 mt-1">{pol.name}</h4>
                  </div>
                  {active && (
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-4 h-4" /> Enacted
                    </span>
                  )}
                </div>
                <p className="text-slate-400">{pol.description}</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <div>
                    <span className="text-gold-300 font-bold">Cost: ₹{pol.costCrores.toLocaleString()} Cr</span>
                    <span className="text-slate-500 ml-2">Upkeep: ₹{pol.monthlyUpkeepCrores} Cr/mo</span>
                  </div>
                  <button
                    disabled={Boolean(active) || !canEnact}
                    onClick={() => handleEnactPolicy(pol)}
                    className="px-4 py-2 rounded-xl bg-saffron-500 hover:bg-saffron-400 disabled:opacity-40 text-navy-950 font-bold"
                  >
                    {active ? 'Active' : canEnact ? 'Enact Policy' : 'Need Gov Control'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ECONOMY & INFRASTRUCTURE WORKS TAB */}
      {tab === 'economy' && cmState && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 glass-panel rounded-2xl p-5 space-y-4">
              <h3 className="font-display text-lg font-bold text-gold-300">
                {cmState.name} Fiscal Health &amp; Debt Management
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
                  <span className="text-slate-400">Available State Budget</span>
                  <p className="text-xl font-bold text-emerald-400 mt-1">
                    ₹{cmState.stats.budgetCrores.toLocaleString()} Cr
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
                  <span className="text-slate-400">Public State Debt</span>
                  <p className="text-xl font-bold text-rose-400 mt-1">
                    ₹{cmState.stats.debtCrores.toLocaleString()} Cr
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <button
                  disabled={!isPlayerCM}
                  onClick={() => handleManageDebt('repay')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold"
                >
                  Repay Debt (₹800 Cr)
                </button>
                <button
                  disabled={!isPlayerCM}
                  onClick={() => handleManageDebt('bond')}
                  className="px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 disabled:opacity-40 text-gold-300 font-semibold"
                >
                  Issue Dev Bonds (+₹1,200 Cr)
                </button>
                <button
                  disabled={!isPlayerCM}
                  onClick={() => handleManageDebt('tax-boost')}
                  className="px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 disabled:opacity-40 text-saffron-300 font-semibold"
                >
                  Boost Revenue Collection (+6%)
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 glass-panel rounded-2xl p-5">
              <h3 className="font-display text-lg font-bold text-gold-300 mb-3">State Budget Overview (₹ Crores)</h3>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={budgetChartData}>
                    <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0b1221', borderColor: '#334155', fontSize: '12px' }} />
                    <Bar dataKey="amount" fill="#f97316" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-gold-300 flex items-center gap-2">
              <Zap className="w-4 h-4 text-saffron-400" />
              Direct Public Works &amp; Development Schemes ({cmState.name})
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {[
                {
                  label: 'Build State Roads',
                  cost: 500,
                  pop: 1.5,
                  fn: (s: typeof cmState.stats) => ({ ...s, infrastructure: Math.min(99, s.infrastructure + 4), economy: Math.min(99, s.economy + 2) }),
                },
                {
                  label: 'Build District Hospitals',
                  cost: 450,
                  pop: 2.0,
                  fn: (s: typeof cmState.stats) => ({ ...s, healthcare: Math.min(99, s.healthcare + 5), publicSatisfaction: Math.min(99, s.publicSatisfaction + 3) }),
                },
                {
                  label: 'Build Model Schools',
                  cost: 350,
                  pop: 1.5,
                  fn: (s: typeof cmState.stats) => ({ ...s, education: Math.min(99, s.education + 5), publicSatisfaction: Math.min(99, s.publicSatisfaction + 2) }),
                },
                {
                  label: 'Establish Industrial Zone',
                  cost: 700,
                  pop: 1.8,
                  fn: (s: typeof cmState.stats) => ({ ...s, economy: Math.min(99, s.economy + 4), employment: Math.min(99, s.employment + 5) }),
                },
                {
                  label: 'Upgrade Electricity Grid',
                  cost: 450,
                  pop: 1.6,
                  fn: (s: typeof cmState.stats) => ({ ...s, electricity: Math.min(99, s.electricity + 6), publicSatisfaction: Math.min(99, s.publicSatisfaction + 2.5) }),
                },
                {
                  label: 'Drinking Water Pipelines',
                  cost: 400,
                  pop: 1.8,
                  fn: (s: typeof cmState.stats) => ({ ...s, drinkingWater: Math.min(99, s.drinkingWater + 6), publicSatisfaction: Math.min(99, s.publicSatisfaction + 3) }),
                },
                {
                  label: 'Youth Employment Drive',
                  cost: 380,
                  pop: 2.2,
                  fn: (s: typeof cmState.stats) => ({ ...s, employment: Math.min(99, s.employment + 5), publicSatisfaction: Math.min(99, s.publicSatisfaction + 2.5) }),
                },
                {
                  label: 'Agricultural Support Scheme',
                  cost: 420,
                  pop: 2.0,
                  fn: (s: typeof cmState.stats) => ({ ...s, agriculture: Math.min(99, s.agriculture + 6), publicSatisfaction: Math.min(99, s.publicSatisfaction + 2.5) }),
                },
              ].map((proj) => (
                <button
                  key={proj.label}
                  disabled={!isPlayerCM || cmState.stats.budgetCrores < proj.cost}
                  onClick={() => handleStateDirectProject(proj.label, proj.cost, proj.fn, proj.pop)}
                  className="p-4 rounded-xl bg-navy-950/75 hover:bg-navy-900 disabled:opacity-40 border border-slate-800 hover:border-saffron-500/50 text-left space-y-1 transition"
                >
                  <p className="font-bold text-slate-100">{proj.label}</p>
                  <p className="text-gold-300 font-semibold">Cost: ₹{proj.cost} Cr</p>
                  <p className="text-[11px] text-slate-400">+Popularity &amp; State Stats</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
