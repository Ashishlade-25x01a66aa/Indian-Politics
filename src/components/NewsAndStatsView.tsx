import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Cloud, Newspaper, Save, Settings, ShieldAlert, TrendingUp, Trash2 } from 'lucide-react';
import { GameState } from '../types/game';
import { CharacterAvatar } from './CharacterAvatar';
import {
  deleteGameSessionById,
  isSupabaseConfigured,
  listAllSaves,
  loadGameSessionById,
  saveGameSession,
  SaveSlotSummary,
} from '../lib/supabase';

interface NewsAndStatsViewProps {
  tab: 'news' | 'statistics' | 'save' | 'settings';
  gameState: GameState;
  onUpdateState: (updated: GameState) => void;
  onLoadAnotherState: (loaded: GameState) => void;
  onExitToMenu: () => void;
}

export const NewsAndStatsView: React.FC<NewsAndStatsViewProps> = ({
  tab,
  gameState,
  onUpdateState,
  onLoadAnotherState,
  onExitToMenu,
}) => {
  const [saves, setSaves] = useState<SaveSlotSummary[]>([]);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [slotInput, setSlotInput] = useState(gameState.slotName);

  const refreshSaves = async () => {
    setSaves(await listAllSaves());
  };

  useEffect(() => {
    if (tab === 'save') refreshSaves();
  }, [tab]);

  const handleSaveNow = async () => {
    const nextState: GameState = { ...gameState, slotName: slotInput.trim() || gameState.slotName };
    onUpdateState(nextState);
    const res = await saveGameSession(nextState);
    setSaveFeedback(
      res.syncedToCloud
        ? 'Saved to local storage & synced to Supabase PostgreSQL!'
        : 'Saved locally in browser storage! (Sign in to Supabase for cloud sync)'
    );
    refreshSaves();
  };

  const partyComparisonData = [
    { name: gameState.party.abbreviation, popularity: gameState.party.nationalPopularity },
    ...gameState.aiParties.map((ai) => ({ name: ai.abbreviation, popularity: ai.nationalPopularity })),
  ];

  return (
    <div className="space-y-6">
      {tab === 'news' && (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-2xl font-bold text-gold-300 flex items-center gap-2">
              <Newspaper className="w-6 h-6 text-saffron-400" />
              Bharat Political Dispatch
            </h2>
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {gameState.news.map((n) => (
                <div key={n.id} className="p-4 rounded-xl bg-navy-950/75 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span
                      className={`font-bold uppercase ${
                        n.impact === 'positive'
                          ? 'text-emerald-400'
                          : n.impact === 'negative'
                            ? 'text-rose-400'
                            : 'text-saffron-400'
                      }`}
                    >
                      {n.category}
                    </span>
                    <span className="text-slate-500">
                      Turn {n.turn} • {n.dateLabel}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-100">{n.headline}</h4>
                  <p className="text-xs text-slate-400">{n.summary}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-4">
            <h3 className="font-display text-xl font-bold text-gold-300 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-saffron-400" />
              AI Opposition Parties Intelligence
            </h3>
            <div className="space-y-3">
              {gameState.aiParties.map((ai) => (
                <motion.div
                  key={ai.id}
                  whileHover={{ y: -2 }}
                  className="p-3.5 rounded-xl bg-navy-950/75 border border-slate-800 text-xs flex items-center gap-3 game-card-hover"
                >
                  <CharacterAvatar name={ai.president} partyColor={ai.color} size={48} rankLevel="leader" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold truncate" style={{ color: ai.color }}>
                        {ai.name} ({ai.abbreviation})
                      </span>
                      <span className="text-gold-300 font-semibold shrink-0">{ai.nationalPopularity}% Nat.</span>
                    </div>
                    <p className="text-slate-400 truncate">
                      President: {ai.president} • Ideology: {ai.ideology}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      Strategy: <span className="text-saffron-300">{ai.strategy}</span> • Symbol: {ai.symbol} •
                      War-chest: ₹{ai.funds}L
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'statistics' && (
        <div className="space-y-5">
          <div className="glass-panel rounded-2xl p-5">
            <h2 className="font-display text-2xl font-bold text-gold-300 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-saffron-400" />
              National Analytics &amp; Party Standings
            </h2>
          </div>

          <div className="grid lg:grid-cols-2 gap-5">
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-gold-300">National Popularity Comparison (%)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={partyComparisonData}>
                    <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0b1221', borderColor: '#334155', fontSize: '12px' }} />
                    <Bar dataKey="popularity" fill="#f97316" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-gold-300">Party Funds &amp; Home State Satisfaction Over Time</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={gameState.historySnapshots}>
                    <XAxis dataKey="dateLabel" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0b1221', borderColor: '#334155', fontSize: '12px' }} />
                    <Line type="monotone" dataKey="partyFunds" stroke="#eab308" strokeWidth={2} name="Funds (₹L)" />
                    <Line type="monotone" dataKey="homeStateSatisfaction" stroke="#22c55e" strokeWidth={2} name="Satisfaction" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'save' && (
        <div className="space-y-5">
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-gold-300 flex items-center gap-2">
                  <Save className="w-6 h-6 text-saffron-400" />
                  Save &amp; Load Campaign Slots
                </h2>
                <p className="text-xs text-slate-400">
                  {isSupabaseConfigured
                    ? 'Connected to Supabase PostgreSQL + local backup.'
                    : 'Local storage saves active. Configure .env Supabase keys for cloud PostgreSQL sync.'}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Cloud className="w-4 h-4 text-sky-400" />
                <span>{isSupabaseConfigured ? 'Cloud Ready' : 'Local Mode'}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                value={slotInput}
                onChange={(e) => setSlotInput(e.target.value)}
                className="flex-1 min-w-[220px] px-3.5 py-2.5 rounded-xl bg-navy-950 border border-slate-700 text-sm text-slate-100"
                placeholder="Save slot name..."
              />
              <button
                onClick={handleSaveNow}
                className="px-6 py-2.5 rounded-xl bg-saffron-500 hover:bg-saffron-400 text-navy-950 font-bold text-sm"
              >
                Save Current Game
              </button>
            </div>
            {saveFeedback && <p className="text-xs text-emerald-400">{saveFeedback}</p>}
          </div>

          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="font-semibold text-sm text-gold-300">Available Save Slots ({saves.length})</h3>
            <div className="grid md:grid-cols-2 gap-3">
              {saves.map((s) => (
                <div
                  key={s.id}
                  className="p-4 rounded-xl bg-navy-950/75 border border-slate-800 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-100 text-sm">{s.slotName}</p>
                    <p className="text-slate-400">
                      {s.characterName} • {s.partyAbbr} • {s.dateLabel} • {s.currentRole}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={async () => {
                        const loaded = await loadGameSessionById(s.id);
                        if (loaded) onLoadAnotherState(loaded);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-gold-300 font-semibold"
                    >
                      Load
                    </button>
                    <button
                      onClick={async () => {
                        await deleteGameSessionById(s.id);
                        refreshSaves();
                      }}
                      className="p-1.5 rounded-lg bg-navy-900 hover:bg-rose-900/50 text-slate-400 hover:text-rose-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="glass-panel rounded-2xl p-6 max-w-2xl space-y-5">
          <h2 className="font-display text-2xl font-bold text-gold-300 flex items-center gap-2">
            <Settings className="w-6 h-6 text-saffron-400" />
            Campaign &amp; Simulation Settings
          </h2>

          <div className="space-y-3 text-sm">
            <label className="flex items-center justify-between p-3.5 rounded-xl bg-navy-950/70 border border-slate-800">
              <span>Auto-Save After Elections &amp; Monthly Turns</span>
              <input
                type="checkbox"
                checked={gameState.settings.autoSave}
                onChange={(e) =>
                  onUpdateState({ ...gameState, settings: { ...gameState.settings, autoSave: e.target.checked } })
                }
                className="accent-saffron-500 w-4 h-4"
              />
            </label>
            <label className="flex items-center justify-between p-3.5 rounded-xl bg-navy-950/70 border border-slate-800">
              <span>Display Simulated Data &amp; Fictional Disclaimers</span>
              <input
                type="checkbox"
                checked={gameState.settings.showSimulatedLabels}
                onChange={(e) =>
                  onUpdateState({
                    ...gameState,
                    settings: { ...gameState.settings, showSimulatedLabels: e.target.checked },
                  })
                }
                className="accent-saffron-500 w-4 h-4"
              />
            </label>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
            <span className="text-xs text-slate-400">Difficulty: {gameState.player.difficulty.toUpperCase()}</span>
            <button
              onClick={onExitToMenu}
              className="px-4 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white text-xs font-bold"
            >
              Return to Main Menu
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
