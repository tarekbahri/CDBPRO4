import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Film, Monitor, Pause, Play, RotateCcw, Type, Upload } from 'lucide-react';
import {
  CATALOG_ITEMS,
  createDefaultCalibration,
  isCalibratableType,
  type BlockType,
  type ConsoleState,
  type CueSnapshot,
  type FixtureCalibration,
  type LedMediaState,
  type LedWallConfig,
  type VjStreamStatus,
  type VoxelBlock,
} from '../types/stage';
import { resolveEffectiveCalibration } from '../stage/calibration';
import {
  FX_QUICK_GROUPS,
  FX_SIMPLE_TABS,
  filterBlocksByFxTab,
  getFxSimpleTabForType,
  type FxSimpleTab,
} from '../stage/fxSetupHelpers';

const CATALOG_SHORT_LABEL_MAP = new Map<BlockType, string>(
  CATALOG_ITEMS.map((c) => [c.type, c.shortLabel])
);

const FRIENDLY_GEAR_LABELS: Partial<Record<BlockType, string>> = {
  kvant_spectrum: 'Spectrum Laser',
  beambar_10r: 'BeamBar Laser',
  ivl_photon: 'IVL Light Curtain',
  kvant_architect: 'Sky Laser',
  kvant_logolas: 'Logo Laser',
  tarm_20: 'tarm 20 Laser',
  pl_10000: 'PL-10000 Laser',
  skywriter_m20: 'Skywriter Laser',
  scorpion_dual: 'Scorpion Laser',
  ds_1000rgb: 'DS-1000 Laser',
  beam_mover: 'Moving Beam',
  wash_mover: 'Wash Light',
  blinder: 'Stage Blinder',
  led_wall: 'LED Screen',
};

function getFriendlyGearLabel(type: BlockType): string {
  return FRIENDLY_GEAR_LABELS[type] ?? CATALOG_SHORT_LABEL_MAP.get(type) ?? type;
}

function getDefaultTypeForTab(tab: FxSimpleTab): BlockType {
  if (tab === 'lasers') return 'kvant_spectrum';
  if (tab === 'led') return 'led_wall';
  return 'beam_mover';
}

interface FxRigSetupOverlayProps {
  blocks: VoxelBlock[];
  selectedFxBlockId: string | null;
  selectedFxModelType: BlockType;
  consoleState: ConsoleState;
  ledConfig: LedWallConfig;
  ledMediaState: LedMediaState;
  vjStreamStatus: VjStreamStatus;
  vjStreamCode: string;
  vjStreamError: string | null;
  onSelectFxBlock: (id: string | null) => void;
  onSelectFxModelType: (type: BlockType) => void;
  onUpdateBlockCalibration: (blockId: string, patch: Partial<FixtureCalibration>) => void;
  onUpdateModelCalibration: (type: BlockType, patch: Partial<FixtureCalibration>) => void;
  onChangeConsole: (patch: Partial<ConsoleState>) => void;
  onChangeLedConfig: (patch: Partial<LedWallConfig>) => void;
  onUploadLedMedia: (file: File) => void;
  onConnectVjStream: (code: string) => void;
  onDisconnectVjStream: () => void;
  onSaveCue: (slotId: number, name: string) => void;
  onLoadCue: (cue: CueSnapshot) => void;
  onClearCue: (slotId: number) => void;
}

