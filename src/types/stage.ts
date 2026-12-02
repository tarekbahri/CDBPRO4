import type { CinemaPathConfig } from '../stage/cinemaPath';

export type AppMode = 'builder' | 'fx_setup' | 'console';

export type DmxGroupId = 'A' | 'B' | 'C' | 'D';

export type ActiveDmxGroups = Record<DmxGroupId, boolean>;

export interface FixtureCalibration {
  dmxGroup: DmxGroupId;
  panOffset: number; // -1..+1 Base Home Aim Pan Offset
  tiltOffset: number; // -1..+1 Base Home Aim Tilt Offset
  beamThickness: number; // 0.4..2.2 Beam Divergence / Thickness
  scanSafetyMinTilt: number; // -0.6..0.45 Safety Zone lower pitch limit
  scanSafetyMaxPan: number; // 0.2..1.0 Safety Zone max horizontal scan width
  ledBrightness: number; // 0.2..2.0 LED wall brightness calibration
  ivlCurtainTilt: number; // -0.8..0.8 IVL Photon curtain angle offset
}

export type ProLaserModelId =
  // KVANT Lasers
  | 'kvant_spectrum_25'
  | 'kvant_spectrum_30'
  | 'kvant_spectrum'
  | 'kvant_spectrum_40'
  | 'kvant_atom_30'
  | 'kvant_atom_42'
  | 'kvant_atom_58'
  | 'kvant_clubmax_6000'
  | 'kvant_clubmax_10'
  | 'kvant_clubmax_24'
  | 'kvant_architect_100'
  | 'kvant_architect'
  | 'kvant_logolas'
  // Lightwave International
  | 'lightwave_prism_30'
  | 'lightwave_prism_60'
  | 'lightwave_x_series'
  // RTI (Ray Technologies)
  | 'rti_piko_20'
  | 'rti_piko_30'
  | 'rti_piko_50'
  | 'rti_nano_30'
  | 'rti_nano_60'
  | 'rti_nano_120'
  // LaserAnimation Sollinger
  | 'las_phaenon_30'
  | 'las_phaenon_60'
  | 'las_blitz'
  // tarm & Laserworld
  | 'tarm_10'
  | 'tarm_20'
  | 'tarm_30'
  | 'tarm_40'
  | 'pl_10000'
  | 'pl_20000'
  | 'pl_30000'
  | 'beambar_10r'
  | 'ds_1000rgb'
  // Other Pro Lasers
  | 'ivl_photon'
  | 'skywriter_m20'
  | 'scorpion_dual';

export type PixelBarFixtureId =
  | 'astera_titan_tube'
  | 'astera_helios_tube'
  | 'glp_x4_bar_20'
  | 'glp_x5_bar_1000'
  | 'chauvet_pxl_bar_16'
  | 'chauvet_strike_array_4'
  | 'ayrton_magicblade_r';

export type HybridStrobeFixtureId =
  | 'glp_jdc1'
  | 'glp_jdc2_ip'
  | 'martin_atomic_3000'
  | 'sgm_q7_q8'
  | 'robe_tetra2'
  | 'robe_tetrax';

export type KineticSystemId = 'kinetic_winch' | 'madrix_pixel_ctrl';

export type ControlSystemId =
  | 'pangolin_fb4'
  | 'pangolin_beyond'
  | 'pangolin_quickshow'
  | 'ma_grandma3'
  | 'chamsys_magicq'
  | 'avolites_titan'
  | 'resolume_arena';

export type TrussSubType =
  | 'truss_vertical'
  | 'truss_horizontal'
  | 'truss_corner'
  | 'truss_arch'
  | 'truss_gable'
  | 'truss_flybar';

export type TrussSpanLength = 1 | 2 | 4;

export interface TrussConfig {
  subType: TrussSubType;
  spanLength: TrussSpanLength;
  whiteCanopy: boolean;
}

export type BlockType =
  // Stage & LED
  | 'stage_block'
  | 'led_wall'
  // Rigging (6 Open-Frame Box Truss Types + Hoist/Roof)
  | TrussSubType
  | 'chain_hoist'
  | 'stage_roof'
  // Pro Audio
  | 'line_array'
  | 'subwoofer'
  | 'monitor_wedge'
  | 'dj_deck'
  // Pro Laser Hardware Lineup
  | ProLaserModelId
  // Pro Lighting & FX (Movers, Pixel Bars/Tubes, Hybrid Strobes, Kinetic, Atmos)
  | 'beam_mover'
  | 'wash_mover'
  | 'blinder'
  | PixelBarFixtureId
  | HybridStrobeFixtureId
  | KineticSystemId
  | 'cryo_jet'
  | 'spark_fountain'
  | 'flame_jet'
  | 'flame_cannon'
  | 'haze_machine'
  // Control Systems & Software Hubs
  | ControlSystemId
  // Crowd & Barriers
  | 'mojo_barrier'
  | 'crowd_small'
  | 'crowd_row'
  | 'crowd_large'
  | 'foh_booth';

export type BuilderCategory =
  | 'Stage & LED'
  | 'Rigging'
  | 'Pro Audio'
  | 'Pro Lasers'
  | 'Lighting & FX'
  | 'Control Hubs'
  | 'Crowd & Barriers';

export const TRUSS_TYPES: TrussSubType[] = [
  'truss_vertical',
  'truss_horizontal',
  'truss_corner',
  'truss_arch',
  'truss_gable',
  'truss_flybar',
];

const TRUSS_SET = new Set<string>(TRUSS_TYPES);

export function isTrussType(type: string): type is TrussSubType {
  return TRUSS_SET.has(type);
}

export interface TrussSubMenuOption {
  type: TrussSubType;
  label: string;
  shortLabel: string;
  description: string;
}

export const TRUSS_SUBMENU_ITEMS: TrussSubMenuOption[] = [
  {
    type: 'truss_vertical',
    label: 'Vertical Tower Pillar',
    shortLabel: 'Tower Pillar',
    description: '4-chord tower with steel baseplate & outriggers',
  },
  {
    type: 'truss_horizontal',
    label: 'Horizontal Span Beam',
    shortLabel: 'Span Beam',
    description: 'Open-frame horizontal span (1x, 2x, 4x lengths)',
  },
  {
    type: 'truss_corner',
    label: '6-Way Corner Junction Cube',
    shortLabel: '6-Way Cube',
    description: 'Open-frame 6-way coupler junction block',
  },
  {
    type: 'truss_arch',
    label: 'Curved Circular Arch',
    shortLabel: 'Arch / Goal',
    description: 'Curved goalpost truss for DJ booths & stage fronts',
  },
  {
    type: 'truss_gable',
    label: 'Pitched Gable Roof Truss',
    shortLabel: 'Gable Roof',
    description: 'Peaked festival roof truss with white canopy option',
  },
  {
    type: 'truss_flybar',
    label: 'Speaker Fly-Bar / PA Wing',
    shortLabel: 'PA Fly-Bar',
    description: 'Side extension outrigger arm for Line Arrays',
  },
];

export type StageShape = 'cube' | 'wedge' | 'ramp' | 'cylinder' | 'triangle';
export type StageWidthScale = 1 | 2 | 4;
export type StageHeightScale = 0.5 | 1 | 2;

export interface StageBlockConfig {
  shape: StageShape;
  scaleW: StageWidthScale;
  scaleH: StageHeightScale;
}

export type LedMappingMode = 'unified' | 'per_panel';

export interface LedWallConfig {
  width: number;  // 1..12m
  height: number; // 1..8m
  useMedia: boolean;
  videoPlaying?: boolean;
  mappingMode?: LedMappingMode;
}

export type VjStreamStatus =
  | 'idle'
  | 'connecting'
  | 'waiting'
  | 'connected'
  | 'streaming'
  | 'error';

