import { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Layers, MapPin, Train, Globe2, Map, RefreshCw, Focus,
  ChevronDown, ChevronUp, X, Eye, EyeOff, Anchor, Zap, Pipette,
  Mountain, BarChart3, Filter, Plane, Building2, Factory, FileText, Gem,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { MiningMap } from '@/components/webgis/MiningMap';
import { ODGBot } from '@/components/chatbox/ODGBot';
import { FadeInSection } from '@/components/animations/AnimatedTitle';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  useDepositsData,
  useIndicesMinierData,
  useInfrastructureData,
  usePermis1Data,
  usePermis2Data,
} from '@/hooks/useMiningBackend';

// ── Layer definitions ─────────────────────────────────────────────────────────
const LAYER_DEFS = [
  { id: 'deposits',       label: 'Gisements',          icon: MapPin,    color: '#F59E0B', desc: 'Points miniers',        staticCount: null },
  { id: 'infrastructure', label: 'Infrastructures',     icon: Anchor,    color: '#0D9488', desc: 'Ports & railway',       staticCount: 6    },
  { id: 'miningZones',    label: 'Zones minières',      icon: Mountain,  color: '#C2770A', desc: 'Polygones actifs',      staticCount: 2    },
  { id: 'railway',        label: 'Chemin de fer',       icon: Train,     color: '#3B82F6', desc: 'Transgabonais',         staticCount: 1    },
  { id: 'roads',          label: 'Routes nati.',        icon: Map,       color: '#94A3B8', desc: 'RN1, RN2',              staticCount: 2    },
  { id: 'secRoads',       label: 'Routes second.',      icon: Map,       color: '#CBD5E1', desc: 'RN3, RN4, RN6, RN7',   staticCount: 4    },
  { id: 'airports',       label: 'Aéroports',           icon: Plane,     color: '#60A5FA', desc: '6 aéroports',           staticCount: 6    },
  { id: 'seaports',       label: 'Ports maritimes',     icon: Anchor,    color: '#14B8A6', desc: '3 terminaux',           staticCount: 3    },
  { id: 'cities',         label: 'Villes',              icon: Building2, color: '#F8FAFC', desc: '10 villes principales', staticCount: 10   },
  { id: 'pipelines',      label: 'Pipelines',           icon: Pipette,   color: '#F97316', desc: 'Oléoducs & gazoducs',  staticCount: 2    },
  { id: 'powerlines',     label: 'Lignes électriques',  icon: Zap,       color: '#EAB308', desc: 'Réseau haute tension',  staticCount: 3    },
  { id: 'powerplants',    label: 'Centrales',           icon: Factory,   color: '#FBBF24', desc: 'Hydro & thermique',     staticCount: 4    },
  { id: 'boundary',       label: 'Frontière Gabon',     icon: Globe2,    color: '#F59E0B', desc: 'Contour pays',          staticCount: null },
  { id: 'permis1',        label: 'Permis 1',            icon: FileText,  color: '#D97706', desc: 'Permis recherche',       staticCount: null },
  { id: 'permis2',        label: 'Permis 2',            icon: FileText,  color: '#3B82F6', desc: 'Permis exploitation',    staticCount: null },
  { id: 'indicesMinier',  label: 'Indices miniers',     icon: Gem,       color: '#A855F7', desc: 'Indices minier Gabon',  staticCount: null },
] as const;

// ── Substance palette ─────────────────────────────────────────────────────────
const SUBSTANCE_PALETTE = [
  { color: '#F59E0B', label: 'Or',          key: 'or',    emoji: '🥇' },
  { color: '#EF4444', label: 'Fer',         key: 'fer',   emoji: '🔴' },
  { color: '#C2770A', label: 'Manganèse',   key: 'mangan',emoji: '🟤' },
  { color: '#22C55E', label: 'Uranium',     key: 'uran',  emoji: '☢️'  },
  { color: '#A78BFA', label: 'Diamant',     key: 'diam',  emoji: '💎' },
  { color: '#8B5CF6', label: 'Niobium',     key: 'niob',  emoji: '🟣' },
  { color: '#FB923C', label: 'Sable',       key: 'sable', emoji: '🟠' },
] as const;

