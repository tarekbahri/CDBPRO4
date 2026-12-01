import {
  GRID_HALF_EXTENT,
  isCalibratableType,
  isProLaserType,
  type BlockType,
  type DmxGroupId,
  type VoxelBlock,
} from '../types/stage';

export type FxSimpleTab = 'lasers' | 'lights' | 'led';

export interface FxSimpleTabMeta {
  id: FxSimpleTab;
  emoji: string;
  label: string;
}

export const FX_SIMPLE_TABS: FxSimpleTabMeta[] = [
  { id: 'lasers', emoji: '🔦', label: 'Lasers' },
  { id: 'lights', emoji: '💡', label: 'Lights' },
  { id: 'led', emoji: '📺', label: 'LED Screen' },
];

export interface FxQuickGroupMeta {
  id: DmxGroupId;
  buttonNumber: 1 | 2 | 3 | 4;
  label: string;
  hex: string;
  dotClass: string;
  activeClass: string;
}

export const FX_QUICK_GROUPS: FxQuickGroupMeta[] = [
  {
    id: 'A',
    buttonNumber: 1,
    label: 'Button 1',
    hex: '#22d3ee',
    dotClass: 'bg-cyan-400',
    activeClass: 'bg-cyan-500/30 border-cyan-300 text-cyan-100 shadow-[0_0_12px_rgba(34,211,238,0.28)]',
  },
  {
    id: 'B',
    buttonNumber: 2,
    label: 'Button 2',
    hex: '#fbbf24',
    dotClass: 'bg-amber-400',
    activeClass: 'bg-amber-500/30 border-amber-300 text-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.28)]',
  },
  {
    id: 'C',
    buttonNumber: 3,
    label: 'Button 3',
    hex: '#34d399',
    dotClass: 'bg-emerald-400',
    activeClass: 'bg-emerald-500/30 border-emerald-300 text-emerald-100 shadow-[0_0_12px_rgba(52,211,153,0.28)]',
  },
  {
    id: 'D',
    buttonNumber: 4,
    label: 'Button 4',
    hex: '#e879f9',
    dotClass: 'bg-fuchsia-400',
    activeClass: 'bg-fuchsia-500/30 border-fuchsia-300 text-fuchsia-100 shadow-[0_0_12px_rgba(232,121,249,0.28)]',
  },
];

export function getFxSimpleTabForType(type: BlockType): FxSimpleTab {
  if (type === 'led_wall') return 'led';
  if (isProLaserType(type)) return 'lasers';
  return 'lights';
}

export function filterBlocksByFxTab(blocks: VoxelBlock[], tab: FxSimpleTab): VoxelBlock[] {
  return blocks.filter((b) => isCalibratableType(b.type) && getFxSimpleTabForType(b.type) === tab);
}

export function dmxGroupToButtonNumber(group: DmxGroupId): 1 | 2 | 3 | 4 {
  switch (group) {
    case 'A':
      return 1;
    case 'B':
      return 2;
    case 'C':
      return 3;
    case 'D':
      return 4;
  }
}

export function clampBuilderCoord(val: number, halfExtent: number = GRID_HALF_EXTENT): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(-halfExtent, Math.min(halfExtent, val));
}

export function isWithinBuilderGrid(
  gx: number,
  gz: number,
  halfExtent: number = GRID_HALF_EXTENT
): boolean {
  return Math.abs(gx) <= halfExtent && Math.abs(gz) <= halfExtent;
}

export const HAZE_SCATTER_FACTOR = 0.15;

export const NEUTRAL_HAZE_RGB: readonly [number, number, number] = [
  0xe2 / 255,
  0xe8 / 255,
  0xf0 / 255,
];

/**
 * Computes silver-white #e2e8f0 stage haze particle RGB with a soft 15% color
 * scatter from active stage lights (returns pure silver-white when lights are off).
 */
export function computeHazeScatterRgb(
  lightR: number,
  lightG: number,
  lightB: number,
  lightsActive: boolean
): [number, number, number] {
  if (!lightsActive) {
    return [NEUTRAL_HAZE_RGB[0], NEUTRAL_HAZE_RGB[1], NEUTRAL_HAZE_RGB[2]];
  }
  const f = HAZE_SCATTER_FACTOR;
  return [
    NEUTRAL_HAZE_RGB[0] + (lightR - NEUTRAL_HAZE_RGB[0]) * f,
    NEUTRAL_HAZE_RGB[1] + (lightG - NEUTRAL_HAZE_RGB[1]) * f,
    NEUTRAL_HAZE_RGB[2] + (lightB - NEUTRAL_HAZE_RGB[2]) * f,
  ];
}

export const HOME_AIM_RESET_PATCH = {
  moverPanOffset: 0,
  moverTiltOffset: 0,
  patternRotate: 0,
  beamSpread: 0.5,
  beamZoom: 1.0,
} as const;

export interface DoubleTapTrackerState {
  lastTime: number;
  lastX: number;
  lastY: number;
}

/**
 * Pure double-tap detector for Clean Cinema Mode on Stage Display.
 * Triggers only on two clean taps (move < 12px, duration < 300ms) within 420ms & 40px.
 */
export function evaluateDoubleTap(
  prev: DoubleTapTrackerState,
  x: number,
  y: number,
  nowMs: number,
  moveDistPx: number,
  durationMs: number
): { triggered: boolean; next: DoubleTapTrackerState } {
  if (moveDistPx >= 12 || durationMs >= 300) {
    return {
      triggered: false,
      next: { lastTime: 0, lastX: 0, lastY: 0 },
    };
  }
  const dt = nowMs - prev.lastTime;
  const dist = Math.hypot(x - prev.lastX, y - prev.lastY);
  if (prev.lastTime > 0 && dt >= 0 && dt <= 420 && dist <= 40) {
    return {
      triggered: true,
      next: { lastTime: 0, lastX: 0, lastY: 0 },
    };
  }
  return {
    triggered: false,
    next: { lastTime: nowMs, lastX: x, lastY: y },
  };
}

