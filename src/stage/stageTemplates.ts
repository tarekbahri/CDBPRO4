import {
  CATALOG_ITEMS,
  TRUSS_TYPES,
  type BlockType,
  type StageHeightScale,
  type StageShape,
  type StageWidthScale,
  type TrussSpanLength,
  type VoxelBlock,
} from '../types/stage';

export type StageTemplateId =
  | 'ultra_mainstage'
  | 'boiler_room_cage'
  | 'festival_mega_rig'
  | 'techno_laser_tunnel'
  | 'sky_laser_monument'
  | 'empty_arena';

export type StageTemplateAccent = 'sky' | 'rose' | 'cyan' | 'emerald' | 'amber' | 'slate';

export interface StageTemplateMeta {
  id: StageTemplateId;
  name: string;
  subtitle: string;
  vibe: string;
  accent: StageTemplateAccent;
  itemCount: number;
  highlights: string;
}

export type TemplateBlockSpec = Omit<VoxelBlock, 'id'>;

export interface StageSetJsonPayload {
  schema: 'beyond3d-stage-set-v1';
  id?: string;
  title: string;
  name?: string;
  subtitle: string;
  vibe?: string;
  accent?: StageTemplateAccent;
  specs: string;
  highlights?: string;
  itemCount: number;
  blocks: TemplateBlockSpec[];
}

export interface CustomStageSet {
  id: string;
  title: string;
  subtitle: string;
  vibe: string;
  accent: StageTemplateAccent;
  specs: string;
  itemCount: number;
  blocks: TemplateBlockSpec[];
  createdAt: number;
}

export const CUSTOM_STAGE_SETS_STORAGE_KEY = 'beyond3d_custom_stage_sets_v1';

function buildBoilerRoomCage(): TemplateBlockSpec[] {
  const b: TemplateBlockSpec[] = [];

  // Central 360° 4m x 4m elevated DJ island (1m tall)
  for (const gz of [-1.5, -0.5, 0.5, 1.5]) {
    b.push({
      type: 'stage_block',
      gx: 0,
      gy: 0,
      gz,
      rotY: 0,
      shape: 'cube',
      scaleW: 4,
      scaleH: 1,
    });
  }

  // Central DJ Booth + Monitor Wedges + Dual 18" Subs
  b.push({ type: 'dj_deck', gx: 0, gy: 1, gz: 0.4, rotY: 0 });
  b.push({ type: 'monitor_wedge', gx: -1.15, gy: 1, gz: 0.25, rotY: -0.45 });
  b.push({ type: 'monitor_wedge', gx: 1.15, gy: 1, gz: 0.25, rotY: 0.45 });
  for (const gx of [-1.5, -0.5, 0.5, 1.5]) {
    b.push({ type: 'subwoofer', gx, gy: 0, gz: 2.45, rotY: 0 });
  }

  // 4 Open-Frame Box-Truss Corner Pillars (4m tall + top 6-way corner cubes)
  const corners: Array<[number, number]> = [
    [-4.272, -4.272],
    [4.272, -4.272],
    [-4.272, 4.272],
    [4.272, 4.272],
  ];
  for (const [cx, cz] of corners) {
    for (let gy = 0; gy < 4; gy++) {
      b.push({ type: 'truss_vertical', gx: cx, gy, gz: cz, rotY: 0 });
    }
    b.push({ type: 'truss_corner', gx: cx, gy: 3.772, gz: cz, rotY: 0 });
  }

  // Top 360° Cage Perimeter Beams (two 4x spans per side)
  for (const cz of [-4.272, 4.272]) {
    b.push({ type: 'truss_horizontal', gx: -2, gy: 3.772, gz: cz, rotY: 0, trussLen: 4 });
    b.push({ type: 'truss_horizontal', gx: 2, gy: 3.772, gz: cz, rotY: 0, trussLen: 4 });
  }
  for (const cx of [-4.272, 4.272]) {
    b.push({ type: 'truss_horizontal', gx: cx, gy: 3.772, gz: -2, rotY: Math.PI / 2, trussLen: 4 });
    b.push({ type: 'truss_horizontal', gx: cx, gy: 3.772, gz: 2, rotY: Math.PI / 2, trussLen: 4 });
  }

  // Mid-height BeamBar 10R Side Walls + Strobe Blinders mounted flush on Cage Pillars
  for (const cx of [-4.272, 4.272]) {
    const faceRot = cx < 0 ? Math.PI / 2 : -Math.PI / 2;
    const mountX = cx < 0 ? cx + 0.392 : cx - 0.392;
    for (const gz of [-2.0, 0, 2.0]) {
      b.push({ type: 'beambar_10r', gx: mountX, gy: 2.35, gz, rotY: faceRot });
    }
    b.push({ type: 'blinder', gx: mountX, gy: 3.1, gz: -1.0, rotY: faceRot });
    b.push({ type: 'blinder', gx: mountX, gy: 3.1, gz: 1.0, rotY: faceRot });
  }

  // Under-hung IVL Photon Curtains, Beam Moving Heads & Blinders on Front/Rear Overhead Cage
  for (const gx of [-3, -1, 1, 3]) {
    b.push({ type: 'ivl_photon', gx, gy: 4.0, gz: -4.272, rotY: 0, rotZ: Math.PI });
    b.push({ type: 'beam_mover', gx, gy: 4.0, gz: 4.272, rotY: 0, rotZ: Math.PI });
  }
  for (const gx of [-2, 0, 2]) {
    b.push({ type: 'blinder', gx, gy: 4.07, gz: 4.272, rotY: 0, rotZ: Math.PI });
    b.push({ type: 'beambar_10r', gx, gy: 4.12, gz: -4.272, rotY: 0, rotZ: Math.PI });
  }

  // Side Overhead Truss Wash Movers + Scorpion Dual Lasers aiming into the cage
  for (const cx of [-4.272, 4.272]) {
    const inwardYaw = cx < 0 ? Math.PI / 2 : -Math.PI / 2;
    b.push({ type: 'wash_mover', gx: cx, gy: 4.0, gz: -2.0, rotY: inwardYaw, rotZ: Math.PI });
    b.push({ type: 'wash_mover', gx: cx, gy: 4.0, gz: 2.0, rotY: inwardYaw, rotZ: Math.PI });
    b.push({ type: 'scorpion_dual', gx: cx, gy: 4.08, gz: 0, rotY: inwardYaw, rotZ: Math.PI });
  }

  // Haze & CO2 Cryo Jets on cage floor corners
  b.push({ type: 'haze_machine', gx: -3.2, gy: 0, gz: -3.2, rotY: Math.PI / 4 });
  b.push({ type: 'haze_machine', gx: 3.2, gy: 0, gz: -3.2, rotY: -Math.PI / 4 });
  b.push({ type: 'cryo_jet', gx: -1.8, gy: 1, gz: 1.8, rotY: 0 });
  b.push({ type: 'cryo_jet', gx: 1.8, gy: 1, gz: 1.8, rotY: 0 });

  // 360° Close-Range Mojo Barricade Perimeter + Crowd
  for (let x = -3; x <= 3; x++) {
    b.push({ type: 'mojo_barrier', gx: x, gy: 0, gz: 5.5, rotY: 0 });
    b.push({ type: 'mojo_barrier', gx: x, gy: 0, gz: -5.5, rotY: Math.PI });
  }
  for (let z = -4; z <= 4; z++) {
    b.push({ type: 'mojo_barrier', gx: -5.5, gy: 0, gz: z, rotY: -Math.PI / 2 });
    b.push({ type: 'mojo_barrier', gx: 5.5, gy: 0, gz: z, rotY: Math.PI / 2 });
  }
  b.push({ type: 'crowd_row', gx: -2, gy: 0, gz: 7.1, rotY: 0 });
  b.push({ type: 'crowd_row', gx: 2, gy: 0, gz: 7.1, rotY: 0 });
  b.push({ type: 'crowd_small', gx: -7.1, gy: 0, gz: 0, rotY: Math.PI / 2 });
  b.push({ type: 'crowd_small', gx: 7.1, gy: 0, gz: 0, rotY: -Math.PI / 2 });
  b.push({ type: 'crowd_large', gx: -2.4, gy: 0, gz: 10.6, rotY: 0 });
  b.push({ type: 'crowd_large', gx: 2.4, gy: 0, gz: 10.6, rotY: 0 });

  return b;
}