export interface LedMediaState {
  kind: 'none' | 'video' | 'image' | 'stream';
  name: string;
  useMedia: boolean;
  error: string | null;
}

export interface CatalogItem {
  type: BlockType;
  label: string;
  shortLabel: string;
  category: BuilderCategory;
  subGroup?: string;
  badge?: string;
  description: string;
}

export const PRO_LASER_MODELS: ProLaserModelId[] = [
  // KVANT Lasers
  'kvant_spectrum_25',
  'kvant_spectrum_30',
  'kvant_spectrum',
  'kvant_spectrum_40',
  'kvant_atom_30',
  'kvant_atom_42',
  'kvant_atom_58',
  'kvant_clubmax_6000',
  'kvant_clubmax_10',
  'kvant_clubmax_24',
  'kvant_architect_100',
  'kvant_architect',
  'kvant_logolas',
  // Lightwave International
  'lightwave_prism_30',
  'lightwave_prism_60',
  'lightwave_x_series',
  // RTI (Ray Technologies)
  'rti_piko_20',
  'rti_piko_30',
  'rti_piko_50',
  'rti_nano_30',
  'rti_nano_60',
  'rti_nano_120',
  // LaserAnimation Sollinger
  'las_phaenon_30',
  'las_phaenon_60',
  'las_blitz',
  // tarm & Laserworld
  'tarm_10',
  'tarm_20',
  'tarm_30',
  'tarm_40',
  'pl_10000',
  'pl_20000',
  'pl_30000',
  'beambar_10r',
  'ds_1000rgb',
  // Other Pro Lasers
  'ivl_photon',
  'skywriter_m20',
  'scorpion_dual',
];

export const PIXEL_BAR_MODELS: PixelBarFixtureId[] = [
  'astera_titan_tube',
  'astera_helios_tube',
  'glp_x4_bar_20',
  'glp_x5_bar_1000',
  'chauvet_pxl_bar_16',
  'chauvet_strike_array_4',
  'ayrton_magicblade_r',
];

export const HYBRID_STROBE_MODELS: HybridStrobeFixtureId[] = [
  'glp_jdc1',
  'glp_jdc2_ip',
  'martin_atomic_3000',
  'sgm_q7_q8',
  'robe_tetra2',
  'robe_tetrax',
];

export const KINETIC_SYSTEM_MODELS: KineticSystemId[] = [
  'kinetic_winch',
  'madrix_pixel_ctrl',
];

export const CONTROL_SYSTEM_MODELS: ControlSystemId[] = [
  'pangolin_fb4',
  'pangolin_beyond',
  'pangolin_quickshow',
  'ma_grandma3',
  'chamsys_magicq',
  'avolites_titan',
  'resolume_arena',
];

export const PRO_LASER_SET = new Set<string>(PRO_LASER_MODELS);
export const PIXEL_BAR_SET = new Set<string>(PIXEL_BAR_MODELS);
export const HYBRID_STROBE_SET = new Set<string>(HYBRID_STROBE_MODELS);
export const KINETIC_SYSTEM_SET = new Set<string>(KINETIC_SYSTEM_MODELS);
export const CONTROL_SYSTEM_SET = new Set<string>(CONTROL_SYSTEM_MODELS);

export function isProLaserType(type: string): type is ProLaserModelId {
  return PRO_LASER_SET.has(type);
}

export function isPixelBarType(type: string): type is PixelBarFixtureId {
  return PIXEL_BAR_SET.has(type);
}

export function isHybridStrobeType(type: string): type is HybridStrobeFixtureId {
  return HYBRID_STROBE_SET.has(type);
}

export function isKineticSystemType(type: string): type is KineticSystemId {
  return KINETIC_SYSTEM_SET.has(type);
}

export function isControlSystemType(type: string): type is ControlSystemId {
  return CONTROL_SYSTEM_SET.has(type);
}

export type CrowdBlockType = 'crowd_small' | 'crowd_row' | 'crowd_large';

const CROWD_SET = new Set<string>(['crowd_small', 'crowd_row', 'crowd_large']);
const CROWD_BARRIER_SET = new Set<string>([
  'mojo_barrier',
  'crowd_small',
  'crowd_row',
  'crowd_large',
  'foh_booth',
]);

export function isCrowdBlockType(type: string): type is CrowdBlockType {
  return CROWD_SET.has(type);
}

export function isBarrierBlockType(type: string): type is 'mojo_barrier' {
  return type === 'mojo_barrier';
}

export function isCrowdOrBarrierType(type: string): boolean {
  return CROWD_BARRIER_SET.has(type);
}

export function isCalibratableType(type: BlockType): boolean {
  return (
    isProLaserType(type) ||
    isPixelBarType(type) ||
    isHybridStrobeType(type) ||
    type === 'kinetic_winch' ||
    type === 'beam_mover' ||
    type === 'wash_mover' ||
    type === 'led_wall' ||
    type === 'blinder'
  );
}

const BASE_MOUNTED_RIG_SET = new Set<string>([
  'beam_mover',
  'wash_mover',
  'kvant_architect',
  'kvant_architect_100',
  'cryo_jet',
  'spark_fountain',
  'flame_jet',
  'flame_cannon',
  'haze_machine',
  'kinetic_winch',
  'madrix_pixel_ctrl',
  ...CONTROL_SYSTEM_MODELS,
]);

const FRONT_FACING_RIG_SET = new Set<string>([
  ...PRO_LASER_MODELS.filter((m) => m !== 'kvant_architect' && m !== 'kvant_architect_100'),
  ...PIXEL_BAR_MODELS,
  ...HYBRID_STROBE_MODELS,
  'blinder',
]);

const UPRIGHT_AUDIO_RIG_SET = new Set<string>([
  'line_array',
  'subwoofer',
  'monitor_wedge',
  'chain_hoist',
]);

export function isSurfaceRiggableType(type: BlockType): boolean {
  return (
    BASE_MOUNTED_RIG_SET.has(type) ||
    FRONT_FACING_RIG_SET.has(type) ||
    UPRIGHT_AUDIO_RIG_SET.has(type)
  );
}

export function isBaseMountedRigType(type: BlockType): boolean {
  return BASE_MOUNTED_RIG_SET.has(type);
}

export function isUprightAudioRigType(type: BlockType): boolean {
  return UPRIGHT_AUDIO_RIG_SET.has(type);
}

export function getDefaultDmxGroup(type: BlockType): DmxGroupId {
  if (isProLaserType(type)) return 'A';
  if (
    type === 'beam_mover' ||
    type === 'wash_mover' ||
    isPixelBarType(type) ||
    isHybridStrobeType(type) ||
    type === 'kinetic_winch'
  ) {
    return 'B';
  }
  if (type === 'led_wall') return 'C';
  return 'D';
}

export function createDefaultCalibration(type: BlockType): FixtureCalibration {
  return {
    dmxGroup: getDefaultDmxGroup(type),
    panOffset: 0,
    tiltOffset: 0,
    beamThickness: 1.0,
    scanSafetyMinTilt: -0.45,
    scanSafetyMaxPan: 1.0,
    ledBrightness: 1.0,
    ivlCurtainTilt: 0,
  };
}

