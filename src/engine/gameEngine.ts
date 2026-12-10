import {
  ActiveCampaign,
  AIParty,
  AppointedMinister,
  CareerMilestone,
  Constituency,
  ConstituencyElectionResult,
  Difficulty,
  ElectionNotification,
  ElectionResultSummary,
  FlagPattern,
  GameState,
  LocalIssue,
  NewsItem,
  PartyIdeology,
  PartyLogoId,
  PartyMember,
  PartyRole,
  PoliticalBackground,
  StateData,
  StateMinistryPortfolio,
  UnionMinistryPortfolio,
} from '../types/game';
import { createInitialStates } from '../data/indiaStates';
import { generateAllLokSabhaConstituencies, generateStateMLAConstituencies } from '../data/constituencyGenerator';
import { generateFictionalName, INITIAL_AI_PARTIES } from '../data/aiParties';
import { generateDynamicEvent, NATIONAL_POLICIES, STATE_POLICIES } from '../data/policiesAndEvents';
import { formatTurnDate } from '../lib/supabase';

export const STATE_PORTFOLIOS: StateMinistryPortfolio[] = [
  'Finance',
  'Home Affairs',
  'Education',
  'Health',
  'Agriculture',
  'Transport',
  'Industries',
  'IT',
  'Infrastructure',
];

export const UNION_PORTFOLIOS: UnionMinistryPortfolio[] = [
  'Finance',
  'Home Affairs',
  'Defence',
  'External Affairs',
  'Education',
  'Health & Family Welfare',
  'Agriculture',
  'Road Transport & Highways',
  'Railways',
  'Commerce & Industry',
  'Electronics & IT',
];

const IDEOLOGY_ISSUE_AFFINITY: Record<PartyIdeology, LocalIssue[]> = {
  'Development-focused': ['Roads & Infrastructure', 'Industrial Growth', 'Electricity & Water'],
  'Economic reform': ['Industrial Growth', 'Employment & Youth', 'Roads & Infrastructure'],
  'Social welfare': ['Healthcare & Hospitals', 'Education & Schools', 'Electricity & Water'],
  'Agriculture-focused': ['Agriculture & Irrigation', 'Electricity & Water', 'Roads & Infrastructure'],
  'Industrial development': ['Industrial Growth', 'Employment & Youth', 'Electricity & Water'],
  'Environmental protection': ['Environment & Pollution', 'Healthcare & Hospitals', 'Electricity & Water'],
  'Mixed ideology': ['Employment & Youth', 'Education & Schools', 'Healthcare & Hospitals'],
};

export const ELECTION_NOTIFICATION_MONTHS = 2;
export const ELECTION_CYCLE_MONTHS = 60; // 5 years

export function computeActiveElectionNotifications(
  turn: number,
  states: Record<string, StateData>,
  nextLokSabhaTurn: number
): ElectionNotification[] {
  const list: ElectionNotification[] = [];

  Object.values(states).forEach((s) => {
    if (s.assemblySeats <= 0) return;
    const monthsLeft = s.nextAssemblyElectionTurn - turn;
    if (monthsLeft <= ELECTION_NOTIFICATION_MONTHS && monthsLeft >= 0) {
      list.push({
        id: `notif-MLA-${s.id}-${s.nextAssemblyElectionTurn}`,
        electionType: 'MLA',
        stateId: s.id,
        title: `${s.name} Assembly Elections`,
        announcedTurn: Math.max(1, s.nextAssemblyElectionTurn - ELECTION_NOTIFICATION_MONTHS),
        pollingTurn: s.nextAssemblyElectionTurn,
        seats: s.assemblySeats,
        majorityMark: Math.floor(s.assemblySeats / 2) + 1,
      });
    }
  });

  const lsMonthsLeft = nextLokSabhaTurn - turn;
  if (lsMonthsLeft <= ELECTION_NOTIFICATION_MONTHS && lsMonthsLeft >= 0) {
    list.push({
      id: `notif-MP-NAT-${nextLokSabhaTurn}`,
      electionType: 'MP',
      title: 'Lok Sabha General Elections (543 Seats)',
      announcedTurn: Math.max(1, nextLokSabhaTurn - ELECTION_NOTIFICATION_MONTHS),
      pollingTurn: nextLokSabhaTurn,
      seats: 543,
      majorityMark: 272,
    });
  }

  return list.sort((a, b) => a.pollingTurn - b.pollingTurn);
}

export function isElectionNotified(
  state: GameState,
  electionType: 'MLA' | 'MP',
  stateId?: string
): boolean {
  const notifications =
    state.electionNotifications ??
    computeActiveElectionNotifications(state.turn, state.states, state.nextLokSabhaTurn);
  return notifications.some(
    (n) => n.electionType === electionType && (electionType === 'MP' || n.stateId === stateId)
  );
}

export function getDifficultyModifiers(difficulty: Difficulty) {
  switch (difficulty) {
    case 'easy':
      return {
        startingFundsLakhs: 280,
        startingPopularity: 18,
        campaignCostMultiplier: 0.75,
        aiStrengthMultiplier: 0.85,
        coalitionDifficultyPenalty: -10,
      };
    case 'hard':
      return {
        startingFundsLakhs: 95,
        startingPopularity: 7,
        campaignCostMultiplier: 1.35,
        aiStrengthMultiplier: 1.18,
        coalitionDifficultyPenalty: 14,
      };
    case 'normal':
    default:
      return {
        startingFundsLakhs: 170,
        startingPopularity: 12,
        campaignCostMultiplier: 1.0,
        aiStrengthMultiplier: 1.0,
        coalitionDifficultyPenalty: 0,
      };
  }
}