function buildFestivalMegaRig(): TemplateBlockSpec[] {
  const b: TemplateBlockSpec[] = [];

  // Multi-tier Stage Deck (12m wide x 5m deep, 1m base + 0.5m elevated DJ riser)
  for (const gx of [-4, 0, 4]) {
    for (const gz of [-4.5, -3.5, -2.5, -1.5, -0.5]) {
      b.push({
        type: 'stage_block',
        gx,
        gy: 0,
        gz,
        rotY: 0,
        shape: 'cube',
        scaleW: 4,
        scaleH: 1,
      });
    }
  }
  // Upper DJ / Laser Riser Tier
  b.push({
    type: 'stage_block',
    gx: 0,
    gy: 1,
    gz: -2.2,
    rotY: 0,
    shape: 'cube',
    scaleW: 4,
    scaleH: 0.5,
  });
  b.push({
    type: 'stage_block',
    gx: 0,
    gy: 1,
    gz: -1.2,
    rotY: 0,
    shape: 'cube',
    scaleW: 4,
    scaleH: 0.5,
  });
  b.push({ type: 'dj_deck', gx: 0, gy: 1.5, gz: -0.95, rotY: 0 });
  b.push({ type: 'monitor_wedge', gx: -1.2, gy: 1.5, gz: -1.1, rotY: -0.35 });
  b.push({ type: 'monitor_wedge', gx: 1.2, gy: 1.5, gz: -1.1, rotY: 0.35 });

  // Giant Central LED Video Wall (10m x 4m)
  b.push({ type: 'led_wall', gx: 0, gy: 1, gz: -4.2, rotY: 0, ledW: 10, ledH: 4 });

  // 4 Main Tower Pillars (6m tall) supporting front & rear grid + Pitched Gable Canopy Roof
  const towers: Array<[number, number]> = [
    [-6.272, -4.5],
    [6.272, -4.5],
    [-6.272, 0.2],
    [6.272, 0.2],
  ];
  for (const [tx, tz] of towers) {
    for (let gy = 0; gy < 6; gy++) {
      b.push({ type: 'truss_vertical', gx: tx, gy, gz: tz, rotY: 0 });
    }
    b.push({ type: 'truss_corner', gx: tx, gy: 5.772, gz: tz, rotY: 0 });
  }

  // Front & Rear Overhead Span Bridges (3 x 4m beams = 12m clear span)
  for (const tz of [-4.5, 0.2]) {
    for (const gx of [-4, 0, 4]) {
      b.push({ type: 'truss_horizontal', gx, gy: 5.772, gz: tz, rotY: 0, trussLen: 4 });
    }
  }
  // Side Tie Beams
  for (const tx of [-6.272, 6.272]) {
    b.push({ type: 'truss_horizontal', gx: tx, gy: 5.772, gz: -2.15, rotY: Math.PI / 2, trussLen: 4 });
  }

  // Pitched Gable Truss Roof Canopy across stage
  for (const gx of [-4, 0, 4]) {
    b.push({
      type: 'truss_gable',
      gx,
      gy: 6.38,
      gz: -2.15,
      rotY: 0,
      whiteCanopy: true,
    });
  }

  // PA Wings: Fly-Bars + Curved Line Array Speaker Hangs (Left & Right)
  b.push({ type: 'truss_flybar', gx: -7.26, gy: 5.65, gz: 0.2, rotY: Math.PI });
  b.push({ type: 'line_array', gx: -8.04, gy: 4.89, gz: 0.2, rotY: 0 });
  b.push({ type: 'truss_flybar', gx: 7.26, gy: 5.65, gz: 0.2, rotY: 0 });
  b.push({ type: 'line_array', gx: 8.04, gy: 4.89, gz: 0.2, rotY: 0 });

  // Dual 18" Ground Sub Array across the stage apron
  for (const gx of [-6, -5, -4, -3, 3, 4, 5, 6]) {
    b.push({ type: 'subwoofer', gx, gy: 0, gz: 0.45, rotY: 0 });
  }

  // Under-hung Moving Head Beams, Washes, Blinders & KVANT Spectrum 33 Stadium Lasers
  for (const gx of [-5, -3, -1, 1, 3, 5]) {
    b.push({ type: 'beam_mover', gx, gy: 6.0, gz: 0.2, rotY: 0, rotZ: Math.PI });
  }
  for (const gx of [-4, -2, 0, 2, 4]) {
    b.push({ type: 'blinder', gx, gy: 6.07, gz: 0.2, rotY: 0, rotZ: Math.PI });
    b.push({ type: 'wash_mover', gx, gy: 6.0, gz: -4.5, rotY: 0, rotZ: Math.PI });
  }
  for (const gx of [-4.5, -1.5, 1.5, 4.5]) {
    b.push({ type: 'kvant_spectrum', gx, gy: 6.08, gz: 0.2, rotY: 0, rotZ: Math.PI });
  }
  // Upright Stage-Edge Lasers, Cold Sparks & CO2 Cryo Jets
  for (const gx of [-3.5, 3.5]) {
    b.push({ type: 'kvant_spectrum', gx, gy: 1, gz: -0.25, rotY: 0 });
    b.push({ type: 'cryo_jet', gx: gx * 0.7, gy: 1, gz: -0.2, rotY: 0 });
  }
  for (const gx of [-5, -2.5, 2.5, 5]) {
    b.push({ type: 'spark_fountain', gx, gy: 1, gz: -0.2, rotY: 0 });
  }
  for (const gx of [-4.2, -1.5, 1.5, 4.2]) {
    b.push({ type: 'flame_jet', gx, gy: 1, gz: -0.15, rotY: 0 });
  }
  for (const gx of [-5.5, -2.5, 2.5, 5.5]) {
    b.push({ type: 'flame_cannon', gx, gy: 1, gz: -0.28, rotY: 0 });
  }
  b.push({ type: 'haze_machine', gx: -5.2, gy: 1, gz: -3.2, rotY: 0 });
  b.push({ type: 'haze_machine', gx: 5.2, gy: 1, gz: -3.2, rotY: 0 });

  // Full Mojo Front-of-Stage Barricade Line + Arena Crowd + FOH Booth
  for (let x = -8; x <= 8; x++) {
    b.push({ type: 'mojo_barrier', gx: x, gy: 0, gz: 2.3, rotY: 0 });
  }
  for (const gx of [-6, -2, 2, 6]) {
    b.push({ type: 'crowd_row', gx, gy: 0, gz: 3.85, rotY: 0 });
  }
  for (const gx of [-5, 0, 5]) {
    b.push({ type: 'crowd_large', gx, gy: 0, gz: 7.4, rotY: 0 });
  }
  b.push({ type: 'crowd_large', gx: -5.2, gy: 0, gz: 12.2, rotY: 0 });
  b.push({ type: 'crowd_large', gx: 5.2, gy: 0, gz: 12.2, rotY: 0 });
  b.push({ type: 'foh_booth', gx: 0, gy: 0, gz: 13.0, rotY: 0 });

  return b;
}

