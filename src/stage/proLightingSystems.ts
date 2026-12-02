import * as THREE from 'three';
import {
  type AudioMetrics,
  type ConsoleState,
  type ControlSystemId,
  type HybridStrobeFixtureId,
  type KineticSystemId,
  type PixelBarFixtureId,
  type VoxelBlock,
} from '../types/stage';
import { resolveEffectiveCalibration } from './calibration';
import type { VoxelBlockInstance } from './fixtureBuilders';
import {
  SHARED_ALUMINUM_TRUSS_MAT,
  SHARED_BODY_MAT,
  SHARED_DARK_MAT,
  SHARED_STEEL_MAT,
  SHARED_UNIT_BOX_GEO,
  SHARED_UNIT_WIRE_GEO,
  createInstancedLaserBeamMaterial,
} from './sharedMaterials';

const _colA = new THREE.Color();
const _colB = new THREE.Color();
const _colWhite = new THREE.Color(0xffffff);
const _colWarm = new THREE.Color(0xffb85c);
const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();

function attachStandardHitbox(
  root: THREE.Group,
  id: string,
  w: number,
  h: number,
  d: number,
  centerY: number
) {
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitBox = new THREE.Mesh(SHARED_UNIT_BOX_GEO, hitMat);
  hitBox.scale.set(w, h, d);
  hitBox.position.set(0, centerY, 0);
  hitBox.userData.blockId = id;
  hitBox.userData.isCollider = true;
  hitBox.userData.excludeFromBounds = true;
  root.add(hitBox);

  const wireMat = new THREE.LineBasicMaterial({
    color: 0xf43f5e,
    transparent: true,
    opacity: 0.95,
  });
  const highlightWire = new THREE.LineSegments(SHARED_UNIT_WIRE_GEO, wireMat);
  highlightWire.scale.set(w * 1.03, h * 1.03, d * 1.03);
  highlightWire.position.set(0, centerY, 0);
  highlightWire.visible = false;
  highlightWire.userData.excludeFromBounds = true;
  root.add(highlightWire);

  return { hitBox, highlightWire, hitMat, wireMat };
}

function getLightingFixtureActive(data: VoxelBlock, cs: ConsoleState): {
  active: boolean;
  dim: number;
  strobeGate: number;
  cal: ReturnType<typeof resolveEffectiveCalibration>;
} {
  const cal = resolveEffectiveCalibration(data, cs);
  const dmxOn = cs.dmxGroups ? cs.dmxGroups[cal.dmxGroup] !== false : true;
  const groupOn = cs.activeGroups ? cs.activeGroups.movingHeads !== false : true;
  const activePower = cs.masterPower && !cs.momentaryBlackoutHold;
  const active = activePower && dmxOn && groupOn && cs.masterDimmer > 0.01;
  const wallNow = performance.now() * 0.001;
  const strobeGate = cs.manualStrobeHold ? (Math.sin(wallNow * 44) > 0 ? 1.35 : 0.04) : 1.0;
  const blinderBoost = cs.manualBlinderHold ? 1.35 : 1.0;
  const chopGate = cs.chopShutter ? (Math.sin(wallNow * 22) > -0.1 ? 1.0 : 0.08) : 1.0;
  return {
    active,
    dim: cs.masterDimmer * strobeGate * blinderBoost * chopGate,
    strobeGate,
    cal,
  };
}

// ==================== 1. LED PIXEL BARS & TUBES ====================
interface PixelBarSpec {
  width: number;
  height: number;
  depth: number;
  pixels: number;
  isTube?: boolean;
  isStrikeArray?: boolean;
  hasTilt: boolean;
  hasBeams: boolean;
  beamLength: number;
  beamRadius: number;
  continuousSpin?: boolean;
}

const PIXEL_BAR_SPECS: Record<PixelBarFixtureId, PixelBarSpec> = {
  astera_titan_tube: {
    width: 1.0,
    height: 0.08,
    depth: 0.08,
    pixels: 16,
    isTube: true,
    hasTilt: false,
    hasBeams: false,
    beamLength: 0,
    beamRadius: 0,
  },
  astera_helios_tube: {
    width: 0.56,
    height: 0.075,
    depth: 0.075,
    pixels: 8,
    isTube: true,
    hasTilt: false,
    hasBeams: false,
    beamLength: 0,
    beamRadius: 0,
  },
  glp_x4_bar_20: {
    width: 1.0,
    height: 0.24,
    depth: 0.22,
    pixels: 20,
    hasTilt: true,
    hasBeams: true,
    beamLength: 11.5,
    beamRadius: 0.065,
  },
  glp_x5_bar_1000: {
    width: 1.02,
    height: 0.26,
    depth: 0.24,
    pixels: 18,
    hasTilt: true,
    hasBeams: true,
    beamLength: 13.5,
    beamRadius: 0.085,
  },
  chauvet_pxl_bar_16: {
    width: 1.0,
    height: 0.24,
    depth: 0.22,
    pixels: 16,
    hasTilt: true,
    hasBeams: true,
    beamLength: 12.0,
    beamRadius: 0.075,
  },
  chauvet_strike_array_4: {
    width: 0.78,
    height: 0.74,
    depth: 0.22,
    pixels: 4,
    isStrikeArray: true,
    hasTilt: false,
    hasBeams: true,
    beamLength: 9.0,
    beamRadius: 0.55,
  },
  ayrton_magicblade_r: {
    width: 0.94,
    height: 0.28,
    depth: 0.24,
    pixels: 7,
    hasTilt: true,
    hasBeams: true,
    beamLength: 17.5,
    beamRadius: 0.055,
    continuousSpin: true,
  },
};

