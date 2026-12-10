export type Difficulty = 'easy' | 'normal' | 'hard';

export type PoliticalBackground =
  | 'Grassroots Activist'
  | 'Youth Leader'
  | 'Policy Technocrat'
  | 'Social Reformer'
  | 'Business Entrepreneur'
  | 'Legal Advocate';

export type PartyIdeology =
  | 'Development-focused'
  | 'Economic reform'
  | 'Social welfare'
  | 'Agriculture-focused'
  | 'Industrial development'
  | 'Environmental protection'
  | 'Mixed ideology';

export type PartyLogoId =
  | 'lotus-sun'
  | 'chakra-wheel'
  | 'rising-torch'
  | 'banyan-tree'
  | 'scales-justice'
  | 'wheat-sheaf'
  | 'peacock-crest'
  | 'mountain-star';

export type FlagPattern =
  | 'tricolor-horizontal'
  | 'bicolor-diagonal'
  | 'saffron-band'
  | 'rising-sun'
  | 'quartered'
  | 'tricolor-chevron'
  | 'chakra-sunburst';

export type CareerMilestone =
  | 'Party Founder'
  | 'Party President'
  | 'MLA Candidate'
  | 'MLA'
  | 'Opposition Leader'
  | 'Chief Minister'
  | 'National Party President'
  | 'MP Candidate'
  | 'Member of Parliament'
  | 'Union Minister'
  | 'Prime Minister';

export type PartyRole =
  | 'National President'
  | 'State President'
  | 'District President'
  | 'Constituency Leader'
  | 'Party Worker'
  | 'MLA Candidate'
  | 'MP Candidate';

export type LocalIssue =
  | 'Employment & Youth'
  | 'Roads & Infrastructure'
  | 'Agriculture & Irrigation'
  | 'Healthcare & Hospitals'
  | 'Education & Schools'
  | 'Electricity & Water'
  | 'Industrial Growth'
  | 'Environment & Pollution';

export interface PlayerProfile {
  name: string;
  startingStateId: string;
  background: PoliticalBackground;
  difficulty: Difficulty;
  influence: number;
  reputation: number;
  currentRole: CareerMilestone;
  milestonesUnlocked: CareerMilestone[];
  isMLA: boolean;
  mlaStateId?: string;
  mlaConstituencyId?: string;
  isMP: boolean;
  mpConstituencyId?: string;
  isCMOfStateId?: string;
  isPM: boolean;
}

export interface PlayerParty {
  id: string;
  name: string;
  abbreviation: string;
  president: string;
  logo: PartyLogoId;
  flagPattern: FlagPattern;
  color: string;
  secondaryColor: string;
  ideology: PartyIdeology;
  description: string;
  funds: number; // In Lakhs (₹ Lakhs)
  monthlyDonationIncome: number;
  nationalPopularity: number; // 0-100
  stateOffices: string[]; // stateIds where party has active organization
  manifestoPromises: LocalIssue[];
}

export interface PartyMember {
  id: string;
  name: string;
  role: PartyRole;
  stateId: string;
  constituencyId?: string;
  experience: number; // 1-100
  popularity: number; // 1-100
  loyalty: number; // 1-100
  leadership: number; // 1-100
  monthlySalary: number; // in ₹ Lakhs
  specialty: LocalIssue;
}

export interface AIParty {
  id: string;
  name: string;
  abbreviation: string;
  symbol: string;
  color: string;
  ideology: PartyIdeology;
  president: string;
  funds: number;
  nationalPopularity: number;
  statePopularity: Record<string, number>;
  strategy: 'Populist Surge' | 'Alliance Builder' | 'Regional Fortress' | 'Reform Blitz' | 'Anti-Incumbency Wave';
  isNational: boolean;
  strongholdStates: string[];
}

export interface StateStats {
  development: number; // 0-100
  economy: number; // 0-100
  employment: number; // 0-100
  agriculture: number; // 0-100
  education: number; // 0-100
  healthcare: number; // 0-100
  infrastructure: number; // 0-100
  electricity: number; // 0-100
  drinkingWater: number; // 0-100
  publicSatisfaction: number; // 0-100
  gdpBillionINR: number; // simulated GDP in ₹ Thousand Crores
  budgetCrores: number; // annual available discretionary budget in ₹ Crores
  debtCrores: number;
  monthlyRevenueCrores: number;
  monthlyExpenditureCrores: number;
}