function buildTechnoLaserTunnel(): TemplateBlockSpec[] {
  const b: TemplateBlockSpec[] = [];

  // Industrial Low-Slung DJ Riser at Head of Tunnel
  b.push({
    type: 'stage_block',
    gx: 0,
    gy: 0,
    gz: -7.5,
    rotY: 0,
    shape: 'cube',
    scaleW: 4,
    scaleH: 0.5,
  });
  b.push({ type: 'dj_deck', gx: 0, gy: 0.5, gz: -7.3, rotY: 0 });
  b.push({ type: 'subwoofer', gx: -2.6, gy: 0, gz: -7.2, rotY: 0 });
  b.push({ type: 'subwoofer', gx: 2.6, gy: 0, gz: -7.2, rotY: 0 });

  // 5 Industrial Truss Goalpost Portals running down the warehouse Z-axis (-8m -> +8m)
  const portalZs = [-8, -4, 0, 4, 8];
  for (let idx = 0; idx < portalZs.length; idx++) {
    const pz = portalZs[idx];
    for (const px of [-4.272, 4.272]) {
      for (let gy = 0; gy < 4; gy++) {
        b.push({ type: 'truss_vertical', gx: px, gy, gz: pz, rotY: 0 });
      }
      b.push({ type: 'truss_corner', gx: px, gy: 3.772, gz: pz, rotY: 0 });
    }
    b.push({ type: 'truss_horizontal', gx: -2, gy: 3.772, gz: pz, rotY: 0, trussLen: 4 });
    b.push({ type: 'truss_horizontal', gx: 2, gy: 3.772, gz: pz, rotY: 0, trussLen: 4 });

    // Alternating Laserworld tarm 20, PL-10.000RGB, & Beam Movers under-hung on every portal
    if (idx % 2 === 0) {
      b.push({ type: 'tarm_20', gx: -1.8, gy: 4.07, gz: pz, rotY: 0, rotZ: Math.PI });
      b.push({ type: 'tarm_20', gx: 1.8, gy: 4.07, gz: pz, rotY: 0, rotZ: Math.PI });
      b.push({ type: 'pl_10000', gx: 0, gy: 4.08, gz: pz, rotY: 0, rotZ: Math.PI });
    } else {
      b.push({ type: 'pl_10000', gx: -1.8, gy: 4.08, gz: pz, rotY: 0, rotZ: Math.PI });
      b.push({ type: 'pl_10000', gx: 1.8, gy: 4.08, gz: pz, rotY: 0, rotZ: Math.PI });
      b.push({ type: 'tarm_20', gx: 0, gy: 4.07, gz: pz, rotY: 0, rotZ: Math.PI });
    }

    b.push({ type: 'beam_mover', gx: -3.1, gy: 4.0, gz: pz, rotY: 0, rotZ: Math.PI });
    b.push({ type: 'beam_mover', gx: 3.1, gy: 4.0, gz: pz, rotY: 0, rotZ: Math.PI });
  }

  // Longitudinal Overhead Catwalk Spans connecting all 5 Portals along X = ±4.272
  for (const px of [-4.272, 4.272]) {
    for (const midZ of [-6, -2, 2, 6]) {
      b.push({
        type: 'truss_horizontal',
        gx: px,
        gy: 3.772,
        gz: midZ,
        rotY: Math.PI / 2,
        trussLen: 4,
      });
      // Inward side-mounted BeamBar 10Rs along the tunnel walls
      const inwardYaw = px < 0 ? Math.PI / 2 : -Math.PI / 2;
      b.push({
        type: 'beambar_10r',
        gx: px,
        gy: 4.12,
        gz: midZ,
        rotY: inwardYaw,
        rotZ: Math.PI,
      });
    }
  }

  // 4 Haze Machines saturating the warehouse tunnel
  b.push({ type: 'haze_machine', gx: -3.2, gy: 0, gz: -5.5, rotY: Math.PI / 4 });
  b.push({ type: 'haze_machine', gx: 3.2, gy: 0, gz: -5.5, rotY: -Math.PI / 4 });
  b.push({ type: 'haze_machine', gx: -3.2, gy: 0, gz: 2.5, rotY: Math.PI / 4 });
  b.push({ type: 'haze_machine', gx: 3.2, gy: 0, gz: 2.5, rotY: -Math.PI / 4 });

  // Crowd lined down the central tunnel corridor
  for (const gz of [-2.0, 2.5, 7.0]) {
    b.push({ type: 'crowd_large', gx: 0, gy: 0, gz, rotY: 0 });
  }

  return b;
}

function buildSkyLaserMonument(): TemplateBlockSpec[] {
  const b: TemplateBlockSpec[] = [];

  // Stepped Central Architectural Monument Pedestal (10m outer deck + 4m raised crown)
  for (const gx of [-4, 0, 4]) {
    for (const gz of [-4.5, -3.5]) {
      b.push({
        type: 'stage_block',
        gx,
        gy: 0,
        gz,
        rotY: 0,
        shape: 'cube',
        scaleW: 4,
        scaleH: 1,
      });
    }
  }
  b.push({
    type: 'stage_block',
    gx: 0,
    gy: 1,
    gz: -4.0,
    rotY: 0,
    shape: 'cube',
    scaleW: 4,
    scaleH: 1,
  });
  b.push({ type: 'dj_deck', gx: 0, gy: 2, gz: -3.9, rotY: 0 });

  // 4 Elevated Architectural Truss Towers flanking the Monument (5m & 7m stepped heights)
  const towerDefs: Array<{ x: number; z: number; h: number }> = [
    { x: -7.5, z: -4.5, h: 5 },
    { x: 7.5, z: -4.5, h: 5 },
    { x: -4.5, z: -6.5, h: 7 },
    { x: 4.5, z: -6.5, h: 7 },
  ];
  for (const td of towerDefs) {
    for (let gy = 0; gy < td.h; gy++) {
      b.push({ type: 'truss_vertical', gx: td.x, gy, gz: td.z, rotY: 0 });
    }
    b.push({ type: 'truss_corner', gx: td.x, gy: td.h - 0.228, gz: td.z, rotY: 0 });
    // KVANT Architect W500B Sky Laser crowning each tower
    b.push({ type: 'kvant_architect', gx: td.x, gy: td.h + 0.544, gz: td.z, rotY: 0 });
    // Cold Spark Fountains & CO2 Cryo Jets at tower bases
    b.push({ type: 'spark_fountain', gx: td.x, gy: 0, gz: td.z + 1.0, rotY: 0 });
  }

  // Central Twin Sky Laser & LogoLas 24 Monument Bridge
  b.push({ type: 'truss_horizontal', gx: -2, gy: 6.772, gz: -6.5, rotY: 0, trussLen: 4 });
  b.push({ type: 'truss_horizontal', gx: 2, gy: 6.772, gz: -6.5, rotY: 0, trussLen: 4 });
  b.push({ type: 'kvant_architect', gx: 0, gy: 7.544, gz: -6.5, rotY: 0 });
  b.push({ type: 'kvant_logolas', gx: -2.2, gy: 7.07, gz: -6.5, rotY: 0, rotZ: Math.PI });
  b.push({ type: 'kvant_logolas', gx: 2.2, gy: 7.07, gz: -6.5, rotY: 0, rotZ: Math.PI });
  b.push({ type: 'kvant_logolas', gx: 0, gy: 2.0, gz: -3.2, rotY: 0 });

  // Monument Deck CO2 Cryo Jets, Cold Sparks & Wash Movers
  for (const gx of [-4.8, -2.6, 2.6, 4.8]) {
    b.push({ type: 'cryo_jet', gx, gy: 1, gz: -3.3, rotY: 0 });
    b.push({ type: 'spark_fountain', gx, gy: 1, gz: -4.6, rotY: 0 });
  }
  for (const gx of [-3.5, 3.5]) {
    b.push({ type: 'beam_mover', gx, gy: 1, gz: -3.4, rotY: 0 });
    b.push({ type: 'kvant_architect', gx, gy: 1, gz: -4.4, rotY: 0 });
    b.push({ type: 'flame_jet', gx: gx * 1.15, gy: 1, gz: -3.1, rotY: 0 });
  }
  b.push({ type: 'flame_jet', gx: -5.9, gy: 0, gz: -2.4, rotY: 0 });
  b.push({ type: 'flame_jet', gx: 5.9, gy: 0, gz: -2.4, rotY: 0 });
  b.push({ type: 'haze_machine', gx: -5.2, gy: 0, gz: -2.2, rotY: 0 });
  b.push({ type: 'haze_machine', gx: 5.2, gy: 0, gz: -2.2, rotY: 0 });

  // Outdoor Crowd & Barricade Viewing Plaza
  for (let x = -6; x <= 6; x++) {
    b.push({ type: 'mojo_barrier', gx: x, gy: 0, gz: -1.4, rotY: 0 });
  }
  for (const gx of [-4, 0, 4]) {
    b.push({ type: 'crowd_row', gx, gy: 0, gz: 0.2, rotY: 0 });
    b.push({ type: 'crowd_large', gx, gy: 0, gz: 4.0, rotY: 0 });
  }

  return b;
}