const substanceColor = (s: string): string => {
  const n = s.toLowerCase();
  for (const p of SUBSTANCE_PALETTE) if (n.includes(p.key)) return p.color;
  return '#94A3B8';
};

// ── Map styles ────────────────────────────────────────────────────────────────
const MAP_STYLES = [
  { id: 'light',     label: 'Light',         preview: 'bg-slate-100',  border: 'border-slate-300' },
  { id: 'streets',   label: 'Streets',       preview: 'bg-amber-50',   border: 'border-amber-300' },
  { id: 'dark',      label: 'Dark',          preview: 'bg-slate-800',  border: 'border-slate-600' },
  { id: 'satellite', label: 'Satellite',     preview: 'bg-green-900',  border: 'border-green-600' },
  { id: 'outdoors',  label: 'Topographique', preview: 'bg-emerald-100',border: 'border-emerald-400' },
] as const;

export default function WebGISMap() {
  const [searchTerm, setSearchTerm]             = useState('');
  const [selectedSubstance, setSelectedSubstance] = useState('all');
  const [highlightDepositId, setHighlightDepositId] = useState<string | null>(null);
  const [mapType, setMapType]                   = useState<string>('light');
  const [activeLayers, setActiveLayers]         = useState<string[]>(
    ['deposits', 'infrastructure', 'miningZones', 'railway', 'roads', 'secRoads',
     'airports', 'seaports', 'cities', 'pipelines', 'powerlines', 'powerplants', 'boundary',
     'permis1', 'permis2', 'indicesMinier'],
  );
  const [filtersOpen, setFiltersOpen]   = useState(true);
  const [resultsOpen, setResultsOpen]   = useState(true);
  const [legendOpen, setLegendOpen]     = useState(true);
  const resetViewRef = useRef<(() => void) | null>(null);

  const { data: depositsData,      isLoading: isDepositsLoading, isError: isDepositsError } = useDepositsData();
  const { data: infrastructureData, isLoading: isInfraLoading } = useInfrastructureData();
  const { data: permis1GeoJSON }       = usePermis1Data();
  const { data: permis2GeoJSON }       = usePermis2Data();
  const { data: indicesMinierGeoJSON } = useIndicesMinierData();

  const deposits       = useMemo(() => depositsData?.items      ?? [], [depositsData]);
  const infrastructure = useMemo(() => infrastructureData?.items ?? [], [infrastructureData]);

  const permis1Count      = useMemo(() => permis1GeoJSON?.features?.length ?? null, [permis1GeoJSON]);
  const permis2Count      = useMemo(() => permis2GeoJSON?.features?.length ?? null, [permis2GeoJSON]);
  const indicesMinierCount = useMemo(() => indicesMinierGeoJSON?.features?.length ?? null, [indicesMinierGeoJSON]);

  const substances = useMemo(
    () => ['all', ...new Set(deposits.map(d => d.substance))],
    [deposits],
  );

  const filteredDeposits = useMemo(
    () => deposits.filter(d => {
      const q = searchTerm.toLowerCase();
      const matchSearch = !q || d.name.toLowerCase().includes(q) || d.substance.toLowerCase().includes(q);
      const matchSub    = selectedSubstance === 'all' || d.substance === selectedSubstance;
      return matchSearch && matchSub;
    }),
    [deposits, searchTerm, selectedSubstance],
  );

  const toggleLayer = (id: string) =>
    setActiveLayers(prev => prev.includes(id) ? prev.filter(l => l !== id) : [...prev, id]);

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedSubstance('all');
    setHighlightDepositId(null);
  };

  // ── Stats ─────────────────────────────────────────────────────────────────
  const activeCount   = filteredDeposits.filter(d => d.status === 'active').length;
  const exploCount    = filteredDeposits.filter(d => d.status === 'exploration').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-background to-slate-100 dark:from-slate-950 dark:via-background dark:to-slate-900">
      <Navbar />

      <div className="max-w-[1700px] mx-auto px-3 sm:px-5 lg:px-8 py-5 sm:py-7">

        {/* ── Header ── */}
        <FadeInSection>
          <div className="mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-11 h-11 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-xl shadow-lg shadow-amber-500/25">
                  <Globe2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-foreground leading-tight">
                    Géoportail Minier du Gabon
                  </h1>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Couches géospatiales · Données minières · Infrastructures
                  </p>
                </div>
              </div>

              {/* Status badges */}
              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  className={`text-xs font-medium gap-1.5 ${
                    depositsData?.source === 'api'
                      ? 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400'
                  }`}
                  variant="outline"
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${depositsData?.source === 'api' ? 'bg-green-500' : 'bg-amber-500'} animate-pulse`} />
                  {depositsData?.source === 'api' ? 'API live' : 'Données locales'}
                </Badge>
                <Badge variant="outline" className="text-xs">{filteredDeposits.length} gisements</Badge>
                {activeCount > 0 && (
                  <Badge variant="outline" className="text-xs text-green-600 border-green-200">{activeCount} actifs</Badge>
                )}
                {isDepositsError && (
                  <Badge variant="destructive" className="text-xs">API indisponible</Badge>
                )}
              </div>
            </div>

            {/* Quick stats bar */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: 'Gisements', value: filteredDeposits.length, icon: MapPin,   color: 'text-amber-600',  bg: 'bg-amber-50  dark:bg-amber-900/20' },
                { label: 'Actifs',    value: activeCount,             icon: BarChart3, color: 'text-green-600', bg: 'bg-green-50  dark:bg-green-900/20' },
                { label: 'Exploration', value: exploCount,            icon: Filter,   color: 'text-blue-600',   bg: 'bg-blue-50   dark:bg-blue-900/20'  },
                { label: 'Infra.',    value: infrastructure.length + 6, icon: Zap,    color: 'text-teal-600',   bg: 'bg-teal-50   dark:bg-teal-900/20'  },
              ].map(s => (
                <div key={s.label} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border border-border/30 ${s.bg}`}>
                  <s.icon className={`w-4 h-4 flex-shrink-0 ${s.color}`} />
                  <div>
                    <p className="text-xs text-muted-foreground leading-none">{s.label}</p>
                    <p className={`text-lg font-bold leading-tight ${s.color}`}>{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </FadeInSection>

        {/* ── Main grid ── */}
        <div className="flex flex-col lg:grid lg:grid-cols-[280px_1fr] gap-4">

          {/* ── Sidebar ── */}
          <motion.aside
            className="space-y-3 order-2 lg:order-1"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >

            {/* Map style */}
            <SideCard title="Fond de carte" icon={<Map className="h-3.5 w-3.5 text-primary" />}>
              <div className="grid grid-cols-5 gap-1.5">
                {MAP_STYLES.map(({ id, label, preview, border }) => (
                  <button key={id} onClick={() => setMapType(id)}
                    title={label}
                    className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border-2 transition-all ${
                      mapType === id
                        ? 'border-primary ring-2 ring-primary/20 scale-105'
                        : `${border} hover:border-primary/50 opacity-70 hover:opacity-100`
                    }`}
                  >
                    <span className={`w-full h-7 rounded ${preview} flex-shrink-0`} />
                    <span className="text-[9px] text-muted-foreground font-medium leading-none truncate w-full text-center">
                      {label}
                    </span>
                  </button>
                ))}
              </div>
            </SideCard>

            {/* Layer controls */}
            <SideCard
              title="Couches"
              icon={<Layers className="h-3.5 w-3.5 text-primary" />}
              action={
                <div className="flex gap-1">
                  <button
                    onClick={() => setActiveLayers(LAYER_DEFS.map(l => l.id))}
                    className="text-[10px] text-primary hover:text-primary/80 flex items-center gap-0.5"
                    title="Tout activer"
                  >
                    <Eye className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => setActiveLayers([])}
                    className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-0.5"
                    title="Tout masquer"
                  >
                    <EyeOff className="h-3 w-3" />
                  </button>
                </div>
              }
            >
              <div className="space-y-0.5">
                {LAYER_DEFS.map(({ id, label, icon: Icon, color, staticCount, desc }) => {
                  const dynamicCount = id === 'deposits' ? filteredDeposits.length
                    : id === 'permis1' ? permis1Count
                    : id === 'permis2' ? permis2Count
                    : id === 'indicesMinier' ? indicesMinierCount
                    : null;
                  const count = dynamicCount ?? staticCount;
                  const active = activeLayers.includes(id);
                  return (
                    <div
                      key={id}
                      onClick={() => toggleLayer(id)}
                      className={`flex items-center justify-between px-2.5 py-2 rounded-lg cursor-pointer transition-all select-none ${
                        active
                          ? 'bg-muted/50 hover:bg-muted/70'
                          : 'opacity-50 hover:opacity-70 hover:bg-muted/30'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <LayerDot color={color} size={10} />
                        <Icon className="h-3.5 w-3.5 flex-shrink-0 opacity-70" style={{ color }} />
                        <div className="min-w-0">
                          <p className="text-xs font-medium truncate leading-none">{label}</p>
                          <p className="text-[10px] text-muted-foreground truncate leading-none mt-0.5">{desc}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                        {count !== null && (
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono font-semibold ${
                            active ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'
                          }`}>
                            {count}
                          </span>
                        )}
                        <Switch
                          checked={active}
                          onCheckedChange={() => toggleLayer(id)}
                          className="scale-[0.65] pointer-events-none"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="pt-2 grid grid-cols-2 gap-1.5 border-t border-border/40 mt-1">
                <Button variant="outline" size="sm" className="text-xs h-7 gap-1"
                  onClick={() => setActiveLayers(LAYER_DEFS.map(l => l.id))}>
                  <Eye className="h-3 w-3" /> Tout activer
                </Button>
                <Button variant="outline" size="sm" className="text-xs h-7 gap-1"
                  onClick={() => setActiveLayers([])}>
                  <EyeOff className="h-3 w-3" /> Masquer
                </Button>
              </div>
            </SideCard>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" className="text-xs gap-1.5 h-8"
                onClick={() => { setHighlightDepositId(null); resetViewRef.current?.(); }}>
                <Focus className="h-3.5 w-3.5" /> Centrer Gabon
              </Button>
              <Button variant="outline" size="sm" className="text-xs gap-1.5 h-8" onClick={resetFilters}>
                <RefreshCw className="h-3.5 w-3.5" /> Réinitialiser
              </Button>
            </div>

            {/* Search & filters */}
            <CollapsibleCard
              title="Recherche & Filtres"
              icon={<Search className="h-3.5 w-3.5 text-primary" />}
              open={filtersOpen}
              onToggle={() => setFiltersOpen(v => !v)}
            >
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Nom, substance, province…"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="h-8 text-xs pl-8 pr-7"
                />
                {searchTerm && (
                  <button onClick={() => setSearchTerm('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1 pt-1">
                {substances.map(s => (
                  <button key={s} onClick={() => setSelectedSubstance(s)}
                    className={`text-[10px] px-2 py-0.5 rounded-full border transition-all font-medium ${
                      selectedSubstance === s
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-border/50 text-muted-foreground hover:bg-muted/60'
                    }`}
                    style={selectedSubstance === s ? {} : {}}
                  >
                    {s === 'all' ? '⬤ Toutes' : s}
                  </button>
                ))}
              </div>
            </CollapsibleCard>

            {/* Deposits list */}
            <CollapsibleCard
              title="Gisements"
              icon={<MapPin className="h-3.5 w-3.5 text-primary" />}
              badge={filteredDeposits.length}
              open={resultsOpen}
              onToggle={() => setResultsOpen(v => !v)}
            >
              <div className="space-y-1 max-h-56 overflow-y-auto pr-0.5">
                {filteredDeposits.map(d => (
                  <button
                    key={d.id}
                    className={`w-full text-left p-2 rounded-lg border transition-all text-xs group ${
                      highlightDepositId === d.id
                        ? 'border-primary bg-primary/8 shadow-sm'
                        : 'border-border/30 hover:bg-muted/40 hover:border-border/60'
                    }`}
                    onClick={() => setHighlightDepositId(d.id === highlightDepositId ? null : d.id)}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0 ring-1 ring-black/10"
                        style={{ background: substanceColor(d.substance) }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate leading-none text-foreground">{d.name}</p>
                        <p className="text-muted-foreground truncate text-[10px] mt-0.5">
                          {[d.company !== 'N/A' && d.company, d.province !== 'N/A' && d.province].filter(Boolean).join(' · ') || '—'}
                        </p>
                      </div>
                      <div className="flex-shrink-0 flex flex-col items-end gap-0.5">
                        <StatusDot status={d.status} />
                        <span className="text-[9px] text-muted-foreground font-medium"
                          style={{ color: substanceColor(d.substance) }}>
                          {d.substance}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
                {filteredDeposits.length === 0 && (
                  <div className="text-center py-6 text-xs text-muted-foreground">
                    <MapPin className="h-8 w-8 mx-auto mb-2 opacity-20" />
                    Aucun gisement trouvé
                  </div>
                )}
              </div>
            </CollapsibleCard>

            {/* Legend */}
            <CollapsibleCard
              title="Légende"
              icon={<Layers className="h-3.5 w-3.5 text-primary" />}
              open={legendOpen}
              onToggle={() => setLegendOpen(v => !v)}
            >
              {/* Substances */}
              <LegendSection title="Substances minérales">
                {SUBSTANCE_PALETTE.map(({ color, label, emoji }) => (
                  <LegendRow key={label}>
                    <LegendPoint color={color} />
                    <span className="text-[11px] text-foreground/80">{emoji} {label}</span>
                  </LegendRow>
                ))}
              </LegendSection>

              {/* Infrastructures */}
              <LegendSection title="Infrastructures">
                {[
                  { icon: '⚓', label: 'Port minéralier',    color: '#0D9488' },
                  { icon: '🚂', label: 'Chemin de fer',      color: '#1E40AF' },
                  { icon: '⛽', label: 'Pipeline',           color: '#3B82F6' },
                  { icon: '🛣️', label: 'Route nationale',    color: '#64748B' },
                ].map(({ icon, label, color }) => (
                  <LegendRow key={label}>
                    <LegendPoint color={color} />
                    <span className="text-[11px] text-foreground/80">{icon} {label}</span>
                  </LegendRow>
                ))}
              </LegendSection>

              {/* Lines */}
              <LegendSection title="Tracés">
                <LegendRow>
                  <span className="w-6 h-0.5 rounded flex-shrink-0" style={{ background: '#3B82F6', borderTop: '2px dashed #3B82F6' }} />
                  <span className="text-[11px] text-foreground/80">🚂 Transgabonais</span>
                </LegendRow>
                <LegendRow>
                  <span className="w-6 h-0.5 flex-shrink-0 rounded" style={{ background: '#94A3B8', height: 3 }} />
                  <span className="text-[11px] text-foreground/80">🛣 Routes nationales</span>
                </LegendRow>
                <LegendRow>
                  <span className="w-6 flex-shrink-0 rounded" style={{ borderTop: '2px dashed #F59E0B', display: 'block' }} />
                  <span className="text-[11px] text-foreground/80">🌍 Frontière Gabon</span>
                </LegendRow>
              </LegendSection>

              {/* Zones */}
              <LegendSection title="Zones minières">
                <LegendRow>
                  <span className="w-6 h-4 rounded flex-shrink-0 ring-1 ring-inset ring-amber-500/40"
                    style={{ background: 'rgba(194,119,10,0.2)' }} />
                  <span className="text-[11px] text-foreground/80">🟤 Manganèse (Haut-Ogooué)</span>
                </LegendRow>
                <LegendRow>
                  <span className="w-6 h-4 rounded flex-shrink-0 ring-1 ring-inset ring-red-400/40"
                    style={{ background: 'rgba(239,68,68,0.18)' }} />
                  <span className="text-[11px] text-foreground/80">🔴 Fer (Belinga / Ivindo)</span>
                </LegendRow>
              </LegendSection>

              {/* Permis & Indices */}
              <LegendSection title="Permis & Indices">
                <LegendRow>
                  <span className="w-6 h-4 rounded flex-shrink-0 ring-1 ring-inset ring-amber-600/40"
                    style={{ background: 'rgba(217,119,6,0.18)' }} />
                  <span className="text-[11px] text-foreground/80">📋 Permis 1</span>
                  {permis1Count !== null && (
                    <span className="ml-auto text-[10px] text-muted-foreground font-mono">{permis1Count}</span>
                  )}
                </LegendRow>
                <LegendRow>
                  <span className="w-6 h-4 rounded flex-shrink-0 ring-1 ring-inset ring-blue-400/40"
                    style={{ background: 'rgba(59,130,246,0.15)' }} />
                  <span className="text-[11px] text-foreground/80">📋 Permis 2</span>
                  {permis2Count !== null && (
                    <span className="ml-auto text-[10px] text-muted-foreground font-mono">{permis2Count}</span>
                  )}
                </LegendRow>
                <LegendRow>
                  <span className="w-6 h-4 rounded flex-shrink-0 ring-1 ring-inset ring-purple-400/40"
                    style={{ background: 'rgba(168,85,247,0.14)' }} />
                  <span className="text-[11px] text-foreground/80">🔮 Indices miniers</span>
                  {indicesMinierCount !== null && (
                    <span className="ml-auto text-[10px] text-muted-foreground font-mono">{indicesMinierCount}</span>
                  )}
                </LegendRow>
              </LegendSection>

              {/* Status */}
              <LegendSection title="Statuts">
                {[
                  { color: '#22C55E', label: 'Actif / Opérationnel' },
                  { color: '#F59E0B', label: 'Exploration' },
                  { color: '#EF4444', label: 'Fermé / Suspendu' },
                  { color: '#60A5FA', label: 'Planifié' },
                ].map(({ color, label }) => (
                  <LegendRow key={label}>
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color }} />
                    <span className="text-[11px] text-foreground/80">{label}</span>
                  </LegendRow>
                ))}
              </LegendSection>
            </CollapsibleCard>

          </motion.aside>

          {/* ── Map ── */}
          <motion.div
            className="h-[520px] sm:h-[620px] lg:h-[860px] order-1 lg:order-2 relative"
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.15 }}
          >
            <div className="absolute inset-0 rounded-2xl overflow-hidden border border-border/40 shadow-2xl shadow-black/10">
              <MiningMap
                mapType={mapType}
                deposits={filteredDeposits}
                infrastructure={infrastructure}
                activeLayers={activeLayers}
                loading={isDepositsLoading || isInfraLoading}
                highlightDepositId={highlightDepositId}
                permis1GeoJSON={permis1GeoJSON}
                permis2GeoJSON={permis2GeoJSON}
                indicesMinierGeoJSON={indicesMinierGeoJSON}
              />
            </div>
            <MapLegendOverlay activeLayers={activeLayers} onToggle={toggleLayer} />
          </motion.div>
        </div>
      </div>

      <ODGBot />
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SideCard({
  title, icon, action, children,
}: {
  title: string;
  icon: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-card border border-border/50 rounded-xl shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/40 bg-muted/20">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          {icon}
          {title}
        </div>
        {action}
      </div>
      <div className="p-3 space-y-2">{children}</div>
    </div>
  );
}

function CollapsibleCard({
  title, icon, badge, open, onToggle, children,
}: {
  title: string;
  icon: React.ReactNode;
  badge?: number;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-card border border-border/50 rounded-xl shadow-sm overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-3 py-2.5 border-b border-border/40 bg-muted/20 hover:bg-muted/40 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          {icon}
          {title}
          {badge !== undefined && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-primary/15 text-primary">
              {badge}
            </span>
          )}
        </div>
        {open
          ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
          : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        }
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="p-3 space-y-2">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LegendSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 mt-1">{title}</p>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function LegendRow({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-2">{children}</div>;
}

function LegendPoint({ color }: { color: string }) {
  return (
    <span
      className="w-3 h-3 rounded-full flex-shrink-0 ring-1 ring-black/10"
      style={{ background: color }}
    />
  );
}

function LayerDot({ color, size = 8 }: { color: string; size?: number }) {
  return (
    <span
      className="rounded-full flex-shrink-0"
      style={{ background: color, width: size, height: size }}
    />
  );
}

function StatusDot({ status }: { status: string }) {
  const colors: Record<string, string> = {
    active: '#22C55E', exploration: '#F59E0B', closed: '#EF4444',
  };
  return (
    <span
      className="w-1.5 h-1.5 rounded-full"
      style={{ background: colors[status] ?? '#94A3B8' }}
    />
  );
}

function MapLegendOverlay({
  activeLayers,
  onToggle,
}: {
  activeLayers: string[];
  onToggle: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="absolute bottom-14 right-2 z-10 flex flex-col items-end gap-1.5 pointer-events-none">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="bg-background/96 backdrop-blur-md border border-border/60 rounded-xl shadow-2xl overflow-y-auto max-h-[400px] w-52 p-3 space-y-3 pointer-events-auto"
          >
            <p className="text-[11px] font-bold text-foreground/80 uppercase tracking-wider pb-1.5 border-b border-border/40">
              Légende de la carte
            </p>

            {/* Substances */}
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                Substances minérales
              </p>
              <div className="space-y-1">
                {SUBSTANCE_PALETTE.map(({ color, label }) => (
                  <div key={label} className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 ring-1 ring-black/10"
                      style={{ background: color }} />
                    <span className="text-[11px] text-foreground/80">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Couches toggleables */}
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                Couches actives
              </p>
              <div className="space-y-0.5">
                {LAYER_DEFS.map(({ id, label, color, icon: Icon }) => {
                  const active = activeLayers.includes(id);
                  return (
                    <button
                      key={id}
                      onClick={() => onToggle(id)}
                      title={active ? `Masquer ${label}` : `Afficher ${label}`}
                      className={`w-full flex items-center gap-1.5 px-1.5 py-1 rounded-md transition-all text-left ${
                        active ? 'opacity-100 hover:bg-muted/40' : 'opacity-35 hover:opacity-60 hover:bg-muted/30'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 ring-1 ring-black/10"
                        style={{ background: color }} />
                      <Icon className="w-3 h-3 flex-shrink-0 opacity-70" style={{ color }} />
                      <span className="text-[11px] text-foreground/80 truncate flex-1">{label}</span>
                      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${active ? 'bg-green-500' : 'bg-muted-foreground/30'}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Statuts */}
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                Statuts
              </p>
              <div className="space-y-1">
                {[
                  { color: '#22C55E', label: 'Actif / Opérationnel' },
                  { color: '#F59E0B', label: 'Exploration' },
                  { color: '#EF4444', label: 'Fermé / Suspendu' },
                  { color: '#60A5FA', label: 'Planifié' },
                ].map(({ color, label }) => (
                  <div key={label} className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color }} />
                    <span className="text-[11px] text-foreground/80">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background/92 backdrop-blur-sm border border-border/60 shadow-lg text-xs font-semibold text-foreground hover:bg-background active:scale-95 transition-all pointer-events-auto"
      >
        <Layers className="h-3 w-3" />
        Légende
        {open
          ? <ChevronDown className="h-3 w-3" />
          : <ChevronUp className="h-3 w-3" />
        }
      </button>
    </div>
  );
}