export interface StateData {
  id: string;
  name: string;
  code: string;
  type: 'State' | 'Union Territory';
  capital: string;
  region: 'North' | 'South' | 'East' | 'West' | 'Central' | 'Northeast';
  lat: number;
  lng: number;
  populationLakhs: number;
  assemblySeats: number; // 0 if UT without legislature
  lokSabhaSeats: number;
  rulingPartyId: string;
  oppositionLeaderPartyId: string;
  incumbencyMonths: number;
  playerPopularity: number; // 0-100
  nextAssemblyElectionTurn: number; // turn index
  stats: StateStats;
  lastElectionSummary?: ElectionResultSummary;
  /** Approximate polygon vertices [lat, lng] for interactive Leaflet rendering (labeled simulated boundary) */
  polygon: [number, number][];
}

export interface Constituency {
  id: string;
  number: number;
  name: string;
  stateId: string;
  type: 'MLA' | 'MP';
  population: number;
  voters: number;
  ruralShare: number; // 0-100
  urbanShare: number; // 0-100
  development: number;
  employment: number;
  agriculture: number;
  education: number;
  healthcare: number;
  keyIssue: LocalIssue;
  incumbentPartyId: string;
  playerSupportBonus: number; // accumulated from rallies/campaigns
  assignedCandidateId?: string;
  campaignBudgetAllocated: number; // ₹ Lakhs
}

export interface CandidateProfile {
  id: string;
  name: string;
  partyId: string;
  stateId: string;
  constituencyId?: string;
  electionType: 'MLA' | 'MP';
  popularity: number;
  experience: number;
  cleanImage: number;
  isPlayerCharacter?: boolean;
}

export interface ConstituencyElectionResult {
  constituencyId: string;
  constituencyName: string;
  stateId: string;
  winnerPartyId: string;
  winnerCandidateName: string;
  runnerUpPartyId: string;
  runnerUpCandidateName: string;
  winningVotes: number;
  totalVotesPolled: number;
  winningMargin: number;
  voteShares: Record<string, number>; // partyId -> percentage
}

export interface ElectionResultSummary {
  id: string;
  electionType: 'MLA' | 'MP';
  stateId?: string; // undefined for Lok Sabha
  title: string;
  turnConducted: number;
  dateLabel: string;
  totalSeats: number;
  majorityMark: number;
  partySeats: Record<string, number>;
  partyVoteShares: Record<string, number>;
  stateWiseSeats?: Record<string, Record<string, number>>; // stateId -> partyId -> seats (for LS)
  isHung: boolean;
  winningPartyId: string;
  formedGovernmentPartyIds: string[];
  constituencyResults: ConstituencyElectionResult[];
}

export type StateMinistryPortfolio =
  | 'Finance'
  | 'Home Affairs'
  | 'Education'
  | 'Health'
  | 'Agriculture'
  | 'Transport'
  | 'Industries'
  | 'IT'
  | 'Infrastructure';

export type UnionMinistryPortfolio =
  | 'Finance'
  | 'Home Affairs'
  | 'Defence'
  | 'External Affairs'
  | 'Education'
  | 'Health & Family Welfare'
  | 'Agriculture'
  | 'Road Transport & Highways'
  | 'Railways'
  | 'Commerce & Industry'
  | 'Electronics & IT';

export interface AppointedMinister {
  portfolio: string;
  ministerName: string;
  memberId?: string;
  partyId: string;
  competence: number; // 1-100
}

export interface StateGovernment {
  stateId: string;
  rulingPartyId: string;
  coalitionPartyIds: string[];
  chiefMinisterName: string;
  isPlayerLed: boolean;
  ministers: AppointedMinister[];
  activePolicies: string[];
  formedAtTurn: number;
}

export interface CentralGovernment {
  rulingPartyId: string;
  coalitionPartyIds: string[];
  primeMinisterName: string;
  isPlayerLed: boolean;
  ministers: AppointedMinister[];
  activePolicies: string[];
  unionBudgetCrores: number;
  gdpGrowthRate: number; // %
  nationalInflation: number; // %
  nationalUnemployment: number; // %
  internationalRelations: number; // 0-100
  defenceReadiness: number; // 0-100
  nationalDevelopment: number; // 0-100
  formedAtTurn: number;
}