function decomposeSpanChunks(targetLen: number): Array<1 | 2 | 4> {
  const chunks: Array<1 | 2 | 4> = [];
  let rem = Math.max(1, Math.round(targetLen));
  while (rem >= 4) {
    chunks.push(4);
    rem -= 4;
  }
  while (rem >= 2) {
    chunks.push(2);
    rem -= 2;
  }
  while (rem >= 1) {
    chunks.push(1);
    rem -= 1;
  }
  return chunks;
}

function addAngledTrussSpan(
  b: TemplateBlockSpec[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  z: number
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.4) return;
  const angle = Math.atan2(dy, dx);
  const chunks = decomposeSpanChunks(dist);
  const totalUnits = chunks.reduce((s, c) => s + c, 0);
  let acc = 0;
  for (const chunk of chunks) {
    const t = (acc + chunk * 0.5) / totalUnits;
    const mx = x1 + dx * t;
    const my = y1 + dy * t;
    b.push({
      type: 'truss_horizontal',
      gx: mx + 0.5 * Math.sin(angle),
      gy: my - 0.5 * Math.cos(angle),
      gz: z,
      rotY: 0,
      rotZ: angle,
      trussLen: chunk,
    });
    acc += chunk;
  }
}

function addBlackFrameSpan(
  b: TemplateBlockSpec[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  z: number,
  scaleH: 0.5 | 1 | 2 = 1
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.4) return;
  const angle = Math.atan2(dy, dx);
  const chunks = decomposeSpanChunks(dist);
  const totalUnits = chunks.reduce((s, c) => s + c, 0);
  let acc = 0;
  const halfH = scaleH * 0.5;
  for (const chunk of chunks) {
    const t = (acc + chunk * 0.5) / totalUnits;
    const mx = x1 + dx * t;
    const my = y1 + dy * t;
    b.push({
      type: 'stage_block',
      gx: mx + halfH * Math.sin(angle),
      gy: my - halfH * Math.cos(angle),
      gz: z,
      rotY: 0,
      rotZ: angle,
      shape: 'cube',
      scaleW: chunk,
      scaleH,
    });
    acc += chunk;
  }
}

function addWingBeamRow(
  b: TemplateBlockSpec[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  z: number,
  count: number,
  type: 'beam_mover' | 'wash_mover' = 'beam_mover',
  panSpread = 0
) {
  const leftX = x1 <= x2 ? x1 : x2;
  const leftY = x1 <= x2 ? y1 : y2;
  const rightX = x1 <= x2 ? x2 : x1;
  const rightY = x1 <= x2 ? y2 : y1;
  const dx = rightX - leftX;
  const dy = rightY - leftY;
  const alpha = Math.atan2(dy, dx);
  const rotZ = Math.PI + alpha;
  const offX = 0.28 * Math.sin(alpha);
  const offY = -0.28 * Math.cos(alpha);
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : 0.1 + (0.8 * i) / (count - 1);
    const mx = leftX + dx * t;
    const my = leftY + dy * t;
    const centerSide = mx < 0 ? -1 : 1;
    b.push({
      type,
      gx: mx + offX,
      gy: my + offY,
      gz: z,
      rotY: 0,
      rotZ,
      calibration: panSpread !== 0 ? { panOffset: centerSide * panSpread } : undefined,
    });
  }
}

function mirrorPolyX(pts: Array<[number, number]>, side: -1 | 1): Array<[number, number]> {
  if (side === -1) return pts;
  return pts
    .slice()
    .reverse()
    .map(([x, y]) => [-x, y] as [number, number]);
}