export const CATALOG_ITEMS: CatalogItem[] = [
  // Stage & LED
  {
    type: 'stage_block',
    label: 'Stage Deck / Block',
    shortLabel: 'Stage',
    category: 'Stage & LED',
    description: 'Customizable stage shape (Cube, Wedge, Ramp, Cylinder, Triangle)',
  },
  {
    type: 'led_wall',
    label: 'LED Video Wall',
    shortLabel: 'LED Wall',
    category: 'Stage & LED',
    description: 'Resizable LED screen with VJ visuals or MP4/Image upload',
  },
  // Rigging (Unified Truss Sub-Menu Entry + Chain Hoist)
  {
    type: 'truss_vertical',
    label: 'Aluminum Box Truss',
    shortLabel: 'Truss',
    category: 'Rigging',
    description: 'Select from 6 open-frame silver aluminum box-truss types',
  },
  {
    type: 'chain_hoist',
    label: 'Chain Hoist Motor',
    shortLabel: 'Hoist',
    category: 'Rigging',
    description: '1-ton motorized rigging hoist with steel load chain',
  },
  // Pro Audio
  {
    type: 'line_array',
    label: 'Line Array Hang',
    shortLabel: 'Line Array',
    category: 'Pro Audio',
    description: 'Curved J-array concert PA cluster with rigging bumper',
  },
  {
    type: 'subwoofer',
    label: 'Dual 18" Subwoofer',
    shortLabel: 'Dual 18"',
    category: 'Pro Audio',
    description: 'Touring dual 18-inch bass cabinet with excursion',
  },
  {
    type: 'monitor_wedge',
    label: 'Stage Monitor Wedge',
    shortLabel: 'Wedge',
    category: 'Pro Audio',
    description: 'Angled performer floor monitor wedge',
  },
  {
    type: 'dj_deck',
    label: 'Pro DJ Booth',
    shortLabel: 'DJ Booth',
    category: 'Pro Audio',
    description: 'Dual CDJs + 4-channel club mixer console',
  },

  // ================== PRO LASERS (Categorized by Brand) ==================
  // Brand: KVANT Lasers
  {
    type: 'kvant_spectrum_25',
    label: 'KVANT Spectrum 25',
    shortLabel: 'Spectrum 25',
    category: 'Pro Lasers',
    subGroup: 'KVANT',
    badge: '25W',
    description: 'KVANT 25W outdoor festival RGB laser with precision optical scanners',
  },
  {
    type: 'kvant_spectrum_30',
    label: 'KVANT Spectrum 30',
    shortLabel: 'Spectrum 30',
    category: 'Pro Lasers',
    subGroup: 'KVANT',
    badge: '30W',
    description: 'KVANT 30W touring RGB laser projector with IP54 weatherproof chassis',
  },
  {
    type: 'kvant_spectrum',
    label: 'KVANT Spectrum 33',
    shortLabel: 'Spectrum 33',
    category: 'Pro Lasers',
    subGroup: 'KVANT',
    badge: '33W',
    description: 'Stadium-grade 33W RGB laser with razor-sharp long-throw beams',
  },
  {
    type: 'kvant_spectrum_40',
    label: 'KVANT Spectrum 40',
    shortLabel: 'Spectrum 40',
    category: 'Pro Lasers',
    subGroup: 'KVANT',
    badge: '40W',
    description: 'High-power 40W Spectrum flagship for massive arena & festival throws',
  },
  {
    type: 'kvant_atom_30',
    label: 'KVANT Atom 30',
    shortLabel: 'Atom 30',
    category: 'Pro Lasers',
    subGroup: 'KVANT',
    badge: '30W',
    description: 'Compact 30W OPSL full-color Atom laser with ultra-low divergence',
  },
  {
    type: 'kvant_atom_42',
    label: 'KVANT Atom 42',
    shortLabel: 'Atom 42',
    category: 'Pro Lasers',
    subGroup: 'KVANT',
    badge: '42W',
    description: '42W OPSL Atom stadium projector with dense saturated beams',
  },
  {
    type: 'kvant_atom_58',
    label: 'KVANT Atom 58',
    shortLabel: 'Atom 58',
    category: 'Pro Lasers',
    subGroup: 'KVANT',
    badge: '58W',
    description: '58W high-output Atom flagship delivering extreme sky-cutting intensity',
  },
  {
    type: 'kvant_clubmax_6000',
    label: 'KVANT Clubmax 6000 FB4',
    shortLabel: 'Clubmax 6k',
    category: 'Pro Lasers',
    subGroup: 'KVANT',
    badge: '6W',
    description: '6W Clubmax FB4 compact diode projector for tight club & truss beams',
  },
  {
    type: 'kvant_clubmax_10',
    label: 'KVANT Clubmax 10 FB4',
    shortLabel: 'Clubmax 10',
    category: 'Pro Lasers',
    subGroup: 'KVANT',
    badge: '10W',
    description: '10W Clubmax FB4 integrated network laser with crisp diode beam profile',
  },
  {
    type: 'kvant_clubmax_24',
    label: 'KVANT Clubmax 24 FB4',
    shortLabel: 'Clubmax 24',
    category: 'Pro Lasers',
    subGroup: 'KVANT',
    badge: '24W',
    description: '24W Clubmax FB4 mid-arena powerhouse with wide scan angles',
  },
  {
    type: 'kvant_architect_100',
    label: 'KVANT Architect 100',
    shortLabel: 'Arch 100',
    category: 'Pro Lasers',
    subGroup: 'KVANT',
    badge: '100W',
    description: '100W sky-beam architectural cannon projecting dense vertical shafts',
  },
  {
    type: 'kvant_architect',
    label: 'KVANT Architect W500B',
    shortLabel: 'Arch W500B',
    category: 'Pro Lasers',
    subGroup: 'KVANT',
    badge: '500W',
    description: 'Massive 500W sky laser projecting ultra-thick vertical columns',
  },
  {
    type: 'kvant_logolas',
    label: 'KVANT LogoLas 24',
    shortLabel: 'LogoLas 24',
    category: 'Pro Lasers',
    subGroup: 'KVANT',
    badge: '24W',
    description: 'Architectural projector casting glowing custom text/logos',
  },

  // Brand: Lightwave International
  {
    type: 'lightwave_prism_30',
    label: 'Lightwave Prism 30W',
    shortLabel: 'LW Prism 30',
    category: 'Pro Lasers',
    subGroup: 'Lightwave',
    badge: '30W',
    description: 'Lightwave 30W Prism touring RGB laser with high-contrast liquid sheets',
  },
  {
    type: 'lightwave_prism_60',
    label: 'Lightwave Prism 60W',
    shortLabel: 'LW Prism 60',
    category: 'Pro Lasers',
    subGroup: 'Lightwave',
    badge: '60W',
    description: '60W mainstage Prism projector built for massive stadium aerials',
  },
  {
    type: 'lightwave_x_series',
    label: 'Lightwave X-Series',
    shortLabel: 'LW X-Series',
    category: 'Pro Lasers',
    subGroup: 'Lightwave',
    badge: '45W',
    description: 'Lightwave X-Series high-speed scanning system with crisp geometric cones',
  },

  // Brand: RTI (Ray Technologies)
  {
    type: 'rti_piko_20',
    label: 'RTI PIKO 20',
    shortLabel: 'PIKO 20',
    category: 'Pro Lasers',
    subGroup: 'RTI',
    badge: '20W',
    description: 'German-engineered 20W RTI PIKO OPSL unit with razor-thin divergence',
  },
  {
    type: 'rti_piko_30',
    label: 'RTI PIKO 30',
    shortLabel: 'PIKO 30',
    category: 'Pro Lasers',
    subGroup: 'RTI',
    badge: '30W',
    description: '30W RTI PIKO precision RGB laser for festival graphics & beams',
  },
  {
    type: 'rti_piko_50',
    label: 'RTI PIKO 50',
    shortLabel: 'PIKO 50',
    category: 'Pro Lasers',
    subGroup: 'RTI',
    badge: '50W',
    description: '50W RTI PIKO high-power projector with ultra-clean aerial collimation',
  },
  {
    type: 'rti_nano_30',
    label: 'RTI NANO 30',
    shortLabel: 'NANO 30',
    category: 'Pro Lasers',
    subGroup: 'RTI',
    badge: '30W',
    description: '30W RTI NANO heavy-duty waterproof touring chassis',
  },
  {
    type: 'rti_nano_60',
    label: 'RTI NANO 60',
    shortLabel: 'NANO 60',
    category: 'Pro Lasers',
    subGroup: 'RTI',
    badge: '60W',
    description: '60W RTI NANO stadium monster with wide thick beams & high brightness',
  },
  {
    type: 'rti_nano_120',
    label: 'RTI NANO 120',
    shortLabel: 'NANO 120',
    category: 'Pro Lasers',
    subGroup: 'RTI',
    badge: '120W',
    description: '120W RTI NANO mega-stadium laser blasting colossal 40m sky beams',
  },

  // Brand: LaserAnimation Sollinger
  {
    type: 'las_phaenon_30',
    label: 'LaserAnimation PHAENON X 30000',
    shortLabel: 'PHAENON 30k',
    category: 'Pro Lasers',
    subGroup: 'Sollinger',
    badge: '30W',
    description: '30W PHAENON X reference-grade optical beam perfection',
  },
  {
    type: 'las_phaenon_60',
    label: 'LaserAnimation PHAENON X 60000',
    shortLabel: 'PHAENON 60k',
    category: 'Pro Lasers',
    subGroup: 'Sollinger',
    badge: '60W',
    description: '60W PHAENON X stadium flagship with extreme luminance & clarity',
  },
  {
    type: 'las_blitz',
    label: 'LaserAnimation BLITZ Series',
    shortLabel: 'BLITZ',
    category: 'Pro Lasers',
    subGroup: 'Sollinger',
    badge: '25W',
    description: 'Ultra-fast vector wireframe & aerial strobe laser projector',
  },

  // Brand: tarm & Laserworld
  {
    type: 'tarm_10',
    label: 'tarm 10',
    shortLabel: 'tarm 10',
    category: 'Pro Lasers',
    subGroup: 'tarm & LW',
    badge: '10W',
    description: '10W Swiss tarm high-speed graphics & tight beam projector',
  },
  {
    type: 'tarm_20',
    label: 'tarm 20',
    shortLabel: 'tarm 20',
    category: 'Pro Lasers',
    subGroup: 'tarm & LW',
    badge: '20W',
    description: '20W high-speed graphics laser projecting crisp 3D wireframes',
  },
  {
    type: 'tarm_30',
    label: 'tarm 30',
    shortLabel: 'tarm 30',
    category: 'Pro Lasers',
    subGroup: 'tarm & LW',
    badge: '30W',
    description: '30W tarm festival projector for ultra-sharp aerials & graphics',
  },
  {
    type: 'tarm_40',
    label: 'tarm 40',
    shortLabel: 'tarm 40',
    category: 'Pro Lasers',
    subGroup: 'tarm & LW',
    badge: '40W',
    description: '40W tarm stadium system delivering thick vibrant long-throw beams',
  },
  {
    type: 'pl_10000',
    label: 'Laserworld PL-10.000RGB',
    shortLabel: 'PL-10.000',
    category: 'Pro Lasers',
    subGroup: 'tarm & LW',
    badge: '10W',
    description: '10W Purelight festival laser for liquid cones & beam fountains',
  },
  {
    type: 'pl_20000',
    label: 'Laserworld PL-20.000RGB',
    shortLabel: 'PL-20.000',
    category: 'Pro Lasers',
    subGroup: 'tarm & LW',
    badge: '20W',
    description: '20W Purelight outdoor projector with rich balanced RGB output',
  },
  {
    type: 'pl_30000',
    label: 'Laserworld PL-30.000RGB',
    shortLabel: 'PL-30.000',
    category: 'Pro Lasers',
    subGroup: 'tarm & LW',
    badge: '30W',
    description: '30W Purelight flagship throwing dense festival beam fans',
  },
  {
    type: 'beambar_10r',
    label: 'Laserworld BeamBar 10R-638',
    shortLabel: 'BeamBar 10',
    category: 'Pro Lasers',
    subGroup: 'tarm & LW',
    badge: '10-Ap',
    description: '10-aperture beam bar creating a wall of parallel razor beams',
  },
  {
    type: 'ds_1000rgb',
    label: 'Laserworld DS-1000RGB MK4',
    shortLabel: 'DS-1000',
    category: 'Pro Lasers',
    subGroup: 'tarm & LW',
    badge: '1W',
    description: 'Compact 1W diode laser for tight truss accents & club rigs',
  },

  // Brand: Specialty Pro Lasers
  {
    type: 'ivl_photon',
    label: 'Minuit Une IVL Photon',
    shortLabel: 'IVL Photon',
    category: 'Pro Lasers',
    subGroup: 'Other',
    badge: 'IVL',
    description: 'Circular futuristic housing projecting 3D volumetric light curtains',
  },
  {
    type: 'skywriter_m20',
    label: 'X-Laser Skywriter HPX M-20',
    shortLabel: 'Skywriter',
    category: 'Pro Lasers',
    subGroup: 'Other',
    badge: '20W',
    description: 'Audience scanning laser sweeping soft wide diffused sheets',
  },
  {
    type: 'scorpion_dual',
    label: 'Chauvet DJ Scorpion Dual RGB',
    shortLabel: 'Scorpion Dual',
    category: 'Pro Lasers',
    subGroup: 'Other',
    badge: 'Dual',
    description: 'Dual-aperture laser shooting crisscrossing RGB patterns',
  },

  // ================== PRO LIGHTING & FX ==================
  // Movers & Blinders
  {
    type: 'beam_mover',
    label: 'Beam Moving Head',
    shortLabel: 'Beam MH',
    category: 'Lighting & FX',
    subGroup: 'Movers & Blinders',
    badge: 'Beam',
    description: 'Sharp narrow aerial volumetric beam fixture',
  },
  {
    type: 'wash_mover',
    label: 'Wash Moving Head',
    shortLabel: 'Wash MH',
    category: 'Lighting & FX',
    subGroup: 'Movers & Blinders',
    badge: 'Wash',
    description: 'Wide-angle soft LED stage wash mover',
  },
  {
    type: 'blinder',
    label: 'Audience Blinder',
    shortLabel: 'Blinder',
    category: 'Lighting & FX',
    subGroup: 'Movers & Blinders',
    badge: '4-Cell',
    description: '4-cell warm tungsten crowd blinder array',
  },

  // LED Pixel Bars & Tubes
  {
    type: 'astera_titan_tube',
    label: 'Astera Titan Tube',
    shortLabel: 'Titan Tube',
    category: 'Lighting & FX',
    subGroup: 'Pixel Bars & Tubes',
    badge: '16px',
    description: '1m wireless 16-pixel RGBMA LED tube with smooth pixel chases',
  },
  {
    type: 'astera_helios_tube',
    label: 'Astera Helios Tube',
    shortLabel: 'Helios Tube',
    category: 'Lighting & FX',
    subGroup: 'Pixel Bars & Tubes',
    badge: '8px',
    description: 'Compact 0.5m 8-pixel LED tube for truss & DJ booth accents',
  },
  {
    type: 'glp_x4_bar_20',
    label: 'GLP Impression X4 Bar 20',
    shortLabel: 'X4 Bar 20',
    category: 'Lighting & FX',
    subGroup: 'Pixel Bars & Tubes',
    badge: '20px Tilt',
    description: '1m motorized tilt batten with 20 individual RGBW pixel blades',
  },
  {
    type: 'glp_x5_bar_1000',
    label: 'GLP Impression X5 Bar 1000',
    shortLabel: 'X5 Bar 1k',
    category: 'Lighting & FX',
    subGroup: 'Pixel Bars & Tubes',
    badge: '18px Tilt',
    description: 'High-output motorized 18-cell RGBL linear tilt bar with bright curtain',
  },
  {
    type: 'chauvet_pxl_bar_16',
    label: 'Chauvet COLORado PXL Bar 16',
    shortLabel: 'PXL Bar 16',
    category: 'Lighting & FX',
    subGroup: 'Pixel Bars & Tubes',
    badge: '16px Tilt',
    description: 'IP65 motorized tiltable 16-zone RGBW pixel batten',
  },
  {
    type: 'chauvet_strike_array_4',
    label: 'Chauvet Strike Array 4',
    shortLabel: 'Strike 4',
    category: 'Lighting & FX',
    subGroup: 'Pixel Bars & Tubes',
    badge: '4-Pod',
    description: '4-pod high-output warm/amber audience blinder & strobe matrix',
  },
  {
    type: 'ayrton_magicblade_r',
    label: 'Ayrton MagicBlade-R',
    shortLabel: 'MagicBlade',
    category: 'Lighting & FX',
    subGroup: 'Pixel Bars & Tubes',
    badge: '7-Beam',
    description: 'Continuous pan/tilt 7-emitter narrow beam pixel blade',
  },

  // Hybrid Strobes (Pixel Chase)
  {
    type: 'glp_jdc1',
    label: 'GLP JDC1',
    shortLabel: 'GLP JDC1',
    category: 'Lighting & FX',
    subGroup: 'Hybrid Strobes',
    badge: 'Strobe',
    description: 'Motorized tilt hybrid strobe with white tube + RGB pixel wash plates',
  },
  {
    type: 'glp_jdc2_ip',
    label: 'GLP JDC2 IP',
    shortLabel: 'GLP JDC2 IP',
    category: 'Lighting & FX',
    subGroup: 'Hybrid Strobes',
    badge: 'IP Strobe',
    description: 'Next-gen outdoor dual-zone DigiFX hybrid beam strobe & RGB aura',
  },
  {
    type: 'martin_atomic_3000',
    label: 'Martin Atomic 3000 LED',
    shortLabel: 'Atomic 3000',
    category: 'Lighting & FX',
    subGroup: 'Hybrid Strobes',
    badge: 'Blinder',
    description: 'Classic touring 3000W xenon-style strobe with RGB Aura reflector',
  },
  {
    type: 'sgm_q7_q8',
    label: 'SGM Q-7 / Q-8',
    shortLabel: 'SGM Q-7/Q-8',
    category: 'Lighting & FX',
    subGroup: 'Hybrid Strobes',
    badge: 'Flood',
    description: 'IP65 dual-segment RGBW floodlight & high-impact pixel strobe',
  },
  {
    type: 'robe_tetra2',
    label: 'Robe Tetra2',
    shortLabel: 'Tetra2',
    category: 'Lighting & FX',
    subGroup: 'Hybrid Strobes',
    badge: '18px Tilt',
    description: '1m moving linear bar with 18 tight beams & MCFE flower pixels',
  },
  {
    type: 'robe_tetrax',
    label: 'Robe TetraX',
    shortLabel: 'TetraX',
    category: 'Lighting & FX',
    subGroup: 'Hybrid Strobes',
    badge: '360° Tilt',
    description: 'Continuous 360° pan/tilt moving pixel strobe & beam blade array',
  },

  // Kinetic & Winch Systems
  {
    type: 'kinetic_winch',
    label: 'Kinetic Lights (Kinesys)',
    shortLabel: 'Kinesys Winch',
    category: 'Lighting & FX',
    subGroup: 'Kinetic & Pixel',
    badge: 'Winch',
    description: '5-drop motorized DMX winch bar with smooth vertical wave motion & RGB spheres',
  },
  {
    type: 'madrix_pixel_ctrl',
    label: 'Madrix Luna / Nebula',
    shortLabel: 'Madrix Ctrl',
    category: 'Lighting & FX',
    subGroup: 'Kinetic & Pixel',
    badge: 'Art-Net',
    description: 'Art-Net pixel controller boosting sequential chases across stage bars & strobes',
  },

  // Atmospheric & Pyro FX
  {
    type: 'cryo_jet',
    label: 'CO2 Cryo Jet',
    shortLabel: 'Cryo Jet',
    category: 'Lighting & FX',
    subGroup: 'Atmos & Pyro',
    description: 'Pressurized cryogenic plume cannon',
  },
  {
    type: 'spark_fountain',
    label: 'Cold Spark Fountain',
    shortLabel: 'Sparks',
    category: 'Lighting & FX',
    subGroup: 'Atmos & Pyro',
    description: 'Upward golden cold-spark pyrotechnic unit',
  },
  {
    type: 'flame_jet',
    label: 'Stage Flame Thrower',
    shortLabel: 'Flame Jet',
    category: 'Lighting & FX',
    subGroup: 'Atmos & Pyro',
    description: 'DMX fire projector shooting tall volumetric orange/gold flame plumes',
  },
  {
    type: 'flame_cannon',
    label: 'Flame Cannon (Pyro Projector)',
    shortLabel: 'Flame Cannon',
    category: 'Lighting & FX',
    subGroup: 'Atmos & Pyro',
    badge: 'Pyro',
    description: 'High-pressure festival pyro cannon launching tall volumetric fireballs, embers & smoke plumes',
  },
  {
    type: 'haze_machine',
    label: 'Haze Machine',
    shortLabel: 'Haze',
    category: 'Lighting & FX',
    subGroup: 'Atmos & Pyro',
    description: 'Touring atmospheric haze generator',
  },

  // ================== CONTROL SYSTEMS & SOFTWARE HUBS ==================
  // Laser Control
  {
    type: 'pangolin_fb4',
    label: 'Pangolin FB4 (External / Integrated)',
    shortLabel: 'Pangolin FB4',
    category: 'Control Hubs',
    subGroup: 'Laser Control',
    badge: 'FB4',
    description: 'Network laser playback interface unlocking tight synced FB4 beam presets',
  },
  {
    type: 'pangolin_beyond',
    label: 'Pangolin BEYOND Software',
    shortLabel: 'BEYOND',
    category: 'Control Hubs',
    subGroup: 'Laser Control',
    badge: '3D Cue',
    description: 'Workstation hub unlocking multi-zone 3D BEYOND aerial timeline cues',
  },
  {
    type: 'pangolin_quickshow',
    label: 'Pangolin QuickShow',
    shortLabel: 'QuickShow',
    category: 'Control Hubs',
    subGroup: 'Laser Control',
    badge: 'Live FX',
    description: 'Fast live laser cue station for instant beat-synced fan & tunnel drops',
  },

  // Lighting Consoles & Visual Sync
  {
    type: 'ma_grandma3',
    label: 'MA Lighting grandMA3',
    shortLabel: 'grandMA3',
    category: 'Control Hubs',
    subGroup: 'Consoles & Visuals',
    badge: 'DMX Desk',
    description: 'Flagship touring lighting console unlocking MA3 multi-fixture timecode looks',
  },
  {
    type: 'chamsys_magicq',
    label: 'Chamsys MagicQ',
    shortLabel: 'MagicQ',
    category: 'Control Hubs',
    subGroup: 'Consoles & Visuals',
    badge: 'Console',
    description: 'Pro festival console unlocking high-energy MagicQ pixel chase & sweep macros',
  },
  {
    type: 'avolites_titan',
    label: 'Avolites Titan',
    shortLabel: 'Avo Titan',
    category: 'Control Hubs',
    subGroup: 'Consoles & Visuals',
    badge: 'Busking',
    description: 'Busking lighting desk for rapid color-bump & shutter strobe accents',
  },
  {
    type: 'resolume_arena',
    label: 'Resolume Arena (Visual Sync)',
    shortLabel: 'Resolume',
    category: 'Control Hubs',
    subGroup: 'Consoles & Visuals',
    badge: 'VJ Sync',
    description: 'Media server synchronizing LED wall visuals, pixel bars & stage color themes',
  },

  // ================== CROWD & BARRIERS ==================
  {
    type: 'mojo_barrier',
    label: 'Mojo Aluminum Crowd Barrier',
    shortLabel: 'Barrier',
    category: 'Crowd & Barriers',
    description: 'Folding aluminum front-of-stage barricade with slanted kick-plate & end-to-end snap',
  },
  {
    type: 'crowd_small',
    label: 'Small Crowd Cluster',
    shortLabel: 'Crowd S',
    category: 'Crowd & Barriers',
    description: 'Compact group of 7 stylized light-reactive concertgoers',
  },
  {
    type: 'crowd_row',
    label: 'Front-Row Crowd Line',
    shortLabel: 'Crowd Row',
    category: 'Crowd & Barriers',
    description: 'Front-row concert line (14 fans) sized to pack behind Mojo barricades',
  },
  {
    type: 'crowd_large',
    label: 'Festival Crowd Patch',
    shortLabel: 'Crowd XL',
    category: 'Crowd & Barriers',
    description: 'Dense festival crowd block (32 fans) with subtle sway & rim-light response',
  },
  {
    type: 'foh_booth',
    label: 'FOH Mixing & Lighting Booth',
    shortLabel: 'FOH Booth',
    category: 'Crowd & Barriers',
    description: 'Elevated front-of-house truss canopy riser with dual lighting & audio desks',
  },
];

