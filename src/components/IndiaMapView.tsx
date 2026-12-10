import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Building2, CheckCircle2, Info, MapPin, Search, TrendingUp, Users, Vote } from 'lucide-react';
import { GameState } from '../types/game';
import { ensureStateMLAConstituencies } from '../engine/gameEngine';

interface IndiaMapViewProps {
  gameState: GameState;
  selectedStateId: string;
  onSelectState: (stateId: string) => void;
  onOpenStateOffice: (stateId: string) => void;
  onGoToStateElection: (stateId: string) => void;
  onUpdateStateData: (updated: GameState) => void;
}

export const IndiaMapView: React.FC<IndiaMapViewProps> = ({
  gameState,
  selectedStateId,
  onSelectState,
  onOpenStateOffice,
  onGoToStateElection,
  onUpdateStateData,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [colorMode, setColorMode] = useState<'ruling' | 'popularity'>('ruling');
  const [constTab, setConstTab] = useState<'MLA' | 'MP'>('MLA');
  const [searchQuery, setSearchQuery] = useState('');

  const selectedState = gameState.states[selectedStateId] ?? Object.values(gameState.states)[0];

  useEffect(() => {
    if (selectedState && selectedState.assemblySeats > 0 && !gameState.mlaConstituencies[selectedState.id]) {
      onUpdateStateData(ensureStateMLAConstituencies(gameState, selectedState.id));
    }
  }, [selectedState?.id]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [22.5, 80.5],
      zoom: 5,
      minZoom: 4,
      maxZoom: 8,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  const getPartyColor = (partyId: string) => {
    if (partyId === 'player-party') return gameState.party.color;
    return gameState.aiParties.find((p) => p.id === partyId)?.color ?? '#64748b';
  };

  const getPartyLabel = (partyId: string) => {
    if (partyId === 'player-party') return `${gameState.party.name} (${gameState.party.abbreviation})`;
    const ai = gameState.aiParties.find((p) => p.id === partyId);
    return ai ? `${ai.name} (${ai.abbreviation})` : 'Independent';
  };

  // Render all 28 states & 8 UTs onto Leaflet layer
  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    Object.values(gameState.states).forEach((st) => {
      const isSelected = st.id === selectedState.id;
      let fillColor = getPartyColor(st.rulingPartyId);

      if (colorMode === 'popularity') {
        const pop = st.playerPopularity;
        fillColor =
          pop >= 35 ? '#16a34a' : pop >= 20 ? '#eab308' : pop >= 10 ? '#f97316' : '#475569';
      }

      const polygon = L.polygon(st.polygon, {
        color: isSelected ? '#fde047' : '#cbd5e1',
        weight: isSelected ? 3 : 1,
        opacity: isSelected ? 1 : 0.65,
        fillColor,
        fillOpacity: isSelected ? 0.55 : 0.35,
      });

      polygon.on('click', () => {
        onSelectState(st.id);
      });

      polygon.bindTooltip(
        `<div style="font-size:12px;"><strong>${st.name}</strong> (${st.type})<br/>Assembly: ${st.assemblySeats} | Lok Sabha: ${st.lokSabhaSeats}<br/>Your Support: ${st.playerPopularity}%</div>`,
        { sticky: true }
      );

      polygon.addTo(group);

      const marker = L.circleMarker([st.lat, st.lng], {
        radius: isSelected ? 7 : 4.5,
        color: '#070b14',
        weight: 1.5,
        fillColor: isSelected ? '#fde047' : fillColor,
        fillOpacity: 0.95,
      });
      marker.on('click', () => onSelectState(st.id));
      marker.addTo(group);
    });
  }, [gameState.states, gameState.party.color, selectedState.id, colorMode]);

  const partySupportChart = useMemo(() => {
    if (!selectedState) return [];
    const rows = [
      {
        name: gameState.party.abbreviation,
        support: selectedState.playerPopularity,
        fill: gameState.party.color,
      },
      ...gameState.aiParties.map((ai) => ({
        name: ai.abbreviation,
        support: ai.statePopularity[selectedState.id] ?? (ai.isNational ? Number((ai.nationalPopularity * 0.55).toFixed(1)) : 2),
        fill: ai.color,
      })),
    ];
    return rows.sort((a, b) => b.support - a.support);
  }, [selectedState, gameState.party, gameState.aiParties]);

  const activeConstituencies = useMemo(() => {
    if (!selectedState) return [];
    const list =
      constTab === 'MLA'
        ? gameState.mlaConstituencies[selectedState.id] ?? []
        : gameState.mpConstituencies.filter((c) => c.stateId === selectedState.id);
    if (!searchQuery.trim()) return list.slice(0, 40);
    const q = searchQuery.toLowerCase();
    return list.filter((c) => c.name.toLowerCase().includes(q) || c.keyIssue.toLowerCase().includes(q)).slice(0, 40);
  }, [selectedState, constTab, gameState.mlaConstituencies, gameState.mpConstituencies, searchQuery]);

  const hasOffice = gameState.party.stateOffices.includes(selectedState.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-gold-300">India Political Map</h2>
          <p className="text-xs text-slate-400">
            Click any of the 28 States or 8 Union Territories to inspect constituencies, party support &amp; development.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {gameState.settings.showSimulatedLabels && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px]">
              <Info className="w-3.5 h-3.5" />
              Verified seat counts • Simulated map polygons &amp; metrics
            </span>
          )}
          <div className="flex rounded-xl bg-navy-900 border border-slate-700 p-1 text-xs">
            <button
              onClick={() => setColorMode('ruling')}
              className={`px-3 py-1 rounded-lg font-medium ${
                colorMode === 'ruling' ? 'bg-saffron-500 text-navy-950' : 'text-slate-300'
              }`}
            >
              Ruling Party
            </button>
            <button
              onClick={() => setColorMode('popularity')}
              className={`px-3 py-1 rounded-lg font-medium ${
                colorMode === 'popularity' ? 'bg-saffron-500 text-navy-950' : 'text-slate-300'
              }`}
            >
              Your Support
            </button>
          </div>
        </div>
      </div>

      <div className="grid xl:grid-cols-12 gap-5">
        {/* Left: Map + State Quick List */}
        <div className="xl:col-span-7 space-y-4">
          <div className="glass-panel rounded-2xl overflow-hidden border-gold-500/20">
            <div ref={mapContainerRef} className="w-full h-[460px]" />
          </div>

          <div className="glass-panel rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Quick State / UT Selector (36 Territories)
              </h3>
              <span className="text-[11px] text-slate-500">Total Lok Sabha: 543</span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
              {Object.values(gameState.states)
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((st) => (
                  <button
                    key={st.id}
                    onClick={() => onSelectState(st.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] border transition ${
                      st.id === selectedState.id
                        ? 'bg-saffron-500 text-navy-950 border-saffron-400 font-bold'
                        : gameState.party.stateOffices.includes(st.id)
                          ? 'bg-navy-800 border-gold-500/40 text-gold-200'
                          : 'bg-navy-950 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {st.name}
                  </button>
                ))}
            </div>
          </div>
        </div>

        {/* Right: Detailed State Political Dashboard */}
        <div className="xl:col-span-5 glass-panel rounded-2xl p-5 space-y-5 max-h-[680px] overflow-y-auto">
          <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-saffron-400" />
                <span className="text-xs text-saffron-400 font-semibold uppercase">
                  {selectedState.type} • {selectedState.region} India
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold text-gold-300 mt-1">{selectedState.name}</h3>
              <p className="text-xs text-slate-400">
                Capital: {selectedState.capital} • Population: {selectedState.populationLakhs}L
              </p>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-slate-400 block">Your Popularity</span>
              <span className="text-2xl font-bold text-saffron-400">{selectedState.playerPopularity}%</span>
            </div>
          </div>

          {/* Key Seat & Gov Metadata */}
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
              <span className="text-slate-400 block">MLA Seats</span>
              <span className="text-lg font-bold text-slate-100">{selectedState.assemblySeats || 'N/A'}</span>
            </div>
            <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
              <span className="text-slate-400 block">Lok Sabha</span>
              <span className="text-lg font-bold text-slate-100">{selectedState.lokSabhaSeats}</span>
            </div>
            <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
              <span className="text-slate-400 block">Next Polls</span>
              <span className="text-lg font-bold text-gold-300">
                {selectedState.assemblySeats > 0 ? `Turn ${selectedState.nextAssemblyElectionTurn}` : 'LS Only'}
              </span>
            </div>
          </div>

          {/* Ruling & Action Buttons */}
          <div className="p-3.5 rounded-xl bg-navy-950/70 border border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Current Ruling Party</span>
              <span className="font-semibold text-slate-100">{getPartyLabel(selectedState.rulingPartyId)}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {!hasOffice ? (
                <button
                  onClick={() => onOpenStateOffice(selectedState.id)}
                  disabled={gameState.party.funds < 45}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-saffron-500 hover:bg-saffron-400 disabled:opacity-40 text-navy-950 font-bold"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  Open Party Office (₹45L)
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Party State Office Active
                </span>
              )}
              {selectedState.assemblySeats > 0 && (
                <button
                  onClick={() => onGoToStateElection(selectedState.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-navy-800 hover:bg-navy-700 border border-gold-500/40 text-gold-300 font-semibold"
                >
                  <Vote className="w-3.5 h-3.5" />
                  Contest MLA Polls
                </button>
              )}
            </div>
          </div>

          {/* Party Support Chart */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-saffron-400" />
              Estimated Party Popularity (%)
            </h4>
            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={partySupportChart} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0b1221', borderColor: '#334155', fontSize: '12px' }}
                  />
                  <Bar dataKey="support" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* State Development Statistics */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              State Development Statistics (Simulated)
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                ['Development', selectedState.stats.development],
                ['Economy', selectedState.stats.economy],
                ['Employment', selectedState.stats.employment],
                ['Agriculture', selectedState.stats.agriculture],
                ['Education', selectedState.stats.education],
                ['Healthcare', selectedState.stats.healthcare],
                ['Infrastructure', selectedState.stats.infrastructure],
                ['Public Satisfaction', selectedState.stats.publicSatisfaction],
              ].map(([label, val]) => (
                <div key={String(label)} className="p-2 rounded-lg bg-navy-950/60 border border-slate-800">
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-slate-400">{label}</span>
                    <span className="text-slate-100 font-semibold">{val}/100</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-navy-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-saffron-500 to-gold-400"
                      style={{ width: `${Number(val)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Constituency Explorer */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-saffron-400" />
                Constituencies
              </h4>
              <div className="flex gap-1 text-[11px]">
                {selectedState.assemblySeats > 0 && (
                  <button
                    onClick={() => setConstTab('MLA')}
                    className={`px-2 py-0.5 rounded ${
                      constTab === 'MLA' ? 'bg-saffron-500 text-navy-950 font-bold' : 'bg-navy-800 text-slate-300'
                    }`}
                  >
                    MLA ({selectedState.assemblySeats})
                  </button>
                )}
                <button
                  onClick={() => setConstTab('MP')}
                  className={`px-2 py-0.5 rounded ${
                    constTab === 'MP' ? 'bg-saffron-500 text-navy-950 font-bold' : 'bg-navy-800 text-slate-300'
                  }`}
                >
                  Lok Sabha ({selectedState.lokSabhaSeats})
                </button>
              </div>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search constituency or local issue..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-navy-950 border border-slate-800 text-xs text-slate-200"
              />
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {activeConstituencies.map((c) => (
                <div key={c.id} className="p-2.5 rounded-xl bg-navy-950/70 border border-slate-800 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-100">
                      #{c.number} {c.name}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-navy-800 text-gold-300">{c.keyIssue}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                    <span>Voters: {(c.voters / 1000).toFixed(0)}K</span>
                    <span>
                      Rural {c.ruralShare}% / Urban {c.urbanShare}%
                    </span>
                    <span>Dev {c.development}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedState.lastElectionSummary && (
            <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800 text-xs">
              <p className="font-semibold text-gold-300">Last Recorded Election</p>
              <p className="text-slate-400 mt-0.5">
                {selectedState.lastElectionSummary.title} ({selectedState.lastElectionSummary.dateLabel}) — Won by{' '}
                {getPartyLabel(selectedState.lastElectionSummary.winningPartyId)}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