export function buildPixelBarFixture(
  modelId: PixelBarFixtureId,
  data: VoxelBlock,
  glowTex: THREE.Texture
): VoxelBlockInstance {
  const spec = PIXEL_BAR_SPECS[modelId];
  const root = new THREE.Group();
  root.position.set(data.gx, data.gy, data.gz);
  root.rotation.order = 'YXZ';
  root.rotation.set(data.rotX ?? 0, data.rotY, data.rotZ ?? 0);

  const disposables: Array<{ dispose: () => void }> = [];

  const tiltGroup = new THREE.Group();
  const pivotY = spec.isStrikeArray ? 0.42 : spec.isTube ? 0.14 : 0.22;
  tiltGroup.position.set(0, pivotY, 0);
  root.add(tiltGroup);

  if (spec.isTube) {
    const capGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.05, 10);
    capGeo.rotateZ(Math.PI / 2);
    for (const sx of [-spec.width / 2, spec.width / 2]) {
      const cap = new THREE.Mesh(capGeo, SHARED_STEEL_MAT);
      cap.position.set(sx, 0, 0);
      tiltGroup.add(cap);
    }
    const clampGeo = new THREE.TorusGeometry(0.032, 0.008, 6, 10, Math.PI * 1.45);
    for (const cx of [-spec.width * 0.28, spec.width * 0.28]) {
      const clamp = new THREE.Mesh(clampGeo, SHARED_ALUMINUM_TRUSS_MAT);
      clamp.position.set(cx, 0.055, 0);
      tiltGroup.add(clamp);
    }
    disposables.push(capGeo, clampGeo);
  } else if (spec.isStrikeArray) {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width, spec.height, 0.16),
      SHARED_BODY_MAT
    );
    const bracket = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width + 0.08, 0.08, 0.12),
      SHARED_STEEL_MAT
    );
    bracket.position.set(0, spec.height / 2 + 0.04, 0);
    tiltGroup.add(frame, bracket);
    disposables.push(frame.geometry, bracket.geometry);
  } else {
    // Motorized yoke + batten housing
    const yokeBase = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width * 0.86, 0.06, 0.18),
      SHARED_DARK_MAT
    );
    yokeBase.position.set(0, pivotY - 0.17, 0);
    const armGeo = new THREE.BoxGeometry(0.05, 0.18, 0.14);
    for (const ax of [-spec.width * 0.46, spec.width * 0.46]) {
      const arm = new THREE.Mesh(armGeo, SHARED_BODY_MAT);
      arm.position.set(ax, pivotY - 0.08, 0);
      root.add(arm);
    }
    const housing = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width, 0.13, spec.depth),
      SHARED_BODY_MAT
    );
    const heatsink = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width * 0.94, 0.1, 0.03),
      SHARED_STEEL_MAT
    );
    heatsink.position.set(0, 0, -spec.depth / 2 - 0.015);
    root.add(yokeBase);
    tiltGroup.add(housing, heatsink);
    disposables.push(yokeBase.geometry, armGeo, housing.geometry, heatsink.geometry);
  }

  // Instanced LED Pixel Lenses (1 draw call!)
  const pxCount = spec.pixels;
  const pxGeo = spec.isTube
    ? (() => {
        const g = new THREE.CylinderGeometry(0.038, 0.038, (spec.width * 0.94) / pxCount, 10);
        g.rotateZ(Math.PI / 2);
        return g;
      })()
    : spec.isStrikeArray
    ? (() => {
        const g = new THREE.CylinderGeometry(0.13, 0.13, 0.05, 14);
        g.rotateX(Math.PI / 2);
        return g;
      })()
    : (() => {
        const cellW = Math.min(0.085, (spec.width * 0.88) / pxCount);
        const g = new THREE.BoxGeometry(cellW * 0.84, 0.085, 0.04);
        return g;
      })();

  const pxMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    toneMapped: false,
  });
  const pxInst = new THREE.InstancedMesh(pxGeo, pxMat, pxCount);
  pxInst.frustumCulled = false;
  for (let i = 0; i < pxCount; i++) {
    if (spec.isStrikeArray) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      _pos.set((col - 0.5) * 0.34, (row - 0.5) * 0.32, 0.08);
    } else {
      const u = pxCount > 1 ? i / (pxCount - 1) - 0.5 : 0;
      _pos.set(u * (spec.width * 0.88), 0, spec.isTube ? 0 : spec.depth / 2 + 0.015);
    }
    _quat.identity();
    _scale.set(1, 1, 1);
    _mat4.compose(_pos, _quat, _scale);
    pxInst.setMatrixAt(i, _mat4);
    pxInst.setColorAt(i, _colA.setHex(0x0a0d14));
  }
  pxInst.instanceMatrix.needsUpdate = true;
  if (pxInst.instanceColor) pxInst.instanceColor.needsUpdate = true;
  tiltGroup.add(pxInst);
  disposables.push(pxGeo, pxMat);

  // Optional Instanced Volumetric Beams for bars/arrays/magicblade
  let beamInst: THREE.InstancedMesh | null = null;
  let beamMat: THREE.ShaderMaterial | null = null;
  let beamColorAttr: THREE.InstancedBufferAttribute | null = null;
  let beamIntAttr: THREE.InstancedBufferAttribute | null = null;
  let beamColorArr: Float32Array | null = null;
  let beamIntArr: Float32Array | null = null;

  if (spec.hasBeams) {
    const rayGeo = new THREE.CylinderGeometry(
      spec.beamRadius * 2.2,
      spec.beamRadius * 0.55,
      1,
      8,
      1,
      true
    );
    rayGeo.translate(0, 0.5, 0);
    beamColorArr = new Float32Array(pxCount * 3);
    beamIntArr = new Float32Array(pxCount);
    beamColorAttr = new THREE.InstancedBufferAttribute(beamColorArr, 3);
    beamIntAttr = new THREE.InstancedBufferAttribute(beamIntArr, 1);
    beamColorAttr.setUsage(THREE.DynamicDrawUsage);
    beamIntAttr.setUsage(THREE.DynamicDrawUsage);
    rayGeo.setAttribute('aBeamColor', beamColorAttr);
    rayGeo.setAttribute('aBeamIntensity', beamIntAttr);

    beamMat = createInstancedLaserBeamMaterial();
    beamInst = new THREE.InstancedMesh(rayGeo, beamMat, pxCount);
    beamInst.frustumCulled = false;
    beamInst.visible = false;
    beamInst.userData.excludeFromBounds = true;
    tiltGroup.add(beamInst);
    disposables.push(rayGeo, beamMat);
  }

  // Subtle center glow sprite for pixel bars
  const flareMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x00f0ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flare = new THREE.Sprite(flareMat);
  flare.position.set(0, 0, spec.isTube ? 0.06 : spec.depth / 2 + 0.08);
  flare.scale.set(spec.width * 1.15, spec.isStrikeArray ? 0.95 : 0.42, 1);
  flare.visible = false;
  flare.userData.excludeFromBounds = true;
  tiltGroup.add(flare);
  disposables.push(flareMat);

  root.userData.localSolidBox = new THREE.Box3(
    new THREE.Vector3(-spec.width / 2, 0.02, -spec.depth / 2),
    new THREE.Vector3(spec.width / 2, pivotY + spec.height / 2 + 0.04, spec.depth / 2)
  );

  const { hitBox, highlightWire, hitMat, wireMat } = attachStandardHitbox(
    root,
    data.id,
    Math.max(0.45, spec.width),
    Math.max(0.32, spec.height + 0.1),
    Math.max(0.3, spec.depth + 0.08),
    pivotY
  );
  disposables.push(hitMat, wireMat);

  let wasPixelBarActive = true;

  return {
    data,
    root,
    hitBox,
    highlightWire,
    boxW: 1,
    boxH: 1,
    boxD: 1,
    setEraserHover(h) {
      highlightWire.visible = h;
    },
    update(time, _d, cs, audio, lightPrimary, lightSecondary, idx) {
      const { active, dim, cal } = getLightingFixtureActive(data, cs);
      if (!active) {
        if (wasPixelBarActive) {
          wasPixelBarActive = false;
          for (let i = 0; i < pxCount; i++) {
            pxInst.setColorAt(i, _colA.setHex(0x0a0d14));
          }
          if (pxInst.instanceColor) pxInst.instanceColor.needsUpdate = true;
          if (beamInst) beamInst.visible = false;
          flare.visible = false;
        }
        return;
      }
      wasPixelBarActive = true;

      const speed = 0.7 + cs.movementSpeed * 3.8;
      const madrixBoost = cs.madrixActive ? 1.45 : 1.0;
      const phaseBase = time * speed * madrixBoost + idx * 0.55;

      // Motorized Tilt Motion
      if (spec.hasTilt) {
        if (spec.continuousSpin) {
          const spin = cs.manualTiltHold
            ? (cs.manualTiltHeight - 0.5) * Math.PI + cal.tiltOffset
            : phaseBase * 0.9 + cal.tiltOffset;
          tiltGroup.rotation.x = spin;
        } else {
          const sweep = !cs.manualTiltHold && cs.verticalSweep ? Math.sin(phaseBase * 0.85) * 0.55 : 0;
          const aim =
            (cs.manualTiltHeight - 0.5) * 1.1 - cs.moverTiltOffset * 0.85 + cal.tiltOffset * 0.9;
          tiltGroup.rotation.x = THREE.MathUtils.clamp(aim + sweep, -1.45, 1.45);
        }
        const pan =
          (cs.horizontalPanScan ? Math.sin(phaseBase * 0.65) * 0.25 : 0) +
          cs.moverPanOffset * 0.35 +
          cal.panOffset * 0.45;
        tiltGroup.rotation.y = pan * cal.scanSafetyMaxPan;
      }

      // Pixel Chase / Mapping Pattern
      const chaseMode = cs.movementPreset;
      const spreadMul = 0.25 + (cs.beamSpread ?? 0.5) * 1.1;
      const thickness = THREE.MathUtils.clamp(cs.beamZoom * cal.beamThickness, 0.45, 2.5);

      if (beamInst && beamMat && beamColorArr && beamIntArr && beamColorAttr && beamIntAttr) {
        beamInst.visible = true;
        beamMat.uniforms.uHaze.value = cs.hazeDensity;
        beamMat.uniforms.uOverdrive.value = cs.manualBlinderHold ? 0.7 : 0.0;
      }

      for (let i = 0; i < pxCount; i++) {
        const u = pxCount > 1 ? i / (pxCount - 1) : 0.5;
        let pulse = 1.0;
        if (cs.madrixActive || chaseMode === 'tilt_wave' || chaseMode === 'sweep' || cs.prismGobo) {
          const wave = Math.sin(u * Math.PI * (cs.madrixActive ? 4.0 : 2.5) - phaseBase * 2.4);
          pulse = 0.22 + Math.max(0, wave) * 0.95;
        } else if (chaseMode === 'strobe_blast') {
          pulse = Math.floor(phaseBase * 4 + i) % 2 === 0 ? 1.15 : 0.15;
        } else {
          pulse = 0.65 + 0.35 * Math.sin(u * Math.PI * 2 + phaseBase);
        }

        if (cs.manualBlinderHold && spec.isStrikeArray) {
          _colA.copy(_colWarm).lerp(_colWhite, 0.35);
        } else if (cs.madrixActive) {
          _colA.setHSL((((u * 0.7 + time * 0.28 + idx * 0.1) % 1) + 1) % 1, 0.96, 0.56);
        } else {
          const mixAmt = 0.5 + 0.5 * Math.sin(u * Math.PI * 2 + phaseBase * 0.7);
          _colA.copy(lightPrimary).lerp(lightSecondary, mixAmt);
        }

        const pxBright = Math.min(2.2, dim * pulse * (0.85 + audio.bass * 0.45));
        _colB.copy(_colA).multiplyScalar(pxBright);
        pxInst.setColorAt(i, _colB);

        if (beamInst && beamColorArr && beamIntArr) {
          if (spec.isStrikeArray) {
            const col = i % 2;
            const row = Math.floor(i / 2);
            _pos.set((col - 0.5) * 0.34, (row - 0.5) * 0.32, 0.1);
          } else {
            _pos.set((u - 0.5) * (spec.width * 0.88), 0, spec.depth / 2 + 0.03);
          }
          const fanYaw = (u - 0.5) * (spec.isStrikeArray ? 0.35 : 0.28) * spreadMul;
          _euler.set(Math.PI / 2, 0, -fanYaw, 'YXZ');
          _quat.setFromEuler(_euler);
          _scale.set(thickness, spec.beamLength, thickness);
          _mat4.compose(_pos, _quat, _scale);
          beamInst.setMatrixAt(i, _mat4);

          beamColorArr[i * 3] = _colA.r;
          beamColorArr[i * 3 + 1] = _colA.g;
          beamColorArr[i * 3 + 2] = _colA.b;
          beamIntArr[i] = Math.min(
            1.15,
            pxBright * (spec.continuousSpin ? 0.72 : spec.isStrikeArray ? 0.45 : 0.42)
          );
        }
      }

      if (pxInst.instanceColor) pxInst.instanceColor.needsUpdate = true;
      if (beamInst && beamColorAttr && beamIntAttr) {
        beamInst.instanceMatrix.needsUpdate = true;
        beamColorAttr.needsUpdate = true;
        beamIntAttr.needsUpdate = true;
      }

      flare.visible = dim > 0.05;
      flareMat.color.copy(lightPrimary);
      flareMat.opacity = Math.min(0.45, dim * 0.28);
    },
    dispose() {
      pxInst.dispose();
      beamInst?.dispose();
      for (const d of disposables) d.dispose();
    },
  };
}