export interface ControlHubPreset {
  id: ControlSystemId;
  shortName: string;
  title: string;
  accentHex: string;
  patch: Partial<ConsoleState>;
}

export const CONTROL_HUB_PRESETS: Record<ControlSystemId, ControlHubPreset> = {
  pangolin_fb4: {
    id: 'pangolin_fb4',
    shortName: 'FB4',
    title: 'Pangolin FB4 Network Sync',
    accentHex: '#22d3ee',
    patch: {
      activeControlMode: 'pangolin_fb4',
      laserPattern: 'x_beams',
      laserColorPalette: 'cyber_cyan',
      laserDualSplit: true,
      beamZoom: 1.15,
      patternRotate: 0.25,
    },
  },
  pangolin_beyond: {
    id: 'pangolin_beyond',
    shortName: 'BEYOND',
    title: 'Pangolin BEYOND 3D Show',
    accentHex: '#38bdf8',
    patch: {
      activeControlMode: 'pangolin_beyond',
      laserPattern: 'kaleidoscope',
      laserColorPalette: 'uv_purple',
      laserDualSplit: true,
      prismGobo: true,
      beamTwist: true,
      patternRotate: 0.45,
      beamSpread: 0.72,
    },
  },
  pangolin_quickshow: {
    id: 'pangolin_quickshow',
    shortName: 'QuickShow',
    title: 'Pangolin QuickShow Live Cue',
    accentHex: '#34d399',
    patch: {
      activeControlMode: 'pangolin_quickshow',
      laserPattern: 'fan',
      laserColorPalette: 'toxic_green',
      horizontalPanScan: true,
      verticalSweep: true,
      beamSpread: 0.68,
    },
  },
  ma_grandma3: {
    id: 'ma_grandma3',
    shortName: 'grandMA3',
    title: 'MA Lighting grandMA3 Timecode',
    accentHex: '#fbbf24',
    patch: {
      activeControlMode: 'ma_grandma3',
      lightColorPalette: 'amber',
      ledColorPalette: 'gold',
      movementPreset: 'circle',
      movementSpeed: 0.62,
      horizontalPanScan: true,
      verticalSweep: true,
    },
  },
  chamsys_magicq: {
    id: 'chamsys_magicq',
    shortName: 'MagicQ',
    title: 'Chamsys MagicQ Pixel Chase',
    accentHex: '#a78bfa',
    patch: {
      activeControlMode: 'chamsys_magicq',
      lightColorPalette: 'color_chase',
      ledColorPalette: 'electric_purple',
      movementPreset: 'tilt_wave',
      movementSpeed: 0.74,
      prismGobo: true,
    },
  },
  avolites_titan: {
    id: 'avolites_titan',
    shortName: 'Titan',
    title: 'Avolites Titan Busk Look',
    accentHex: '#fb7185',
    patch: {
      activeControlMode: 'avolites_titan',
      lightColorPalette: 'deep_red',
      laserColorPalette: 'crimson_red',
      chopShutter: true,
      movementSpeed: 0.68,
    },
  },
  resolume_arena: {
    id: 'resolume_arena',
    shortName: 'Resolume',
    title: 'Resolume Arena Visual Sync',
    accentHex: '#e879f9',
    patch: {
      activeControlMode: 'resolume_arena',
      ledColorPalette: 'rgb_spectrum',
      lightColorPalette: 'cyan',
      laserColorPalette: 'rainbow',
      rainbowSpeed: 1.35,
      ledBrightness: 1.2,
    },
  },
};