export function getBackgroundBonus(bg: PoliticalBackground): { fundsBonus: number; popularityBonus: number; influenceBonus: number } {
  switch (bg) {
    case 'Business Entrepreneur':
      return { fundsBonus: 90, popularityBonus: 0, influenceBonus: 8 };
    case 'Grassroots Activist':
      return { fundsBonus: 0, popularityBonus: 5, influenceBonus: 12 };
    case 'Youth Leader':
      return { fundsBonus: 15, popularityBonus: 4, influenceBonus: 10 };
    case 'Policy Technocrat':
      return { fundsBonus: 25, popularityBonus: 2, influenceBonus: 14 };
    case 'Social Reformer':
      return { fundsBonus: 10, popularityBonus: 4.5, influenceBonus: 11 };
    case 'Legal Advocate':
      return { fundsBonus: 35, popularityBonus: 2.5, influenceBonus: 12 };
  }
}

export interface NewGameConfig {
  slotName: string;
  characterName: string;
  startingStateId: string;
  background: PoliticalBackground;
  difficulty: Difficulty;
  partyName: string;
  partyAbbreviation: string;
  partyLogo: PartyLogoId;
  flagPattern: FlagPattern;
  partyColor: string;
  partySecondaryColor: string;
  ideology: PartyIdeology;
  partyDescription: string;
  manifestoPromises: LocalIssue[];
}

export function createNewGameState(config: NewGameConfig): GameState {
  const diff = getDifficultyModifiers(config.difficulty);
  const bg = getBackgroundBonus(config.background);
  const startingFunds = diff.startingFundsLakhs + bg.fundsBonus;
  const startingPop = Number((diff.startingPopularity + bg.popularityBonus).toFixed(1));

  const states = createInitialStates(config.startingStateId, startingPop);
  const startState = states[config.startingStateId];

  const mlaConstituencies: Record<string, Constituency[]> = {};
  if (startState && startState.assemblySeats > 0) {
    mlaConstituencies[startState.id] = generateStateMLAConstituencies(startState);
  }

  const mpConstituencies = generateAllLokSabhaConstituencies(states);

  const initialMembers: PartyMember[] = [
    {
      id: 'mem-player-pres',
      name: config.characterName,
      role: 'National President',
      stateId: config.startingStateId,
      experience: 65,
      popularity: Math.min(95, Math.round(startingPop * 2.2 + 25)),
      loyalty: 100,
      leadership: 78,
      monthlySalary: 0,
      specialty: config.manifestoPromises[0] ?? 'Employment & Youth',
    },
    {
      id: 'mem-start-state-pres',
      name: generateFictionalName(101),
      role: 'State President',
      stateId: config.startingStateId,
      experience: 62,
      popularity: 56,
      loyalty: 86,
      leadership: 70,
      monthlySalary: 2.5,
      specialty: 'Roads & Infrastructure',
    },
    {
      id: 'mem-start-dist-1',
      name: generateFictionalName(202),
      role: 'District President',
      stateId: config.startingStateId,
      experience: 54,
      popularity: 51,
      loyalty: 82,
      leadership: 64,
      monthlySalary: 1.5,
      specialty: 'Agriculture & Irrigation',
    },
    {
      id: 'mem-start-leader-1',
      name: generateFictionalName(303),
      role: 'Constituency Leader',
      stateId: config.startingStateId,
      experience: 48,
      popularity: 49,
      loyalty: 79,
      leadership: 58,
      monthlySalary: 1.0,
      specialty: 'Healthcare & Hospitals',
    },
    {
      id: 'mem-start-worker-1',
      name: generateFictionalName(404),
      role: 'Party Worker',
      stateId: config.startingStateId,
      experience: 35,
      popularity: 42,
      loyalty: 88,
      leadership: 50,
      monthlySalary: 0.6,
      specialty: 'Education & Schools',
    },
  ];

  // Add 8 candidate-ready recruits in starting state
  for (let i = 0; i < 8; i++) {
    const issues: LocalIssue[] = [
      'Employment & Youth',
      'Roads & Infrastructure',
      'Agriculture & Irrigation',
      'Healthcare & Hospitals',
      'Education & Schools',
      'Electricity & Water',
      'Industrial Growth',
      'Environment & Pollution',
    ];
    initialMembers.push({
      id: `mem-init-cand-${i + 1}`,
      name: generateFictionalName(500 + i * 19),
      role: i % 2 === 0 ? 'MLA Candidate' : 'Constituency Leader',
      stateId: config.startingStateId,
      experience: 42 + ((i * 7) % 35),
      popularity: 44 + ((i * 9) % 30),
      loyalty: 72 + ((i * 5) % 22),
      leadership: 48 + ((i * 6) % 28),
      monthlySalary: 1.1,
      specialty: issues[i % issues.length],
    });
  }

  const aiParties: AIParty[] = JSON.parse(JSON.stringify(INITIAL_AI_PARTIES));

  const centralMinisters: AppointedMinister[] = UNION_PORTFOLIOS.map((portfolio, idx) => ({
    portfolio,
    ministerName: generateFictionalName(800 + idx * 17),
    partyId: 'ai-bjp-sim',
    competence: 64 + (idx % 18),
  }));

  const stateGovernments: GameState['stateGovernments'] = {};
  Object.values(states).forEach((s, idx) => {
    if (s.assemblySeats > 0) {
      const rulingParty = aiParties.find((p) => p.id === s.rulingPartyId) ?? aiParties[0];
      stateGovernments[s.id] = {
        stateId: s.id,
        rulingPartyId: rulingParty.id,
        coalitionPartyIds: [rulingParty.id],
        chiefMinisterName: generateFictionalName(1000 + idx * 31),
        isPlayerLed: false,
        ministers: STATE_PORTFOLIOS.map((portfolio, mIdx) => ({
          portfolio,
          ministerName: generateFictionalName(1200 + idx * 13 + mIdx),
          partyId: rulingParty.id,
          competence: 60 + ((idx + mIdx) % 20),
        })),
        activePolicies: [],
        formedAtTurn: 1,
      };
    }
  });

  const nowIso = new Date().toISOString();
  const initialNatPop = calculateNationalPopularity(states);

  const initialNews: NewsItem[] = [
    {
      id: 'news-init-1',
      turn: 1,
      dateLabel: formatTurnDate(1),
      headline: `${config.partyName} (${config.partyAbbreviation}) Officially Launched in ${startState?.name ?? 'India'}`,
      summary: `${config.characterName} unveiled the party's ${config.ideology.toLowerCase()} vision and manifesto ahead of upcoming state & national contests.`,
      category: 'Party',
      impact: 'positive',
      stateId: config.startingStateId,
    },
    {
      id: 'news-init-2',
      turn: 1,
      dateLabel: formatTurnDate(1),
      headline: `Election Commission Calendar: Multiple States Gear Up for Assembly Polls`,
      summary: `Simulated political calendar indicates intense campaigning across Delhi, Tamil Nadu, West Bengal, Kerala, and ${startState?.name ?? 'key states'}.`,
      category: 'National',
      impact: 'neutral',
    },
  ];

  const initialNotifications = computeActiveElectionNotifications(1, states, 26);

  initialNotifications.forEach((n) => {
    initialNews.unshift({
      id: `news-init-ec-${n.id}`,
      turn: 1,
      dateLabel: formatTurnDate(1),
      headline: `OFFICIAL EC NOTIFICATION: ${n.title} — Polling in ${n.pollingTurn - 1} Months (${formatTurnDate(n.pollingTurn)})`,
      summary: `Election Commission has issued the 2-month statutory election schedule for ${n.seats} seats. Parties may now nominate candidates and campaign.`,
      category: 'Election',
      impact: 'neutral',
      stateId: n.stateId,
    });
  });

  return {
    id: crypto.randomUUID(),
    slotName: config.slotName || `${config.partyAbbreviation} — ${config.characterName}`,
    version: '1.0.0',
    createdAt: nowIso,
    updatedAt: nowIso,
    turn: 1,
    nextLokSabhaTurn: 26,
    player: {
      name: config.characterName,
      startingStateId: config.startingStateId,
      background: config.background,
      difficulty: config.difficulty,
      influence: 20 + bg.influenceBonus,
      reputation: 65,
      currentRole: 'Party President',
      milestonesUnlocked: ['Party Founder', 'Party President'],
      isMLA: false,
      isMP: false,
      isPM: false,
    },
    party: {
      id: 'player-party',
      name: config.partyName,
      abbreviation: config.partyAbbreviation.toUpperCase(),
      president: config.characterName,
      logo: config.partyLogo,
      flagPattern: config.flagPattern,
      color: config.partyColor,
      secondaryColor: config.partySecondaryColor,
      ideology: config.ideology,
      description: config.partyDescription,
      funds: startingFunds,
      monthlyDonationIncome: 16,
      nationalPopularity: initialNatPop,
      stateOffices: [config.startingStateId],
      manifestoPromises: config.manifestoPromises,
    },
    partyMembers: initialMembers,
    aiParties,
    states,
    mlaConstituencies,
    mpConstituencies,
    activeCampaign: null,
    pendingHungResult: null,
    electionNotifications: initialNotifications,
    stateGovernments,
    centralGovernment: {
      rulingPartyId: 'ai-bjp-sim',
      coalitionPartyIds: ['ai-bjp-sim', 'ai-dravid-sim'],
      primeMinisterName: 'Devendra Kulkarni',
      isPlayerLed: false,
      ministers: centralMinisters,
      activePolicies: ['nat-bharat-infra'],
      unionBudgetCrores: 245000,
      gdpGrowthRate: 6.8,
      nationalInflation: 4.7,
      nationalUnemployment: 6.9,
      internationalRelations: 72,
      defenceReadiness: 76,
      nationalDevelopment: 70,
      formedAtTurn: 1,
    },
    electionHistory: [],
    news: initialNews,
    pendingEvents: [],
    historySnapshots: [
      {
        turn: 1,
        dateLabel: formatTurnDate(1),
        nationalPopularity: initialNatPop,
        partyFunds: startingFunds,
        homeStateSatisfaction: startState?.stats.publicSatisfaction ?? 55,
        gdpGrowth: 6.8,
      },
    ],
    settings: {
      autoSave: true,
      showSimulatedLabels: true,
      animationsEnabled: true,
      simulationSpeed: 'normal',
    },
  };
}