// ==================== 2. HYBRID STROBES (PIXEL CHASE) ====================
interface HybridStrobeSpec {
  width: number;
  height: number;
  depth: number;
  rgbCells: number;
  isBarMover?: boolean;
  isAtomic?: boolean;
  continuousSpin?: boolean;
  hasBeams?: boolean;
  beamLength: number;
}

const HYBRID_STROBE_SPECS: Record<HybridStrobeFixtureId, HybridStrobeSpec> = {
  glp_jdc1: {
    width: 0.58,
    height: 0.36,
    depth: 0.22,
    rgbCells: 12,
    hasBeams: false,
    beamLength: 0,
  },
  glp_jdc2_ip: {
    width: 0.66,
    height: 0.40,
    depth: 0.25,
    rgbCells: 16,
    hasBeams: false,
    beamLength: 0,
  },
  martin_atomic_3000: {
    width: 0.56,
    height: 0.38,
    depth: 0.24,
    rgbCells: 8,
    isAtomic: true,
    hasBeams: false,
    beamLength: 0,
  },
  sgm_q7_q8: {
    width: 0.60,
    height: 0.38,
    depth: 0.20,
    rgbCells: 10,
    hasBeams: false,
    beamLength: 0,
  },
  robe_tetra2: {
    width: 1.0,
    height: 0.26,
    depth: 0.24,
    rgbCells: 18,
    isBarMover: true,
    hasBeams: true,
    beamLength: 14.0,
  },
  robe_tetrax: {
    width: 0.88,
    height: 0.26,
    depth: 0.24,
    rgbCells: 9,
    isBarMover: true,
    continuousSpin: true,
    hasBeams: true,
    beamLength: 16.5,
  },
};