export interface VoxelBlock {
  id: string;
  type: BlockType;
  gx: number;
  gy: number;
  gz: number;
  rotY: number;
  rotX?: number;
  rotZ?: number;
  shape?: StageShape;
  scaleW?: StageWidthScale;
  scaleH?: StageHeightScale;
  ledW?: number;
  ledH?: number;
  ledPoints?: Array<[number, number]>;
  ledIsLogo?: boolean;
  ledIsMainCenter?: boolean;
  trussLen?: TrussSpanLength;
  whiteCanopy?: boolean;
  calibration?: Partial<FixtureCalibration>;
}

export type PitchFlipMode = 'upright' | 'flip_180' | 'tilt_down' | 'tilt_up';

export function getPitchFlipAngles(mode: PitchFlipMode): {
  rotX: number;
  rotZ: number;
  shortLabel: string;
  title: string;
} {
  switch (mode) {
    case 'flip_180':
      return {
        rotX: 0,
        rotZ: Math.PI,
        shortLabel: '180°',
        title: 'Flipped 180° Upside-Down (Under-Hung Truss Rigging)',
      };
    case 'tilt_down':
      return {
        rotX: Math.PI / 4,
        rotZ: 0,
        shortLabel: '+45°',
        title: 'Tilted +45° Forward / Downward',
      };
    case 'tilt_up':
      return {
        rotX: -Math.PI / 4,
        rotZ: 0,
        shortLabel: '-45°',
        title: 'Tilted -45° Upward',
      };
    default:
      return {
        rotX: 0,
        rotZ: 0,
        shortLabel: '0°',
        title: 'Upright (0°) — Click to flip 180° or tilt ±45°',
      };
  }
}

