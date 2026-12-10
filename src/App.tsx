import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BarChart3,
  BellRing,
  Building2,
  Coins,
  Flag,
  Landmark,
  LayoutDashboard,
  Map as MapIcon,
  Menu,
  Newspaper,
  Radio,
  Save,
  ScrollText,
  Settings,
  Users,
  Vote,
  X,
} from 'lucide-react';
import { ElectionNotification, FlagPattern, GameSettings, GameState, LocalIssue, NavSection } from './types/game';
import {
  advanceMonthTurn,
  computeActiveElectionNotifications,
  createNewGameState,
  NewGameConfig,
  syncCareerMilestones,
} from './engine/gameEngine';
import { formatTurnDate, getLatestLocalSave, saveGameSession } from './lib/supabase';
import { LandingScreen } from './components/LandingScreen';
import { NewGameWizard } from './components/NewGameWizard';
import { DashboardView } from './components/DashboardView';
import { PartyDashboardView } from './components/PartyDashboardView';
import { IndiaMapView } from './components/IndiaMapView';
import { ElectionSuiteView } from './components/ElectionSuiteView';
import { CandidatesAndMembersView } from './components/CandidatesAndMembersView';
import { GovernmentAndPoliciesView } from './components/GovernmentAndPoliciesView';
import { NewsAndStatsView } from './components/NewsAndStatsView';
import { PartyEmblem } from './components/PartyBadge';
import { CharacterAvatar } from './components/CharacterAvatar';

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'party', label: 'My Political Party', icon: Flag },
  { id: 'map', label: 'India Political Map', icon: MapIcon },
  { id: 'state-elections', label: 'State Elections', icon: Vote },
  { id: 'lok-sabha', label: 'Lok Sabha Elections', icon: Landmark },
  { id: 'candidates', label: 'Candidates', icon: Award },
  { id: 'members', label: 'Party Members', icon: Users },
  { id: 'government', label: 'Government', icon: Building2 },
  { id: 'policies', label: 'Policies', icon: ScrollText },
  { id: 'economy', label: 'Economy', icon: Coins },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'statistics', label: 'Statistics', icon: BarChart3 },
  { id: 'save', label: 'Save Game', icon: Save },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function App() {
  const [screen, setScreen] = useState<'landing' | 'wizard' | 'game'>('landing');
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [latestSave, setLatestSave] = useState<GameState | null>(() => getLatestLocalSave());
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [selectedMapStateId, setSelectedMapStateId] = useState<string>('MH');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [turnPulseMsg, setTurnPulseMsg] = useState<string | null>(null);

  const [globalSettings, setGlobalSettings] = useState<GameSettings>({
    autoSave: true,
    showSimulatedLabels: true,
    animationsEnabled: true,
    simulationSpeed: 'normal',
  });

  useEffect(() => {
    setLatestSave(getLatestLocalSave());
  }, [screen]);

  const persistUpdate = (next: GameState) => {
    const synced = syncCareerMilestones(next);
    setGameState(synced);
    if (synced.settings.autoSave) {
      saveGameSession(synced);
    }
  };

  const handleCreateGame = (config: NewGameConfig) => {
    const fresh = createNewGameState(config);
    fresh.settings = { ...fresh.settings, ...globalSettings };
    setGameState(fresh);
    setSelectedMapStateId(fresh.player.startingStateId);
    setActiveNav('dashboard');
    setScreen('game');
    saveGameSession(fresh);
  };

  const handleLoadOrContinue = (loaded: GameState) => {
    const withNotifs: GameState = {
      ...loaded,
      electionNotifications:
        loaded.electionNotifications ??
        computeActiveElectionNotifications(loaded.turn, loaded.states, loaded.nextLokSabhaTurn),
    };
    setGameState(withNotifs);
    setSelectedMapStateId(withNotifs.player.startingStateId);
    setActiveNav('dashboard');
    setScreen('game');
  };

  const handleOpenNotifiedElection = (notif: ElectionNotification) => {
    if (notif.electionType === 'MLA' && notif.stateId) {
      setSelectedMapStateId(notif.stateId);
      setActiveNav('state-elections');
    } else {
      setActiveNav('lok-sabha');
    }
  };

  const handleOpenStateOffice = (stateId: string) => {
    if (!gameState) return;
    if (gameState.party.stateOffices.includes(stateId) || gameState.party.funds < 45) return;
    const st = gameState.states[stateId];
    const next: GameState = {
      ...gameState,
      party: {
        ...gameState.party,
        funds: Number((gameState.party.funds - 45).toFixed(1)),
        stateOffices: [...gameState.party.stateOffices, stateId],
      },
      states: {
        ...gameState.states,
        [stateId]: {
          ...st,
          playerPopularity: Math.min(90, Number((st.playerPopularity + 4.5).toFixed(1))),
        },
      },
      news: [
        {
          id: `news-office-${gameState.turn}-${stateId}`,
          turn: gameState.turn,
          dateLabel: formatTurnDate(gameState.turn),
          headline: `${gameState.party.name} Opens State Headquarters in ${st?.name}`,
          summary: `Party workers celebrate formal expansion into ${st?.name}, unlocking local election mobilization.`,
          category: 'Party' as const,
          impact: 'positive' as const,
          stateId,
        },
        ...gameState.news,
      ].slice(0, 60),
    };
    persistUpdate(next);
  };

  const handleHoldFundraiser = () => {
    if (!gameState) return;
    const next: GameState = {
      ...gameState,
      party: {
        ...gameState.party,
        funds: Number((gameState.party.funds + 22).toFixed(1)),
      },
      news: [
        {
          id: `news-fund-${gameState.turn}-${Date.now()}`,
          turn: gameState.turn,
          dateLabel: formatTurnDate(gameState.turn),
          headline: `${gameState.party.abbreviation} Raises ₹22 Lakhs via Grassroots Crowdfunding`,
          summary: `Hundreds of small donors contributed to ${gameState.party.name}'s campaign reserve.`,
          category: 'Party' as const,
          impact: 'positive' as const,
        },
        ...gameState.news,
      ].slice(0, 60),
    };
    persistUpdate(next);
  };

  const handleUpdateManifesto = (issues: LocalIssue[]) => {
    if (!gameState) return;
    persistUpdate({
      ...gameState,
      party: { ...gameState.party, manifestoPromises: issues },
    });
  };

  const handleUpdatePartyStyle = (color: string, secondaryColor: string, flagPattern: FlagPattern) => {
    if (!gameState) return;
    persistUpdate({
      ...gameState,
      party: { ...gameState.party, color, secondaryColor, flagPattern },
    });
  };

  const handleAdvanceTurn = () => {
    if (!gameState) return;
    const next = advanceMonthTurn(gameState);
    persistUpdate(next);
    setTurnPulseMsg(`Month Advanced: ${formatTurnDate(next.turn)} (Turn ${next.turn})`);
    setTimeout(() => setTurnPulseMsg(null), 2600);
  };

  const handleResolveEvent = (eventId: string, choiceId: string) => {
    if (!gameState) return;
    const targetEvt = gameState.pendingEvents.find((e) => e.id === eventId);
    const choice = targetEvt?.choices.find((c) => c.id === choiceId);
    if (!targetEvt || !choice) return;

    const costFunds = choice.costPartyFundsLakhs ?? 0;
    if (gameState.party.funds < costFunds) return;

    const stId = targetEvt.stateId ?? gameState.player.startingStateId;
    const st = gameState.states[stId];

    const updatedStates = { ...gameState.states };
    if (st) {
      updatedStates[stId] = {
        ...st,
        playerPopularity: Math.min(95, Math.max(1, Number((st.playerPopularity + (choice.effects.popularity ?? 0)).toFixed(1)))),
        stats: {
          ...st.stats,
          publicSatisfaction: Math.min(98, Math.max(15, Number((st.stats.publicSatisfaction + (choice.effects.satisfaction ?? 0)).toFixed(1)))),
          economy: Math.min(98, Math.max(20, Number((st.stats.economy + (choice.effects.economy ?? 0)).toFixed(1)))),
        },
      };
    }

    const next: GameState = {
      ...gameState,
      party: {
        ...gameState.party,
        funds: Number((gameState.party.funds - costFunds + (choice.effects.fundsLakhs ?? 0)).toFixed(1)),
      },
      player: {
        ...gameState.player,
        influence: gameState.player.influence + (choice.effects.influence ?? 0),
      },
      states: updatedStates,
      pendingEvents: gameState.pendingEvents.map((e) =>
        e.id === eventId ? { ...e, resolved: true, chosenOptionId: choiceId } : e
      ),
      news: [
        {
          id: `news-evt-${gameState.turn}-${eventId}`,
          turn: gameState.turn,
          dateLabel: formatTurnDate(gameState.turn),
          headline: choice.outcomeHeadline,
          summary: `Response to "${targetEvt.title}": ${choice.label}`,
          category: 'National' as const,
          impact: ((choice.effects.popularity ?? 0) >= 0 ? 'positive' : 'negative') as 'positive' | 'negative',
          stateId: stId,
        },
        ...gameState.news,
      ].slice(0, 60),
    };
    persistUpdate(next);
  };

  if (screen === 'landing') {
    return (
      <LandingScreen
        latestSave={latestSave}
        settings={globalSettings}
        onUpdateSettings={setGlobalSettings}
        onStartNewGame={() => setScreen('wizard')}
        onContinueGame={handleLoadOrContinue}
        onLoadGame={handleLoadOrContinue}
      />
    );
  }

  if (screen === 'wizard') {
    return <NewGameWizard onCancel={() => setScreen('landing')} onComplete={handleCreateGame} />;
  }

  if (!gameState) return null;

  return (
    <div className="min-h-screen bg-navy-950 flex text-slate-100">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col bg-navy-900 border-r border-slate-800/80 shrink-0">
        <div className="p-4 border-b border-slate-800 flex items-center gap-3">
          <CharacterAvatar
            name={gameState.player.name}
            partyColor={gameState.party.color}
            size={42}
            rankLevel="leader"
          />
          <div className="min-w-0 flex-1">
            <p className="font-display font-bold text-sm text-gold-300 truncate">BHARAT POLITICS</p>
            <p className="text-[11px] text-slate-400 truncate">
              {gameState.party.abbreviation} • {gameState.player.currentRole}
            </p>
          </div>
          <PartyEmblem
            logo={gameState.party.logo}
            color={gameState.party.color}
            secondaryColor={gameState.party.secondaryColor}
            size={28}
          />
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveNav(item.id)}
                style={
                  active
                    ? {
                        background: `linear-gradient(90deg, ${gameState.party.color}2e 0%, ${gameState.party.secondaryColor}1a 100%)`,
                        borderColor: `${gameState.party.color}88`,
                      }
                    : undefined
                }
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition ${
                  active
                    ? 'border text-gold-200 font-semibold shadow-sm'
                    : 'text-slate-300 hover:bg-navy-800/70 hover:text-white border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" style={active ? { color: gameState.party.color } : undefined} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 text-[11px] text-slate-400 space-y-1">
          <div className="flex justify-between">
            <span>Turn {gameState.turn}</span>
            <span className="text-gold-300 font-semibold">{formatTurnDate(gameState.turn)}</span>
          </div>
          <div className="flex justify-between">
            <span>Funds</span>
            <span className="text-saffron-400 font-semibold">₹{gameState.party.funds.toFixed(1)}L</span>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-black/70 backdrop-blur-sm flex">
          <div className="w-64 bg-navy-900 border-r border-slate-800 flex flex-col h-full">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <span className="font-display font-bold text-gold-300 text-sm">BHARAT POLITICS</span>
              <button onClick={() => setMobileMenuOpen(false)}>
                <X className="w-5 h-5 text-slate-300" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveNav(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium ${
                      active ? 'bg-saffron-500/20 text-gold-300 font-semibold' : 'text-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top HUD */}
        <header className="sticky top-0 z-30 bg-navy-950/90 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-navy-900 border border-slate-700"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs flex flex-wrap items-center gap-2">
              <span>
                <span className="text-slate-400">Date: </span>
                <strong className="text-gold-300">{formatTurnDate(gameState.turn)}</strong>
              </span>
              <span className="text-slate-600">|</span>
              <span>
                <span className="text-slate-400">Funds: </span>
                <strong className="text-saffron-400">₹{gameState.party.funds.toFixed(1)}L</strong>
              </span>
              <span className="hidden sm:inline">
                <span className="mx-1 text-slate-600">|</span>
                <span className="text-slate-400">Nat. Pop: </span>
                <strong className="text-emerald-400">{gameState.party.nationalPopularity}%</strong>
              </span>
              {(gameState.electionNotifications?.length ?? 0) > 0 && (
                <button
                  onClick={() => handleOpenNotifiedElection(gameState.electionNotifications[0])}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-semibold text-[11px] hover:bg-emerald-500/30 transition"
                >
                  <BellRing className="w-3 h-3 animate-pulse" />
                  {gameState.electionNotifications.length} EC Poll Alert
                </button>
              )}
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleAdvanceTurn}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-saffron-500 to-gold-500 hover:from-saffron-400 hover:to-gold-400 text-navy-950 font-bold text-xs shadow"
          >
            End Turn (+1 Month)
          </motion.button>
        </header>

        {/* Live Breaking News Ticker */}
        <div className="bg-navy-900/90 border-b border-slate-800/70 px-4 py-1.5 flex items-center gap-3 overflow-hidden text-[11px]">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold uppercase shrink-0">
            <Radio className="w-3 h-3 animate-pulse" />
            Live Dispatch
          </span>
          <div className="flex-1 overflow-hidden">
            <div className="animate-ticker whitespace-nowrap gap-10">
              {[...gameState.news.slice(0, 6), ...gameState.news.slice(0, 6)].map((item, i) => (
                <span key={`${item.id}-${i}`} className="inline-flex items-center gap-2 text-slate-300 mr-10">
                  <span className="text-saffron-400 font-semibold">[{item.dateLabel}]</span>
                  <span>{item.headline}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        <AnimatePresence>
          {turnPulseMsg && (
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className="fixed top-16 right-6 z-50 px-4 py-2.5 rounded-xl bg-gradient-to-r from-saffron-500 to-gold-500 text-navy-950 font-bold text-xs shadow-2xl"
            >
              {turnPulseMsg}
            </motion.div>
          )}
        </AnimatePresence>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeNav}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
          {activeNav === 'dashboard' && (
            <DashboardView
              gameState={gameState}
              onNavigate={setActiveNav}
              onOpenNotifiedElection={handleOpenNotifiedElection}
              onAdvanceTurn={handleAdvanceTurn}
              onResolveEvent={handleResolveEvent}
            />
          )}

          {activeNav === 'party' && (
            <PartyDashboardView
              gameState={gameState}
              onOpenStateOffice={handleOpenStateOffice}
              onHoldFundraiser={handleHoldFundraiser}
              onUpdateManifesto={handleUpdateManifesto}
              onUpdatePartyStyle={handleUpdatePartyStyle}
            />
          )}

          {activeNav === 'map' && (
            <IndiaMapView
              gameState={gameState}
              selectedStateId={selectedMapStateId}
              onSelectState={setSelectedMapStateId}
              onOpenStateOffice={handleOpenStateOffice}
              onGoToStateElection={(sid) => {
                setSelectedMapStateId(sid);
                setActiveNav('state-elections');
              }}
              onUpdateStateData={persistUpdate}
            />
          )}

          {activeNav === 'state-elections' && (
            <ElectionSuiteView
              mode="MLA"
              gameState={gameState}
              initialStateId={selectedMapStateId}
              onUpdateState={persistUpdate}
              onAfterGovFormed={() => setActiveNav('government')}
            />
          )}

          {activeNav === 'lok-sabha' && (
            <ElectionSuiteView
              mode="MP"
              gameState={gameState}
              initialStateId={selectedMapStateId}
              onUpdateState={persistUpdate}
              onAfterGovFormed={() => setActiveNav('government')}
            />
          )}

          {(activeNav === 'candidates' || activeNav === 'members') && (
            <CandidatesAndMembersView
              mode={activeNav}
              gameState={gameState}
              onUpdateState={persistUpdate}
            />
          )}

          {(activeNav === 'government' || activeNav === 'policies' || activeNav === 'economy') && (
            <GovernmentAndPoliciesView
              tab={activeNav}
              gameState={gameState}
              onUpdateState={persistUpdate}
            />
          )}

          {(activeNav === 'news' || activeNav === 'statistics' || activeNav === 'save' || activeNav === 'settings') && (
            <NewsAndStatsView
              tab={activeNav}
              gameState={gameState}
              onUpdateState={persistUpdate}
              onLoadAnotherState={handleLoadOrContinue}
              onExitToMenu={() => setScreen('landing')}
            />
          )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default App;
