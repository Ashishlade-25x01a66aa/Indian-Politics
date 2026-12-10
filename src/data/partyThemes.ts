import { FlagPattern } from '../types/game';

export interface PartyColorTheme {
  id: string;
  name: string;
  tagline: string;
  primary: string;
  secondary: string;
}

export const PARTY_COLOR_THEMES: PartyColorTheme[] = [
  {
    id: 'kesari-emerald',
    name: 'Kesari & Emerald',
    tagline: 'Heritage Saffron & Prosperity Green',
    primary: '#FF6B1A',
    secondary: '#10B981',
  },
  {
    id: 'peacock-gold',
    name: 'Peacock & Solar Gold',
    tagline: 'Royal Cerulean & Sovereign Gold',
    primary: '#0284C7',
    secondary: '#FACC15',
  },
  {
    id: 'vermilion-obsidian',
    name: 'Vermilion & Obsidian',
    tagline: 'Revolutionary Crimson & Midnight Ink',
    primary: '#E11D48',
    secondary: '#1E293B',
  },
  {
    id: 'amethyst-amber',
    name: 'Royal Amethyst & Amber',
    tagline: 'Reformist Violet & Torch Amber',
    primary: '#9333EA',
    secondary: '#F59E0B',
  },
  {
    id: 'turquoise-coral',
    name: 'Turquoise & Coral',
    tagline: 'Coastal Jade & Dawn Coral',
    primary: '#0D9488',
    secondary: '#FB7185',
  },
  {
    id: 'marigold-indigo',
    name: 'Marigold & Indigo',
    tagline: 'Festive Marigold & Chakra Indigo',
    primary: '#F59E0B',
    secondary: '#4F46E5',
  },
  {
    id: 'copper-jade',
    name: 'Terracotta & Jade',
    tagline: 'Heartland Earth & Agrarian Green',
    primary: '#EA580C',
    secondary: '#059669',
  },
  {
    id: 'lotus-cyan',
    name: 'Lotus Magenta & Cyan',
    tagline: 'Modern Civic Pink & Electric Cyan',
    primary: '#DB2777',
    secondary: '#06B6D4',
  },
];

export const FLAG_PATTERN_OPTIONS: Array<{ id: FlagPattern; label: string }> = [
  { id: 'tricolor-horizontal', label: 'Horizontal Triband' },
  { id: 'tricolor-chevron', label: 'Sovereign Chevron' },
  { id: 'chakra-sunburst', label: 'Imperial Sunburst' },
  { id: 'bicolor-diagonal', label: 'Diagonal Bicolor' },
  { id: 'saffron-band', label: 'Vertical Standard' },
  { id: 'rising-sun', label: 'Rising Sun Emblem' },
  { id: 'quartered', label: 'Quartered Crest' },
];

export function getPartyBannerStyle(primary: string, secondary: string) {
  return {
    backgroundImage: `linear-gradient(125deg, ${primary}22 0%, rgba(11, 18, 33, 0.92) 48%, ${secondary}22 100%)`,
    borderColor: `${primary}66`,
    boxShadow: `0 12px 32px -8px ${primary}28, inset 0 1px 0 0 ${secondary}33`,
  };
}
