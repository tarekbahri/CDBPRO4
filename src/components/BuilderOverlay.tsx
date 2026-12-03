import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Anchor,
  Aperture,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Box,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Circle,
  CloudFog,
  Columns3,
  Copy,
  CornerUpRight,
  Cpu,
  Crosshair,
  Disc3,
  Eraser,
  Film,
  Flame,
  FolderOpen,
  Hexagon,
  Landmark,
  Layers,
  LayoutGrid,
  Lightbulb,
  Magnet,
  Minus,
  Monitor,
  Plus,
  Radio,
  Redo2,
  RotateCw,
  Save,
  ScanLine,
  Search,
  Shield,
  Sliders,
  Snowflake,
  Sparkles,
  Speaker,
  Sun,
  Tent,
  Trash2,
  Triangle,
  Type,
  Undo2,
  Upload,
  Users,
  Volume2,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import {
  CATALOG_ITEMS,
  TRUSS_SUBMENU_ITEMS,
  getPitchFlipAngles,
  isControlSystemType,
  isCrowdOrBarrierType,
  isHybridStrobeType,
  isKineticSystemType,
  isPixelBarType,
  isProLaserType,
  isTrussType,
  type BlockType,
  type BuilderCategory,
  type LedMediaState,
  type LedWallConfig,
  type PitchFlipMode,
  type StageBlockConfig,
  type StageHeightScale,
  type StageShape,
  type StageWidthScale,
  type TrussConfig,
  type TrussSpanLength,
} from '../types/stage';

interface BuilderOverlayProps {
  selectedBlockType: BlockType;
  stageConfig: StageBlockConfig;
  ledConfig: LedWallConfig;
  trussConfig: TrussConfig;
  workLightEnabled: boolean;
  smartSnapEnabled: boolean;
  masterPower: boolean;
  ledMediaState: LedMediaState;
  buildRotY: number;
  buildPitchFlip: PitchFlipMode;
  eraserMode: boolean;
  selectMode: boolean;
  selectedCount: number;
  blockCount: number;
  crowdCount: number;
  canUndo: boolean;
  canRedo: boolean;
  statusMessage: string | null;
  onSelectBlockType: (type: BlockType) => void;
  onChangeStageConfig: (patch: Partial<StageBlockConfig>) => void;
  onChangeLedConfig: (patch: Partial<LedWallConfig>) => void;
  onChangeTrussConfig: (patch: Partial<TrussConfig>) => void;
  onToggleWorkLight: () => void;
  onToggleSmartSnap: () => void;
  onUploadLedMedia: (file: File) => void;
  onRotate45: () => void;
  onCyclePitchFlip: () => void;
  onFillArenaCrowd: () => void;
  onClearCrowd: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleEraser: () => void;
  onToggleSelectMode: () => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onNudgeGroup: (dx: number, dy: number, dz: number) => void;
  onRotateGroup90: () => void;
  onDuplicateGroup: () => void;
  onDeleteSelected: () => void;
  onClearAll: () => void;
  onSaveStage: () => void;
  onLoadStage: () => void;
  onOpenStageSets: () => void;
  cameraBarNode?: React.ReactNode;
}

const CATEGORIES: Array<'All' | BuilderCategory> = [
  'All',
  'Stage & LED',
  'Rigging',
  'Pro Audio',
  'Pro Lasers',
  'Lighting & FX',
  'Control Hubs',
  'Crowd & Barriers',
];

const STAGE_SHAPES: Array<{ id: StageShape; label: string }> = [
  { id: 'cube', label: 'Cube' },
  { id: 'wedge', label: 'Wedge' },
  { id: 'ramp', label: 'Ramp' },
  { id: 'cylinder', label: 'Cyl' },
  { id: 'triangle', label: 'Tri' },
];

const TRUSS_SHORT_LABELS: Record<string, string> = {
  truss_vertical: 'Tower',
  truss_horizontal: 'Span',
  truss_corner: 'Cube',
  truss_arch: 'Arch',
  truss_gable: 'Gable',
  truss_flybar: 'Flybar',
};

const WIDTH_SCALES: StageWidthScale[] = [1, 2, 4];
const HEIGHT_SCALES: StageHeightScale[] = [0.5, 1, 2];
const TRUSS_SPAN_LENGTHS: TrussSpanLength[] = [1, 2, 4];

function getStageShapeIcon(shape: StageShape) {
  switch (shape) {
    case 'cube':
      return <Box className="w-3.5 h-3.5" />;
    case 'wedge':
      return <Waves className="w-3.5 h-3.5" />;
    case 'ramp':
      return <Layers className="w-3.5 h-3.5" />;
    case 'cylinder':
      return <Circle className="w-3.5 h-3.5" />;
    case 'triangle':
      return <Triangle className="w-3.5 h-3.5" />;
  }
}

