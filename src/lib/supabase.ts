import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { GameState } from '../types/game';

const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseAnonKey.includes('your-supabase-anon-key')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

const LOCAL_SAVES_KEY = 'bharat_politics_saves_v1';
const LOCAL_ACTIVE_KEY = 'bharat_politics_active_id_v1';

export interface SaveSlotSummary {
  id: string;
  slotName: string;
  characterName: string;
  partyName: string;
  partyAbbr: string;
  difficulty: string;
  turn: number;
  dateLabel: string;
  currentRole: string;
  nationalPopularity: number;
  partyFunds: number;
  updatedAt: string;
  source: 'local' | 'supabase';
}

export function formatTurnDate(turn: number): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const zeroBased = Math.max(0, turn - 1);
  const year = 2026 + Math.floor(zeroBased / 12);
  const month = months[zeroBased % 12];
  return `${month} ${year}`;
}

export function readLocalSaves(): Record<string, GameState> {
  try {
    const raw = localStorage.getItem(LOCAL_SAVES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, GameState>) : {};
  } catch {
    return {};
  }
}

export function writeLocalSave(state: GameState): void {
  const all = readLocalSaves();
  const updated: GameState = { ...state, updatedAt: new Date().toISOString() };
  all[updated.id] = updated;
  localStorage.setItem(LOCAL_SAVES_KEY, JSON.stringify(all));
  localStorage.setItem(LOCAL_ACTIVE_KEY, updated.id);
}

export function deleteLocalSave(id: string): void {
  const all = readLocalSaves();
  delete all[id];
  localStorage.setItem(LOCAL_SAVES_KEY, JSON.stringify(all));
  if (localStorage.getItem(LOCAL_ACTIVE_KEY) === id) {
    localStorage.removeItem(LOCAL_ACTIVE_KEY);
  }
}

export function getLatestLocalSave(): GameState | null {
  const all = readLocalSaves();
  const activeId = localStorage.getItem(LOCAL_ACTIVE_KEY);
  if (activeId && all[activeId]) return all[activeId];
  const sorted = Object.values(all).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  return sorted[0] ?? null;
}

export async function getCurrentSupabaseUser(): Promise<User | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

export async function signInSupabase(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
  if (!supabase) return { user: null, error: 'Supabase environment variables are not configured.' };
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { user: data.user ?? null, error: error?.message ?? null };
}

export async function signUpSupabase(email: string, password: string, displayName: string): Promise<{ user: User | null; error: string | null }> {
  if (!supabase) return { user: null, error: 'Supabase environment variables are not configured.' };
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } },
  });
  if (data.user && !error) {
    await supabase.from('player_profiles').upsert({
      id: data.user.id,
      display_name: displayName,
    });
  }
  return { user: data.user ?? null, error: error?.message ?? null };
}

export async function signOutSupabase(): Promise<void> {
  if (supabase) await supabase.auth.signOut();
}

export async function saveGameSession(state: GameState): Promise<{ ok: boolean; syncedToCloud: boolean; error?: string }> {
  const updated: GameState = { ...state, updatedAt: new Date().toISOString() };
  writeLocalSave(updated);

  if (!supabase) {
    return { ok: true, syncedToCloud: false };
  }

  const user = await getCurrentSupabaseUser();
  if (!user) {
    return { ok: true, syncedToCloud: false };
  }

  const { error } = await supabase.from('game_sessions').upsert({
    id: updated.id,
    user_id: user.id,
    slot_name: updated.slotName,
    character_name: updated.player.name,
    party_name: updated.party.name,
    party_abbr: updated.party.abbreviation,
    difficulty: updated.player.difficulty,
    current_turn: updated.turn,
    current_date_label: formatTurnDate(updated.turn),
    current_role: updated.player.currentRole,
    national_popularity: updated.party.nationalPopularity,
    party_funds: updated.party.funds,
    state_snapshot: updated,
    updated_at: updated.updatedAt,
  });

  if (error) {
    return { ok: true, syncedToCloud: false, error: error.message };
  }
  return { ok: true, syncedToCloud: true };
}

export async function listAllSaves(): Promise<SaveSlotSummary[]> {
  const localMap = readLocalSaves();
  const summaries = new Map<string, SaveSlotSummary>();

  Object.values(localMap).forEach((g) => {
    summaries.set(g.id, {
      id: g.id,
      slotName: g.slotName,
      characterName: g.player.name,
      partyName: g.party.name,
      partyAbbr: g.party.abbreviation,
      difficulty: g.player.difficulty,
      turn: g.turn,
      dateLabel: formatTurnDate(g.turn),
      currentRole: g.player.currentRole,
      nationalPopularity: g.party.nationalPopularity,
      partyFunds: g.party.funds,
      updatedAt: g.updatedAt,
      source: 'local',
    });
  });

  if (supabase) {
    const user = await getCurrentSupabaseUser();
    if (user) {
      const { data } = await supabase
        .from('game_sessions')
        .select('id, slot_name, character_name, party_name, party_abbr, difficulty, current_turn, current_date_label, current_role, national_popularity, party_funds, updated_at')
        .order('updated_at', { ascending: false });

      data?.forEach((row) => {
        summaries.set(row.id, {
          id: row.id,
          slotName: row.slot_name,
          characterName: row.character_name,
          partyName: row.party_name,
          partyAbbr: row.party_abbr,
          difficulty: row.difficulty,
          turn: row.current_turn,
          dateLabel: row.current_date_label,
          currentRole: row.current_role,
          nationalPopularity: Number(row.national_popularity),
          partyFunds: Number(row.party_funds),
          updatedAt: row.updated_at,
          source: 'supabase',
        });
      });
    }
  }

  return Array.from(summaries.values()).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function loadGameSessionById(id: string): Promise<GameState | null> {
  if (supabase) {
    const user = await getCurrentSupabaseUser();
    if (user) {
      const { data } = await supabase
        .from('game_sessions')
        .select('state_snapshot')
        .eq('id', id)
        .maybeSingle();
      if (data?.state_snapshot) {
        const loaded = data.state_snapshot as GameState;
        writeLocalSave(loaded);
        return loaded;
      }
    }
  }
  const local = readLocalSaves();
  return local[id] ?? null;
}

export async function deleteGameSessionById(id: string): Promise<void> {
  deleteLocalSave(id);
  if (supabase) {
    const user = await getCurrentSupabaseUser();
    if (user) {
      await supabase.from('game_sessions').delete().eq('id', id);
    }
  }
}

export async function validateElectionWithBackend(payload: {
  sessionId: string;
  electionType: 'MLA' | 'MP';
  stateId?: string;
  totalSeats: number;
  partySeats: Record<string, number>;
  budgetSpentLakhs: number;
  availableFundsLakhs: number;
}): Promise<{ validated: boolean; remote: boolean }> {
  if (!supabase) return { validated: true, remote: false };
  try {
    const user = await getCurrentSupabaseUser();
    if (!user) return { validated: true, remote: false };
    const { data, error } = await supabase.functions.invoke('validate-election', {
      body: payload,
    });
    if (error || !data) return { validated: true, remote: false };
    return { validated: Boolean(data.valid), remote: true };
  } catch {
    return { validated: true, remote: false };
  }
}