function buildUltraMainstage(): TemplateBlockSpec[] {
  const b: TemplateBlockSpec[] = [];
  const Z_DECK_ROWS = [-5.0, -4.0, -3.0, -2.0, -1.0];
  const Z_LED = -5.65;
  const Z_FRAME = -5.35;
  const Z_TRUSS = -5.15;

  // 1. Wide 28m Stage Deck (7 x 4m spans) + Central Elevated DJ Riser
  for (const gx of [-12, -8, -4, 0, 4, 8, 12]) {
    for (const gz of Z_DECK_ROWS) {
      b.push({
        type: 'stage_block',
        gx,
        gy: 0,
        gz,
        rotY: 0,
        shape: 'cube',
        scaleW: 4,
        scaleH: 1,
      });
    }
  }
  for (const gz of [-3.2, -2.2]) {
    b.push({
      type: 'stage_block',
      gx: 0,
      gy: 1,
      gz,
      rotY: 0,
      shape: 'cube',
      scaleW: 4,
      scaleH: 0.5,
    });
  }
  b.push({ type: 'dj_deck', gx: 0, gy: 1.5, gz: -1.95, rotY: 0 });
  b.push({ type: 'monitor_wedge', gx: -1.25, gy: 1.5, gz: -2.1, rotY: -0.35 });
  b.push({ type: 'monitor_wedge', gx: 1.25, gy: 1.5, gz: -2.1, rotY: 0.35 });

  // Dual 18" Ground Subwoofer Line across stage apron
  for (const gx of [-11, -9.5, -8, -6.5, -5, -3.5, -2, -0.8, 0.8, 2, 3.5, 5, 6.5, 8, 9.5, 11]) {
    b.push({ type: 'subwoofer', gx, gy: 0, gz: 0.35, rotY: 0 });
  }

  // 2. Wide Black Architectural Outer Frame, Top Wing Headers & PA Divider Towers
  for (const side of [-1, 1] as const) {
    // Outer vertical dark frame pillars (14.1m from center, 0..9m tall)
    addBlackFrameSpan(b, side * 14.1, 1.0, side * 14.1, 8.9, Z_FRAME, 1);
    // Outer inner-stepped black frame bevels & wing top header fascia
    addBlackFrameSpan(b, side * 14.2, 8.65, side * 5.6, 8.65, Z_FRAME, 1);
    addBlackFrameSpan(b, side * 13.7, 5.2, side * 11.4, 8.2, Z_FRAME, 1);
    addBlackFrameSpan(b, side * 13.7, 2.3, side * 11.6, 0.95, Z_FRAME, 1);

    // Outer vertical open truss border
    for (let gy = 1; gy <= 7; gy++) {
      b.push({ type: 'truss_vertical', gx: side * 13.15, gy, gz: Z_TRUSS, rotY: 0 });
    }
    b.push({ type: 'truss_corner', gx: side * 13.15, gy: 7.75, gz: Z_TRUSS, rotY: 0 });

    // PA Separator Truss Towers flanking center bay (X = +-5.3)
    for (let gy = 1; gy <= 8; gy++) {
      b.push({ type: 'truss_vertical', gx: side * 5.3, gy, gz: Z_TRUSS, rotY: 0 });
    }
    b.push({ type: 'truss_corner', gx: side * 5.3, gy: 8.75, gz: Z_TRUSS, rotY: 0 });

    // Flown PA Line Array Hang
    b.push({ type: 'truss_flybar', gx: side * 5.25, gy: 7.1, gz: -4.25, rotY: side * 0.14 });
    for (const gy of [6.2, 5.3, 4.4, 3.5]) {
      b.push({ type: 'line_array', gx: side * 5.25, gy, gz: -3.75, rotY: side * 0.14 });
    }
  }

  // 3. Double-Tier Exposed Aluminum Center Truss Crown (X = -5.3..+5.3)
  for (const gx of [-3.5, 0, 3.5]) {
    b.push({ type: 'truss_horizontal', gx, gy: 8.25, gz: Z_TRUSS, rotY: 0, trussLen: 4 });
    b.push({ type: 'truss_horizontal', gx, gy: 7.2, gz: Z_TRUSS, rotY: 0, trussLen: 4 });
  }
  for (const gx of [-2.6, 0, 2.6]) {
    b.push({ type: 'truss_vertical', gx, gy: 7.75, gz: Z_TRUSS, rotY: 0 });
  }

  // 4. Centered Glowing U-Shaped Logo crowning the Top Center Truss
  b.push({
    type: 'led_wall',
    gx: 0,
    gy: 8.55,
    gz: -4.72,
    rotY: 0,
    ledW: 3.1,
    ledH: 3.1,
    ledIsLogo: true,
  });

  // 5. Center Bay Geometric Truss Ribs & Horizontal Bridges
  // Upper center V-chevron ribs
  addAngledTrussSpan(b, -5.1, 7.45, 0, 5.55, Z_TRUSS);
  addAngledTrussSpan(b, 5.1, 7.45, 0, 5.55, Z_TRUSS);
  // Inward-tapering side ribs framing the center trapezoids
  addAngledTrussSpan(b, -5.15, 7.35, -2.5, 1.1, Z_TRUSS);
  addAngledTrussSpan(b, 5.15, 7.35, 2.5, 1.1, Z_TRUSS);
  // Middle center bridge (above main inverted trapezoid)
  for (const gx of [-2.4, 2.4]) {
    b.push({ type: 'truss_horizontal', gx, gy: 4.75, gz: Z_TRUSS, rotY: 0, trussLen: 4 });
  }
  // Lower DJ bridge (between middle trapezoid and lower DJ trapezoid)
  b.push({ type: 'truss_horizontal', gx: -1.4, gy: 2.25, gz: Z_TRUSS, rotY: 0, trussLen: 4 });
  b.push({ type: 'truss_horizontal', gx: 1.4, gy: 2.25, gz: Z_TRUSS, rotY: 0, trussLen: 4 });

  // Center Bay Geometric LED Panels (Inverted Trapezoid + Lower DJ Trapezoid)
  b.push({
    type: 'led_wall',
    gx: 0,
    gy: 4.0,
    gz: Z_LED,
    rotY: 0,
    ledW: 8.8,
    ledH: 2.1,
    ledIsMainCenter: true,
    ledPoints: [
      [-4.4, 1.05],
      [4.4, 1.05],
      [2.9, -1.05],
      [-2.9, -1.05],
    ],
  });
  b.push({
    type: 'led_wall',
    gx: 0,
    gy: 1.8,
    gz: Z_LED,
    rotY: 0,
    ledW: 5.2,
    ledH: 1.3,
    ledPoints: [
      [-2.6, 0.65],
      [2.6, 0.65],
      [1.8, -0.65],
      [-1.8, -0.65],
    ],
  });

  // 6. Mirrored Left & Right Geometric Wings (Truss Chords + 3 Polygonal LED Screens per Wing)
  const leftUpperPts: Array<[number, number]> = [
    [-1.7, 1.25],
    [-3.35, -0.85],
    [-3.35, -1.2],
    [0.0, -0.25],
    [3.4, 0.65],
    [3.4, 1.25],
  ];
  const leftInnerPts: Array<[number, number]> = [
    [-1.5, 1.9],
    [-2.15, -0.2],
    [2.1, -1.9],
    [2.1, 1.0],
  ];
  const leftLowerPts: Array<[number, number]> = [
    [-3.55, 1.65],
    [-3.55, -0.35],
    [-2.1, -1.58],
    [3.5, -1.58],
    [3.5, -1.4],
  ];

  for (const side of [-1, 1] as const) {
    // Wing top chord & chamfered outer diagonal
    addAngledTrussSpan(b, side * 12.95, 5.2, side * 11.2, 7.5, Z_TRUSS);
    addAngledTrussSpan(b, side * 11.2, 7.5, side * 5.8, 7.5, Z_TRUSS);
    // Wing Rib 1 (upper diagonal divider)
    addAngledTrussSpan(b, side * 12.95, 4.95, side * 5.9, 6.75, Z_TRUSS);
    // Wing Rib 2 (signature wide sweeping lower diagonal)
    addAngledTrussSpan(b, side * 12.95, 4.4, side * 5.65, 1.25, Z_TRUSS);
    // Wing Rib 3 (radial inner cross struts)
    addAngledTrussSpan(b, side * 9.5, 5.75, side * 10.15, 3.3, Z_TRUSS);
    addAngledTrussSpan(b, side * 9.5, 5.75, side * 5.8, 4.65, Z_TRUSS);
    // Wing bottom outer bevel
    addAngledTrussSpan(b, side * 12.95, 2.35, side * 11.4, 1.1, Z_TRUSS);

    // 3 Polygonal LED Panels per Wing
    b.push({
      type: 'led_wall',
      gx: side * 9.5,
      gy: 6.1,
      gz: Z_LED,
      rotY: 0,
      ledW: 6.8,
      ledH: 2.5,
      ledPoints: mirrorPolyX(leftUpperPts, side),
    });
    b.push({
      type: 'led_wall',
      gx: side * 7.9,
      gy: 3.65,
      gz: Z_LED,
      rotY: 0,
      ledW: 4.3,
      ledH: 3.8,
      ledPoints: mirrorPolyX(leftInnerPts, side),
    });
    b.push({
      type: 'led_wall',
      gx: side * 9.3,
      gy: 2.7,
      gz: Z_LED,
      rotY: 0,
      ledW: 7.1,
      ledH: 3.25,
      ledPoints: mirrorPolyX(leftLowerPts, side),
    });

    // Diagonal Moving Head Beam Arrays under sweeping wing diagonal & upper wing rib
    addWingBeamRow(b, side * 12.75, 4.35, side * 5.85, 1.35, -5.02, 7, 'beam_mover', 0.22);
    addWingBeamRow(b, side * 12.5, 5.05, side * 6.3, 6.65, -5.02, 4, 'beam_mover', 0.15);
    // Wing deck corner wash/beam movers
    b.push({
      type: 'beam_mover',
      gx: side * 12.3,
      gy: 1.0,
      gz: -1.15,
      rotY: 0,
      calibration: { panOffset: side * 0.25 },
    });
    b.push({
      type: 'wash_mover',
      gx: side * 10.6,
      gy: 1.0,
      gz: -1.15,
      rotY: 0,
    });
  }

  // 7. Center Bay Moving Heads, Wash Lights & Audience Blinders
  addWingBeamRow(b, -4.85, 7.25, -0.4, 5.7, -5.02, 4, 'beam_mover', -0.15);
  addWingBeamRow(b, 0.4, 5.7, 4.85, 7.25, -5.02, 4, 'beam_mover', 0.15);
  for (const gx of [-3.6, -1.8, 0, 1.8, 3.6]) {
    b.push({ type: 'beam_mover', gx, gy: 5.05, gz: -5.02, rotY: 0, rotZ: Math.PI });
  }
  for (const gx of [-2.4, 0, 2.4]) {
    b.push({ type: 'wash_mover', gx, gy: 2.55, gz: -5.02, rotY: 0, rotZ: Math.PI });
  }
  for (const gx of [-3.2, -1.2, 1.2, 3.2]) {
    b.push({ type: 'blinder', gx, gy: 7.55, gz: -4.92, rotY: 0, rotZ: Math.PI });
  }
  for (const gx of [-2.7, 2.7]) {
    b.push({ type: 'blinder', gx, gy: 5.15, gz: -4.92, rotY: 0, rotZ: Math.PI });
  }

  // 8. Diagonal Wing Sky Laser Arrays + Center Laser Rig (inherits all patterns, colors & DMX controls)
  for (const side of [-1, 1] as const) {
    // Diagonal wing BeamBar 10R projectors firing parallel diagonal fans into the night sky
    b.push({
      type: 'beambar_10r',
      gx: side * 12.1,
      gy: 4.95,
      gz: -4.85,
      rotY: 0,
      calibration: { panOffset: side * 0.85, tiltOffset: 0.72 },
    });
    b.push({
      type: 'beambar_10r',
      gx: side * 10.2,
      gy: 5.75,
      gz: -4.85,
      rotY: 0,
      calibration: { panOffset: side * 0.85, tiltOffset: 0.72 },
    });
    b.push({
      type: 'beambar_10r',
      gx: side * 8.3,
      gy: 6.35,
      gz: -4.85,
      rotY: 0,
      calibration: { panOffset: side * 0.85, tiltOffset: 0.72 },
    });

    // Diagonal high-power KVANT Architect sky columns along upper outer frame
    b.push({
      type: 'kvant_architect',
      gx: side * 12.6,
      gy: 7.9,
      gz: -5.05,
      rotY: 0,
      rotZ: -side * 0.56,
    });
    b.push({
      type: 'kvant_architect',
      gx: side * 9.8,
      gy: 8.65,
      gz: -5.05,
      rotY: 0,
      rotZ: -side * 0.56,
    });

    // Stage apron lasers
    b.push({ type: 'pl_10000', gx: side * 6.8, gy: 1.0, gz: -1.4, rotY: 0 });
    b.push({ type: 'kvant_spectrum', gx: side * 3.8, gy: 1.0, gz: -2.0, rotY: 0 });
  }
  for (const gx of [-2.2, 0, 2.2]) {
    b.push({ type: 'ivl_photon', gx, gy: 7.52, gz: -4.85, rotY: 0, rotZ: Math.PI });
  }
  b.push({ type: 'kvant_logolas', gx: 0, gy: 5.45, gz: -4.82, rotY: 0 });

  // 9. Stage Pyro, Cryo, Sparks & Haze
  for (const gx of [-10.5, -7.2, -4.2, 4.2, 7.2, 10.5]) {
    b.push({ type: 'flame_jet', gx, gy: 1.0, gz: -0.85, rotY: 0 });
  }
  for (const gx of [-9.4, -5.8, -2.5, 2.5, 5.8, 9.4]) {
    b.push({ type: 'flame_cannon', gx, gy: 1.0, gz: -0.95, rotY: 0 });
  }
  for (const gx of [-9.0, -5.2, -2.1, 2.1, 5.2, 9.0]) {
    b.push({ type: 'cryo_jet', gx, gy: 1.0, gz: -0.75, rotY: 0 });
  }
  for (const gx of [-8.2, -3.2, -1.5, 1.5, 3.2, 8.2]) {
    b.push({ type: 'spark_fountain', gx, gy: 1.0, gz: -0.7, rotY: 0 });
  }
  for (const gx of [-11.8, -4.8, 4.8, 11.8]) {
    b.push({ type: 'haze_machine', gx, gy: 1.0, gz: -3.8, rotY: 0 });
  }

  // 10. Front Mojo Barricade, Central Catwalk Security Aisle, Festival Crowd & FOH Booth
  for (let x = -12; x <= -2; x++) {
    b.push({ type: 'mojo_barrier', gx: x, gy: 0, gz: 1.5, rotY: 0 });
  }
  for (let x = 2; x <= 12; x++) {
    b.push({ type: 'mojo_barrier', gx: x, gy: 0, gz: 1.5, rotY: 0 });
  }
  for (let z = 2; z <= 12; z++) {
    b.push({ type: 'mojo_barrier', gx: -1.5, gy: 0, gz: z, rotY: -Math.PI / 2 });
    b.push({ type: 'mojo_barrier', gx: 1.5, gy: 0, gz: z, rotY: Math.PI / 2 });
  }

  for (const gx of [-10.0, -5.5, 5.5, 10.0]) {
    b.push({ type: 'crowd_row', gx, gy: 0, gz: 3.1, rotY: 0 });
    b.push({ type: 'crowd_large', gx, gy: 0, gz: 7.4, rotY: 0 });
  }
  b.push({ type: 'foh_booth', gx: 0, gy: 0, gz: 14.5, rotY: 0 });

  return b;
}