function getBlockIcon(type: BlockType) {
  switch (type) {
    case 'stage_block':
      return <Box className="w-3.5 h-3.5 text-slate-300" />;
    case 'led_wall':
      return <Monitor className="w-3.5 h-3.5 text-indigo-400" />;
    case 'truss_vertical':
      return <Columns3 className="w-3.5 h-3.5 text-slate-100" />;
    case 'truss_horizontal':
      return <Minus className="w-3.5 h-3.5 text-slate-100" />;
    case 'truss_corner':
      return <Box className="w-3.5 h-3.5 text-slate-100" />;
    case 'truss_arch':
      return <Aperture className="w-3.5 h-3.5 text-slate-100" />;
    case 'truss_gable':
      return <Tent className="w-3.5 h-3.5 text-slate-100" />;
    case 'truss_flybar':
      return <CornerUpRight className="w-3.5 h-3.5 text-slate-100" />;
    case 'chain_hoist':
      return <Anchor className="w-3.5 h-3.5 text-slate-300" />;
    case 'stage_roof':
      return <Tent className="w-3.5 h-3.5 text-slate-200" />;
    case 'line_array':
      return <Radio className="w-3.5 h-3.5 text-emerald-300" />;
    case 'subwoofer':
      return <Speaker className="w-3.5 h-3.5 text-emerald-400" />;
    case 'monitor_wedge':
      return <Volume2 className="w-3.5 h-3.5 text-teal-300" />;
    case 'dj_deck':
      return <Disc3 className="w-3.5 h-3.5 text-purple-400" />;
    case 'ivl_photon':
      return <Hexagon className="w-3.5 h-3.5 text-cyan-300" />;
    case 'kvant_architect':
    case 'kvant_architect_100':
      return <Zap className="w-3.5 h-3.5 text-sky-400" />;
    case 'kvant_spectrum':
      return <Sparkles className="w-3.5 h-3.5 text-cyan-400" />;
    case 'tarm_20':
    case 'las_blitz':
      return <Box className="w-3.5 h-3.5 text-emerald-300" />;
    case 'kvant_logolas':
      return <Type className="w-3.5 h-3.5 text-amber-300" />;
    case 'pl_10000':
    case 'pl_20000':
    case 'pl_30000':
      return <Waves className="w-3.5 h-3.5 text-teal-300" />;
    case 'skywriter_m20':
      return <ScanLine className="w-3.5 h-3.5 text-indigo-300" />;
    case 'beambar_10r':
      return <Columns3 className="w-3.5 h-3.5 text-rose-400" />;
    case 'scorpion_dual':
      return <Aperture className="w-3.5 h-3.5 text-fuchsia-400" />;
    case 'ds_1000rgb':
      return <Activity className="w-3.5 h-3.5 text-lime-300" />;
    case 'beam_mover':
      return <Crosshair className="w-3.5 h-3.5 text-amber-400" />;
    case 'wash_mover':
      return <Lightbulb className="w-3.5 h-3.5 text-sky-300" />;
    case 'blinder':
      return <Sun className="w-3.5 h-3.5 text-orange-300" />;
    case 'cryo_jet':
      return <Snowflake className="w-3.5 h-3.5 text-cyan-200" />;
    case 'spark_fountain':
      return <Flame className="w-3.5 h-3.5 text-amber-300" />;
    case 'flame_jet':
      return <Flame className="w-3.5 h-3.5 text-orange-500" />;
    case 'flame_cannon':
      return <Flame className="w-3.5 h-3.5 text-red-400" />;
    case 'haze_machine':
      return <CloudFog className="w-3.5 h-3.5 text-slate-200" />;
    case 'mojo_barrier':
      return <Shield className="w-3.5 h-3.5 text-slate-200" />;
    case 'crowd_small':
      return <Users className="w-3.5 h-3.5 text-sky-300" />;
    case 'crowd_row':
      return <Users className="w-3.5 h-3.5 text-cyan-300" />;
    case 'crowd_large':
      return <LayoutGrid className="w-3.5 h-3.5 text-indigo-300" />;
    case 'foh_booth':
      return <Tent className="w-3.5 h-3.5 text-amber-300" />;
    default:
      if (isProLaserType(type)) {
        if (type.startsWith('lightwave_')) return <Sparkles className="w-3.5 h-3.5 text-amber-300" />;
        if (type.startsWith('rti_')) return <Zap className="w-3.5 h-3.5 text-rose-400" />;
        if (type.startsWith('las_')) return <Aperture className="w-3.5 h-3.5 text-slate-100" />;
        if (type.startsWith('tarm_')) return <Sparkles className="w-3.5 h-3.5 text-emerald-300" />;
        return <Sparkles className="w-3.5 h-3.5 text-cyan-300" />;
      }
      if (isPixelBarType(type)) {
        return <Columns3 className="w-3.5 h-3.5 text-fuchsia-300" />;
      }
      if (isHybridStrobeType(type)) {
        return <Zap className="w-3.5 h-3.5 text-amber-300" />;
      }
      if (isKineticSystemType(type)) {
        return type === 'kinetic_winch' ? (
          <Anchor className="w-3.5 h-3.5 text-sky-300" />
        ) : (
          <Cpu className="w-3.5 h-3.5 text-emerald-300" />
        );
      }
      if (isControlSystemType(type)) {
        return <Sliders className="w-3.5 h-3.5 text-violet-300" />;
      }
      return <Box className="w-3.5 h-3.5 text-slate-300" />;
  }
}

interface HoldNudgeBtnProps {
  onStep: () => void;
  title: string;
  className?: string;
  children: React.ReactNode;
}

const HoldNudgeBtn: React.FC<HoldNudgeBtnProps> = ({ onStep, title, className = '', children }) => {
  const stepRef = useRef(onStep);
  stepRef.current = onStep;
  const delayTimerRef = useRef<number | null>(null);
  const repeatTimerRef = useRef<number | null>(null);

  const stopHold = () => {
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    if (repeatTimerRef.current !== null) {
      window.clearInterval(repeatTimerRef.current);
      repeatTimerRef.current = null;
    }
  };

  useEffect(() => stopHold, []);

  const startHold = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    stopHold();
    stepRef.current();
    delayTimerRef.current = window.setTimeout(() => {
      repeatTimerRef.current = window.setInterval(() => {
        stepRef.current();
      }, 95);
    }, 300);
  };

  return (
    <button
      type="button"
      title={title}
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerCancel={stopHold}
      onPointerLeave={stopHold}
      onContextMenu={(e) => e.preventDefault()}
      className={`touch-none select-none cursor-pointer transition-colors ${className}`}
    >
      {children}
    </button>
  );
};

