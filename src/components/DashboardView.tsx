import React from 'react';
import { motion } from 'framer-motion';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  Award,
  BellRing,
  Building2,
  Calendar,
  Coins,
  Crown,
  Flame,
  Landmark,
  Map as MapIcon,
  Newspaper,
  TrendingUp,
  Users,
  Vote,
} from 'lucide-react';
import { ElectionNotification, GameState, NavSection } from '../types/game';
import { formatTurnDate } from '../lib/supabase';
import { computeActiveElectionNotifications } from '../engine/gameEngine';
import { PartyEmblem, PartyFlag } from './PartyBadge';
import { CharacterAvatar } from './CharacterAvatar';
import { AnimatedNumber, RadialGauge } from './GameVisuals';
import { getPartyBannerStyle } from '../data/partyThemes';

interface DashboardViewProps {
  gameState: GameState;
  onNavigate: (section: NavSection) => void;
  onOpenNotifiedElection: (notif: ElectionNotification) => void;
  onAdvanceTurn: () => void;
  onResolveEvent: (eventId: string, choiceId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  gameState,
  onNavigate,
  onOpenNotifiedElection,
  onAdvanceTurn,
  onResolveEvent,
}) => {
  const homeState = gameState.states[gameState.player.startingStateId];
  const cmState = gameState.player.isCMOfStateId ? gameState.states[gameState.player.isCMOfStateId] : null;
  const unresolvedEvents = gameState.pendingEvents.filter((e) => !e.resolved);
  const activeNotifications =
    gameState.electionNotifications ??
    computeActiveElectionNotifications(gameState.turn, gameState.states, gameState.nextLokSabhaTurn);

  const upcomingStates = Object.values(gameState.states)
    .filter((s) => s.assemblySeats > 0)
    .sort((a, b) => a.nextAssemblyElectionTurn - b.nextAssemblyElectionTurn)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        style={getPartyBannerStyle(gameState.party.color, gameState.party.secondaryColor)}
        className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 transition-all"
      >
        <div className="flex items-center gap-4">
          <CharacterAvatar
            name={gameState.player.name}
            partyColor={gameState.party.color}
            size={64}
            roleBadge={gameState.player.currentRole}
            rankLevel="leader"
          />
          <PartyEmblem
            logo={gameState.party.logo}
            color={gameState.party.color}
            secondaryColor={gameState.party.secondaryColor}
            size={46}
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-saffron-500/15 border border-saffron-500/30 text-saffron-300 text-[11px] font-semibold">
                {gameState.player.currentRole}
              </span>
              <span className="text-xs text-slate-400">• {gameState.player.background}</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-gold-300 mt-1">
              {gameState.player.name} — {gameState.party.name} ({gameState.party.abbreviation})
            </h2>
            <p className="text-xs text-slate-400">
              Home State: {homeState?.name} • Ideology: {gameState.party.ideology} • Active State Offices:{' '}
              {gameState.party.stateOffices.length}/36
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <PartyFlag
            pattern={gameState.party.flagPattern}
            primaryColor={gameState.party.color}
            secondaryColor={gameState.party.secondaryColor}
            logo={gameState.party.logo}
          />
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={onAdvanceTurn}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-saffron-500 to-gold-500 hover:from-saffron-400 hover:to-gold-400 text-navy-950 font-bold text-sm shadow-lg shadow-saffron-500/20 transition"
          >
            End Month ({formatTurnDate(gameState.turn)}) →
          </motion.button>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div whileHover={{ y: -3 }} className="glass-panel rounded-2xl p-4 game-card-hover">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Party War-Chest</span>
            <Coins className="w-4 h-4 text-gold-400" />
          </div>
          <p className="text-2xl font-bold text-gold-300 mt-2">
            <AnimatedNumber value={gameState.party.funds} decimals={1} prefix="₹" suffix=" L" />
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Est. monthly donations: +₹{(gameState.party.monthlyDonationIncome + gameState.party.nationalPopularity * 0.85).toFixed(1)}L
          </p>
        </motion.div>

        <motion.div whileHover={{ y: -3 }} className="glass-panel rounded-2xl p-4 game-card-hover">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>National Popularity</span>
            <TrendingUp className="w-4 h-4 text-saffron-400" />
          </div>
          <p className="text-2xl font-bold text-saffron-400 mt-2">
            <AnimatedNumber value={gameState.party.nationalPopularity} decimals={1} suffix="%" />
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {homeState?.name}: {homeState?.playerPopularity}% support
          </p>
        </motion.div>

        <motion.div whileHover={{ y: -3 }} className="glass-panel rounded-2xl p-4 game-card-hover">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Political Influence</span>
            <Crown className="w-4 h-4 text-amber-300" />
          </div>
          <p className="text-2xl font-bold text-slate-100 mt-2">
            <AnimatedNumber value={gameState.player.influence} />
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {gameState.player.milestonesUnlocked.length}/11 Career Milestones
          </p>
        </motion.div>

        <motion.div whileHover={{ y: -3 }} className="glass-panel rounded-2xl p-4 game-card-hover">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Lok Sabha Countdown</span>
            <Landmark className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-emerald-300 mt-2">
            <AnimatedNumber value={Math.max(0, gameState.nextLokSabhaTurn - gameState.turn)} suffix=" Months" />
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            PM: {gameState.centralGovernment.primeMinisterName}
          </p>
        </motion.div>
      </div>

      {/* Visual Gauges & Key Cadre Strip */}
      <div className="grid lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-around gap-3">
          <RadialGauge
            value={homeState?.playerPopularity ?? 10}
            label={`${homeState?.code ?? 'Home'} Support`}
            color={gameState.party.color}
          />
          <RadialGauge
            value={homeState?.stats.publicSatisfaction ?? 55}
            label="Public Mood"
            color="#22c55e"
          />
          <RadialGauge
            value={(gameState.player.milestonesUnlocked.length / 11) * 100}
            label="Career Progress"
            color="#eab308"
          />
          <RadialGauge
            value={(gameState.party.stateOffices.length / 36) * 100}
            label="India Footprint"
            color="#38bdf8"
          />
        </div>

        <div className="lg:col-span-6 glass-panel rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Top Party Leaders &amp; Candidates
            </span>
            <button onClick={() => onNavigate('candidates')} className="text-xs text-saffron-400 hover:underline">
              View Roster →
            </button>
          </div>
          <div className="flex items-center gap-3 overflow-x-auto pb-1">
            {gameState.partyMembers.slice(0, 6).map((m, idx) => (
              <motion.div
                key={m.id}
                whileHover={{ y: -3 }}
                onClick={() => onNavigate('candidates')}
                className="cursor-pointer flex flex-col items-center p-2 rounded-xl bg-navy-950/75 border border-slate-800 hover:border-saffron-500/40 min-w-[92px]"
              >
                <CharacterAvatar
                  name={m.name}
                  partyColor={gameState.party.color}
                  size={44}
                  rankLevel={idx === 0 ? 'leader' : 'candidate'}
                />
                <span className="text-[11px] font-semibold text-slate-100 mt-1 truncate max-w-[84px]">
                  {m.name.split(' ')[0]}
                </span>
                <span className="text-[9px] text-saffron-400 truncate max-w-[84px]">{m.role}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Official Election Commission Notifications (2-Month Pre-Poll Window) */}
      {activeNotifications.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-2xl p-5 border-emerald-500/45 bg-gradient-to-r from-emerald-500/10 via-navy-900/90 to-saffron-500/10 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BellRing className="w-5 h-5 text-emerald-400 animate-bounce" />
              <div>
                <h3 className="font-display text-base font-bold text-emerald-300">
                  Official Election Commission Notification ({activeNotifications.length} Active)
                </h3>
                <p className="text-[11px] text-slate-300">
                  Elections are scheduled by the system every 5 years (60 months) and announced 2 months prior to polling.
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            {activeNotifications.map((notif) => {
              const monthsLeft = Math.max(0, notif.pollingTurn - gameState.turn);
              return (
                <motion.div
                  key={notif.id}
                  whileHover={{ y: -2 }}
                  className="p-4 rounded-xl bg-navy-950/85 border border-emerald-500/35 flex items-center justify-between gap-3 game-card-hover"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px] uppercase">
                        {monthsLeft === 0 ? 'POLLING THIS MONTH' : `${monthsLeft} MONTH${monthsLeft > 1 ? 'S' : ''} TO POLLS`}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Polling: <strong className="text-gold-300">{formatTurnDate(notif.pollingTurn)}</strong>
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-100 mt-1">{notif.title}</h4>
                    <p className="text-[11px] text-slate-400">
                      {notif.seats} Seats • Majority: {notif.majorityMark} • Notified on {formatTurnDate(notif.announcedTurn)}
                    </p>
                  </div>
                  <button
                    onClick={() => onOpenNotifiedElection(notif)}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold text-xs shrink-0 shadow"
                  >
                    Contest →
                  </button>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Pending Events Alert */}
      {unresolvedEvents.length > 0 && (
        <div className="space-y-3">
          {unresolvedEvents.map((evt) => (
            <motion.div
              key={evt.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-panel rounded-2xl p-5 border-saffron-500/50 bg-saffron-500/5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-saffron-400">
                    <Flame className="w-3.5 h-3.5 animate-pulse" /> Urgent Political Event • {evt.category}
                  </span>
                  <h3 className="text-lg font-bold text-slate-100 mt-1">{evt.title}</h3>
                  <p className="text-xs text-slate-300 mt-1 max-w-3xl">{evt.description}</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-3 mt-4">
                {evt.choices.map((ch) => (
                  <motion.button
                    key={ch.id}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={Boolean(ch.costPartyFundsLakhs && gameState.party.funds < ch.costPartyFundsLakhs)}
                    onClick={() => onResolveEvent(evt.id, ch.id)}
                    className="text-left p-3.5 rounded-xl bg-navy-950/80 hover:bg-navy-900 disabled:opacity-40 border border-slate-700 hover:border-saffron-500/60 transition"
                  >
                    <p className="font-semibold text-sm text-gold-300">{ch.label}</p>
                    <p className="text-xs text-slate-400 mt-1">{ch.description}</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Popularity & Growth Chart */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-gold-300">Campaign Momentum Trajectory</h3>
            <span className="text-xs text-slate-400">National Popularity (%)</span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={gameState.historySnapshots}>
                <defs>
                  <linearGradient id="popGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="dateLabel" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0b1221', borderColor: '#334155', fontSize: '12px' }} />
                <Area type="monotone" dataKey="nationalPopularity" stroke="#f97316" fill="url(#popGrad)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Elections & Quick Actions */}
        <div className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-4">
          <h3 className="font-display text-lg font-bold text-gold-300 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-saffron-400" />
            Upcoming Assembly Elections
          </h3>
          <div className="space-y-2.5">
            {upcomingStates.map((st) => {
              const monthsLeft = Math.max(0, st.nextAssemblyElectionTurn - gameState.turn);
              return (
                <div
                  key={st.id}
                  className="p-3 rounded-xl bg-navy-950/70 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-100">{st.name}</p>
                    <p className="text-slate-400">
                      {st.assemblySeats} MLA Seats • Support: {st.playerPopularity}%
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-gold-300 font-bold block">{monthsLeft} mo</span>
                    <button
                      onClick={() => onNavigate('state-elections')}
                      className="text-[11px] text-saffron-400 hover:underline"
                    >
                      Prepare
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              onClick={() => onNavigate('map')}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-xs font-semibold text-slate-100"
            >
              <MapIcon className="w-4 h-4 text-saffron-400" />
              India Map
            </button>
            <button
              onClick={() => onNavigate('state-elections')}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-xs font-semibold text-slate-100"
            >
              <Vote className="w-4 h-4 text-gold-400" />
              State Polls
            </button>
            <button
              onClick={() => onNavigate('members')}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-xs font-semibold text-slate-100"
            >
              <Users className="w-4 h-4 text-emerald-400" />
              Recruit Cadre
            </button>
            <button
              onClick={() => onNavigate('government')}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-xs font-semibold text-slate-100"
            >
              <Building2 className="w-4 h-4 text-sky-400" />
              {cmState ? `CM: ${cmState.code}` : gameState.player.isPM ? 'PM Office' : 'Government'}
            </button>
          </div>
        </div>
      </div>

      {/* Latest News & Career */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-gold-300 flex items-center gap-2">
              <Newspaper className="w-4 h-4 text-saffron-400" />
              Bharat Political Dispatch
            </h3>
            <button onClick={() => onNavigate('news')} className="text-xs text-saffron-400 hover:underline">
              All Headlines
            </button>
          </div>
          <div className="space-y-2.5">
            {gameState.news.slice(0, 5).map((n) => (
              <div key={n.id} className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="text-saffron-400 font-semibold">{n.category}</span>
                  <span>{n.dateLabel}</span>
                </div>
                <p className="font-semibold text-sm text-slate-100 mt-0.5">{n.headline}</p>
                <p className="text-xs text-slate-400 mt-0.5">{n.summary}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-3">
          <h3 className="font-display text-lg font-bold text-gold-300 flex items-center gap-2">
            <Award className="w-4 h-4 text-gold-400" />
            Political Career Path
          </h3>
          <p className="text-xs text-slate-400">
            Rise via State Assembly (CM) or directly contest Parliamentary (MP / PM) elections.
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              'Party Founder',
              'Party President',
              'MLA Candidate',
              'MLA',
              'Opposition Leader',
              'Chief Minister',
              'National Party President',
              'MP Candidate',
              'Member of Parliament',
              'Union Minister',
              'Prime Minister',
            ].map((m) => {
              const unlocked = gameState.player.milestonesUnlocked.includes(m as any);
              return (
                <span
                  key={m}
                  className={`px-2.5 py-1.5 rounded-lg text-xs border ${
                    unlocked
                      ? 'bg-saffron-500/20 border-saffron-500 text-gold-200 font-semibold'
                      : 'bg-navy-950/60 border-slate-800 text-slate-500'
                  }`}
                >
                  {m}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