export function buildHybridStrobeFixture(
  modelId: HybridStrobeFixtureId,
  data: VoxelBlock,
  glowTex: THREE.Texture
): VoxelBlockInstance {
  const spec = HYBRID_STROBE_SPECS[modelId];
  const root = new THREE.Group();
  root.position.set(data.gx, data.gy, data.gz);
  root.rotation.order = 'YXZ';
  root.rotation.set(data.rotX ?? 0, data.rotY, data.rotZ ?? 0);

  const disposables: Array<{ dispose: () => void }> = [];

  const pivotY = spec.isBarMover ? 0.24 : 0.32;
  const yokeBase = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.72, 0.06, 0.2),
    SHARED_DARK_MAT
  );
  yokeBase.position.set(0, 0.03, 0);
  const armGeo = new THREE.BoxGeometry(0.055, pivotY, 0.15);
  for (const ax of [-spec.width / 2 - 0.035, spec.width / 2 + 0.035]) {
    const arm = new THREE.Mesh(armGeo, SHARED_BODY_MAT);
    arm.position.set(ax, pivotY / 2 + 0.02, 0);
    root.add(arm);
  }
  root.add(yokeBase);
  disposables.push(yokeBase.geometry, armGeo);

  const tiltHead = new THREE.Group();
  tiltHead.position.set(0, pivotY, 0);
  root.add(tiltHead);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width, spec.height, spec.depth),
    SHARED_BODY_MAT
  );
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width + 0.02, spec.height + 0.02, 0.03),
    SHARED_STEEL_MAT
  );
  bezel.position.set(0, 0, spec.depth / 2 - 0.01);
  tiltHead.add(body, bezel);
  disposables.push(body.geometry, bezel.geometry);

  // Center white xenon strobe strip (for non-bar-mover strobes)
  const tubeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a, toneMapped: false });
  const tubeMesh = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.86, spec.isBarMover ? 0.03 : 0.075, 0.04),
    tubeMat
  );
  tubeMesh.position.set(0, 0, spec.depth / 2 + 0.012);
  if (spec.isBarMover) tubeMesh.visible = false;
  tiltHead.add(tubeMesh);
  disposables.push(tubeMesh.geometry, tubeMat);

  // RGB Pixel Chase Plate Cells (1 InstancedMesh draw call)
  const cells = spec.rgbCells;
  const cols = spec.isBarMover ? cells : Math.max(4, Math.floor(cells / 2));
  const cellGeo = new THREE.BoxGeometry(
    Math.min(0.11, (spec.width * 0.86) / cols) * 0.84,
    spec.isBarMover ? 0.095 : 0.085,
    0.035
  );
  const cellMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const cellInst = new THREE.InstancedMesh(cellGeo, cellMat, cells);
  cellInst.frustumCulled = false;

  for (let i = 0; i < cells; i++) {
    if (spec.isBarMover) {
      const u = cells > 1 ? i / (cells - 1) - 0.5 : 0;
      _pos.set(u * spec.width * 0.88, 0, spec.depth / 2 + 0.015);
    } else {
      const row = i < cols ? 1 : -1;
      const col = i < cols ? i : i - cols;
      const u = cols > 1 ? col / (cols - 1) - 0.5 : 0;
      _pos.set(u * spec.width * 0.82, row * (spec.height * 0.27), spec.depth / 2 + 0.012);
    }
    _quat.identity();
    _scale.set(1, 1, 1);
    _mat4.compose(_pos, _quat, _scale);
    cellInst.setMatrixAt(i, _mat4);
    cellInst.setColorAt(i, _colA.setHex(0x0a0d14));
  }
  cellInst.instanceMatrix.needsUpdate = true;
  if (cellInst.instanceColor) cellInst.instanceColor.needsUpdate = true;
  tiltHead.add(cellInst);
  disposables.push(cellGeo, cellMat);

  // Optional Instanced Aerial Beams for Robe Tetra2 / TetraX
  let beamInst: THREE.InstancedMesh | null = null;
  let beamMat: THREE.ShaderMaterial | null = null;
  let beamColorAttr: THREE.InstancedBufferAttribute | null = null;
  let beamIntAttr: THREE.InstancedBufferAttribute | null = null;
  let beamColorArr: Float32Array | null = null;
  let beamIntArr: Float32Array | null = null;

  if (spec.hasBeams) {
    const rayGeo = new THREE.CylinderGeometry(0.11, 0.032, 1, 8, 1, true);
    rayGeo.translate(0, 0.5, 0);
    beamColorArr = new Float32Array(cells * 3);
    beamIntArr = new Float32Array(cells);
    beamColorAttr = new THREE.InstancedBufferAttribute(beamColorArr, 3);
    beamIntAttr = new THREE.InstancedBufferAttribute(beamIntArr, 1);
    beamColorAttr.setUsage(THREE.DynamicDrawUsage);
    beamIntAttr.setUsage(THREE.DynamicDrawUsage);
    rayGeo.setAttribute('aBeamColor', beamColorAttr);
    rayGeo.setAttribute('aBeamIntensity', beamIntAttr);
    beamMat = createInstancedLaserBeamMaterial();
    beamInst = new THREE.InstancedMesh(rayGeo, beamMat, cells);
    beamInst.frustumCulled = false;
    beamInst.visible = false;
    beamInst.userData.excludeFromBounds = true;
    tiltHead.add(beamInst);
    disposables.push(rayGeo, beamMat);
  }

  // Intense strobe flash halo sprite
  const flareMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flare = new THREE.Sprite(flareMat);
  flare.position.set(0, 0, spec.depth / 2 + 0.09);
  flare.scale.set(spec.width * 1.45, spec.height * 1.65, 1);
  flare.visible = false;
  flare.userData.excludeFromBounds = true;
  tiltHead.add(flare);
  disposables.push(flareMat);

  root.userData.localSolidBox = new THREE.Box3(
    new THREE.Vector3(-spec.width / 2 - 0.04, 0, -spec.depth / 2),
    new THREE.Vector3(spec.width / 2 + 0.04, pivotY + spec.height / 2 + 0.04, spec.depth / 2)
  );

  const { hitBox, highlightWire, hitMat, wireMat } = attachStandardHitbox(
    root,
    data.id,
    spec.width + 0.1,
    pivotY + spec.height / 2 + 0.08,
    spec.depth + 0.1,
    pivotY * 0.75
  );
  disposables.push(hitMat, wireMat);

  let wasStrobeActive = true;

  return {
    data,
    root,
    hitBox,
    highlightWire,
    boxW: 1,
    boxH: 1,
    boxD: 1,
    setEraserHover(h) {
      highlightWire.visible = h;
    },
    update(time, _d, cs, audio, lightPrimary, lightSecondary, idx) {
      const { active, dim, cal } = getLightingFixtureActive(data, cs);
      if (!active) {
        if (wasStrobeActive) {
          wasStrobeActive = false;
          tubeMat.color.setHex(0x0f172a);
          _colA.setHex(0x0a0d14);
          for (let i = 0; i < cells; i++) cellInst.setColorAt(i, _colA);
          if (cellInst.instanceColor) cellInst.instanceColor.needsUpdate = true;
          if (beamInst) beamInst.visible = false;
          flare.visible = false;
        }
        return;
      }
      wasStrobeActive = true;

      const wallNow = performance.now() * 0.001;
      const speed = 0.8 + cs.movementSpeed * 4.2;
      const madrixBoost = cs.madrixActive ? 1.45 : 1.0;
      const phaseBase = time * speed * madrixBoost + idx * 0.45;

      // Tilt movement
      if (spec.continuousSpin) {
        tiltHead.rotation.x = cs.manualTiltHold
          ? (cs.manualTiltHeight - 0.5) * Math.PI + cal.tiltOffset
          : phaseBase * 1.1 + cal.tiltOffset;
      } else {
        const sweep = !cs.manualTiltHold && cs.verticalSweep ? Math.sin(phaseBase * 0.9) * 0.5 : 0;
        const aim =
          (cs.manualTiltHeight - 0.5) * 0.95 - cs.moverTiltOffset * 0.75 + cal.tiltOffset * 0.85;
        tiltHead.rotation.x = THREE.MathUtils.clamp(aim + sweep, -1.25, 1.25);
      }

      // Strobe / Blinder burst on center xenon strip
      const strobeFlash = cs.manualStrobeHold
        ? Math.sin(wallNow * 52 + idx * 0.8) > 0
          ? 2.2
          : 0.04
        : cs.manualBlinderHold
        ? 1.85
        : audio.kickHit
        ? 1.5
        : 0.16 * (0.6 + 0.4 * Math.sin(phaseBase * 3.0));

      if (!spec.isBarMover) {
        const tubeCol = cs.manualBlinderHold ? _colWarm : _colWhite;
        tubeMat.color.copy(tubeCol).multiplyScalar(Math.min(2.6, dim * strobeFlash));
      }

      flare.visible = dim > 0.05;
      if (cs.manualStrobeHold || cs.manualBlinderHold) {
        flareMat.color.copy(cs.manualBlinderHold ? _colWarm : _colWhite);
        flareMat.opacity = Math.min(0.85, strobeFlash * dim * 0.42);
      } else {
        flareMat.color.copy(lightPrimary);
        flareMat.opacity = Math.min(0.4, dim * 0.24);
      }

      if (beamInst && beamMat && beamColorArr && beamIntArr && beamColorAttr && beamIntAttr) {
        beamInst.visible = true;
        beamMat.uniforms.uHaze.value = cs.hazeDensity;
        beamMat.uniforms.uOverdrive.value = cs.manualBlinderHold || cs.manualStrobeHold ? 0.9 : 0;
      }

      const thickness = THREE.MathUtils.clamp(cs.beamZoom * cal.beamThickness, 0.45, 2.5);
      const spreadMul = 0.25 + (cs.beamSpread ?? 0.5) * 1.1;

      for (let i = 0; i < cells; i++) {
        const u = cells > 1 ? i / (cells - 1) : 0.5;
        const chaseVal =
          cs.madrixActive || cs.movementPreset === 'tilt_wave' || cs.movementPreset === 'sweep' || cs.prismGobo
            ? 0.2 + Math.max(0, Math.sin(u * Math.PI * 3.2 - phaseBase * 2.8)) * 1.1
            : 0.65 + 0.35 * Math.sin(u * Math.PI * 2 + phaseBase);

        if (cs.manualStrobeHold && Math.sin(wallNow * 48 + i) > 0.2) {
          _colA.copy(_colWhite);
        } else if (cs.manualBlinderHold) {
          _colA.copy(_colWarm);
        } else if (cs.madrixActive) {
          _colA.setHSL((((u * 0.65 + time * 0.35 + idx * 0.1) % 1) + 1) % 1, 0.96, 0.56);
        } else {
          _colA.copy(i % 2 === 0 ? lightPrimary : lightSecondary);
        }

        const cBri = Math.min(2.2, dim * chaseVal * (0.9 + audio.high * 0.5));
        _colB.copy(_colA).multiplyScalar(cBri);
        cellInst.setColorAt(i, _colB);

        if (beamInst && beamColorArr && beamIntArr) {
          _pos.set((u - 0.5) * (spec.width * 0.88), 0, spec.depth / 2 + 0.03);
          const fanYaw = (u - 0.5) * 0.3 * spreadMul;
          _euler.set(Math.PI / 2, 0, -fanYaw, 'YXZ');
          _quat.setFromEuler(_euler);
          _scale.set(thickness, spec.beamLength, thickness);
          _mat4.compose(_pos, _quat, _scale);
          beamInst.setMatrixAt(i, _mat4);
          beamColorArr[i * 3] = _colA.r;
          beamColorArr[i * 3 + 1] = _colA.g;
          beamColorArr[i * 3 + 2] = _colA.b;
          beamIntArr[i] = Math.min(1.15, cBri * 0.55);
        }
      }
      if (cellInst.instanceColor) cellInst.instanceColor.needsUpdate = true;
      if (beamInst && beamColorAttr && beamIntAttr) {
        beamInst.instanceMatrix.needsUpdate = true;
        beamColorAttr.needsUpdate = true;
        beamIntAttr.needsUpdate = true;
      }
    },
    dispose() {
      cellInst.dispose();
      beamInst?.dispose();
      for (const d of disposables) d.dispose();
    },
  };
}