export const BuilderOverlay: React.FC<BuilderOverlayProps> = ({
  selectedBlockType,
  stageConfig,
  ledConfig,
  trussConfig,
  workLightEnabled,
  smartSnapEnabled,
  masterPower,
  ledMediaState,
  buildRotY,
  buildPitchFlip,
  eraserMode,
  selectMode,
  selectedCount,
  blockCount,
  crowdCount,
  canUndo,
  canRedo,
  statusMessage,
  onSelectBlockType,
  onChangeStageConfig,
  onChangeLedConfig,
  onChangeTrussConfig,
  onToggleWorkLight,
  onToggleSmartSnap,
  onUploadLedMedia,
  onRotate45,
  onCyclePitchFlip,
  onFillArenaCrowd,
  onClearCrowd,
  onUndo,
  onRedo,
  onToggleEraser,
  onToggleSelectMode,
  onSelectAll,
  onDeselectAll,
  onNudgeGroup,
  onRotateGroup90,
  onDuplicateGroup,
  onDeleteSelected,
  onClearAll,
  onSaveStage,
  onLoadStage,
  onOpenStageSets,
  cameraBarNode,
}) => {
  const [activeCategory, setActiveCategory] = useState<'All' | BuilderCategory>('All');
  const [activeSubGroup, setActiveSubGroup] = useState<string>('All');
  const [libraryExpanded, setLibraryExpanded] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const deg = Math.round(((buildRotY * 180) / Math.PI) % 360);
  const pitchMeta = getPitchFlipAngles(buildPitchFlip);

  const subGroupsForCategory = React.useMemo(() => {
    if (activeCategory === 'All') return [];
    const seen = new Set<string>();
    for (const item of CATALOG_ITEMS) {
      if (item.category === activeCategory && item.subGroup) {
        seen.add(item.subGroup);
      }
    }
    return seen.size > 0 ? ['All', ...Array.from(seen)] : [];
  }, [activeCategory]);

  const visibleItems = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (activeSubGroup !== 'All' && item.subGroup !== activeSubGroup) return false;
      if (q) {
        const hay = `${item.label} ${item.shortLabel} ${item.subGroup ?? ''} ${item.badge ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeCategory, activeSubGroup, searchQuery]);

  const crowdBarrierItems = CATALOG_ITEMS.filter(
    (item) => item.category === 'Crowd & Barriers'
  );

  const showCrowdSub =
    activeCategory === 'Crowd & Barriers' || isCrowdOrBarrierType(selectedBlockType);
  const showTrussSub =
    isTrussType(selectedBlockType) && activeCategory !== 'Crowd & Barriers';
  const showStageSub =
    selectedBlockType === 'stage_block' && activeCategory !== 'Crowd & Barriers';
  const showLedSub =
    selectedBlockType === 'led_wall' && activeCategory !== 'Crowd & Barriers';

  const showLeftRail =
    !eraserMode &&
    !selectMode &&
    (showTrussSub || showStageSub || showLedSub || showCrowdSub);

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadLedMedia(file);
    e.target.value = '';
  };

  return (
    <>
      <input
        ref={mediaInputRef}
        type="file"
        accept="video/*,image/*"
        onChange={handleMediaChange}
        className="hidden"
      />

      {/* Responsive Full-Viewport Builder HUD Shell (Flexbox bounded inside <main>, zero page scroll) */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-1.5 sm:p-2 gap-1 overflow-hidden safe-area-x">
        {/* TOP SECTION: Scrollable Builder Action Bar + Camera Bar + Status Pill */}
        <div className="flex flex-col gap-1 min-w-0 shrink-0">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-1 min-w-0">
            <div
              aria-label="Builder Action Bar"
              className="pointer-events-auto flex flex-nowrap items-center gap-0.5 p-0.5 rounded-lg bg-black/70 backdrop-blur-md border border-white/15 shadow-xl max-w-full overflow-x-auto whitespace-nowrap no-scrollbar h-8 shrink-0"
            >
              <button
                type="button"
                onClick={onOpenStageSets}
                className="flex items-center gap-1 px-2 h-7 rounded-md bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-[11px] font-bold text-cyan-100 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                title="Load 4 Pro Pre-Built Concert Stage Templates or Empty Arena"
              >
                <Landmark className="w-3 h-3 text-cyan-300 shrink-0" />
                <span>Stage Sets</span>
              </button>

              <button
                type="button"
                onClick={onRotate45}
                className="flex items-center gap-1 px-2 h-7 rounded-md bg-white/8 hover:bg-cyan-500/25 border border-white/10 text-[11px] font-semibold text-slate-100 cursor-pointer whitespace-nowrap shrink-0"
                title="Rotate placement horizontally in 45° steps (0°, 45°, 90°, 135°, 180°...)"
              >
                <RotateCw className="w-3 h-3 text-cyan-400 shrink-0" />
                <span>Yaw</span>
                <span className="font-mono-tabular text-cyan-300">{deg}°</span>
              </button>

              <button
                type="button"
                onClick={onCyclePitchFlip}
                className={`flex items-center gap-1 px-2 h-7 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  buildPitchFlip !== 'upright'
                    ? 'bg-fuchsia-500/25 border-fuchsia-400/60 text-fuchsia-100'
                    : 'bg-white/8 hover:bg-fuchsia-500/20 border-white/10 text-slate-100'
                }`}
                title={pitchMeta.title}
              >
                <ArrowUpDown className="w-3 h-3 text-fuchsia-300 shrink-0" />
                <span>Pitch/Flip</span>
                <span className="font-mono-tabular text-fuchsia-200">{pitchMeta.shortLabel}</span>
              </button>

              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                className="flex items-center gap-1 px-1.5 h-7 rounded-md bg-white/8 hover:bg-white/18 disabled:opacity-35 border border-white/10 text-[11px] font-semibold text-slate-100 cursor-pointer whitespace-nowrap shrink-0"
                title="Undo (Ctrl+Z)"
              >
                <Undo2 className="w-3 h-3 text-sky-300 shrink-0" />
                <span>Undo</span>
              </button>

              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                className="flex items-center gap-1 px-1.5 h-7 rounded-md bg-white/8 hover:bg-white/18 disabled:opacity-35 border border-white/10 text-[11px] font-semibold text-slate-100 cursor-pointer whitespace-nowrap shrink-0"
                title="Redo (Ctrl+Y)"
              >
                <Redo2 className="w-3 h-3 text-sky-300 shrink-0" />
                <span>Redo</span>
              </button>

              <button
                type="button"
                onClick={onToggleEraser}
                className={`flex items-center gap-1 px-2 h-7 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  eraserMode
                    ? 'bg-rose-600/90 border-rose-400 text-white'
                    : 'bg-white/8 border-white/10 text-slate-200 hover:bg-rose-500/20'
                }`}
                title="Tap placed blocks to delete"
              >
                <Eraser className="w-3 h-3 shrink-0" />
                <span>{eraserMode ? 'Erasing' : 'Erase'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleSelectMode}
                className={`flex items-center gap-1 px-2 h-7 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  selectMode
                    ? 'bg-cyan-500/90 border-cyan-300 text-slate-950 shadow-sm'
                    : 'bg-white/8 border-white/10 text-slate-200 hover:bg-cyan-500/20'
                }`}
                title="Multi-Select Mode: tap placed objects to select and move as a group"
              >
                <CheckSquare className="w-3 h-3 shrink-0" />
                <span>{selectMode ? 'Selecting' : 'Select'}</span>
              </button>

              <button
                type="button"
                onClick={onClearAll}
                disabled={blockCount === 0}
                className="flex items-center gap-1 px-1.5 h-7 rounded-md bg-white/8 hover:bg-rose-500/25 disabled:opacity-35 border border-white/10 text-[11px] font-medium text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
                title="Clear all blocks"
              >
                <Trash2 className="w-3 h-3 text-rose-400 shrink-0" />
                <span className="hidden xl:inline">Clear</span>
              </button>

              <div className="w-px h-4 bg-white/15 mx-0.5 shrink-0" />

              <button
                type="button"
                onClick={onSaveStage}
                className="flex items-center gap-1 px-1.5 h-7 rounded-md bg-white/8 hover:bg-emerald-500/25 border border-white/10 text-[11px] font-medium text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
                title="Save stage layout"
              >
                <Save className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="hidden xl:inline">Save</span>
              </button>

              <button
                type="button"
                onClick={onLoadStage}
                className="flex items-center gap-1 px-1.5 h-7 rounded-md bg-white/8 hover:bg-amber-500/25 border border-white/10 text-[11px] font-medium text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
                title="Load saved stage or pro stage templates"
              >
                <FolderOpen className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="hidden xl:inline">Load</span>
              </button>

              <div className="w-px h-4 bg-white/15 mx-0.5 shrink-0" />

              <button
                type="button"
                onClick={onToggleWorkLight}
                className={`flex items-center gap-1 px-1.5 h-7 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  masterPower
                    ? 'bg-white/5 border-white/10 text-slate-400'
                    : workLightEnabled
                    ? 'bg-amber-400/20 border-amber-300/60 text-amber-200'
                    : 'bg-white/8 border-white/10 text-slate-300 hover:bg-white/15'
                }`}
                title="Toggle Builder Work-Light (auto-off when POWER ON or in Console)"
              >
                <Lightbulb
                  className={`w-3 h-3 shrink-0 ${
                    workLightEnabled && !masterPower ? 'text-amber-300' : 'text-slate-400'
                  }`}
                />
                <span className="hidden md:inline">
                  {masterPower ? 'Show Dark' : workLightEnabled ? 'Work Light' : 'Dark'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleSmartSnap}
                className={`flex items-center gap-1 px-2 h-7 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  smartSnapEnabled
                    ? 'bg-emerald-500/25 border-emerald-400/70 text-emerald-200'
                    : 'bg-white/8 border-white/10 text-slate-300 hover:bg-white/15'
                }`}
                title="Magnetic End-Point Snap for Trusses (ON by default)"
              >
                <Magnet
                  className={`w-3 h-3 shrink-0 ${
                    smartSnapEnabled ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                />
                <span>Snap: {smartSnapEnabled ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            {cameraBarNode && (
              <div className="pointer-events-auto max-w-full shrink-0">{cameraBarNode}</div>
            )}
          </div>

          {/* Slim Floating Status & Select Helper Strip (in normal flow, zero overlap) */}
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {selectMode && (
              <div className="pointer-events-auto flex items-center gap-1 p-0.5 rounded-md bg-black/70 backdrop-blur-md border border-cyan-400/35 shadow-xl">
                <button
                  type="button"
                  onClick={onSelectAll}
                  disabled={blockCount === 0}
                  className="px-2 py-0.5 rounded bg-cyan-500/25 hover:bg-cyan-500/40 disabled:opacity-35 border border-cyan-300/40 text-[10px] font-semibold text-cyan-100 cursor-pointer whitespace-nowrap"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={onDeselectAll}
                  disabled={selectedCount === 0}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 disabled:opacity-35 border border-white/15 text-[10px] font-semibold text-slate-200 cursor-pointer whitespace-nowrap"
                >
                  Deselect
                </button>
              </div>
            )}

            <div className="px-2 py-0.5 rounded-md bg-black/55 backdrop-blur-md border border-white/10 text-[10px] text-slate-300 font-mono-tabular whitespace-nowrap">
              {statusMessage
                ? statusMessage
                : eraserMode
                ? 'Tap block to erase'
                : selectMode
                ? `${selectedCount} selected · Tap objects`
                : `${blockCount} items · Tap to place`}
            </div>
          </div>
        </div>

        {/* MIDDLE SECTION: Compact Left Rail + Unobstructed 3D Canvas Center + Optional Right Move Pad */}
        <div className="flex-1 min-h-0 flex items-center justify-between gap-1.5 overflow-hidden">
          {showLeftRail ? (
            <aside
              aria-label="Fixture Sub-Options"
              className="pointer-events-auto w-12 sm:w-16 max-h-full overflow-y-auto bg-black/70 backdrop-blur-md border border-white/15 rounded-xl p-1 flex flex-col items-stretch gap-0.5 shadow-2xl no-scrollbar shrink-0"
            >
          {/* Truss Sub-Options */}
          {showTrussSub && (
            <>
              <div className="text-[9px] font-bold tracking-wider uppercase text-cyan-300/90 text-center py-0.5">
                Truss
              </div>
              {TRUSS_SUBMENU_ITEMS.map((opt) => {
                const active = selectedBlockType === opt.type;
                return (
                  <button
                    key={opt.type}
                    type="button"
                    onClick={() => {
                      onChangeTrussConfig({ subType: opt.type });
                      onSelectBlockType(opt.type);
                    }}
                    title={opt.description}
                    className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg border text-center cursor-pointer transition-colors ${
                      active
                        ? 'bg-cyan-500/30 border-cyan-300 text-white'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/12 hover:text-white'
                    }`}
                  >
                    {getBlockIcon(opt.type)}
                    <span className="text-[9px] font-semibold leading-tight">
                      {TRUSS_SHORT_LABELS[opt.type] ?? opt.shortLabel}
                    </span>
                  </button>
                );
              })}

              {selectedBlockType === 'truss_horizontal' && (
                <>
                  <div className="h-px bg-white/15 my-0.5" />
                  <div className="text-[8px] font-bold uppercase text-slate-400 text-center">
                    Span
                  </div>
                  <div className="grid grid-cols-3 gap-0.5">
                    {TRUSS_SPAN_LENGTHS.map((len) => (
                      <button
                        key={len}
                        type="button"
                        onClick={() => onChangeTrussConfig({ spanLength: len })}
                        className={`py-1 rounded text-[9px] font-mono-tabular font-bold border cursor-pointer ${
                          trussConfig.spanLength === len
                            ? 'bg-amber-400 border-amber-200 text-slate-950'
                            : 'bg-white/6 border-white/10 text-slate-200 hover:bg-white/12'
                        }`}
                      >
                        {len}x
                      </button>
                    ))}
                  </div>
                </>
              )}

              {selectedBlockType === 'truss_gable' && (
                <>
                  <div className="h-px bg-white/15 my-0.5" />
                  <button
                    type="button"
                    onClick={() => onChangeTrussConfig({ whiteCanopy: !trussConfig.whiteCanopy })}
                    className={`py-1.5 px-1 rounded-lg text-[9px] font-bold border cursor-pointer text-center leading-tight ${
                      trussConfig.whiteCanopy
                        ? 'bg-slate-100 border-white text-slate-950'
                        : 'bg-white/6 border-white/15 text-slate-300 hover:bg-white/12'
                    }`}
                  >
                    Canopy
                    <br />
                    {trussConfig.whiteCanopy ? 'ON' : 'OFF'}
                  </button>
                </>
              )}
            </>
          )}

          {/* Stage Block Shapes & Scales */}
          {showStageSub && (
            <>
              <div className="text-[8.5px] sm:text-[9px] font-bold tracking-wider uppercase text-cyan-300/90 text-center py-0.5">
                Shape
              </div>
              {STAGE_SHAPES.map((s) => {
                const active = stageConfig.shape === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onChangeStageConfig({ shape: s.id })}
                    className={`flex flex-col items-center justify-center gap-0.5 py-1 sm:py-1.5 px-0.5 sm:px-1 rounded-lg border cursor-pointer transition-colors ${
                      active
                        ? 'bg-cyan-500 border-cyan-300 text-slate-950 font-bold'
                        : 'bg-white/6 border-white/10 text-slate-200 hover:bg-white/12'
                    }`}
                  >
                    {getStageShapeIcon(s.id)}
                    <span className="text-[8px] sm:text-[9px] leading-tight">{s.label}</span>
                  </button>
                );
              })}

              <div className="h-px bg-white/15 my-0.5" />
              <div className="text-[7.5px] sm:text-[8px] font-bold uppercase text-slate-400 text-center">
                Width
              </div>
              <div className="grid grid-cols-3 gap-0.5">
                {WIDTH_SCALES.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => onChangeStageConfig({ scaleW: w })}
                    className={`py-0.5 sm:py-1 rounded text-[7.5px] sm:text-[9px] font-mono-tabular font-bold border cursor-pointer leading-none ${
                      stageConfig.scaleW === w
                        ? 'bg-amber-400 border-amber-200 text-slate-950'
                        : 'bg-white/6 border-white/10 text-slate-200'
                    }`}
                  >
                    {w}x
                  </button>
                ))}
              </div>

              <div className="text-[7.5px] sm:text-[8px] font-bold uppercase text-slate-400 text-center mt-0.5">
                Height
              </div>
              <div className="grid grid-cols-3 gap-0.5">
                {HEIGHT_SCALES.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => onChangeStageConfig({ scaleH: h })}
                    className={`py-0.5 sm:py-1 rounded text-[7.5px] sm:text-[9px] font-mono-tabular font-bold border cursor-pointer leading-none ${
                      stageConfig.scaleH === h
                        ? 'bg-amber-400 border-amber-200 text-slate-950'
                        : 'bg-white/6 border-white/10 text-slate-200'
                    }`}
                  >
                    {h === 0.5 ? '.5' : `${h}x`}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* LED Wall Compact Size & Media Controls */}
          {showLedSub && (
            <>
              <div className="text-[9px] font-bold tracking-wider uppercase text-indigo-300 text-center py-0.5">
                LED
              </div>
              <div className="text-[9px] font-mono-tabular text-center text-slate-200 font-semibold">
                W {ledConfig.width}m
              </div>
              <div className="grid grid-cols-2 gap-0.5">
                <button
                  type="button"
                  onClick={() => onChangeLedConfig({ width: Math.max(1, ledConfig.width - 1) })}
                  className="py-1 rounded bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center cursor-pointer"
                  title="Decrease LED width"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLedConfig({ width: Math.min(12, ledConfig.width + 1) })}
                  className="py-1 rounded bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center cursor-pointer"
                  title="Increase LED width"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              <div className="text-[9px] font-mono-tabular text-center text-slate-200 font-semibold mt-0.5">
                H {ledConfig.height}m
              </div>
              <div className="grid grid-cols-2 gap-0.5">
                <button
                  type="button"
                  onClick={() => onChangeLedConfig({ height: Math.max(1, ledConfig.height - 1) })}
                  className="py-1 rounded bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center cursor-pointer"
                  title="Decrease LED height"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLedConfig({ height: Math.min(8, ledConfig.height + 1) })}
                  className="py-1 rounded bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center cursor-pointer"
                  title="Increase LED height"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              <div className="h-px bg-white/15 my-0.5" />

              <button
                type="button"
                onClick={() => mediaInputRef.current?.click()}
                className="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg bg-indigo-500/80 hover:bg-indigo-400 text-white text-[9px] font-semibold cursor-pointer"
                title="Upload LED video or image"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Media</span>
              </button>

              {ledMediaState.kind !== 'none' && (
                <button
                  type="button"
                  onClick={() => onChangeLedConfig({ useMedia: !ledConfig.useMedia })}
                  className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg border text-[9px] font-semibold cursor-pointer ${
                    ledConfig.useMedia
                      ? 'bg-emerald-500/90 border-emerald-300 text-slate-950'
                      : 'bg-white/10 border-white/15 text-slate-200'
                  }`}
                >
                  <Film className="w-3 h-3" />
                  <span>{ledConfig.useMedia ? 'Video' : 'Shader'}</span>
                </button>
              )}
            </>
          )}

          {/* Crowd & Barriers Sub-Menu */}
          {showCrowdSub && (
            <>
              <div className="text-[9px] font-bold tracking-wider uppercase text-cyan-300/90 text-center py-0.5">
                Crowd
              </div>
              {crowdBarrierItems.map((opt) => {
                const active = selectedBlockType === opt.type;
                return (
                  <button
                    key={opt.type}
                    type="button"
                    onClick={() => onSelectBlockType(opt.type)}
                    title={opt.description}
                    className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg border text-center cursor-pointer transition-colors ${
                      active
                        ? 'bg-cyan-500/30 border-cyan-300 text-white'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/12 hover:text-white'
                    }`}
                  >
                    {getBlockIcon(opt.type)}
                    <span className="text-[9px] font-semibold leading-tight">
                      {opt.shortLabel}
                    </span>
                  </button>
                );
              })}

              {selectedBlockType === 'mojo_barrier' && (
                <>
                  <div className="h-px bg-white/15 my-0.5" />
                  <button
                    type="button"
                    onClick={onRotate45}
                    title="Rotate barrier 45° for angled front-of-stage lines & VIP pens"
                    className="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg bg-white/8 hover:bg-cyan-500/25 border border-white/15 text-slate-100 cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5 text-cyan-300" />
                    <span className="text-[9px] font-semibold leading-tight">+45° ({deg}°)</span>
                  </button>
                </>
              )}

              <div className="h-px bg-white/15 my-0.5" />
              <button
                type="button"
                onClick={onFillArenaCrowd}
                title="Populate the front arena floor with realistic crowd sections"
                className="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 border border-emerald-400/50 text-emerald-100 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                <span className="text-[9px] font-bold leading-tight text-center">
                  Fill Arena
                  <br />
                  Crowd
                </span>
              </button>

              <button
                type="button"
                onClick={onClearCrowd}
                disabled={crowdCount === 0}
                title="Remove all placed crowd sections"
                className="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 disabled:opacity-35 border border-rose-400/40 text-rose-100 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-300" />
                <span className="text-[9px] font-semibold leading-tight text-center">
                  Clear Crowd
                </span>
              </button>
            </>
          )}
            </aside>
          ) : (
            <div />
          )}

          {/* Floating 3D Directional Move Pad (Right Side, when >= 1 item selected) */}
          {selectedCount > 0 && (
            <aside
              aria-label="3D Group Move Pad"
              className="pointer-events-auto w-[144px] sm:w-[172px] max-h-full overflow-y-auto console-scroll bg-black/75 backdrop-blur-md border border-cyan-400/35 rounded-2xl p-1.5 sm:p-2 shadow-2xl flex flex-col gap-1 sm:gap-1.5 shrink-0"
            >
          <div className="flex items-center justify-between gap-1 px-0.5">
            <span className="text-[10px] font-bold tracking-wide uppercase text-cyan-300 font-mono-tabular">
              {selectedCount} Selected
            </span>
            <button
              type="button"
              onClick={onDeselectAll}
              title="Deselect all"
              className="p-1 rounded-md bg-white/8 hover:bg-white/20 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          {/* Horizontal / Depth (X & Z) D-Pad */}
          <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400 text-center">
            Move X / Z (0.5m)
          </div>
          <div className="grid grid-cols-3 gap-1">
            <div />
            <HoldNudgeBtn
              onStep={() => onNudgeGroup(0, 0, -0.5)}
              title="Move Forward (-Z)"
              className="flex flex-col items-center justify-center py-1.5 rounded-lg bg-white/10 hover:bg-cyan-500/30 active:bg-cyan-500/50 border border-white/15 text-slate-100"
            >
              <ArrowUp className="w-3.5 h-3.5 text-cyan-300" />
              <span className="text-[8px] font-semibold leading-none mt-0.5">Fwd</span>
            </HoldNudgeBtn>
            <div />

            <HoldNudgeBtn
              onStep={() => onNudgeGroup(-0.5, 0, 0)}
              title="Move Left (-X)"
              className="flex flex-col items-center justify-center py-1.5 rounded-lg bg-white/10 hover:bg-cyan-500/30 active:bg-cyan-500/50 border border-white/15 text-slate-100"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-cyan-300" />
              <span className="text-[8px] font-semibold leading-none mt-0.5">Left</span>
            </HoldNudgeBtn>
            <div className="flex items-center justify-center rounded-lg bg-white/5 border border-white/10 text-[9px] font-mono-tabular text-cyan-200">
              0.5
            </div>
            <HoldNudgeBtn
              onStep={() => onNudgeGroup(0.5, 0, 0)}
              title="Move Right (+X)"
              className="flex flex-col items-center justify-center py-1.5 rounded-lg bg-white/10 hover:bg-cyan-500/30 active:bg-cyan-500/50 border border-white/15 text-slate-100"
            >
              <ArrowRight className="w-3.5 h-3.5 text-cyan-300" />
              <span className="text-[8px] font-semibold leading-none mt-0.5">Right</span>
            </HoldNudgeBtn>

            <div />
            <HoldNudgeBtn
              onStep={() => onNudgeGroup(0, 0, 0.5)}
              title="Move Back (+Z)"
              className="flex flex-col items-center justify-center py-1.5 rounded-lg bg-white/10 hover:bg-cyan-500/30 active:bg-cyan-500/50 border border-white/15 text-slate-100"
            >
              <ArrowDown className="w-3.5 h-3.5 text-cyan-300" />
              <span className="text-[8px] font-semibold leading-none mt-0.5">Back</span>
            </HoldNudgeBtn>
            <div />
          </div>

          {/* Vertical Elevation (Y) */}
          <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400 text-center mt-0.5">
            Elevation (Y)
          </div>
          <div className="grid grid-cols-2 gap-1">
            <HoldNudgeBtn
              onStep={() => onNudgeGroup(0, 0.5, 0)}
              title="Raise Group (+Y)"
              className="flex items-center justify-center gap-1 py-1.5 px-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 active:bg-sky-500/55 border border-sky-300/35 text-[10px] font-semibold text-sky-100"
            >
              <ChevronUp className="w-3.5 h-3.5 text-sky-300" />
              <span>Up</span>
            </HoldNudgeBtn>
            <HoldNudgeBtn
              onStep={() => onNudgeGroup(0, -0.5, 0)}
              title="Lower Group (-Y)"
              className="flex items-center justify-center gap-1 py-1.5 px-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 active:bg-sky-500/55 border border-sky-300/35 text-[10px] font-semibold text-sky-100"
            >
              <ChevronDown className="w-3.5 h-3.5 text-sky-300" />
              <span>Down</span>
            </HoldNudgeBtn>
          </div>

          <div className="h-px bg-white/15 my-0.5" />

          {/* Group Actions */}
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={onRotateGroup90}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-white/10 hover:bg-cyan-500/25 border border-white/15 text-[10px] font-semibold text-slate-100 cursor-pointer"
            >
              <RotateCw className="w-3 h-3 text-cyan-300" />
              <span>Rotate Group 90°</span>
            </button>
            <button
              type="button"
              onClick={onDuplicateGroup}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-white/10 hover:bg-emerald-500/25 border border-white/15 text-[10px] font-semibold text-slate-100 cursor-pointer"
            >
              <Copy className="w-3 h-3 text-emerald-300" />
              <span>Duplicate Group</span>
            </button>
            <button
              type="button"
              onClick={onDeleteSelected}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-rose-500/25 hover:bg-rose-500/45 border border-rose-400/45 text-[10px] font-semibold text-rose-100 cursor-pointer"
            >
              <Trash2 className="w-3 h-3 text-rose-300" />
              <span>Delete Selected</span>
            </button>
          </div>
            </aside>
          )}
        </div>

        {/* BOTTOM SECTION: Compact Collapsible Library Browser + Slim Horizontally-Scrollable Catalog Dock */}
        <div className="flex flex-col items-center gap-1 min-w-0 w-full max-w-[940px] mx-auto shrink-0 safe-area-bottom">
          {/* Expanded Categorized Gear Grid Drawer */}
          {libraryExpanded && (
            <div className="pointer-events-auto w-full max-h-[30dvh] bg-black/88 backdrop-blur-md border border-cyan-400/30 rounded-xl p-2 shadow-2xl flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-1 min-w-0 bg-white/6 border border-white/15 rounded-lg px-2 py-1">
                <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search KVANT, RTI, Astera, GLP, grandMA3..."
                  className="w-full bg-transparent text-[11px] text-white placeholder:text-slate-400 outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
              <span className="text-[10px] font-mono-tabular text-cyan-300 whitespace-nowrap">
                {visibleItems.length} gear
              </span>
              <button
                type="button"
                onClick={() => setLibraryExpanded(false)}
                className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold text-slate-200 flex items-center gap-1 cursor-pointer"
              >
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide</span>
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-1 overflow-y-auto console-scroll pr-0.5">
              {visibleItems.map((item) => {
                const isTrussSlot = item.type === 'truss_vertical';
                const isSelected =
                  !eraserMode &&
                  !selectMode &&
                  (isTrussSlot ? isTrussType(selectedBlockType) : selectedBlockType === item.type);
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => {
                      onSelectBlockType(isTrussSlot ? trussConfig.subType : item.type);
                      setLibraryExpanded(false);
                    }}
                    title={`${item.label} — ${item.description}`}
                    className={`relative flex flex-col items-start justify-between p-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-500/25 border-cyan-400 text-white shadow-md'
                        : 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/12'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between gap-1">
                      {getBlockIcon(isTrussSlot ? trussConfig.subType : item.type)}
                      {item.badge && (
                        <span className="px-1 py-0.5 rounded bg-black/55 border border-white/15 text-[8px] font-mono-tabular font-bold text-cyan-300 leading-none">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span className="mt-1 text-[10px] font-semibold leading-tight line-clamp-1">
                      {item.shortLabel}
                    </span>
                    {item.subGroup && (
                      <span className="text-[8px] text-slate-400 leading-none truncate w-full">
                        {item.subGroup}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Sub-Group Brand / Fixture Type Tabs (when Pro Lasers, Lighting & FX, or Control Hubs selected) */}
        {subGroupsForCategory.length > 0 && (
          <div className="pointer-events-auto flex flex-nowrap items-center gap-0.5 p-0.5 rounded-md bg-black/70 backdrop-blur-md border border-cyan-400/25 overflow-x-auto whitespace-nowrap no-scrollbar max-w-full">
            {subGroupsForCategory.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setActiveSubGroup(sub)}
                className={`px-2 py-0.5 rounded text-[9.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  activeSubGroup === sub
                    ? 'bg-violet-500 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}

        {/* Primary Category Tabs + Expand Library Button */}
        <div
          aria-label="Builder Catalog Bar"
          className="pointer-events-auto flex flex-nowrap items-center gap-0.5 p-0.5 rounded-md bg-black/70 backdrop-blur-md border border-white/10 overflow-x-auto whitespace-nowrap no-scrollbar max-w-full"
        >
          <button
            type="button"
            onClick={() => setLibraryExpanded((v) => !v)}
            title="Expand / Collapse Categorized Equipment Library"
            className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 transition-colors ${
              libraryExpanded
                ? 'bg-amber-400 text-slate-950'
                : 'bg-white/10 text-cyan-200 hover:bg-white/20'
            }`}
          >
            <LayoutGrid className="w-3 h-3" />
            <span>{libraryExpanded ? 'Grid' : 'Catalog'}</span>
          </button>
          <div className="w-px h-3.5 bg-white/15 mx-0.5 shrink-0" />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setActiveCategory(cat);
                setActiveSubGroup('All');
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeCategory === cat
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-300 hover:text-white hover:bg-white/8'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div
          aria-label="Pro Concert Gear Hotbar"
          className="pointer-events-auto w-full h-11 sm:h-12 bg-black/70 backdrop-blur-md border border-white/15 rounded-xl px-1.5 shadow-2xl overflow-x-auto whitespace-nowrap no-scrollbar flex items-center"
        >
          <div className="flex flex-nowrap items-center justify-start gap-1 min-w-max">
            {visibleItems.map((item) => {
              const isTrussSlot = item.type === 'truss_vertical';
              const isSelected =
                !eraserMode &&
                !selectMode &&
                (isTrussSlot ? isTrussType(selectedBlockType) : selectedBlockType === item.type);
              return (
                <button
                  key={item.type}
                  type="button"
                  onClick={() =>
                    onSelectBlockType(isTrussSlot ? trussConfig.subType : item.type)
                  }
                  title={`${item.label} — ${item.description}`}
                  className={`relative flex flex-col items-center justify-center w-[62px] sm:w-[74px] h-9 sm:h-10 rounded-lg border transition-all cursor-pointer shrink-0 ${
                    isSelected
                      ? 'bg-cyan-500/25 border-cyan-400 text-white shadow-md'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.badge && (
                    <span className="absolute top-0.5 right-0.5 px-1 rounded bg-black/60 text-[7px] font-mono-tabular font-bold text-cyan-300 leading-tight">
                      {item.badge}
                    </span>
                  )}
                  {getBlockIcon(isTrussSlot ? trussConfig.subType : item.type)}
                  <span className="mt-0.5 text-[9px] font-semibold leading-none truncate max-w-[94%] px-0.5">
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        </div>
      </div>
    </>
  );
};