export interface PolicyOption {
  id: string;
  name: string;
  level: 'State' | 'National';
  category:
    | 'Roads & Infrastructure'
    | 'Healthcare'
    | 'Education'
    | 'Industries'
    | 'Electricity & Water'
    | 'Employment'
    | 'Agriculture'
    | 'Economy & Tax'
    | 'Environment'
    | 'Defence & Diplomacy';
  costCrores: number;
  monthlyUpkeepCrores: number;
  description: string;
  effects: {
    satisfaction?: number;
    economy?: number;
    employment?: number;
    agriculture?: number;
    education?: number;
    healthcare?: number;
    infrastructure?: number;
    electricity?: number;
    drinkingWater?: number;
    popularity?: number;
    defence?: number;
    diplomacy?: number;
    gdpGrowth?: number;
  };
}

export interface NewsItem {
  id: string;
  turn: number;
  dateLabel: string;
  headline: string;
  summary: string;
  category: 'Election' | 'Government' | 'Economy' | 'Opposition' | 'Party' | 'National';
  impact: 'positive' | 'negative' | 'neutral';
  stateId?: string;
}

export interface EventChoice {
  id: string;
  label: string;
  description: string;
  costPartyFundsLakhs?: number;
  costGovBudgetCrores?: number;
  effects: {
    popularity?: number;
    satisfaction?: number;
    economy?: number;
    influence?: number;
    fundsLakhs?: number;
  };
  outcomeHeadline: string;
}

export interface PoliticalEvent {
  id: string;
  title: string;
  description: string;
  category: 'Crisis' | 'Opportunity' | 'Coalition' | 'Economic' | 'Public';
  turnTriggered: number;
  stateId?: string;
  resolved: boolean;
  chosenOptionId?: string;
  choices: EventChoice[];
}

export interface ActiveCampaign {
  id: string;
  electionType: 'MLA' | 'MP';
  stateId?: string; // undefined = national campaign
  startedTurn: number;
  electionTurn: number;
  manifestoIssues: LocalIssue[];
  promises: string[];
  ralliesHeld: number;
  publicMeetingsHeld: number;
  totalBudgetSpentLakhs: number;
  constituencyAssignments: Record<string, string>; // constituencyId -> memberId
  constituencyBudgets: Record<string, number>; // constituencyId -> ₹ Lakhs
  isCompleted: boolean;
}

export interface TurnSnapshot {
  turn: number;
  dateLabel: string;
  nationalPopularity: number;
  partyFunds: number;
  homeStateSatisfaction: number;
  gdpGrowth: number;
}

export interface ElectionNotification {
  id: string;
  electionType: 'MLA' | 'MP';
  stateId?: string;
  title: string;
  announcedTurn: number;
  pollingTurn: number;
  seats: number;
  majorityMark: number;
}

export interface GameSettings {
  autoSave: boolean;
  showSimulatedLabels: boolean;
  animationsEnabled: boolean;
  simulationSpeed: 'normal' | 'fast';
}

export interface GameState {
  id: string;
  slotName: string;
  version: string;
  createdAt: string;
  updatedAt: string;
  turn: number; // Month counter starting at 1 (Jan 2026)
  nextLokSabhaTurn: number;
  player: PlayerProfile;
  party: PlayerParty;
  partyMembers: PartyMember[];
  aiParties: AIParty[];
  states: Record<string, StateData>;
  mlaConstituencies: Record<string, Constituency[]>; // keyed by stateId
  mpConstituencies: Constituency[]; // all 543
  activeCampaign: ActiveCampaign | null;
  pendingHungResult: ElectionResultSummary | null;
  electionNotifications: ElectionNotification[];
  stateGovernments: Record<string, StateGovernment>;
  centralGovernment: CentralGovernment;
  electionHistory: ElectionResultSummary[];
  news: NewsItem[];
  pendingEvents: PoliticalEvent[];
  historySnapshots: TurnSnapshot[];
  settings: GameSettings;
}

export type NavSection =
  | 'dashboard'
  | 'party'
  | 'map'
  | 'state-elections'
  | 'lok-sabha'
  | 'candidates'
  | 'members'
  | 'government'
  | 'policies'
  | 'economy'
  | 'news'
  | 'statistics'
  | 'save'
  | 'settings';