const FxRigSetupOverlayInner: React.FC<FxRigSetupOverlayProps> = ({
  blocks,
  selectedFxBlockId,
  selectedFxModelType,
  consoleState,
  ledConfig,
  ledMediaState,
  onSelectFxBlock,
  onSelectFxModelType,
  onUpdateBlockCalibration,
  onUpdateModelCalibration,
  onChangeConsole,
  onChangeLedConfig,
  onUploadLedMedia,
}) => {
  const mediaInputRef = useRef<HTMLInputElement | null>(null);

  const calibratableBlocks = useMemo(
    () => blocks.filter((b) => isCalibratableType(b.type)),
    [blocks]
  );

  const selectedBlock = useMemo(
    () => calibratableBlocks.find((b) => b.id === selectedFxBlockId) ?? null,
    [calibratableBlocks, selectedFxBlockId]
  );

  const [activeTab, setActiveTab] = useState<FxSimpleTab>(() =>
    getFxSimpleTabForType(selectedBlock?.type ?? selectedFxModelType)
  );

  // Sync top icon tab automatically whenever user taps a 3D light/laser/screen on stage
  useEffect(() => {
    if (selectedBlock) {
      setActiveTab(getFxSimpleTabForType(selectedBlock.type));
    }
  }, [selectedBlock]);

  const tabBlocks = useMemo(
    () => filterBlocksByFxTab(calibratableBlocks, activeTab),
    [calibratableBlocks, activeTab]
  );

  const tabModelGroups = useMemo(() => {
    const counts = new Map<BlockType, number>();
    for (const b of tabBlocks) {
      counts.set(b.type, (counts.get(b.type) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([type, count]) => ({
      type,
      count,
      label: getFriendlyGearLabel(type),
    }));
  }, [tabBlocks]);

  const activeGearType: BlockType = useMemo(() => {
    if (selectedBlock) return selectedBlock.type;
    if (
      getFxSimpleTabForType(selectedFxModelType) === activeTab &&
      tabModelGroups.some((g) => g.type === selectedFxModelType)
    ) {
      return selectedFxModelType;
    }
    if (tabModelGroups.length > 0) {
      return tabModelGroups[0].type;
    }
    return getDefaultTypeForTab(activeTab);
  }, [selectedBlock, selectedFxModelType, activeTab, tabModelGroups]);

  const activeCal: FixtureCalibration = useMemo(() => {
    if (selectedBlock) {
      return resolveEffectiveCalibration(selectedBlock, consoleState);
    }
    const base = createDefaultCalibration(activeGearType);
    const modelPatch = consoleState.modelCalibrations?.[activeGearType];
    return {
      ...base,
      ...(modelPatch ?? {}),
    };
  }, [selectedBlock, activeGearType, consoleState]);

  const updateCal = (patch: Partial<FixtureCalibration>) => {
    if (selectedBlock) {
      onUpdateBlockCalibration(selectedBlock.id, patch);
    } else {
      onUpdateModelCalibration(activeGearType, patch);
    }
  };

  const handleSelectTopTab = (tab: FxSimpleTab) => {
    setActiveTab(tab);
    onSelectFxBlock(null);
    const matching = filterBlocksByFxTab(calibratableBlocks, tab);
    onSelectFxModelType(matching[0]?.type ?? getDefaultTypeForTab(tab));
  };

  const handleResetAim = () => {
    updateCal({
      panOffset: 0,
      tiltOffset: 0,
      beamThickness: 1.0,
    });
  };

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadLedMedia(file);
    e.target.value = '';
  };

  const activeGearLabel = getFriendlyGearLabel(activeGearType);
  const showLedOrLogoExtras =
    activeTab === 'led' ||
    activeGearType === 'led_wall' ||
    activeGearType === 'kvant_logolas';
  const isVideoPlaying = ledConfig.videoPlaying ?? true;
  const isUnifiedWall = (ledConfig.mappingMode ?? 'unified') === 'unified';

  return (
    <>
      <input
        ref={mediaInputRef}
        type="file"
        accept="video/*,image/*"
        onChange={handleMediaChange}
        className="hidden"
        aria-label="Upload Video or Image for LED Screen"
      />

      {/* Top-Left Simple Icon Tabs + Tap Hint */}
      <div className="absolute top-2.5 left-2.5 z-20 flex flex-col items-start gap-1.5 max-w-[calc(100vw-24px)] pointer-events-auto">
        <div
          className="flex items-center gap-1 p-1 rounded-xl bg-[#080b11]/92 border border-white/15 shadow-xl"
          role="tablist"
          aria-label="Choose Stage Gear Category"
        >
          {FX_SIMPLE_TABS.map((tab) => {
            const count = filterBlocksByFxTab(calibratableBlocks, tab.id).length;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectTopTab(tab.id)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors min-h-[34px] ${
                  isActive
                    ? 'bg-violet-500 text-white shadow-sm'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <span aria-hidden="true">{tab.emoji}</span>
                <span>{tab.label}</span>
                {count > 0 && (
                  <span
                    className={`text-[10px] font-mono-tabular px-1 rounded ${
                      isActive ? 'bg-black/25 text-white' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Friendly Selection Pill / Multi-model Quick Picker */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="px-2.5 py-1 rounded-lg bg-[#080b11]/92 border border-white/12 text-[11px] text-slate-200 flex items-center gap-2 shadow-lg">
            <span>
              {selectedBlock
                ? `Tapped 1x ${activeGearLabel}`
                : tabBlocks.length > 0
                ? `Editing ${activeGearLabel}`
                : 'Tap any light or screen on stage'}
            </span>
            {selectedBlock && (
              <button
                type="button"
                onClick={() => onSelectFxBlock(null)}
                className="px-1.5 py-0.5 rounded bg-white/12 hover:bg-white/22 text-[10px] font-semibold text-violet-200 cursor-pointer whitespace-nowrap"
              >
                All {activeGearLabel}
              </button>
            )}
          </div>

          {!selectedBlock && tabModelGroups.length > 1 && (
            <div className="flex flex-wrap items-center gap-1">
              {tabModelGroups.map((g) => {
                const isActive = activeGearType === g.type;
                return (
                  <button
                    key={g.type}
                    type="button"
                    onClick={() => onSelectFxModelType(g.type)}
                    className={`px-2 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-violet-500/35 border-violet-300 text-white'
                        : 'bg-black/60 border-white/12 text-slate-300 hover:bg-white/12'
                    }`}
                  >
                    {g.label} ({g.count})
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Compact Translucent Bottom Control Bar (3 Visual Controls + Contextual Video / DJ Name) */}
      <section
        aria-label="Simple FX Setup Bar"
        className="fixed bottom-2.5 left-1/2 -translate-x-1/2 z-20 w-[min(920px,96vw)] bg-[#080b11]/94 border border-white/15 rounded-2xl p-2.5 sm:p-3 shadow-2xl flex flex-col gap-2.5"
      >
        {/* Contextual LED Screen / Logo Laser Bar */}
        {showLedOrLogoExtras && (
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => mediaInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Video</span>
              </button>

              {ledMediaState.kind === 'video' && (
                <button
                  type="button"
                  onClick={() => onChangeLedConfig({ videoPlaying: !isVideoPlaying })}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-200 text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  {isVideoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isVideoPlaying ? 'Pause' : 'Play'}</span>
                </button>
              )}

              {ledMediaState.kind !== 'none' && (
                <button
                  type="button"
                  onClick={() => onChangeLedConfig({ useMedia: !ledConfig.useMedia })}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                    ledConfig.useMedia
                      ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-100'
                      : 'bg-white/8 border-white/15 text-slate-200'
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>{ledConfig.useMedia ? 'Video ON' : 'Pattern ON'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  onChangeLedConfig({
                    mappingMode: isUnifiedWall ? 'per_panel' : 'unified',
                  })
                }
                title="Unified Giant Wall maps one seamless video/pattern across all LED panels; Repeat Per Panel clones it on each individual panel"
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                  isUnifiedWall
                    ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-100'
                    : 'bg-amber-500/20 border-amber-400/60 text-amber-100'
                }`}
              >
                <Monitor className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Screen Mode: {isUnifiedWall ? 'Unified Giant Wall' : 'Repeat Per Panel'}
                </span>
              </button>
            </div>

            <label className="flex items-center gap-2 bg-black/50 border border-amber-400/35 rounded-lg px-2.5 py-1">
              <Type className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="text-xs font-semibold text-amber-200 whitespace-nowrap">DJ Name</span>
              <input
                type="text"
                maxLength={18}
                value={consoleState.logoLasText}
                onChange={(e) => onChangeConsole({ logoLasText: e.target.value })}
                placeholder="BEYOND3D"
                aria-label="DJ Name"
                className="w-28 sm:w-36 bg-transparent text-xs font-display font-bold tracking-wider text-white outline-none"
              />
            </label>
          </div>
        )}

        {/* 3 Big Visual Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {/* 1. Aim Direction (Left <-> Right & Down <-> Up) */}
          <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-cyan-200">1. Aim Direction</span>
              <button
                type="button"
                onClick={handleResetAim}
                className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10.5px] font-semibold text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Center</span>
              </button>
            </div>

            <label className="flex flex-col gap-0.5">
              <div className="flex justify-between text-[11px] text-slate-300">
                <span>Left</span>
                <span className="font-mono-tabular text-cyan-300 font-semibold">
                  Left ↔ Right ({Math.round(activeCal.panOffset * 100)}%)
                </span>
                <span>Right</span>
              </div>
              <input
                type="range"
                aria-label="Aim Left to Right"
                min={-1}
                max={1}
                step={0.02}
                value={activeCal.panOffset}
                onChange={(e) => updateCal({ panOffset: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </label>

            <label className="flex flex-col gap-0.5">
              <div className="flex justify-between text-[11px] text-slate-300">
                <span>Down</span>
                <span className="font-mono-tabular text-cyan-300 font-semibold">
                  Down ↕ Up ({Math.round(activeCal.tiltOffset * 100)}%)
                </span>
                <span>Up</span>
              </div>
              <input
                type="range"
                aria-label="Aim Down to Up"
                min={-1}
                max={1}
                step={0.02}
                value={activeCal.tiltOffset}
                onChange={(e) => updateCal({ tiltOffset: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </label>
          </div>

          {/* 2. Beam Size (Thin Needle <-> Wide Fan) */}
          <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-200">2. Beam Size</span>
              <span className="font-mono-tabular text-xs font-bold text-amber-300">
                {activeCal.beamThickness.toFixed(1)}x
              </span>
            </div>

            <label className="flex flex-col gap-1.5 my-auto">
              <input
                type="range"
                aria-label="Beam Size Thin Needle to Wide Fan"
                min={0.4}
                max={2.2}
                step={0.05}
                value={activeCal.beamThickness}
                onChange={(e) => updateCal({ beamThickness: parseFloat(e.target.value) })}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-medium text-slate-300">
                <span>Thin Needle</span>
                <span>↔</span>
                <span>Wide Fan</span>
              </div>
            </label>
          </div>

          {/* 3. Quick Group Button (Button 1 - Button 4) */}
          <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-violet-200">3. Quick Group Button</span>
              <span className="text-[10.5px] text-slate-300">3. LIVE</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {FX_QUICK_GROUPS.map((grp) => {
                const isActive = activeCal.dmxGroup === grp.id;
                return (
                  <button
                    key={grp.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => updateCal({ dmxGroup: grp.id })}
                    className={`py-2 px-2 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                      isActive
                        ? grp.activeClass
                        : 'bg-white/5 border-white/12 text-slate-200 hover:border-white/30'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${grp.dotClass}`} />
                    <span>{grp.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export const FxRigSetupOverlay = React.memo(FxRigSetupOverlayInner);