// ==================== 3. KINETIC & WINCH SYSTEMS ====================
export function buildKineticSystemFixture(
  modelId: KineticSystemId,
  data: VoxelBlock,
  glowTex: THREE.Texture
): VoxelBlockInstance {
  const root = new THREE.Group();
  root.position.set(data.gx, data.gy, data.gz);
  root.rotation.order = 'YXZ';
  root.rotation.set(data.rotX ?? 0, data.rotY, data.rotZ ?? 0);
  const disposables: Array<{ dispose: () => void }> = [];

  if (modelId === 'madrix_pixel_ctrl') {
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.38), SHARED_BODY_MAT);
    chassis.position.set(0, 0.12, 0);
    const facePlate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.025), SHARED_STEEL_MAT);
    facePlate.position.set(0, 0.12, 0.195);
    const oledMat = new THREE.MeshBasicMaterial({ color: 0x064e3b, toneMapped: false });
    const oled = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.08), oledMat);
    oled.position.set(-0.14, 0.12, 0.21);

    const LED_COUNT = 12;
    const ledGeo = new THREE.BoxGeometry(0.018, 0.04, 0.014);
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    const ledInst = new THREE.InstancedMesh(ledGeo, ledMat, LED_COUNT);
    for (let i = 0; i < LED_COUNT; i++) {
      _pos.set(-0.02 + i * 0.023, 0.12, 0.212);
      _quat.identity();
      _scale.set(1, 1, 1);
      _mat4.compose(_pos, _quat, _scale);
      ledInst.setMatrixAt(i, _mat4);
      ledInst.setColorAt(i, _colA.setHex(0x065f46));
    }
    ledInst.instanceMatrix.needsUpdate = true;
    if (ledInst.instanceColor) ledInst.instanceColor.needsUpdate = true;

    root.add(chassis, facePlate, oled, ledInst);
    root.userData.localSolidBox = new THREE.Box3(
      new THREE.Vector3(-0.28, 0, -0.19),
      new THREE.Vector3(0.28, 0.25, 0.21)
    );
    const { hitBox, highlightWire, hitMat, wireMat } = attachStandardHitbox(
      root,
      data.id,
      0.58,
      0.28,
      0.42,
      0.14
    );
    disposables.push(
      chassis.geometry,
      facePlate.geometry,
      oled.geometry,
      oledMat,
      ledGeo,
      ledMat,
      hitMat,
      wireMat
    );

    let wasMadrixActive = true;
    return {
      data,
      root,
      hitBox,
      highlightWire,
      boxW: 1,
      boxH: 1,
      boxD: 1,
      setEraserHover(h) {
        highlightWire.visible = h;
      },
      update(time, _d, cs) {
        const active = cs.masterPower && !cs.momentaryBlackoutHold;
        if (!active) {
          if (wasMadrixActive) {
            wasMadrixActive = false;
            oledMat.color.setHex(0x052e16);
            _colA.setHex(0x052e16);
            for (let i = 0; i < LED_COUNT; i++) {
              ledInst.setColorAt(i, _colA);
            }
            if (ledInst.instanceColor) ledInst.instanceColor.needsUpdate = true;
          }
          return;
        }
        wasMadrixActive = true;
        oledMat.color.setHex(0x10b981);
        for (let i = 0; i < LED_COUNT; i++) {
          const hue = (((time * 0.6 + i / LED_COUNT) % 1) + 1) % 1;
          const pulse = 0.45 + 0.55 * Math.sin(time * 8.0 - i * 0.7);
          _colA.setHSL(hue, 0.95, 0.55).multiplyScalar(0.7 + pulse * 0.9);
          ledInst.setColorAt(i, _colA);
        }
        if (ledInst.instanceColor) ledInst.instanceColor.needsUpdate = true;
      },
      dispose() {
        ledInst.dispose();
        for (const d of disposables) d.dispose();
      },
    };
  }

  // Kinetic Lights (Kinesys) — 5-drop DMX winch bar with smooth vertical wave motion & glowing RGB spheres
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 0.2), SHARED_BODY_MAT);
  bar.position.set(0, 0.1, 0);
  const clampGeo = new THREE.TorusGeometry(0.036, 0.009, 6, 10, Math.PI * 1.45);
  for (const cx of [-0.42, 0.42]) {
    const c = new THREE.Mesh(clampGeo, SHARED_STEEL_MAT);
    c.position.set(cx, 0.19, 0);
    root.add(c);
  }
  root.add(bar);
  disposables.push(bar.geometry, clampGeo);

  const DROPS = 5;
  const cableGeo = new THREE.CylinderGeometry(0.006, 0.006, 1, 6);
  cableGeo.translate(0, -0.5, 0); // extends downward from Y=0
  const cableInst = new THREE.InstancedMesh(cableGeo, SHARED_STEEL_MAT, DROPS);
  cableInst.frustumCulled = false;

  const sphereGeo = new THREE.SphereGeometry(0.11, 14, 10);
  const sphereMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const sphereInst = new THREE.InstancedMesh(sphereGeo, sphereMat, DROPS);
  sphereInst.frustumCulled = false;

  const glowSprites: THREE.Sprite[] = [];
  const glowMats: THREE.SpriteMaterial[] = [];
  for (let i = 0; i < DROPS; i++) {
    const sm = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0x00f0ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(sm);
    sp.scale.setScalar(0.58);
    sp.visible = false;
    sp.userData.excludeFromBounds = true;
    root.add(sp);
    glowMats.push(sm);
    glowSprites.push(sp);
    disposables.push(sm);
  }

  root.add(cableInst, sphereInst);
  root.userData.localSolidBox = new THREE.Box3(
    new THREE.Vector3(-0.6, 0, -0.12),
    new THREE.Vector3(0.6, 0.24, 0.12)
  );
  const { hitBox, highlightWire, hitMat, wireMat } = attachStandardHitbox(
    root,
    data.id,
    1.2,
    0.26,
    0.24,
    0.12
  );
  disposables.push(cableGeo, sphereGeo, sphereMat, hitMat, wireMat);

  return {
    data,
    root,
    hitBox,
    highlightWire,
    boxW: 1,
    boxH: 1,
    boxD: 1,
    setEraserHover(h) {
      highlightWire.visible = h;
    },
    update(time, _d, cs, audio, lightPrimary, lightSecondary, idx) {
      const { active, dim, cal } = getLightingFixtureActive(data, cs);
      const speed = 0.6 + cs.movementSpeed * 2.8;
      const baseDepth = 0.8 + (1 - cs.manualTiltHeight) * 2.1 + cal.tiltOffset * 0.7;

      for (let i = 0; i < DROPS; i++) {
        const u = i / (DROPS - 1);
        const xOff = (u - 0.5) * 0.96;
        const wave = Math.sin(time * speed + u * Math.PI * 2 + idx * 0.6) * 0.75;
        const dropLen = THREE.MathUtils.clamp(baseDepth + wave, 0.35, 3.6);

        // Update winch drop cable
        _pos.set(xOff, 0.03, 0);
        _quat.identity();
        _scale.set(1, dropLen, 1);
        _mat4.compose(_pos, _quat, _scale);
        cableInst.setMatrixAt(i, _mat4);

        // Update RGB orb at end of cable
        const orbY = 0.03 - dropLen;
        _pos.set(xOff, orbY, 0);
        _scale.setScalar(1);
        _mat4.compose(_pos, _quat, _scale);
        sphereInst.setMatrixAt(i, _mat4);

        if (!active) {
          sphereInst.setColorAt(i, _colA.setHex(0x1e293b));
          glowSprites[i].visible = false;
        } else {
          if (cs.madrixActive) {
            _colA.setHSL((((u + time * 0.3) % 1) + 1) % 1, 0.96, 0.56);
          } else {
            _colA.copy(i % 2 === 0 ? lightPrimary : lightSecondary);
          }
          const bri = Math.min(2.1, dim * (0.95 + audio.bass * 0.5));
          _colB.copy(_colA).multiplyScalar(bri);
          sphereInst.setColorAt(i, _colB);
          glowSprites[i].position.set(xOff, orbY, 0);
          glowSprites[i].visible = true;
          glowMats[i].color.copy(_colA);
          glowMats[i].opacity = Math.min(0.68, dim * 0.42);
        }
      }
      cableInst.instanceMatrix.needsUpdate = true;
      sphereInst.instanceMatrix.needsUpdate = true;
      if (sphereInst.instanceColor) sphereInst.instanceColor.needsUpdate = true;
    },
    dispose() {
      cableInst.dispose();
      sphereInst.dispose();
      for (const d of disposables) d.dispose();
    },
  };
}