export type LaserPattern =
  | 'fan'
  | 'x_beams'
  | 'tunnel'
  | 'liquid_sky'
  | 'grid_3d'
  | 'parallel_curtain'
  | 'ivl_curtain'
  | 'cone'
  | 'logo_text'
  | 'double_helix'
  | 'prism_starburst'
  | 'sine_wave_sheet'
  | 'sky_pillars'
  | 'cross_matrix'
  | 'kaleidoscope'
  | 'wave'
  | 'matrix'
  | 'spiral'
  | 'prism_split'
  | 'horizon_sweep'
  | 'single_beam'
  | 'blackout';

export type MovementPreset =
  | 'sweep'
  | 'circle'
  | 'tilt_wave'
  | 'strobe_blast'
  | 'center_focus';

export type ColorPaletteId =
  | 'green_532'
  | 'blue_450'
  | 'red_638'
  | 'cyan'
  | 'gold'
  | 'purple'
  | 'white'
  | 'green'
  | 'red'
  | 'rainbow'
  | 'custom';

export type LaserColorBankId =
  | 'toxic_green'
  | 'crimson_red'
  | 'royal_blue'
  | 'cyber_cyan'
  | 'uv_purple'
  | 'gold'
  | 'white'
  | 'rainbow';

export type BeamLightColorBankId =
  | 'pure_white'
  | 'warm_tungsten'
  | 'ice_blue'
  | 'deep_red'
  | 'electric_purple'
  | 'amber'
  | 'cyan'
  | 'color_chase';