const RAW_TEMPLATE_BUILDERS: Record<
  StageTemplateId,
  { meta: Omit<StageTemplateMeta, 'itemCount'>; build: () => TemplateBlockSpec[] }
> = {
  ultra_mainstage: {
    meta: {
      id: 'ultra_mainstage',
      name: 'Ultra Mainstage',
      subtitle:
        'Wide black architectural frame, centered glowing U-logo, angled LED wings & diagonal sky beam/laser arrays',
      vibe: 'Stadium Mainstage',
      accent: 'sky',
      highlights: 'Glowing U-Logo · 8 Geometric LED Panels · Wing Beam Arrays · Catwalk Crowd',
    },
    build: buildUltraMainstage,
  },
  boiler_room_cage: {
    meta: {
      id: 'boiler_room_cage',
      name: 'Dubstep / Riddim Boiler Room Cage',
      subtitle: '360° central DJ island locked inside an aluminum truss & laser cage',
      vibe: '360° Club Cage',
      accent: 'rose',
      highlights: 'BeamBar 10R walls · IVL Photon curtains · Under-hung blinders · Mojo perimeter',
    },
    build: buildBoilerRoomCage,
  },
  festival_mega_rig: {
    meta: {
      id: 'festival_mega_rig',
      name: 'Mainstage Festival Mega-Rig',
      subtitle: '12m festival truss canopy, giant LED wall, PA line arrays & stadium lasers',
      vibe: 'Festival Mainstage',
      accent: 'cyan',
      highlights: 'Pitched Gable canopy · 10m LED wall · Fly-bar Line Arrays · KVANT Spectrum 33',
    },
    build: buildFestivalMegaRig,
  },
  techno_laser_tunnel: {
    meta: {
      id: 'techno_laser_tunnel',
      name: 'Warehouse Techno & Laser Tunnel',
      subtitle: '5 consecutive overhead truss portals lined for deep volumetric beam depth',
      vibe: 'Warehouse Tunnel',
      accent: 'emerald',
      highlights: 'tarm 20 wireframes · PL-10.000RGB cones · Beam movers · Quad haze machines',
    },
    build: buildTechnoLaserTunnel,
  },
  sky_laser_monument: {
    meta: {
      id: 'sky_laser_monument',
      name: 'Outdoor Sky-Laser Monument',
      subtitle: 'Stepped architectural truss towers with sky beams, text projectors & pyro',
      vibe: 'Outdoor Monument',
      accent: 'amber',
      highlights: 'KVANT Architect W500B · LogoLas 24 · CO2 Cryo jets · Cold spark fountains',
    },
    build: buildSkyLaserMonument,
  },
  empty_arena: {
    meta: {
      id: 'empty_arena',
      name: 'Empty Arena (Start From Scratch)',
      subtitle: 'Clears the 3D stage grid so you can rig and build every fixture from zero',
      vibe: 'Blank Grid',
      accent: 'slate',
      highlights: 'Clean slate · Multi-face surface rigging · Magnetic truss snap',
    },
    build: () => [],
  },
};