export function ensureStateMLAConstituencies(state: GameState, stateId: string): GameState {
  if (state.mlaConstituencies[stateId]) return state;
  const target = state.states[stateId];
  if (!target || target.assemblySeats <= 0) return state;
  const generated = generateStateMLAConstituencies(target);
  return {
    ...state,
    mlaConstituencies: {
      ...state.mlaConstituencies,
      [stateId]: generated,
    },
  };
}

export function calculateNationalPopularity(states: Record<string, StateData>): number {
  let weightedSum = 0;
  let totalPop = 0;
  Object.values(states).forEach((s) => {
    weightedSum += s.playerPopularity * s.populationLakhs;
    totalPop += s.populationLakhs;
  });
  return totalPop > 0 ? Number((weightedSum / totalPop).toFixed(1)) : 5;
}

export function syncCareerMilestones(state: GameState): GameState {
  const unlocked = new Set<CareerMilestone>(state.player.milestonesUnlocked);
  unlocked.add('Party Founder');
  unlocked.add('Party President');

  const hasMLACandidate =
    state.partyMembers.some((m) => m.role === 'MLA Candidate') ||
    (state.activeCampaign?.electionType === 'MLA');
  if (hasMLACandidate) unlocked.add('MLA Candidate');
  if (state.player.isMLA) unlocked.add('MLA');

  const isOppLeaderInAnyState = Object.values(state.states).some(
    (s) => s.oppositionLeaderPartyId === 'player-party'
  );
  if (isOppLeaderInAnyState) unlocked.add('Opposition Leader');

  if (state.player.isCMOfStateId) unlocked.add('Chief Minister');
  if (state.party.stateOffices.length >= 4 || state.party.nationalPopularity >= 15) {
    unlocked.add('National Party President');
  }

  const hasMPCandidate =
    state.partyMembers.some((m) => m.role === 'MP Candidate') ||
    (state.activeCampaign?.electionType === 'MP');
  if (hasMPCandidate) unlocked.add('MP Candidate');
  if (state.player.isMP) unlocked.add('Member of Parliament');

  const isUnionMinister =
    state.centralGovernment.isPlayerLed ||
    state.centralGovernment.ministers.some((m) => m.partyId === 'player-party');
  if (isUnionMinister) unlocked.add('Union Minister');
  if (state.player.isPM) unlocked.add('Prime Minister');

  const hierarchy: CareerMilestone[] = [
    'Prime Minister',
    'Chief Minister',
    'Union Minister',
    'Member of Parliament',
    'National Party President',
    'Opposition Leader',
    'MLA',
    'MP Candidate',
    'MLA Candidate',
    'Party President',
    'Party Founder',
  ];
  const currentRole = hierarchy.find((r) => unlocked.has(r)) ?? 'Party President';

  return {
    ...state,
    player: {
      ...state.player,
      currentRole,
      milestonesUnlocked: Array.from(unlocked),
    },
  };
}