export type LedWallColorBankId =
  | 'original'
  | 'cyber_cyan'
  | 'crimson_red'
  | 'toxic_green'
  | 'electric_purple'
  | 'pure_white'
  | 'gold'
  | 'rgb_spectrum';

export type CameraPresetId = 'front' | 'top' | 'dj' | 'crowd' | 'rail';

export type FixtureGroupKey =
  | 'allLasers'
  | 'ivlCurtains'
  | 'skyLasers'
  | 'beamBars'
  | 'movingHeads'
  | 'ledWall';

export type ActiveFixtureGroups = Record<FixtureGroupKey, boolean>;

export interface LaserGroupOverride {
  enabled: boolean;
  colorPalette: ColorPaletteId | 'inherit';
  customColor: string;
  pattern: LaserPattern | 'inherit';
}

export interface CueSnapshot {
  id: number; // 1..8
  name: string;
  occupied: boolean;
  laserPattern: LaserPattern;
  colorPalette: ColorPaletteId;
  laserColorPalette?: LaserColorBankId;
  laserDualSplit?: boolean;
  lightColorPalette?: BeamLightColorBankId;
  ledColorPalette?: LedWallColorBankId;
  customColor: string;
  secondaryCustomColor: string;
  dualColorSplit: boolean;
  masterDimmer: number;
  manualTiltHeight: number;
  beamSpread?: number;
  patternRotate?: number;
  movementSpeed: number;
  hazeDensity: number;
  bloomStrength: number;
  beamZoom: number;
  ivlCurtainTilt: number;
  moverPanOffset: number;
  moverTiltOffset: number;
  manualTiltHold: boolean;
  verticalSweep: boolean;
  horizontalPanScan: boolean;
  beamTwist: boolean;
  prismGobo: boolean;
  chopShutter: boolean;
  logoLasText: string;
  activeGroups: ActiveFixtureGroups;
  dmxGroups: ActiveDmxGroups;
}

export interface ConsoleState {
  masterPower: boolean;
  activeGroups: ActiveFixtureGroups;
  dmxGroups: ActiveDmxGroups;
  laserPattern: LaserPattern;
  movementPreset: MovementPreset;
  // 6 Pro Vertical DMX Faders (0..1)
  masterDimmer: number;
  manualTiltHeight: number;
  beamSpread: number;
  patternRotate: number;
  movementSpeed: number;
  hazeDensity: number;
  // Precision Rotary Dials & Optics
  bpm: number;
  bloomStrength: number;
  beamZoom: number;
  ivlCurtainTilt: number;
  ledBrightness: number;
  // Legacy / Compatibility Unified Color Fields
  colorPalette: ColorPaletteId;
  customColor: string;
  secondaryCustomColor: string;
  dualColorSplit: boolean;
  rainbowSpeed: number;
  // Independent Multi-Channel Color Banks (Lasers vs. Stage Lights/Beams vs. LED Wall)
  laserColorPalette: LaserColorBankId;
  laserDualSplit: boolean;
  lightColorPalette: BeamLightColorBankId;
  ledColorPalette: LedWallColorBankId;
  // Logo / Per-model overrides & FX Rig Calibration
  logoLasText: string;
  laserGroups: Partial<Record<ProLaserModelId, LaserGroupOverride>>;
  modelCalibrations: Partial<Record<BlockType, Partial<FixtureCalibration>>>;
  savedCues: CueSnapshot[];
  activeCueId: number | null;
  // 2D XY Pan / Tilt Touch Pad
  moverPanOffset: number;
  moverTiltOffset: number;
  // Motion & Optics Toggles
  manualTiltHold: boolean;
  verticalSweep: boolean;
  horizontalPanScan: boolean;
  beamTwist: boolean;
  prismGobo: boolean;
  chopShutter: boolean;
  cinemaOrbit: boolean;
  cinemaPath?: CinemaPathConfig;
  // Instant Momentary Flash Keys (Hold-to-Fire & Triggers)
  laserOverdriveHold: boolean;
  manualBlinderHold: boolean;
  manualStrobeHold: boolean;
  cryoBurst: boolean;
  sparksBurst: boolean;
  flamesBurst: boolean;
  flameCannonHold?: boolean;
  megaSmokeActive: boolean;
  fireworksSeq?: number;
  fakeoutHold: boolean;
  momentaryBlackoutHold: boolean;
  // Live Show Macros, Remote Cam Sync, Bass Shake & Branding
  bassShakeEnabled: boolean;
  ledBrandBanner: boolean;
  activeControlMode?: ControlSystemId | null;
  madrixActive?: boolean;
  calibrationPreview?: boolean;
  heavyDropSeq?: number;
  activeCamPreset?: CameraPresetId;
  camPresetSeq?: number;
  // Tilt Beat Auto-Sweep (140-170 BPM) & Hold Kick-Snare Audio Sync
  tiltBeatAutoActive?: boolean;
  tiltBeatBpm?: number;
  tiltKickSnareHold?: boolean;
  // Legacy / Compatibility fields kept optional-safe
  beatSensitivity: number;
  kickSyncEnabled: boolean;
  snareSyncEnabled: boolean;
  verticalTiltRange: number;
  audioSyncOffsetMs: number;
}

export type AudioSourceType = 'none' | 'synth' | 'file' | 'mic' | 'remote';

export type ControllerSoundOutput = 'display' | 'both';

export interface AudioMetrics {
  bass: number;
  mid: number;
  high: number;
  energy: number;
  beatPulse: number;
  kickPulse: number;
  snarePulse: number;
  kickLift: number;
  snareDip: number;
  kickHit: boolean;
  snareHit: boolean;
  snareSnapStep: number;
}

export interface AudioStatus {
  source: AudioSourceType;
  isPlaying: boolean;
  trackName: string;
  error: string | null;
}

export const COLOR_PALETTES: Record<
  Exclude<ColorPaletteId, 'custom'>,
  { label: string; subLabel?: string; primary: string; secondary: string; swatch: string }
> = {
  green_532: {
    label: 'Pure Green',
    subLabel: '532nm',
    primary: '#00ff44',
    secondary: '#00f0ff',
    swatch: '#00ff44',
  },
  blue_450: {
    label: 'Royal Blue',
    subLabel: '450nm',
    primary: '#1e5eff',
    secondary: '#00d4ff',
    swatch: '#1e5eff',
  },
  red_638: {
    label: 'Crimson Red',
    subLabel: '638nm',
    primary: '#ff1428',
    secondary: '#ff6a00',
    swatch: '#ff1428',
  },
  cyan: {
    label: 'Cyan',
    subLabel: '488nm',
    primary: '#00f0ff',
    secondary: '#1e5eff',
    swatch: '#00f0ff',
  },
  gold: {
    label: 'Amber/Gold',
    subLabel: '589nm',
    primary: '#ffb000',
    secondary: '#ff4d00',
    swatch: '#ffb000',
  },
  purple: {
    label: 'UV Purple',
    subLabel: '405nm',
    primary: '#9d26ff',
    secondary: '#ff1ead',
    swatch: '#9d26ff',
  },
  white: {
    label: 'White',
    subLabel: 'RGB',
    primary: '#f8fafc',
    secondary: '#94a3b8',
    swatch: '#f8fafc',
  },
  green: {
    label: 'Acid',
    primary: '#39ff14',
    secondary: '#00d4aa',
    swatch: '#39ff14',
  },
  red: {
    label: 'Red',
    primary: '#ff1e3c',
    secondary: '#ff6a00',
    swatch: '#ff1e3c',
  },
  rainbow: {
    label: 'RGB',
    primary: '#00f0ff',
    secondary: '#ff1ead',
    swatch: 'conic-gradient(#ff1e3c, #ffb800, #39ff14, #00f0ff, #b829ff, #ff1e3c)',
  },
};

