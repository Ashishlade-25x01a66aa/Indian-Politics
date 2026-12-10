import { describe, expect, it } from 'vitest';
import {
  advanceMonthTurn,
  applyElectionOutcome,
  createNewGameState,
  ensureStateMLAConstituencies,
  evaluateCoalitionProposal,
  simulateElection,
} from './gameEngine';

describe('Bharat Politics Simulation Engine', () => {
  it('initializes all 28 states + 8 UTs and exact 543 Lok Sabha constituencies', () => {
    const state = createNewGameState({
      slotName: 'Test Slot',
      characterName: 'Aarav Deshmukh',
      startingStateId: 'MH',
      background: 'Grassroots Activist',
      difficulty: 'normal',
      partyName: 'Janata Vikas Party',
      partyAbbreviation: 'JVP',
      partyLogo: 'rising-torch',
      flagPattern: 'tricolor-horizontal',
      partyColor: '#f97316',
      partySecondaryColor: '#16a34a',
      ideology: 'Development-focused',
      partyDescription: 'Test party',
      manifestoPromises: ['Employment & Youth', 'Roads & Infrastructure'],
    });

    expect(Object.keys(state.states)).toHaveLength(36);
    expect(state.mpConstituencies).toHaveLength(543);
    expect(state.mlaConstituencies['MH']).toHaveLength(288);
    expect(state.player.currentRole).toBe('Party President');
  });

  it('scales starting funds and popularity according to difficulty', () => {
    const easy = createNewGameState({
      slotName: 'Easy',
      characterName: 'Test',
      startingStateId: 'UP',
      background: 'Policy Technocrat',
      difficulty: 'easy',
      partyName: 'Easy Party',
      partyAbbreviation: 'EP',
      partyLogo: 'lotus-sun',
      flagPattern: 'quartered',
      partyColor: '#f97316',
      partySecondaryColor: '#16a34a',
      ideology: 'Economic reform',
      partyDescription: 'Easy',
      manifestoPromises: ['Industrial Growth'],
    });

    const hard = createNewGameState({
      slotName: 'Hard',
      characterName: 'Test',
      startingStateId: 'UP',
      background: 'Policy Technocrat',
      difficulty: 'hard',
      partyName: 'Hard Party',
      partyAbbreviation: 'HP',
      partyLogo: 'lotus-sun',
      flagPattern: 'quartered',
      partyColor: '#f97316',
      partySecondaryColor: '#16a34a',
      ideology: 'Economic reform',
      partyDescription: 'Hard',
      manifestoPromises: ['Industrial Growth'],
    });

    expect(easy.party.funds).toBeGreaterThan(hard.party.funds);
    expect(easy.states['UP'].playerPopularity).toBeGreaterThan(hard.states['UP'].playerPopularity);
  });

  it('simulates MLA and Lok Sabha elections with valid seat conservation and allows direct MP/PM path without CM', () => {
    let state = createNewGameState({
      slotName: 'Direct MP',
      characterName: 'Meera Iyer',
      startingStateId: 'DL',
      background: 'Legal Advocate',
      difficulty: 'easy',
      partyName: 'Bharat Swaraj Dal',
      partyAbbreviation: 'BSD',
      partyLogo: 'chakra-wheel',
      flagPattern: 'bicolor-diagonal',
      partyColor: '#0ea5e9',
      partySecondaryColor: '#eab308',
      ideology: 'Development-focused',
      partyDescription: 'Direct Parliament path',
      manifestoPromises: ['Employment & Youth'],
    });

    // Ensure state MLA constituencies generate cleanly for other states on demand
    state = ensureStateMLAConstituencies(state, 'UP');
    expect(state.mlaConstituencies['UP']).toHaveLength(403);

    // Boost national support and open offices to simulate competitive 543-seat LS election directly
    Object.values(state.states).forEach((s) => {
      state.states[s.id] = { ...s, playerPopularity: 55 };
      if (!state.party.stateOffices.includes(s.id)) {
        state.party.stateOffices.push(s.id);
      }
    });

    const lsCampaign = {
      id: 'camp-ls-test',
      electionType: 'MP' as const,
      startedTurn: 1,
      electionTurn: 2,
      manifestoIssues: ['Employment & Youth' as const, 'Roads & Infrastructure' as const],
      promises: ['Fast Growth'],
      ralliesHeld: 5,
      publicMeetingsHeld: 5,
      totalBudgetSpentLakhs: 50,
      constituencyAssignments: Object.fromEntries(
        state.mpConstituencies.map((c) => [c.id, 'mem-player-pres'])
      ),
      constituencyBudgets: {},
      isCompleted: false,
    };

    const lsResult = simulateElection(state, lsCampaign);
    const totalSeatsAwarded = Object.values(lsResult.partySeats).reduce((a, b) => a + b, 0);
    expect(totalSeatsAwarded).toBe(543);
    expect(lsResult.majorityMark).toBe(272);

    // Apply PM outcome directly without ever becoming CM
    const afterPM = applyElectionOutcome(state, lsResult, ['player-party'], true);
    expect(afterPM.player.isPM).toBe(true);
    expect(afterPM.player.isCMOfStateId).toBeUndefined();
    expect(afterPM.player.currentRole).toBe('Prime Minister');
  });

  it('evaluates coalition proposals and advances monthly turns properly', () => {
    const state = createNewGameState({
      slotName: 'Coalition',
      characterName: 'Rohan Kulkarni',
      startingStateId: 'KA',
      background: 'Youth Leader',
      difficulty: 'normal',
      partyName: 'Pragati Front',
      partyAbbreviation: 'PF',
      partyLogo: 'banyan-tree',
      flagPattern: 'saffron-band',
      partyColor: '#16a34a',
      partySecondaryColor: '#f97316',
      ideology: 'Mixed ideology',
      partyDescription: 'Coalition test',
      manifestoPromises: ['Education & Schools'],
    });

    const mockHung = {
      id: 'hung-1',
      electionType: 'MLA' as const,
      stateId: 'KA',
      title: 'Karnataka Assembly',
      turnConducted: 1,
      dateLabel: 'Jan 2026',
      totalSeats: 224,
      majorityMark: 113,
      partySeats: { 'player-party': 82, 'ai-inc-sim': 75, 'ai-bjp-sim': 67 },
      partyVoteShares: { 'player-party': 35, 'ai-inc-sim': 33, 'ai-bjp-sim': 32 },
      isHung: true,
      winningPartyId: 'player-party',
      formedGovernmentPartyIds: [],
      constituencyResults: [],
    };

    const res = evaluateCoalitionProposal(state, mockHung, ['ai-inc-sim'], 3);
    expect(res.totalSeats).toBe(157);
    expect(res.accepted).toBe(true);

    const nextTurnState = advanceMonthTurn(state);
    expect(nextTurnState.turn).toBe(2);
    expect(nextTurnState.historySnapshots).toHaveLength(2);
  });
});