export const STAGE_TEMPLATES: StageTemplateMeta[] = (
  [
    'ultra_mainstage',
    'boiler_room_cage',
    'festival_mega_rig',
    'techno_laser_tunnel',
    'sky_laser_monument',
    'empty_arena',
  ] as StageTemplateId[]
).map((id) => ({
  ...RAW_TEMPLATE_BUILDERS[id].meta,
  itemCount: RAW_TEMPLATE_BUILDERS[id].build().length,
}));

export function instantiateStageTemplate(
  id: StageTemplateId,
  seqStart = 1
): { blocks: VoxelBlock[]; name: string; nextSeq: number } {
  const entry = RAW_TEMPLATE_BUILDERS[id];
  const raw = entry.build();
  const stamp = Date.now().toString(36);
  let seq = seqStart;
  const blocks: VoxelBlock[] = raw.map((spec) => ({
    ...spec,
    id: `tpl-${id}-${++seq}-${stamp}`,
  }));
  return {
    blocks,
    name: entry.meta.name,
    nextSeq: seq,
  };
}

export function instantiateCustomStageSet(
  set: CustomStageSet,
  seqStart = 1
): { blocks: VoxelBlock[]; name: string; nextSeq: number } {
  const stamp = Date.now().toString(36);
  let seq = seqStart;
  const blocks: VoxelBlock[] = set.blocks.map((spec) => ({
    ...spec,
    id: `cset-${set.id}-${++seq}-${stamp}`,
  }));
  return {
    blocks,
    name: set.title,
    nextSeq: seq,
  };
}

const VALID_BLOCK_TYPES = new Set<string>([
  ...CATALOG_ITEMS.map((item) => item.type),
  ...TRUSS_TYPES,
  'stage_roof',
]);

const VALID_ACCENTS = new Set<StageTemplateAccent>([
  'sky',
  'rose',
  'cyan',
  'emerald',
  'amber',
  'slate',
]);

const VALID_SHAPES = new Set<StageShape>(['cube', 'wedge', 'ramp', 'cylinder', 'triangle']);
const VALID_WIDTH_SCALES = new Set<StageWidthScale>([1, 2, 4]);
const VALID_HEIGHT_SCALES = new Set<StageHeightScale>([0.5, 1, 2]);
const VALID_TRUSS_LENGTHS = new Set<TrussSpanLength>([1, 2, 4]);

function isFiniteNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function sanitizeBlockSpec(raw: unknown, index: number): TemplateBlockSpec {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(`Invalid fixture at blocks[${index}]: expected an object.`);
  }
  const obj = raw as Record<string, unknown>;

  if (typeof obj.type !== 'string' || !VALID_BLOCK_TYPES.has(obj.type)) {
    throw new Error(
      `Invalid fixture at blocks[${index}]: unknown type "${String(obj.type ?? '')}".`
    );
  }
  if (!isFiniteNum(obj.gx) || !isFiniteNum(obj.gy) || !isFiniteNum(obj.gz)) {
    throw new Error(
      `Invalid position at blocks[${index}] (${obj.type}): gx, gy, and gz must be finite numbers.`
    );
  }
  if (!isFiniteNum(obj.rotY)) {
    throw new Error(
      `Invalid rotation at blocks[${index}] (${obj.type}): rotY must be a finite number.`
    );
  }

  const spec: TemplateBlockSpec = {
    type: obj.type as BlockType,
    gx: obj.gx,
    gy: obj.gy,
    gz: obj.gz,
    rotY: obj.rotY,
  };

  if (obj.rotX !== undefined) {
    if (!isFiniteNum(obj.rotX)) {
      throw new Error(`Invalid rotX at blocks[${index}] (${obj.type}): expected finite number.`);
    }
    spec.rotX = obj.rotX;
  }
  if (obj.rotZ !== undefined) {
    if (!isFiniteNum(obj.rotZ)) {
      throw new Error(`Invalid rotZ at blocks[${index}] (${obj.type}): expected finite number.`);
    }
    spec.rotZ = obj.rotZ;
  }
  if (obj.shape !== undefined) {
    if (typeof obj.shape !== 'string' || !VALID_SHAPES.has(obj.shape as StageShape)) {
      throw new Error(`Invalid shape at blocks[${index}] (${obj.type}).`);
    }
    spec.shape = obj.shape as StageShape;
  }
  if (obj.scaleW !== undefined) {
    if (!isFiniteNum(obj.scaleW) || !VALID_WIDTH_SCALES.has(obj.scaleW as StageWidthScale)) {
      throw new Error(`Invalid scaleW at blocks[${index}] (${obj.type}): must be 1, 2, or 4.`);
    }
    spec.scaleW = obj.scaleW as StageWidthScale;
  }
  if (obj.scaleH !== undefined) {
    if (!isFiniteNum(obj.scaleH) || !VALID_HEIGHT_SCALES.has(obj.scaleH as StageHeightScale)) {
      throw new Error(`Invalid scaleH at blocks[${index}] (${obj.type}): must be 0.5, 1, or 2.`);
    }
    spec.scaleH = obj.scaleH as StageHeightScale;
  }
  if (obj.trussLen !== undefined) {
    if (!isFiniteNum(obj.trussLen) || !VALID_TRUSS_LENGTHS.has(obj.trussLen as TrussSpanLength)) {
      throw new Error(`Invalid trussLen at blocks[${index}] (${obj.type}): must be 1, 2, or 4.`);
    }
    spec.trussLen = obj.trussLen as TrussSpanLength;
  }
  if (obj.ledW !== undefined) {
    if (!isFiniteNum(obj.ledW) || obj.ledW <= 0) {
      throw new Error(`Invalid ledW at blocks[${index}] (${obj.type}): must be a positive number.`);
    }
    spec.ledW = obj.ledW;
  }
  if (obj.ledH !== undefined) {
    if (!isFiniteNum(obj.ledH) || obj.ledH <= 0) {
      throw new Error(`Invalid ledH at blocks[${index}] (${obj.type}): must be a positive number.`);
    }
    spec.ledH = obj.ledH;
  }
  if (obj.ledPoints !== undefined) {
    if (
      !Array.isArray(obj.ledPoints) ||
      obj.ledPoints.some(
        (pt) => !Array.isArray(pt) || pt.length !== 2 || !isFiniteNum(pt[0]) || !isFiniteNum(pt[1])
      )
    ) {
      throw new Error(`Invalid ledPoints at blocks[${index}] (${obj.type}): expected [x, y] pairs.`);
    }
    spec.ledPoints = obj.ledPoints.map((pt) => [pt[0] as number, pt[1] as number]);
  }
  if (typeof obj.ledIsLogo === 'boolean') spec.ledIsLogo = obj.ledIsLogo;
  if (typeof obj.ledIsMainCenter === 'boolean') spec.ledIsMainCenter = obj.ledIsMainCenter;
  if (typeof obj.whiteCanopy === 'boolean') spec.whiteCanopy = obj.whiteCanopy;
  if (obj.calibration && typeof obj.calibration === 'object' && !Array.isArray(obj.calibration)) {
    spec.calibration = obj.calibration as TemplateBlockSpec['calibration'];
  }

  return spec;
}