export function simulateElection(state: GameState, campaign: ActiveCampaign): ElectionResultSummary {
  const isMLA = campaign.electionType === 'MLA';
  const diff = getDifficultyModifiers(state.player.difficulty);
  const ensuredState = isMLA && campaign.stateId ? ensureStateMLAConstituencies(state, campaign.stateId) : state;

  const constituencies: Constituency[] = isMLA && campaign.stateId
    ? ensuredState.mlaConstituencies[campaign.stateId] ?? []
    : ensuredState.mpConstituencies;

  const ideologyIssues = IDEOLOGY_ISSUE_AFFINITY[state.party.ideology] ?? [];
  const partySeats: Record<string, number> = { 'player-party': 0 };
  const partyTotalVotes: Record<string, number> = { 'player-party': 0 };
  const stateWiseSeats: Record<string, Record<string, number>> = {};

  state.aiParties.forEach((ai) => {
    partySeats[ai.id] = 0;
    partyTotalVotes[ai.id] = 0;
  });

  const constituencyResults: ConstituencyElectionResult[] = [];
  let grandTotalVotes = 0;

  // Deterministic pseudo-random helper anchored on turn & constituency
  const randomSwing = (seedStr: string) => {
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash << 5) - hash + seedStr.charCodeAt(i);
      hash |= 0;
    }
    const val = Math.sin(hash + state.turn * 31.7) * 10000;
    return val - Math.floor(val); // 0..1
  };

  constituencies.forEach((c, idx) => {
    const st = ensuredState.states[c.stateId];
    if (!st) return;

    const assignedMemberId = campaign.constituencyAssignments[c.id] || c.assignedCandidateId;
    const candidate = state.partyMembers.find((m) => m.id === assignedMemberId);
    const hasOffice = state.party.stateOffices.includes(c.stateId);
    const budgetAllocated = campaign.constituencyBudgets[c.id] ?? c.campaignBudgetAllocated ?? 0;

    // Player party score in this constituency
    let playerScore = 0;
    if (candidate || hasOffice) {
      const basePop = st.playerPopularity;
      const candBonus = candidate
        ? (candidate.popularity * 0.28 + candidate.experience * 0.14 + candidate.leadership * 0.12)
        : 8; // weak unorganized contest if office exists without named candidate
      const issueMatch =
        campaign.manifestoIssues.includes(c.keyIssue) || ideologyIssues.includes(c.keyIssue) ? 7.5 : 0;
      const campaignEffectiveness = Math.min(18, campaign.ralliesHeld * 1.6 + campaign.publicMeetingsHeld * 1.1);
      const budgetFactor = Math.min(14, Math.sqrt(Math.max(0, budgetAllocated)) * 2.4);
      const localBonus = c.playerSupportBonus * 0.85;
      const incumbencyPenalty =
        c.incumbentPartyId === 'player-party'
          ? Math.max(-10, -(st.incumbencyMonths * 0.12) + (st.stats.publicSatisfaction - 55) * 0.25)
          : 0;
      const swing = (randomSwing(`${c.id}-player-${idx}`) - 0.5) * 9;

      playerScore = Math.max(
        2,
        basePop * 0.95 +
          candBonus * 0.45 +
          issueMatch +
          campaignEffectiveness +
          budgetFactor +
          localBonus +
          incumbencyPenalty +
          swing
      );
      if (!candidate) {
        playerScore *= 0.58; // penalty for fielding no dedicated candidate
      }
    }

    // Score each AI party
    const rawScores: Record<string, number> = { 'player-party': playerScore };

    state.aiParties.forEach((ai) => {
      const aiStatePop = ai.statePopularity[c.stateId] ?? (ai.isNational ? ai.nationalPopularity * 0.55 : 2.5);
      if (aiStatePop < 2 && !ai.isNational) {
        rawScores[ai.id] = 0.5;
        return;
      }

      const aiIssues = IDEOLOGY_ISSUE_AFFINITY[ai.ideology] ?? [];
      const aiIssueMatch = aiIssues.includes(c.keyIssue) ? 4.5 : 0;
      const isIncumbent = c.incumbentPartyId === ai.id;
      const antiIncumbency = isIncumbent
        ? (st.incumbencyMonths > 36 ? -5.5 : -2.0) + (st.stats.publicSatisfaction - 55) * 0.22
        : 0;
      const strategyBonus =
        ai.strategy === 'Regional Fortress' && ai.strongholdStates.includes(c.stateId)
          ? 7.5
          : ai.strategy === 'Anti-Incumbency Wave' && !isIncumbent
            ? 4.0
            : ai.strategy === 'Populist Surge'
              ? 3.2
              : 2.0;
      const swing = (randomSwing(`${c.id}-${ai.id}`) - 0.48) * 11;

      rawScores[ai.id] = Math.max(
        1,
        (aiStatePop * 1.15 + aiIssueMatch + antiIncumbency + strategyBonus + swing) * diff.aiStrengthMultiplier
      );
    });

    const scoreSum = Object.values(rawScores).reduce((a, b) => a + b, 0);
    const turnoutRate = 0.58 + randomSwing(`${c.id}-turnout`) * 0.16;
    const totalVotesPolled = Math.round(c.voters * turnoutRate);
    grandTotalVotes += totalVotesPolled;

    const voteShares: Record<string, number> = {};
    const partyVotes: Array<{ partyId: string; votes: number; share: number }> = [];

    Object.entries(rawScores).forEach(([pid, sc]) => {
      const share = scoreSum > 0 ? Number(((sc / scoreSum) * 100).toFixed(2)) : 0;
      const votes = Math.round((share / 100) * totalVotesPolled);
      voteShares[pid] = share;
      partyTotalVotes[pid] = (partyTotalVotes[pid] ?? 0) + votes;
      partyVotes.push({ partyId: pid, votes, share });
    });

    partyVotes.sort((a, b) => b.votes - a.votes);
    const winner = partyVotes[0];
    const runnerUp = partyVotes[1] ?? winner;

    partySeats[winner.partyId] = (partySeats[winner.partyId] ?? 0) + 1;
    if (!stateWiseSeats[c.stateId]) stateWiseSeats[c.stateId] = {};
    stateWiseSeats[c.stateId][winner.partyId] = (stateWiseSeats[c.stateId][winner.partyId] ?? 0) + 1;

    const winnerCandidateName =
      winner.partyId === 'player-party'
        ? candidate?.name ?? `${state.party.abbreviation} Nominee`
        : generateFictionalName(idx * 17 + winner.partyId.charCodeAt(3) * 11);

    const runnerUpCandidateName =
      runnerUp.partyId === 'player-party'
        ? candidate?.name ?? `${state.party.abbreviation} Nominee`
        : generateFictionalName(idx * 23 + runnerUp.partyId.charCodeAt(3) * 19);

    constituencyResults.push({
      constituencyId: c.id,
      constituencyName: c.name,
      stateId: c.stateId,
      winnerPartyId: winner.partyId,
      winnerCandidateName,
      runnerUpPartyId: runnerUp.partyId,
      runnerUpCandidateName,
      winningVotes: winner.votes,
      totalVotesPolled,
      winningMargin: Math.max(1, winner.votes - runnerUp.votes),
      voteShares,
    });
  });

  const totalSeats = constituencies.length;
  const majorityMark = Math.floor(totalSeats / 2) + 1;
  const sortedParties = Object.entries(partySeats).sort((a, b) => b[1] - a[1]);
  const topPartyId = sortedParties[0]?.[0] ?? 'ai-bjp-sim';
  const topSeats = sortedParties[0]?.[1] ?? 0;
  const isHung = topSeats < majorityMark;

  const partyVoteShares: Record<string, number> = {};
  Object.entries(partyTotalVotes).forEach(([pid, v]) => {
    partyVoteShares[pid] = grandTotalVotes > 0 ? Number(((v / grandTotalVotes) * 100).toFixed(2)) : 0;
  });

  const stateTitle = isMLA && campaign.stateId ? ensuredState.states[campaign.stateId]?.name : 'India';

  return {
    id: `elec-${state.turn}-${campaign.electionType}-${campaign.stateId ?? 'NAT'}`,
    electionType: campaign.electionType,
    stateId: campaign.stateId,
    title: isMLA ? `${stateTitle} Legislative Assembly Election` : 'Lok Sabha General Election (543 Seats)',
    turnConducted: state.turn,
    dateLabel: formatTurnDate(state.turn),
    totalSeats,
    majorityMark,
    partySeats,
    partyVoteShares,
    stateWiseSeats: isMLA ? undefined : stateWiseSeats,
    isHung,
    winningPartyId: topPartyId,
    formedGovernmentPartyIds: isHung ? [] : [topPartyId],
    constituencyResults,
  };
}

