import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Play,
  FolderOpen,
  Settings,
  Info,
  Sparkles,
  Shield,
  LogIn,
  LogOut,
  User as UserIcon,
  Landmark,
  Award,
  Trash2,
} from 'lucide-react';
import { User } from '@supabase/supabase-js';
import {
  deleteGameSessionById,
  getCurrentSupabaseUser,
  isSupabaseConfigured,
  listAllSaves,
  loadGameSessionById,
  SaveSlotSummary,
  signInSupabase,
  signOutSupabase,
  signUpSupabase,
} from '../lib/supabase';
import { GameSettings, GameState } from '../types/game';
import { INITIAL_AI_PARTIES } from '../data/aiParties';
import { CharacterAvatar } from './CharacterAvatar';

interface LandingScreenProps {
  latestSave: GameState | null;
  settings: GameSettings;
  onUpdateSettings: (s: GameSettings) => void;
  onStartNewGame: () => void;
  onContinueGame: (state: GameState) => void;
  onLoadGame: (state: GameState) => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({
  latestSave,
  settings,
  onUpdateSettings,
  onStartNewGame,
  onContinueGame,
  onLoadGame,
}) => {
  const [modal, setModal] = useState<'load' | 'settings' | 'about' | 'auth' | null>(null);
  const [saves, setSaves] = useState<SaveSlotSummary[]>([]);
  const [user, setUser] = useState<User | null>(null);

  // Auth form
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const refreshSaves = async () => {
    const list = await listAllSaves();
    setSaves(list);
  };

  useEffect(() => {
    getCurrentSupabaseUser().then(setUser);
    refreshSaves();
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthMessage(null);
    if (authMode === 'signin') {
      const res = await signInSupabase(email, password);
      if (res.error) setAuthMessage(res.error);
      else {
        setUser(res.user);
        setModal(null);
        refreshSaves();
      }
    } else {
      const res = await signUpSupabase(email, password, displayName || 'Leader');
      if (res.error) setAuthMessage(res.error);
      else {
        setAuthMessage('Account created! Check your inbox if confirmation is enabled, or sign in.');
        setUser(res.user);
        refreshSaves();
      }
    }
    setAuthLoading(false);
  };

  const handleSignOut = async () => {
    await signOutSupabase();
    setUser(null);
    refreshSaves();
  };

  const handleLoadSlot = async (id: string) => {
    const loaded = await loadGameSessionById(id);
    if (loaded) onLoadGame(loaded);
  };

  const handleDeleteSlot = async (id: string) => {
    await deleteGameSessionById(id);
    refreshSaves();
  };

  return (
    <div className="min-h-screen bg-navy-950 relative overflow-hidden flex flex-col justify-between">
      {/* Decorative grand-strategy background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 25%, rgba(249,115,22,0.22), transparent 45%), radial-gradient(circle at 80% 70%, rgba(234,179,8,0.16), transparent 45%), radial-gradient(circle at 50% 50%, rgba(22,163,74,0.10), transparent 60%)',
        }}
      />

      {/* Top Bar */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-slate-800/70 bg-navy-950/70 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-saffron-500 to-gold-500 flex items-center justify-center shadow-lg shadow-saffron-500/20">
            <Landmark className="w-5 h-5 text-navy-950" />
          </div>
          <div>
            <span className="font-display font-bold tracking-wider text-gold-300 text-sm">BHARAT POLITICS</span>
            <p className="text-[11px] text-slate-400">Indian Democratic Simulation • Fictional Single-Player</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2 bg-navy-800/80 border border-slate-700 px-3 py-1.5 rounded-lg text-xs">
              <UserIcon className="w-3.5 h-3.5 text-gold-400" />
              <span className="text-slate-200">{user.email}</span>
              <button
                onClick={handleSignOut}
                className="ml-2 text-slate-400 hover:text-rose-400 transition"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setModal('auth')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 border border-slate-700 text-xs font-medium text-slate-200 transition"
            >
              <LogIn className="w-3.5 h-3.5 text-saffron-400" />
              {isSupabaseConfigured ? 'Sign In / Cloud Sync' : 'Cloud Account (Local Mode Active)'}
            </button>
          )}
        </div>
      </header>

      {/* Main Hero */}
      <main className="relative z-10 max-w-6xl w-full mx-auto px-6 py-12 grid lg:grid-cols-12 gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-7 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron-500/10 border border-saffron-500/30 text-saffron-400 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            Grand Strategy Indian Political Simulator
          </div>

          <div>
            <h1 className="font-display text-5xl sm:text-6xl font-extrabold tracking-tight gold-gradient-text leading-tight">
              BHARAT POLITICS
            </h1>
            <p className="mt-3 text-xl sm:text-2xl text-slate-200 font-medium">
              Build Your Party. Win Elections. Rule India.
            </p>
            <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed max-w-2xl">
              Found a grassroots political movement across India&apos;s 28 states and 8 Union Territories. Contest
              State Assembly (MLA) elections, negotiate coalitions, govern as Chief Minister, expand nationally
              across all 543 Lok Sabha seats, and lead the nation as Prime Minister.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 pt-2 max-w-xl">
            <button
              onClick={onStartNewGame}
              className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-saffron-500 to-gold-500 hover:from-saffron-400 hover:to-gold-400 text-navy-950 font-bold shadow-lg shadow-saffron-500/25 transition"
            >
              <Play className="w-5 h-5 fill-current" />
              New Game
            </button>

            <button
              disabled={!latestSave}
              onClick={() => latestSave && onContinueGame(latestSave)}
              className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-navy-800 hover:bg-navy-700 disabled:opacity-40 disabled:cursor-not-allowed border border-gold-500/40 text-gold-300 font-semibold transition"
            >
              <Award className="w-5 h-5" />
              Continue Game
            </button>

            <button
              onClick={() => {
                refreshSaves();
                setModal('load');
              }}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 border border-slate-700 text-slate-200 font-medium transition"
            >
              <FolderOpen className="w-4 h-4 text-saffron-400" />
              Load Saved Game ({saves.length})
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setModal('settings')}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 border border-slate-700 text-slate-200 font-medium transition"
              >
                <Settings className="w-4 h-4 text-slate-300" />
                Settings
              </button>
              <button
                onClick={() => setModal('about')}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 border border-slate-700 text-slate-200 font-medium transition"
              >
                <Info className="w-4 h-4 text-slate-300" />
                About
              </button>
            </div>
          </div>

          {latestSave && (
            <div className="p-3.5 rounded-xl bg-navy-900/70 border border-slate-800 max-w-xl flex items-center justify-between text-xs">
              <div>
                <p className="text-slate-400">Latest Campaign</p>
                <p className="text-slate-100 font-semibold mt-0.5">
                  {latestSave.player.name} • {latestSave.party.name} ({latestSave.party.abbreviation})
                </p>
              </div>
              <div className="text-right">
                <p className="text-gold-400 font-semibold">{latestSave.player.currentRole}</p>
                <p className="text-slate-400">Turn {latestSave.turn}</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Right Showcase Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-5 border-gold-500/20"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-gold-300">Simulation Pillars</h2>
              <p className="text-xs text-slate-400">Real Indian electoral geometry + dynamic AI</p>
            </div>
            <Shield className="w-6 h-6 text-saffron-400" />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            {[
              { label: 'States & UTs', val: '28 + 8', sub: 'Interactive Leaflet map' },
              { label: 'Lok Sabha Seats', val: '543', sub: '272 majority mark' },
              { label: 'Vidhan Sabha', val: '4,120+', sub: 'State assembly seats' },
              { label: 'AI Rivals', val: '6 Parties', sub: 'Adaptive strategies' },
            ].map((item, idx) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + idx * 0.06 }}
                whileHover={{ y: -3, scale: 1.02 }}
                className="p-3 rounded-xl bg-navy-950/70 border border-slate-800 game-card-hover"
              >
                <p className="text-slate-400">{item.label}</p>
                <p className="text-xl font-bold text-gold-300 mt-1">{item.val}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{item.sub}</p>
              </motion.div>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Rival National &amp; Regional Leaders
            </p>
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {INITIAL_AI_PARTIES.map((ai, i) => (
                <motion.div
                  key={ai.id}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.25 + i * 0.05 }}
                  whileHover={{ y: -3 }}
                  className="flex flex-col items-center gap-1 p-2 rounded-xl bg-navy-950/70 border border-slate-800/80 min-w-[78px]"
                >
                  <CharacterAvatar name={ai.president} partyColor={ai.color} size={42} rankLevel="leader" />
                  <span className="text-[10px] font-bold text-slate-200">{ai.abbreviation}</span>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="text-xs text-slate-400 bg-navy-950/60 border border-slate-800 rounded-xl p-3.5 leading-relaxed">
            <span className="text-saffron-400 font-semibold">Disclaimer: </span>
            This is a fictional single-player political strategy game. While state/UT names and Lok Sabha/Assembly seat
            counts follow verified Indian electoral structures, all political parties, candidates, budgets, and election
            outcomes are simulated for gameplay.
          </div>
        </motion.div>
      </main>

      <footer className="relative z-10 px-6 py-4 border-t border-slate-800/60 text-center text-xs text-slate-500">
        BHARAT POLITICS • React + TypeScript + Leaflet + Recharts + Supabase
      </footer>

      {/* Modals */}
      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              className="glass-panel rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto"
            >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-display text-lg font-bold text-gold-300">
                {modal === 'load' && 'Load Saved Game'}
                {modal === 'settings' && 'Game Settings'}
                {modal === 'about' && 'About Bharat Politics'}
                {modal === 'auth' && 'Supabase Account & Cloud Sync'}
              </h3>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-white text-sm">
                Close
              </button>
            </div>

            {modal === 'load' && (
              <div className="space-y-3">
                {saves.length === 0 ? (
                  <p className="text-sm text-slate-400 py-6 text-center">No saved games found yet. Start a New Game!</p>
                ) : (
                  saves.map((s) => (
                    <div
                      key={s.id}
                      className="p-3.5 rounded-xl bg-navy-950/70 border border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-slate-100 text-sm">{s.slotName}</p>
                        <p className="text-xs text-slate-400">
                          {s.characterName} • {s.partyName} ({s.partyAbbr}) • {s.dateLabel}
                        </p>
                        <p className="text-[11px] text-gold-400 mt-0.5">
                          {s.currentRole} • {s.difficulty.toUpperCase()} • {s.source === 'supabase' ? 'Cloud' : 'Local'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleLoadSlot(s.id)}
                          className="px-3 py-1.5 rounded-lg bg-saffron-500 hover:bg-saffron-400 text-navy-950 font-semibold text-xs"
                        >
                          Load
                        </button>
                        <button
                          onClick={() => handleDeleteSlot(s.id)}
                          className="p-1.5 rounded-lg bg-navy-800 hover:bg-rose-900/50 text-slate-400 hover:text-rose-300"
                          title="Delete Save"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {modal === 'settings' && (
              <div className="space-y-4 text-sm">
                <label className="flex items-center justify-between p-3 rounded-xl bg-navy-950/60 border border-slate-800">
                  <span>Auto-Save After Actions & Turns</span>
                  <input
                    type="checkbox"
                    checked={settings.autoSave}
                    onChange={(e) => onUpdateSettings({ ...settings, autoSave: e.target.checked })}
                    className="accent-saffron-500 w-4 h-4"
                  />
                </label>
                <label className="flex items-center justify-between p-3 rounded-xl bg-navy-950/60 border border-slate-800">
                  <span>Show Simulated Data Labels</span>
                  <input
                    type="checkbox"
                    checked={settings.showSimulatedLabels}
                    onChange={(e) => onUpdateSettings({ ...settings, showSimulatedLabels: e.target.checked })}
                    className="accent-saffron-500 w-4 h-4"
                  />
                </label>
                <label className="flex items-center justify-between p-3 rounded-xl bg-navy-950/60 border border-slate-800">
                  <span>UI Animations</span>
                  <input
                    type="checkbox"
                    checked={settings.animationsEnabled}
                    onChange={(e) => onUpdateSettings({ ...settings, animationsEnabled: e.target.checked })}
                    className="accent-saffron-500 w-4 h-4"
                  />
                </label>
              </div>
            )}

            {modal === 'about' && (
              <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
                <p>
                  <strong className="text-gold-300">Bharat Politics</strong> simulates India&apos;s multi-tier
                  parliamentary democracy from grassroots party building to State Chief Ministerships and the Prime
                  Minister&apos;s Office.
                </p>
                <ul className="list-disc pl-5 space-y-1 text-slate-400 text-xs">
                  <li>Real assembly and 543 Lok Sabha seat counts across 28 States &amp; 8 Union Territories.</li>
                  <li>Data-driven election engine using candidate skill, budgets, manifesto alignment, and anti-incumbency.</li>
                  <li>Independent MLA/CM and MP/PM career paths — contest Parliament directly or rise through a state.</li>
                  <li>Fictional parties &amp; candidates with no real-world political persuasion or targeting.</li>
                </ul>
              </div>
            )}

            {modal === 'auth' && (
              <form onSubmit={handleAuthSubmit} className="space-y-4 text-sm">
                {!isSupabaseConfigured && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
                    Supabase env keys (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) are not set. You can play right now
                    using automatic local browser saves, and add `.env` keys anytime for cloud PostgreSQL saves.
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAuthMode('signin')}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold ${
                      authMode === 'signin' ? 'bg-saffron-500 text-navy-950' : 'bg-navy-800 text-slate-300'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode('signup')}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold ${
                      authMode === 'signup' ? 'bg-saffron-500 text-navy-950' : 'bg-navy-800 text-slate-300'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
                {authMode === 'signup' && (
                  <div>
                    <label className="text-xs text-slate-400">Display Name</label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1 w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-slate-100"
                    />
                  </div>
                )}
                <div>
                  <label className="text-xs text-slate-400">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="leader@example.com"
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-navy-950 border border-slate-700 text-slate-100"
                  />
                </div>
                {authMessage && <p className="text-xs text-saffron-300">{authMessage}</p>}
                <button
                  type="submit"
                  disabled={!isSupabaseConfigured || authLoading}
                  className="w-full py-2.5 rounded-xl bg-saffron-500 hover:bg-saffron-400 disabled:opacity-40 text-navy-950 font-bold"
                >
                  {authLoading ? 'Please wait...' : authMode === 'signin' ? 'Sign In' : 'Sign Up'}
                </button>
              </form>
            )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