export function parseAndValidateStageSetJson(
  rawText: string,
  fallbackFileName = ''
): CustomStageSet {
  let parsedRaw: unknown;
  try {
    parsedRaw = JSON.parse(rawText);
  } catch {
    throw new Error('Invalid JSON file: unable to parse JSON syntax.');
  }

  if (!parsedRaw || typeof parsedRaw !== 'object' || Array.isArray(parsedRaw)) {
    throw new Error(
      'Invalid Stage Set schema: expected a JSON object with metadata (title, subtitle, itemCount, specs) and a blocks array.'
    );
  }

  const obj = parsedRaw as Record<string, unknown>;

  const rawTitle =
    typeof obj.title === 'string' && obj.title.trim()
      ? obj.title.trim()
      : typeof obj.name === 'string' && obj.name.trim()
      ? obj.name.trim()
      : '';
  if (!rawTitle) {
    throw new Error('Missing required metadata: "title" (or "name") must be a non-empty string.');
  }

  const rawSubtitle =
    typeof obj.subtitle === 'string' && obj.subtitle.trim() ? obj.subtitle.trim() : '';
  if (!rawSubtitle) {
    throw new Error('Missing required metadata: "subtitle" must be a non-empty string.');
  }

  let rawSpecs = '';
  if (typeof obj.specs === 'string' && obj.specs.trim()) {
    rawSpecs = obj.specs.trim();
  } else if (typeof obj.highlights === 'string' && obj.highlights.trim()) {
    rawSpecs = obj.highlights.trim();
  } else if (Array.isArray(obj.specs) && obj.specs.every((s) => typeof s === 'string')) {
    rawSpecs = (obj.specs as string[]).map((s) => s.trim()).filter(Boolean).join(' · ');
  }
  if (!rawSpecs) {
    throw new Error('Missing required metadata: "specs" (or "highlights") must be provided.');
  }

  if (!isFiniteNum(obj.itemCount) || obj.itemCount < 0) {
    throw new Error('Missing or invalid metadata: "itemCount" must be a non-negative number.');
  }

  if (!Array.isArray(obj.blocks)) {
    throw new Error('Missing required field: "blocks" must be an array of stage fixtures.');
  }

  const blocks = obj.blocks.map((item, idx) => sanitizeBlockSpec(item, idx));
  const accent: StageTemplateAccent =
    typeof obj.accent === 'string' && VALID_ACCENTS.has(obj.accent as StageTemplateAccent)
      ? (obj.accent as StageTemplateAccent)
      : 'cyan';
  const vibe =
    typeof obj.vibe === 'string' && obj.vibe.trim()
      ? obj.vibe.trim()
      : 'AI Custom Set';

  const cleanFileSlug = fallbackFileName
    .replace(/\.(stage-set|beyond3d)?\.json$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const id = `custom-${cleanFileSlug || 'set'}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;

  return {
    id,
    title: rawTitle,
    subtitle: rawSubtitle,
    vibe,
    accent,
    specs: rawSpecs,
    itemCount: blocks.length,
    blocks,
    createdAt: Date.now(),
  };
}

export function buildStageTemplateExportPayload(id: StageTemplateId): StageSetJsonPayload {
  const entry = RAW_TEMPLATE_BUILDERS[id];
  const blocks = entry.build();
  return {
    schema: 'beyond3d-stage-set-v1',
    id: entry.meta.id,
    title: entry.meta.name,
    name: entry.meta.name,
    subtitle: entry.meta.subtitle,
    vibe: entry.meta.vibe,
    accent: entry.meta.accent,
    specs: entry.meta.highlights,
    highlights: entry.meta.highlights,
    itemCount: blocks.length,
    blocks,
  };
}

export function buildCustomStageSetExportPayload(set: CustomStageSet): StageSetJsonPayload {
  return {
    schema: 'beyond3d-stage-set-v1',
    id: set.id,
    title: set.title,
    name: set.title,
    subtitle: set.subtitle,
    vibe: set.vibe,
    accent: set.accent,
    specs: set.specs,
    highlights: set.specs,
    itemCount: set.blocks.length,
    blocks: set.blocks,
  };
}

export function exportStageSetJsonFile(payload: StageSetJsonPayload): void {
  const safeBase =
    payload.title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'beyond3d-stage-set';
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeBase}.stage-set.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function loadCustomStageSets(): CustomStageSet[] {
  try {
    const raw = localStorage.getItem(CUSTOM_STAGE_SETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as CustomStageSet[])
      .filter(
        (item) =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.title === 'string' &&
          Array.isArray(item.blocks)
      )
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  } catch {
    return [];
  }
}

export function persistCustomStageSets(sets: CustomStageSet[]): void {
  try {
    const sorted = [...sets].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    localStorage.setItem(CUSTOM_STAGE_SETS_STORAGE_KEY, JSON.stringify(sorted));
  } catch {
    // ignore storage quota errors
  }
}

export function upsertCustomStageSet(set: CustomStageSet): CustomStageSet[] {
  const existing = loadCustomStageSets().filter((s) => s.id !== set.id);
  const next = [set, ...existing];
  persistCustomStageSets(next);
  return next;
}

export function deleteCustomStageSet(setId: string): CustomStageSet[] {
  const next = loadCustomStageSets().filter((s) => s.id !== setId);
  persistCustomStageSets(next);
  return next;
}