export function evaluateCoalitionProposal(
  state: GameState,
  result: ElectionResultSummary,
  partnerIds: string[],
  offeredPortfoliosCount: number
): { accepted: boolean; totalSeats: number; reason: string } {
  const diff = getDifficultyModifiers(state.player.difficulty);
  const playerSeats = result.partySeats['player-party'] ?? 0;
  const partnerSeats = partnerIds.reduce((sum, pid) => sum + (result.partySeats[pid] ?? 0), 0);
  const totalSeats = playerSeats + partnerSeats;

  if (totalSeats < result.majorityMark) {
    return {
      accepted: false,
      totalSeats,
      reason: `Combined seats (${totalSeats}) fall short of the majority mark (${result.majorityMark}).`,
    };
  }

  let compatibilityScore = 55 - diff.coalitionDifficultyPenalty + offeredPortfoliosCount * 9;
  partnerIds.forEach((pid) => {
    const ai = state.aiParties.find((p) => p.id === pid);
    if (!ai) return;
    if (ai.ideology === state.party.ideology || state.party.ideology === 'Mixed ideology') {
      compatibilityScore += 14;
    }
    if (ai.strategy === 'Alliance Builder') {
      compatibilityScore += 12;
    }
    if (ai.id === result.winningPartyId && (result.partySeats[ai.id] ?? 0) > playerSeats) {
      compatibilityScore -= 18; // largest AI party reluctant to play junior partner
    }
  });

  const accepted = compatibilityScore >= 60;
  return {
    accepted,
    totalSeats,
    reason: accepted
      ? `Coalition pact signed! Combined strength of ${totalSeats} seats secures the floor test.`
      : `Negotiations stalled. Offer more cabinet portfolios or partner with ideologically closer parties.`,
  };
}