// ==================== 4. CONTROL SYSTEMS & SOFTWARE HUBS ====================
const CONTROL_HUB_META: Record<
  ControlSystemId,
  { label: string; accent: string; kind: 'box' | 'laptop' | 'console' }
> = {
  pangolin_fb4: { label: 'FB4 NET', accent: '#22d3ee', kind: 'box' },
  pangolin_beyond: { label: 'BEYOND 3D', accent: '#38bdf8', kind: 'laptop' },
  pangolin_quickshow: { label: 'QUICKSHOW', accent: '#34d399', kind: 'laptop' },
  ma_grandma3: { label: 'grandMA3', accent: '#fbbf24', kind: 'console' },
  chamsys_magicq: { label: 'MagicQ', accent: '#a78bfa', kind: 'console' },
  avolites_titan: { label: 'Avo TITAN', accent: '#fb7185', kind: 'console' },
  resolume_arena: { label: 'RESOLUME', accent: '#e879f9', kind: 'laptop' },
};

export function buildControlHubFixture(
  modelId: ControlSystemId,
  data: VoxelBlock
): VoxelBlockInstance {
  const meta = CONTROL_HUB_META[modelId];
  const root = new THREE.Group();
  root.position.set(data.gx, data.gy, data.gz);
  root.rotation.order = 'YXZ';
  root.rotation.set(data.rotX ?? 0, data.rotY, data.rotZ ?? 0);
  const disposables: Array<{ dispose: () => void }> = [];

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#070b12';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = meta.accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 244, 116);
  ctx.fillStyle = meta.accent;
  ctx.font = 'bold 28px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(meta.label, 128, 54);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('DMX / ART-NET ACTIVE', 128, 92);

  const scrTex = new THREE.CanvasTexture(canvas);
  scrTex.colorSpace = THREE.SRGBColorSpace;
  const scrMat = new THREE.MeshStandardMaterial({
    map: scrTex,
    emissiveMap: scrTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.4,
    roughness: 0.2,
  });

  if (meta.kind === 'box') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.34), SHARED_BODY_MAT);
    box.position.set(0, 0.11, 0);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.14), scrMat);
    scr.position.set(0, 0.11, 0.172);
    root.add(box, scr);
    root.userData.localSolidBox = new THREE.Box3(
      new THREE.Vector3(-0.24, 0, -0.18),
      new THREE.Vector3(0.24, 0.23, 0.18)
    );
    disposables.push(box.geometry, scr.geometry);
  } else if (meta.kind === 'laptop') {
    const desk = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.08, 0.48), SHARED_BODY_MAT);
    desk.position.set(0, 0.04, 0);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.40, 0.03), SHARED_DARK_MAT);
    lid.position.set(0, 0.26, -0.18);
    lid.rotation.x = -0.16;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.34), scrMat);
    scr.position.set(0, 0.26, -0.163);
    scr.rotation.x = -0.16;
    root.add(desk, lid, scr);
    root.userData.localSolidBox = new THREE.Box3(
      new THREE.Vector3(-0.37, 0, -0.25),
      new THREE.Vector3(0.37, 0.48, 0.25)
    );
    disposables.push(desk.geometry, lid.geometry, scr.geometry);
  } else {
    // Full Pro Lighting Console (grandMA3 / MagicQ / Titan)
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.14, 0.56), SHARED_BODY_MAT);
    base.position.set(0, 0.07, 0);
    const screenHood = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.32, 0.06), SHARED_DARK_MAT);
    screenHood.position.set(0, 0.28, -0.2);
    screenHood.rotation.x = -0.22;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.26), scrMat);
    scr.position.set(0, 0.28, -0.168);
    scr.rotation.x = -0.22;
    // Fader bank strip
    const faderMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: new THREE.Color(meta.accent),
      emissiveIntensity: 0.4,
    });
    const faderBar = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.03, 0.14), faderMat);
    faderBar.position.set(0, 0.15, 0.08);
    root.add(base, screenHood, scr, faderBar);
    root.userData.localSolidBox = new THREE.Box3(
      new THREE.Vector3(-0.49, 0, -0.29),
      new THREE.Vector3(0.49, 0.46, 0.29)
    );
    disposables.push(base.geometry, screenHood.geometry, scr.geometry, faderMat, faderBar.geometry);
  }

  const { hitBox, highlightWire, hitMat, wireMat } = attachStandardHitbox(
    root,
    data.id,
    meta.kind === 'box' ? 0.48 : meta.kind === 'laptop' ? 0.74 : 0.98,
    0.46,
    meta.kind === 'box' ? 0.36 : 0.58,
    0.23
  );
  disposables.push(scrTex, scrMat, hitMat, wireMat);

  return {
    data,
    root,
    hitBox,
    highlightWire,
    boxW: 1,
    boxH: 1,
    boxD: 1,
    setEraserHover(h) {
      highlightWire.visible = h;
    },
    update(time, _d, cs) {
      const isSelectedMode = cs.activeControlMode === modelId;
      const active = cs.masterPower && !cs.momentaryBlackoutHold;
      scrMat.emissiveIntensity = isSelectedMode
        ? 1.55 + Math.sin(time * 5) * 0.25
        : active
        ? 1.05
        : 0.35;
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
}