export const LASER_COLOR_BANKS: Record<
  LaserColorBankId,
  { label: string; primary: string; secondary: string; swatch: string; legacyId: ColorPaletteId }
> = {
  toxic_green: {
    label: 'Toxic Green',
    primary: '#39ff14',
    secondary: '#00f0ff',
    swatch: '#39ff14',
    legacyId: 'green_532',
  },
  crimson_red: {
    label: 'Crimson Red',
    primary: '#ff1428',
    secondary: '#ff6a00',
    swatch: '#ff1428',
    legacyId: 'red_638',
  },
  royal_blue: {
    label: 'Royal Blue',
    primary: '#1e5eff',
    secondary: '#00d4ff',
    swatch: '#1e5eff',
    legacyId: 'blue_450',
  },
  cyber_cyan: {
    label: 'Cyber Cyan',
    primary: '#00f0ff',
    secondary: '#1e5eff',
    swatch: '#00f0ff',
    legacyId: 'cyan',
  },
  uv_purple: {
    label: 'UV Purple',
    primary: '#9d26ff',
    secondary: '#ff1ead',
    swatch: '#9d26ff',
    legacyId: 'purple',
  },
  gold: {
    label: 'Gold',
    primary: '#ffb000',
    secondary: '#ff4d00',
    swatch: '#ffb000',
    legacyId: 'gold',
  },
  white: {
    label: 'White',
    primary: '#f8fafc',
    secondary: '#94a3b8',
    swatch: '#f8fafc',
    legacyId: 'white',
  },
  rainbow: {
    label: 'RGB Rainbow',
    primary: '#00f0ff',
    secondary: '#ff1ead',
    swatch: 'conic-gradient(#ff1e3c, #ffb800, #39ff14, #00f0ff, #b829ff, #ff1e3c)',
    legacyId: 'rainbow',
  },
};

export const LIGHT_COLOR_BANKS: Record<
  BeamLightColorBankId,
  { label: string; primary: string; secondary: string; swatch: string }
> = {
  pure_white: {
    label: 'Pure White',
    primary: '#f8fafc',
    secondary: '#cbd5e1',
    swatch: '#f8fafc',
  },
  warm_tungsten: {
    label: 'Warm Tungsten',
    primary: '#ffb454',
    secondary: '#ff8a2b',
    swatch: '#ffb454',
  },
  ice_blue: {
    label: 'Ice Blue',
    primary: '#7dd3fc',
    secondary: '#38bdf8',
    swatch: '#7dd3fc',
  },
  deep_red: {
    label: 'Deep Red',
    primary: '#f41835',
    secondary: '#b91c1c',
    swatch: '#f41835',
  },
  electric_purple: {
    label: 'Electric Purple',
    primary: '#a855f7',
    secondary: '#ec4899',
    swatch: '#a855f7',
  },
  amber: {
    label: 'Amber',
    primary: '#f59e0b',
    secondary: '#fb923c',
    swatch: '#f59e0b',
  },
  cyan: {
    label: 'Cyan',
    primary: '#00f0ff',
    secondary: '#0ea5e9',
    swatch: '#00f0ff',
  },
  color_chase: {
    label: 'Color Chase',
    primary: '#00f0ff',
    secondary: '#f43f5e',
    swatch: 'conic-gradient(#f8fafc, #7dd3fc, #a855f7, #f41835, #f59e0b, #00f0ff, #f8fafc)',
  },
};

export const LED_COLOR_BANKS: Record<
  LedWallColorBankId,
  { label: string; primary: string; secondary: string; swatch: string; tintStrength: number }
> = {
  original: {
    label: 'Original Video',
    primary: '#00f0ff',
    secondary: '#3b82f6',
    swatch: 'linear-gradient(135deg, #334155 0%, #94a3b8 50%, #f8fafc 100%)',
    tintStrength: 0.0,
  },
  cyber_cyan: {
    label: 'Cyber Cyan',
    primary: '#00f0ff',
    secondary: '#0ea5e9',
    swatch: '#00f0ff',
    tintStrength: 0.88,
  },
  crimson_red: {
    label: 'Crimson Red',
    primary: '#ff1428',
    secondary: '#b91c1c',
    swatch: '#ff1428',
    tintStrength: 0.88,
  },
  toxic_green: {
    label: 'Toxic Green',
    primary: '#39ff14',
    secondary: '#10b981',
    swatch: '#39ff14',
    tintStrength: 0.88,
  },
  electric_purple: {
    label: 'Electric Purple',
    primary: '#a855f7',
    secondary: '#ec4899',
    swatch: '#a855f7',
    tintStrength: 0.88,
  },
  pure_white: {
    label: 'Pure White',
    primary: '#f8fafc',
    secondary: '#cbd5e1',
    swatch: '#f8fafc',
    tintStrength: 0.72,
  },
  gold: {
    label: 'Gold',
    primary: '#ffb000',
    secondary: '#ff6a00',
    swatch: '#ffb000',
    tintStrength: 0.88,
  },
  rgb_spectrum: {
    label: 'RGB Spectrum',
    primary: '#00f0ff',
    secondary: '#ff1ead',
    swatch: 'conic-gradient(#ff1e3c, #ffb800, #39ff14, #00f0ff, #b829ff, #ff1e3c)',
    tintStrength: 0.85,
  },
};

export const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; position: [number, number, number]; target: [number, number, number] }
> = {
  front: {
    label: 'Front',
    position: [0, 7.5, 14.5],
    target: [0, 2.0, 0],
  },
  top: {
    label: 'Top',
    position: [0, 20.0, 2.5],
    target: [0, 0, 0],
  },
  dj: {
    label: 'Stage View',
    position: [0, 3.4, -5.5],
    target: [0, 2.2, 6.5],
  },
  crowd: {
    label: 'Angle',
    position: [10.5, 5.5, 11.5],
    target: [0, 2.0, 0],
  },
  rail: {
    label: 'Front Rail POV',
    position: [0, 1.45, 5.2],
    target: [0, 3.8, -2.5],
  },
};

export const GRID_HALF_EXTENT = 30;
export const STAGE_STORAGE_KEY = 'beyond3d_pro_stage_v2';
export const PROJECTS_STORAGE_KEY = 'beyond3d_saved_projects_v1';
export const ACTIVE_PROJECT_ID_KEY = 'beyond3d_active_project_id_v1';

export interface SavedStageProject {
  version: 1;
  id: string;
  name: string;
  updatedAt: number;
  blocks: VoxelBlock[];
  stageConfig: StageBlockConfig;
  ledConfig: LedWallConfig;
  trussConfig: TrussConfig;
  modelCalibrations: Partial<Record<BlockType, Partial<FixtureCalibration>>>;
  laserGroups: Partial<Record<ProLaserModelId, LaserGroupOverride>>;
  logoLasText: string;
  savedCues: CueSnapshot[];
  activeControlMode?: ControlSystemId | null;
  syncedFromDisplay?: boolean;
  syncedAt?: number;
}