export function applyElectionOutcome(
  state: GameState,
  result: ElectionResultSummary,
  coalitionPartyIds: string[],
  formPlayerGov: boolean
): GameState {
  let next = { ...state };
  const isMLA = result.electionType === 'MLA';

  if (isMLA && result.stateId) {
    const st = next.states[result.stateId];
    if (!st) return next;

    const sorted = Object.entries(result.partySeats).sort((a, b) => b[1] - a[1]);
    const oppLeader = sorted.find(([pid]) => !coalitionPartyIds.includes(pid))?.[0] ?? st.oppositionLeaderPartyId;
    const rulingLead = formPlayerGov ? 'player-party' : coalitionPartyIds[0] ?? result.winningPartyId;

    const existingConstituencies = next.mlaConstituencies[result.stateId] ?? [];
    const updatedConstituencies = existingConstituencies.map((c) => {
      const cr = result.constituencyResults.find((r) => r.constituencyId === c.id);
      return cr ? { ...c, incumbentPartyId: cr.winnerPartyId, playerSupportBonus: 0, campaignBudgetAllocated: 0 } : c;
    });

    const playerWonSeats = result.partySeats['player-party'] ?? 0;

    next = {
      ...next,
      mlaConstituencies: {
        ...next.mlaConstituencies,
        [result.stateId]: updatedConstituencies,
      },
      states: {
        ...next.states,
        [result.stateId]: {
          ...st,
          rulingPartyId: rulingLead,
          oppositionLeaderPartyId: oppLeader,
          incumbencyMonths: 0,
          nextAssemblyElectionTurn: next.turn + ELECTION_CYCLE_MONTHS,
          lastElectionSummary: result,
          playerPopularity: Math.min(95, Math.max(5, Number((st.playerPopularity + (formPlayerGov ? 4.5 : 1.5)).toFixed(1)))),
        },
      },
      stateGovernments: {
        ...next.stateGovernments,
        [result.stateId]: {
          stateId: result.stateId,
          rulingPartyId: rulingLead,
          coalitionPartyIds,
          chiefMinisterName: formPlayerGov
            ? next.player.name
            : generateFictionalName(next.turn * 47 + result.stateId.charCodeAt(0)),
          isPlayerLed: formPlayerGov,
          ministers: STATE_PORTFOLIOS.map((portfolio, idx) => ({
            portfolio,
            ministerName: formPlayerGov
              ? next.partyMembers[idx % next.partyMembers.length]?.name ?? generateFictionalName(idx * 29)
              : generateFictionalName(next.turn * 19 + idx),
            partyId: rulingLead,
            competence: 66 + (idx % 18),
          })),
          activePolicies: next.stateGovernments[result.stateId]?.activePolicies ?? [],
          formedAtTurn: next.turn,
        },
      },
      player: {
        ...next.player,
        isMLA: next.player.isMLA || playerWonSeats > 0,
        mlaStateId: playerWonSeats > 0 ? result.stateId : next.player.mlaStateId,
        isCMOfStateId: formPlayerGov ? result.stateId : next.player.isCMOfStateId === result.stateId ? undefined : next.player.isCMOfStateId,
        influence: next.player.influence + (formPlayerGov ? 25 : playerWonSeats > 0 ? 10 : 3),
      },
    };
  } else {
    // Lok Sabha
    const rulingLead = formPlayerGov ? 'player-party' : coalitionPartyIds[0] ?? result.winningPartyId;
    const playerMPSeats = result.partySeats['player-party'] ?? 0;

    const updatedMpConst = next.mpConstituencies.map((c) => {
      const cr = result.constituencyResults.find((r) => r.constituencyId === c.id);
      return cr ? { ...c, incumbentPartyId: cr.winnerPartyId, playerSupportBonus: 0, campaignBudgetAllocated: 0 } : c;
    });

    next = {
      ...next,
      nextLokSabhaTurn: next.turn + ELECTION_CYCLE_MONTHS,
      mpConstituencies: updatedMpConst,
      centralGovernment: {
        ...next.centralGovernment,
        rulingPartyId: rulingLead,
        coalitionPartyIds,
        primeMinisterName: formPlayerGov
          ? next.player.name
          : next.aiParties.find((p) => p.id === rulingLead)?.president ?? generateFictionalName(next.turn * 91),
        isPlayerLed: formPlayerGov,
        ministers: UNION_PORTFOLIOS.map((portfolio, idx) => ({
          portfolio,
          ministerName: formPlayerGov
            ? next.partyMembers[idx % next.partyMembers.length]?.name ?? generateFictionalName(idx * 37)
            : generateFictionalName(next.turn * 53 + idx),
          partyId: rulingLead,
          competence: 68 + (idx % 20),
        })),
        formedAtTurn: next.turn,
      },
      player: {
        ...next.player,
        isMP: next.player.isMP || playerMPSeats > 0,
        isPM: formPlayerGov,
        influence: next.player.influence + (formPlayerGov ? 45 : playerMPSeats > 0 ? 15 : 5),
      },
    };
  }

  const headline = formPlayerGov
    ? isMLA
      ? `${next.player.name} Sworn In as Chief Minister of ${next.states[result.stateId!]?.name}`
      : `${next.player.name} Sworn In as Prime Minister of India!`
    : `${result.title} Concludes: ${result.partySeats['player-party'] ?? 0} Seats Won by ${next.party.abbreviation}`;

  next = {
    ...next,
    activeCampaign: null,
    pendingHungResult: null,
    electionNotifications: computeActiveElectionNotifications(next.turn, next.states, next.nextLokSabhaTurn),
    electionHistory: [result, ...next.electionHistory],
    news: [
      {
        id: `news-elec-${next.turn}-${result.id}`,
        turn: next.turn,
        dateLabel: formatTurnDate(next.turn),
        headline,
        summary: `Total seats: ${result.totalSeats}. Majority mark: ${result.majorityMark}. ${next.party.name} secured ${result.partySeats['player-party'] ?? 0} seats (${result.partyVoteShares['player-party'] ?? 0}% vote share).`,
        category: 'Election' as const,
        impact: (formPlayerGov ? 'positive' : 'neutral') as 'positive' | 'neutral',
        stateId: result.stateId,
      },
      ...next.news,
    ].slice(0, 60),
  };

  return syncCareerMilestones(next);
}

export function advanceMonthTurn(state: GameState): GameState {
  // Auto-resolve any scheduled election whose polling turn has arrived/passed without manual voting
  let workingState = state;
  const dueStates = Object.values(workingState.states).filter(
    (s) => s.assemblySeats > 0 && s.nextAssemblyElectionTurn <= workingState.turn
  );

  dueStates.forEach((s) => {
    const matchingCampaign =
      workingState.activeCampaign?.electionType === 'MLA' && workingState.activeCampaign.stateId === s.id
        ? workingState.activeCampaign
        : {
            id: `auto-camp-${s.id}-${workingState.turn}`,
            electionType: 'MLA' as const,
            stateId: s.id,
            startedTurn: workingState.turn,
            electionTurn: s.nextAssemblyElectionTurn,
            manifestoIssues: workingState.party.manifestoPromises,
            promises: [],
            ralliesHeld: 0,
            publicMeetingsHeld: 0,
            totalBudgetSpentLakhs: 0,
            constituencyAssignments: {},
            constituencyBudgets: {},
            isCompleted: true,
          };
    const res = simulateElection(workingState, matchingCampaign);
    const leadParty = res.winningPartyId;
    const playerGov = !res.isHung && leadParty === 'player-party';
    const govCoalition = res.isHung
      ? [leadParty, workingState.aiParties.find((ai) => ai.id !== leadParty)?.id ?? leadParty]
      : [leadParty];
    workingState = applyElectionOutcome(workingState, res, govCoalition, playerGov);
  });

  if (workingState.nextLokSabhaTurn <= workingState.turn) {
    const matchingLS =
      workingState.activeCampaign?.electionType === 'MP'
        ? workingState.activeCampaign
        : {
            id: `auto-camp-LS-${workingState.turn}`,
            electionType: 'MP' as const,
            startedTurn: workingState.turn,
            electionTurn: workingState.nextLokSabhaTurn,
            manifestoIssues: workingState.party.manifestoPromises,
            promises: [],
            ralliesHeld: 0,
            publicMeetingsHeld: 0,
            totalBudgetSpentLakhs: 0,
            constituencyAssignments: {},
            constituencyBudgets: {},
            isCompleted: true,
          };
    const res = simulateElection(workingState, matchingLS);
    const leadParty = res.winningPartyId;
    const playerGov = !res.isHung && leadParty === 'player-party';
    const govCoalition = res.isHung
      ? [leadParty, workingState.aiParties.find((ai) => ai.id !== leadParty)?.id ?? leadParty]
      : [leadParty];
    workingState = applyElectionOutcome(workingState, res, govCoalition, playerGov);
  }

  const nextTurn = workingState.turn + 1;
  const dateLabel = formatTurnDate(nextTurn);

  // 1. Party funds update: donations + member salaries
  const totalSalaries = workingState.partyMembers.reduce((sum, m) => sum + m.monthlySalary, 0);
  const popDonationBoost = workingState.party.nationalPopularity * 0.85 + workingState.party.stateOffices.length * 2.5;
  const monthlyIncome = Number((workingState.party.monthlyDonationIncome + popDonationBoost).toFixed(1));
  const netFunds = Number(Math.max(0, workingState.party.funds + monthlyIncome - totalSalaries).toFixed(1));

  // 2. Update states, incumbency, policies & AI popularity dynamics
  const updatedStates: Record<string, StateData> = {};
  const newNews: NewsItem[] = [];

  Object.values(workingState.states).forEach((s) => {
    const gov = workingState.stateGovernments[s.id];
    let satisfactionDelta = 0;
    let economyDelta = 0;
    let popDelta = 0;

    if (gov?.isPlayerLed) {
      const avgCompetence =
        gov.ministers.reduce((acc, m) => acc + m.competence, 0) / Math.max(1, gov.ministers.length);
      satisfactionDelta += (avgCompetence - 62) * 0.05;
      economyDelta += gov.activePolicies.length * 0.12;
      popDelta += satisfactionDelta > 0 ? 0.35 : -0.4;
    } else {
      // slight natural anti-incumbency against AI ruling party
      satisfactionDelta += (s.stats.economy > 70 ? 0.1 : -0.15);
      if (workingState.party.stateOffices.includes(s.id)) {
        popDelta += 0.25; // grassroots presence pays off monthly
      }
    }

    const activePolicyUpkeep = (gov?.activePolicies ?? []).reduce((sum, pid) => {
      const p = STATE_POLICIES.find((x) => x.id === pid);
      return sum + (p?.monthlyUpkeepCrores ?? 0);
    }, 0);

    const revGrowth = Math.round(s.stats.monthlyRevenueCrores * (1 + (s.stats.economy - 60) * 0.0005));
    const totalExp = s.stats.monthlyExpenditureCrores + activePolicyUpkeep;
    const netBudgetDelta = revGrowth - totalExp;

    const newBudget = Math.max(0, s.stats.budgetCrores + netBudgetDelta);
    const newDebt = netBudgetDelta < 0 ? s.stats.debtCrores + Math.abs(netBudgetDelta) : Math.max(0, s.stats.debtCrores - Math.round(netBudgetDelta * 0.2));

    updatedStates[s.id] = {
      ...s,
      incumbencyMonths: s.incumbencyMonths + 1,
      playerPopularity: Math.min(92, Math.max(1, Number((s.playerPopularity + popDelta).toFixed(1)))),
      stats: {
        ...s.stats,
        economy: Math.min(99, Math.max(25, Number((s.stats.economy + economyDelta).toFixed(1)))),
        publicSatisfaction: Math.min(98, Math.max(15, Number((s.stats.publicSatisfaction + satisfactionDelta).toFixed(1)))),
        monthlyRevenueCrores: revGrowth,
        budgetCrores: newBudget,
        debtCrores: newDebt,
      },
    };
  });

  // 3. AI Opposition Party activity simulation
  const updatedAiParties = workingState.aiParties.map((ai, idx) => {
    const wave = Math.sin(nextTurn * 0.8 + idx * 1.7) * 0.65;
    const updatedStatePop: Record<string, number> = { ...ai.statePopularity };
    Object.keys(updatedStatePop).forEach((sid) => {
      updatedStatePop[sid] = Math.min(60, Math.max(3, Number((updatedStatePop[sid] + wave * 0.6).toFixed(1))));
    });
    return {
      ...ai,
      funds: Math.round(ai.funds + 45 + ai.nationalPopularity * 1.2),
      nationalPopularity: Math.min(55, Math.max(4, Number((ai.nationalPopularity + wave * 0.5).toFixed(1)))),
      statePopularity: updatedStatePop,
    };
  });

  // 4. Central government updates
  const natPolicyUpkeep = workingState.centralGovernment.activePolicies.reduce((sum, pid) => {
    const p = NATIONAL_POLICIES.find((x) => x.id === pid);
    return sum + (p?.monthlyUpkeepCrores ?? 0);
  }, 0);
  const newUnionBudget = Math.max(10000, workingState.centralGovernment.unionBudgetCrores + 3200 - natPolicyUpkeep);

  // 5. Generate dynamic AI news & occasional events
  const activeAI = updatedAiParties[nextTurn % updatedAiParties.length];
  if (nextTurn % 2 === 0) {
    newNews.push({
      id: `news-ai-${nextTurn}`,
      turn: nextTurn,
      dateLabel,
      headline: workingState.player.isCMOfStateId || workingState.player.isPM
        ? `${activeAI.name} (${activeAI.abbreviation}) Launches Sharp Critique of Government Spending`
        : `${activeAI.name} (${activeAI.abbreviation}) Steps Up ${activeAI.strategy} Campaign Ahead of Polls`,
      summary: `${activeAI.president} addressed party workers today, targeting key voter blocs in ${activeAI.strongholdStates.join(', ')}.`,
      category: 'Opposition',
      impact: 'neutral',
    });
  }

  // System Election Notifications (2 months prior to polling)
  const activeNotifications = computeActiveElectionNotifications(
    nextTurn,
    updatedStates,
    workingState.nextLokSabhaTurn
  );

  Object.values(updatedStates).forEach((s) => {
    const monthsLeft = s.nextAssemblyElectionTurn - nextTurn;
    if (monthsLeft === ELECTION_NOTIFICATION_MONTHS) {
      newNews.push({
        id: `news-alert-${nextTurn}-${s.id}`,
        turn: nextTurn,
        dateLabel,
        headline: `OFFICIAL EC NOTIFICATION: ${s.name} Assembly Polls Announced (Polling in 2 Months: ${formatTurnDate(s.nextAssemblyElectionTurn)})`,
        summary: `The Election Commission has formally notified ${s.assemblySeats} assembly constituencies in ${s.name}. Candidate nominations and campaigning are now open.`,
        category: 'Election',
        impact: 'neutral',
        stateId: s.id,
      });
    }
  });

  const lsMonthsLeft = workingState.nextLokSabhaTurn - nextTurn;
  if (lsMonthsLeft === ELECTION_NOTIFICATION_MONTHS) {
    newNews.push({
      id: `news-ls-alert-${nextTurn}`,
      turn: nextTurn,
      dateLabel,
      headline: `OFFICIAL EC NOTIFICATION: Lok Sabha General Elections (543 Seats) Announced for ${formatTurnDate(workingState.nextLokSabhaTurn)}`,
      summary: 'National 5-year parliamentary elections are officially notified 2 months ahead of polling. All 543 constituencies are now open for nominations.',
      category: 'National',
      impact: 'neutral',
    });
  }

  // Trigger a political event every 2 turns if fewer than 2 unresolved events
  const unresolvedCount = workingState.pendingEvents.filter((e) => !e.resolved).length;
  const nextEvents = [...workingState.pendingEvents];
  if (nextTurn % 2 === 1 && unresolvedCount < 2) {
    const targetStateId = workingState.player.isCMOfStateId ?? workingState.player.startingStateId;
    const targetState = updatedStates[targetStateId];
    nextEvents.unshift(
      generateDynamicEvent(
        nextTurn,
        targetStateId,
        targetState?.name ?? 'India',
        Boolean(workingState.player.isCMOfStateId),
        workingState.player.isPM
      )
    );
  }

  const natPop = calculateNationalPopularity(updatedStates);
  const homeStateSat = updatedStates[workingState.player.startingStateId]?.stats.publicSatisfaction ?? 55;

  const updatedState: GameState = {
    ...workingState,
    turn: nextTurn,
    updatedAt: new Date().toISOString(),
    party: {
      ...workingState.party,
      funds: netFunds,
      nationalPopularity: natPop,
    },
    aiParties: updatedAiParties,
    states: updatedStates,
    electionNotifications: activeNotifications,
    centralGovernment: {
      ...workingState.centralGovernment,
      unionBudgetCrores: newUnionBudget,
    },
    news: [...newNews, ...workingState.news].slice(0, 60),
    pendingEvents: nextEvents.slice(0, 20),
    historySnapshots: [
      ...workingState.historySnapshots,
      {
        turn: nextTurn,
        dateLabel,
        nationalPopularity: natPop,
        partyFunds: netFunds,
        homeStateSatisfaction: homeStateSat,
        gdpGrowth: workingState.centralGovernment.gdpGrowthRate,
      },
    ].slice(-36),
  };

  return syncCareerMilestones(updatedState);
}
