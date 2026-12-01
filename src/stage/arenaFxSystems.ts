import * as THREE from 'three';
import type { ConsoleState } from '../types/stage';
import { createSmokeCloudTexture } from './stageTextures';

export interface FlameCannonAnchor {
  x: number;
  y: number;
  z: number;
  dirX: number;
  dirY: number;
  dirZ: number;
}

export interface ArenaFxUpdateParams {
  delta: number;
  wallNow: number;
  viewportHeight: number;
  consoleState: ConsoleState;
  fakeoutScale: number;
  stageLightColor?: THREE.Color;
  stageLightsActive?: boolean;
}

export interface ArenaFxSystems {
  setFlameCannonAnchors: (anchors: FlameCannonAnchor[]) => void;
  update: (params: ArenaFxUpdateParams) => {
    smokeDensityBoost: number;
    fireworkFlashBoost: number;
    flameCannonGlow: number;
  };
  dispose: () => void;
}

type FireworkStyle = 'gold_peony' | 'red_white_chrysanthemum' | 'cyan_willow';

interface ScheduledShell {
  delay: number;
  style: FireworkStyle;
  launchX: number;
  launchZ: number;
  vx: number;
  vy: number;
  vz: number;
}

const SMOKE_COUNT = 150;
const FW_MAX_PARTICLES = 1800;
const PYRO_FLAME_COUNT = 240;
const PYRO_EMBER_COUNT = 180;
const PYRO_SMOKE_COUNT = 90;

const _colTmp = new THREE.Color();
const _colGoldCore = new THREE.Color(0xfff1a8);
const _colGoldMid = new THREE.Color(0xffbe2e);
const _colGoldEmber = new THREE.Color(0xff6b00);
const _colCrimson = new THREE.Color(0xff1e3c);
const _colPureWhite = new THREE.Color(0xffffff);
const _colCyanCore = new THREE.Color(0x9bf8ff);
const _colCyanTrail = new THREE.Color(0x00d9ff);

const _colPyroCore = new THREE.Color(0xfff7d1);
const _colPyroMid = new THREE.Color(0xff7b14);
const _colPyroTip = new THREE.Color(0xc91a00);

export function createArenaFxSystems(
  scene: THREE.Scene,
  glowTexture: THREE.Texture
): ArenaFxSystems {
  const smokeTex = createSmokeCloudTexture();

  // =========================================================================
  // 1. HEAVY ARENA VOLUMETRIC SMOKE BLAST (MEGA SMOKE)
  // =========================================================================
  const smokeGeo = new THREE.BufferGeometry();
  const smokePos = new Float32Array(SMOKE_COUNT * 3);
  const smokeSize = new Float32Array(SMOKE_COUNT);
  const smokeAlpha = new Float32Array(SMOKE_COUNT);
  const smokeRot = new Float32Array(SMOKE_COUNT);
  const smokeSeed = new Float32Array(SMOKE_COUNT);

  const smokeVx = new Float32Array(SMOKE_COUNT);
  const smokeVy = new Float32Array(SMOKE_COUNT);
  const smokeVz = new Float32Array(SMOKE_COUNT);
  const smokeAge = new Float32Array(SMOKE_COUNT);
  const smokeMaxAge = new Float32Array(SMOKE_COUNT);
  const smokeRotSpeed = new Float32Array(SMOKE_COUNT);
  const smokeBaseSize = new Float32Array(SMOKE_COUNT);

  const resetSmokeParticle = (i: number, initialPhase: number) => {
    const lane = i % 5;
    const laneX = lane === 0 ? -9.5 : lane === 1 ? -4.5 : lane === 2 ? 0 : lane === 3 ? 4.5 : 9.5;
    const jitterX = (Math.sin(i * 17.31 + initialPhase * 9.1) * 0.5 + 0.5 - 0.5) * 4.4;
    const baseZ = lane === 2 ? -1.8 : -3.4;
    const jitterZ = (Math.cos(i * 23.7 + initialPhase * 7.3) * 0.5 + 0.5) * 6.5;

    smokePos[i * 3] = laneX + jitterX;
    smokePos[i * 3 + 1] = 0.55 + ((i * 0.37) % 1.4);
    smokePos[i * 3 + 2] = baseZ + jitterZ;

    smokeVx[i] = laneX * -0.05 + Math.sin(i * 11.7) * 0.85;
    smokeVy[i] = 0.55 + ((i * 0.29) % 0.85);
    smokeVz[i] = 0.65 + ((i * 0.43) % 1.45);

    smokeMaxAge[i] = 3.2 + ((i * 0.61) % 2.4);
    smokeAge[i] = initialPhase * smokeMaxAge[i];
    smokeRot[i] = (i * 1.37) % (Math.PI * 2);
    smokeRotSpeed[i] = (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 5) * 0.04);
    smokeBaseSize[i] = 3.6 + ((i * 0.53) % 3.2);
    smokeSeed[i] = (i * 0.193) % 1.0;
    smokeAlpha[i] = 0.0;
    smokeSize[i] = smokeBaseSize[i];
  };

  for (let i = 0; i < SMOKE_COUNT; i++) {
    resetSmokeParticle(i, i / SMOKE_COUNT);
    smokeAge[i] = smokeMaxAge[i] + 1.0;
  }

  const smokePosAttr = new THREE.BufferAttribute(smokePos, 3);
  const smokeSizeAttr = new THREE.BufferAttribute(smokeSize, 1);
  const smokeAlphaAttr = new THREE.BufferAttribute(smokeAlpha, 1);
  const smokeRotAttr = new THREE.BufferAttribute(smokeRot, 1);
  const smokeSeedAttr = new THREE.BufferAttribute(smokeSeed, 1);

  smokePosAttr.setUsage(THREE.DynamicDrawUsage);
  smokeSizeAttr.setUsage(THREE.DynamicDrawUsage);
  smokeAlphaAttr.setUsage(THREE.DynamicDrawUsage);
  smokeRotAttr.setUsage(THREE.DynamicDrawUsage);

  smokeGeo.setAttribute('position', smokePosAttr);
  smokeGeo.setAttribute('aSize', smokeSizeAttr);
  smokeGeo.setAttribute('aAlpha', smokeAlphaAttr);
  smokeGeo.setAttribute('aRotation', smokeRotAttr);
  smokeGeo.setAttribute('aSeed', smokeSeedAttr);

  const smokeMat = new THREE.ShaderMaterial({
    uniforms: {
      uSmokeTex: { value: smokeTex },
      uViewportHeight: { value: 800 },
      uSmokeColor: { value: new THREE.Color(0xe2e8f0) },
      uDimmer: { value: 1.0 },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aAlpha;
      attribute float aRotation;
      attribute float aSeed;
      uniform float uViewportHeight;
      varying float vAlpha;
      varying float vRotation;
      varying float vSeed;
      varying vec3 vWorldPos;

      void main() {
        vAlpha = aAlpha;
        vRotation = aRotation;
        vSeed = aSeed;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vec4 mvPos = viewMatrix * worldPos;
        gl_Position = projectionMatrix * mvPos;
        float dist = max(1.6, -mvPos.z);
        gl_PointSize = clamp(aSize * (uViewportHeight / dist) * 0.78, 0.0, 520.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uSmokeTex;
      uniform vec3 uSmokeColor;
      uniform float uDimmer;
      varying float vAlpha;
      varying float vRotation;
      varying float vSeed;
      varying vec3 vWorldPos;

      void main() {
        if (vAlpha <= 0.004) discard;
        vec2 centered = gl_PointCoord - vec2(0.5);
        float c = cos(vRotation);
        float s = sin(vRotation);
        vec2 rotUv = vec2(
          centered.x * c - centered.y * s,
          centered.x * s + centered.y * c
        ) + vec2(0.5);
        vec4 tex = texture2D(uSmokeTex, clamp(rotUv, 0.0, 1.0));
        float alpha = tex.a * vAlpha;
        if (alpha <= 0.004) discard;

        float heightShade = smoothstep(0.0, 5.2, vWorldPos.y) * 0.28 + 0.72;
        vec3 baseFog = uSmokeColor * (0.34 + 0.16 * vSeed) * heightShade;
        vec3 highlightFog = uSmokeColor * (0.28 * uDimmer * heightShade);
        vec3 finalRgb = clamp(baseFog + highlightFog, vec3(0.0), vec3(0.95));
        gl_FragColor = vec4(finalRgb, clamp(alpha, 0.0, 0.58));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });

  const smokePoints = new THREE.Points(smokeGeo, smokeMat);
  smokePoints.frustumCulled = false;
  smokePoints.visible = false;
  smokePoints.renderOrder = 3;
  scene.add(smokePoints);

  // =========================================================================
  // 2. AERIAL SKY FIREWORKS (Gold Peony, Red/White Chrysanthemum, Cyan Willow)
  // =========================================================================
  const fwGeo = new THREE.BufferGeometry();
  const fwPos = new Float32Array(FW_MAX_PARTICLES * 3);
  const fwCol = new Float32Array(FW_MAX_PARTICLES * 3);
  const fwSize = new Float32Array(FW_MAX_PARTICLES);
  const fwAlpha = new Float32Array(FW_MAX_PARTICLES);

  const fwKind = new Uint8Array(FW_MAX_PARTICLES);
  const fwStyle = new Uint8Array(FW_MAX_PARTICLES);
  const fwVx = new Float32Array(FW_MAX_PARTICLES);
  const fwVy = new Float32Array(FW_MAX_PARTICLES);
  const fwVz = new Float32Array(FW_MAX_PARTICLES);
  const fwAge = new Float32Array(FW_MAX_PARTICLES);
  const fwMaxAge = new Float32Array(FW_MAX_PARTICLES);
  const fwDrag = new Float32Array(FW_MAX_PARTICLES);
  const fwGrav = new Float32Array(FW_MAX_PARTICLES);
  const fwBaseSize = new Float32Array(FW_MAX_PARTICLES);
  const fwTrailTimer = new Float32Array(FW_MAX_PARTICLES);
  const fwFlicker = new Float32Array(FW_MAX_PARTICLES);

  const fwPosAttr = new THREE.BufferAttribute(fwPos, 3);
  const fwColAttr = new THREE.BufferAttribute(fwCol, 3);
  const fwSizeAttr = new THREE.BufferAttribute(fwSize, 1);
  const fwAlphaAttr = new THREE.BufferAttribute(fwAlpha, 1);
  fwPosAttr.setUsage(THREE.DynamicDrawUsage);
  fwColAttr.setUsage(THREE.DynamicDrawUsage);
  fwSizeAttr.setUsage(THREE.DynamicDrawUsage);
  fwAlphaAttr.setUsage(THREE.DynamicDrawUsage);

  fwGeo.setAttribute('position', fwPosAttr);
  fwGeo.setAttribute('aColor', fwColAttr);
  fwGeo.setAttribute('aSize', fwSizeAttr);
  fwGeo.setAttribute('aAlpha', fwAlphaAttr);

  const fwMat = new THREE.ShaderMaterial({
    uniforms: {
      uGlowTex: { value: glowTexture },
      uViewportHeight: { value: 800 },
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aAlpha;
      uniform float uViewportHeight;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vColor = aColor;
        vAlpha = aAlpha;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        float dist = max(2.0, -mvPos.z);
        gl_PointSize = clamp(aSize * (uViewportHeight / dist), 0.0, 96.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uGlowTex;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        if (vAlpha <= 0.005) discard;
        vec4 glow = texture2D(uGlowTex, gl_PointCoord);
        float a = glow.a * vAlpha;
        if (a <= 0.004) discard;
        gl_FragColor = vec4(vColor * glow.rgb * a * 2.15, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });

  const fwPoints = new THREE.Points(fwGeo, fwMat);
  fwPoints.frustumCulled = false;
  fwPoints.visible = false;
  fwPoints.renderOrder = 4;
  scene.add(fwPoints);

  const fireworkSkyLight = new THREE.PointLight(0xffd275, 0, 88, 1.05);
  fireworkSkyLight.position.set(0, 18, -14);
  scene.add(fireworkSkyLight);

  let fwCursor = 0;
  const allocParticle = (): number => {
    for (let step = 0; step < FW_MAX_PARTICLES; step++) {
      const idx = (fwCursor + step) % FW_MAX_PARTICLES;
      if (fwKind[idx] === 0) {
        fwCursor = (idx + 1) % FW_MAX_PARTICLES;
        return idx;
      }
    }
    const idx = fwCursor;
    fwCursor = (fwCursor + 1) % FW_MAX_PARTICLES;
    return idx;
  };

  const styleCode = (style: FireworkStyle): number =>
    style === 'gold_peony' ? 0 : style === 'red_white_chrysanthemum' ? 1 : 2;

  const spawnRocket = (shell: ScheduledShell) => {
    const idx = allocParticle();
    fwKind[idx] = 1;
    fwStyle[idx] = styleCode(shell.style);
    fwPos[idx * 3] = shell.launchX;
    fwPos[idx * 3 + 1] = 1.8;
    fwPos[idx * 3 + 2] = shell.launchZ;
    fwVx[idx] = shell.vx;
    fwVy[idx] = shell.vy;
    fwVz[idx] = shell.vz;
    fwAge[idx] = 0;
    fwMaxAge[idx] = 1.6;
    fwDrag[idx] = 0.25;
    fwGrav[idx] = 11.5;
    fwBaseSize[idx] = 1.35;
    fwTrailTimer[idx] = 0;
    fwFlicker[idx] = Math.random() * 10;

    if (shell.style === 'cyan_willow') {
      _colTmp.copy(_colCyanCore);
    } else if (shell.style === 'red_white_chrysanthemum') {
      _colTmp.copy(_colPureWhite);
    } else {
      _colTmp.copy(_colGoldCore);
    }
    fwCol[idx * 3] = _colTmp.r;
    fwCol[idx * 3 + 1] = _colTmp.g;
    fwCol[idx * 3 + 2] = _colTmp.b;
    fwAlpha[idx] = 1.0;
    fwSize[idx] = 1.35;
  };

  const spawnTrailEmber = (
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    r: number,
    g: number,
    b: number,
    size: number,
    maxAge: number,
    kind: 2 | 4
  ) => {
    const idx = allocParticle();
    fwKind[idx] = kind;
    fwPos[idx * 3] = x;
    fwPos[idx * 3 + 1] = y;
    fwPos[idx * 3 + 2] = z;
    fwVx[idx] = vx;
    fwVy[idx] = vy;
    fwVz[idx] = vz;
    fwAge[idx] = 0;
    fwMaxAge[idx] = maxAge;
    fwDrag[idx] = kind === 2 ? 1.8 : 2.3;
    fwGrav[idx] = kind === 2 ? 4.2 : 3.4;
    fwBaseSize[idx] = size;
    fwFlicker[idx] = Math.random() * 12;
    fwCol[idx * 3] = r;
    fwCol[idx * 3 + 1] = g;
    fwCol[idx * 3 + 2] = b;
    fwAlpha[idx] = 0.9;
    fwSize[idx] = size;
  };

  let skyLightFlash = 0;

  const detonateShell = (x: number, y: number, z: number, stCode: number) => {
    const starCount = stCode === 1 ? 230 : stCode === 2 ? 185 : 210;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    fireworkSkyLight.position.set(x, y, z);
    if (stCode === 0) fireworkSkyLight.color.copy(_colGoldMid);
    else if (stCode === 1) fireworkSkyLight.color.copy(_colCrimson).lerp(_colPureWhite, 0.38);
    else fireworkSkyLight.color.copy(_colCyanTrail);
    skyLightFlash = Math.min(1.8, skyLightFlash + 1.15);

    spawnTrailEmber(x, y, z, 0, 0, 0, 1.0, 0.98, 0.92, 5.8, 0.24, 4);

    for (let k = 0; k < starCount; k++) {
      const idx = allocParticle();
      fwKind[idx] = 3;
      fwStyle[idx] = stCode;

      const fy = 1 - (k / Math.max(1, starCount - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - fy * fy));
      const theta = goldenAngle * k + (Math.random() - 0.5) * 0.14;
      const dx = Math.cos(theta) * radiusAtY;
      const dz = Math.sin(theta) * radiusAtY;
      const dy = fy;

      let speed = 9.5;
      if (stCode === 0) {
        speed = (k % 4 === 0 ? 5.6 : 9.4) + (Math.random() - 0.5) * 1.4;
        fwMaxAge[idx] = 1.65 + Math.random() * 0.55;
        fwDrag[idx] = 1.55;
        fwGrav[idx] = 4.5;
        fwBaseSize[idx] = k % 4 === 0 ? 0.92 : 1.18;
        _colTmp.copy(k % 4 === 0 ? _colGoldCore : _colGoldMid);
      } else if (stCode === 1) {
        const isInnerWhite = k % 3 === 0;
        speed = isInnerWhite
          ? 6.4 + (Math.random() - 0.5) * 0.9
          : 11.4 + (Math.random() - 0.5) * 1.6;
        fwMaxAge[idx] = isInnerWhite ? 1.5 + Math.random() * 0.45 : 1.9 + Math.random() * 0.55;
        fwDrag[idx] = 1.35;
        fwGrav[idx] = 4.1;
        fwBaseSize[idx] = isInnerWhite ? 1.15 : 1.24;
        _colTmp.copy(isInnerWhite ? _colPureWhite : _colCrimson);
      } else {
        speed = 8.4 + (Math.random() - 0.5) * 2.1;
        fwMaxAge[idx] = 2.35 + Math.random() * 0.75;
        fwDrag[idx] = 1.9;
        fwGrav[idx] = 6.2;
        fwBaseSize[idx] = 1.12;
        _colTmp.copy(k % 5 === 0 ? _colPureWhite : _colCyanCore);
      }

      fwPos[idx * 3] = x;
      fwPos[idx * 3 + 1] = y;
      fwPos[idx * 3 + 2] = z;
      fwVx[idx] = dx * speed;
      fwVy[idx] = dy * speed + 1.1;
      fwVz[idx] = dz * speed;
      fwAge[idx] = 0;
      fwTrailTimer[idx] = Math.random() * 0.04;
      fwFlicker[idx] = Math.random() * 20;

      fwCol[idx * 3] = _colTmp.r;
      fwCol[idx * 3 + 1] = _colTmp.g;
      fwCol[idx * 3 + 2] = _colTmp.b;
      fwAlpha[idx] = 1.0;
      fwSize[idx] = fwBaseSize[idx];
    }
  };

  const pendingShells: ScheduledShell[] = [];
  let lastFireworksSeq = 0;
  let salvoCounter = 0;
  let smokeEnvelope = 0;

  const enqueueSalvo = () => {
    const styles: FireworkStyle[] = [
      'gold_peony',
      'red_white_chrysanthemum',
      'cyan_willow',
    ];
    const salvoCount = 4;
    for (let s = 0; s < salvoCount; s++) {
      const style = styles[(salvoCounter + s) % styles.length];
      const spreadX = (s - (salvoCount - 1) * 0.5) * 5.8 + (Math.random() - 0.5) * 2.8;
      pendingShells.push({
        delay: s * 0.21,
        style,
        launchX: THREE.MathUtils.clamp(spreadX, -13, 13),
        launchZ: -11.5 - Math.random() * 7.5,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 16.5 + Math.random() * 3.8,
        vz: (Math.random() - 0.5) * 1.4,
      });
    }
    salvoCounter++;
  };

  // =========================================================================
  // 3. FESTIVAL STAGE FLAME CANNON / PYRO THROWER PARTICLE SYSTEM
  //    (Physical cannon fixtures are placed/edited by the user via Builder)
  // =========================================================================
  const pyroAnchors: FlameCannonAnchor[] = [];

  // 3A. Volumetric Fireballs + Flickering Flame Tongues Shader Pool
  const pyroFlameGeo = new THREE.BufferGeometry();
  const pfPos = new Float32Array(PYRO_FLAME_COUNT * 3);
  const pfSize = new Float32Array(PYRO_FLAME_COUNT);
  const pfAlpha = new Float32Array(PYRO_FLAME_COUNT);
  const pfLife = new Float32Array(PYRO_FLAME_COUNT);
  const pfRot = new Float32Array(PYRO_FLAME_COUNT);
  const pfSeed = new Float32Array(PYRO_FLAME_COUNT);

  const pfActive = new Uint8Array(PYRO_FLAME_COUNT);
  const pfVx = new Float32Array(PYRO_FLAME_COUNT);
  const pfVy = new Float32Array(PYRO_FLAME_COUNT);
  const pfVz = new Float32Array(PYRO_FLAME_COUNT);
  const pfAge = new Float32Array(PYRO_FLAME_COUNT);
  const pfMaxAge = new Float32Array(PYRO_FLAME_COUNT);
  const pfBaseSize = new Float32Array(PYRO_FLAME_COUNT);
  const pfRotSpd = new Float32Array(PYRO_FLAME_COUNT);

  const pfPosAttr = new THREE.BufferAttribute(pfPos, 3);
  const pfSizeAttr = new THREE.BufferAttribute(pfSize, 1);
  const pfAlphaAttr = new THREE.BufferAttribute(pfAlpha, 1);
  const pfLifeAttr = new THREE.BufferAttribute(pfLife, 1);
  const pfRotAttr = new THREE.BufferAttribute(pfRot, 1);
  const pfSeedAttr = new THREE.BufferAttribute(pfSeed, 1);
  pfPosAttr.setUsage(THREE.DynamicDrawUsage);
  pfSizeAttr.setUsage(THREE.DynamicDrawUsage);
  pfAlphaAttr.setUsage(THREE.DynamicDrawUsage);
  pfLifeAttr.setUsage(THREE.DynamicDrawUsage);
  pfRotAttr.setUsage(THREE.DynamicDrawUsage);
  pfSeedAttr.setUsage(THREE.DynamicDrawUsage);

  pyroFlameGeo.setAttribute('position', pfPosAttr);
  pyroFlameGeo.setAttribute('aSize', pfSizeAttr);
  pyroFlameGeo.setAttribute('aAlpha', pfAlphaAttr);
  pyroFlameGeo.setAttribute('aLife', pfLifeAttr);
  pyroFlameGeo.setAttribute('aRot', pfRotAttr);
  pyroFlameGeo.setAttribute('aSeed', pfSeedAttr);

  const pyroFlameMat = new THREE.ShaderMaterial({
    uniforms: {
      uViewportHeight: { value: 800 },
      uTime: { value: 0 },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aAlpha;
      attribute float aLife;
      attribute float aRot;
      attribute float aSeed;
      uniform float uViewportHeight;
      varying float vAlpha;
      varying float vLife;
      varying float vRot;
      varying float vSeed;

      void main() {
        vAlpha = aAlpha;
        vLife = aLife;
        vRot = aRot;
        vSeed = aSeed;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        float dist = max(1.8, -mvPos.z);
        gl_PointSize = clamp(aSize * (uViewportHeight / dist) * 0.72, 0.0, 320.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying float vAlpha;
      varying float vLife;
      varying float vRot;
      varying float vSeed;

      void main() {
        if (vAlpha <= 0.004) discard;
        vec2 p = gl_PointCoord - vec2(0.5);
        float c = cos(vRot);
        float s = sin(vRot);
        vec2 rp = vec2(p.x * c - p.y * s, p.x * s + p.y * c);

        // Tapered flame silhouette with animated flickering tongues
        rp.x *= 1.18 - smoothstep(-0.4, 0.4, rp.y) * 0.25;
        float ang = atan(rp.y, rp.x);
        float tongue =
          sin(ang * 3.0 + uTime * 9.5 + vSeed * 19.0) * 0.065 +
          cos(ang * 5.0 - uTime * 13.0 + vSeed * 31.0) * 0.042 +
          sin(rp.y * 12.0 + uTime * 16.0 + vSeed * 7.0) * 0.038;
        float rad = length(rp) + tongue;
        float mask = smoothstep(0.49, 0.08, rad);
        if (mask <= 0.01) discard;

        // Volumetric white-yellow core -> solar orange -> deep crimson-orange tip
        float coreMask = smoothstep(0.32, 0.0, rad) * (1.0 - smoothstep(0.0, 0.55, vLife));
        vec3 whiteCore = vec3(1.0, 0.97, 0.82);
        vec3 brightGold = vec3(1.0, 0.76, 0.16);
        vec3 hotOrange = vec3(1.0, 0.36, 0.02);
        vec3 deepCrimson = vec3(0.76, 0.08, 0.0);

        vec3 col = mix(brightGold, hotOrange, smoothstep(0.08, 0.48, vLife));
        col = mix(col, deepCrimson, smoothstep(0.48, 0.92, vLife));
        col = mix(col, whiteCore, clamp(coreMask * 1.15, 0.0, 1.0));

        float heatBoost = mix(2.25, 1.15, vLife);
        float alpha = mask * vAlpha;
        gl_FragColor = vec4(col * alpha * heatBoost, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });

  const pyroFlamePoints = new THREE.Points(pyroFlameGeo, pyroFlameMat);
  pyroFlamePoints.frustumCulled = false;
  pyroFlamePoints.visible = false;
  pyroFlamePoints.renderOrder = 4;
  scene.add(pyroFlamePoints);

  // 3B. Rising Hot Embers & Sparks Pool
  const pyroEmberGeo = new THREE.BufferGeometry();
  const pePos = new Float32Array(PYRO_EMBER_COUNT * 3);
  const peCol = new Float32Array(PYRO_EMBER_COUNT * 3);
  const peSize = new Float32Array(PYRO_EMBER_COUNT);
  const peAlpha = new Float32Array(PYRO_EMBER_COUNT);

  const peActive = new Uint8Array(PYRO_EMBER_COUNT);
  const peVx = new Float32Array(PYRO_EMBER_COUNT);
  const peVy = new Float32Array(PYRO_EMBER_COUNT);
  const peVz = new Float32Array(PYRO_EMBER_COUNT);
  const peAge = new Float32Array(PYRO_EMBER_COUNT);
  const peMaxAge = new Float32Array(PYRO_EMBER_COUNT);
  const peBaseSize = new Float32Array(PYRO_EMBER_COUNT);
  const peSeed = new Float32Array(PYRO_EMBER_COUNT);

  const pePosAttr = new THREE.BufferAttribute(pePos, 3);
  const peColAttr = new THREE.BufferAttribute(peCol, 3);
  const peSizeAttr = new THREE.BufferAttribute(peSize, 1);
  const peAlphaAttr = new THREE.BufferAttribute(peAlpha, 1);
  pePosAttr.setUsage(THREE.DynamicDrawUsage);
  peColAttr.setUsage(THREE.DynamicDrawUsage);
  peSizeAttr.setUsage(THREE.DynamicDrawUsage);
  peAlphaAttr.setUsage(THREE.DynamicDrawUsage);

  pyroEmberGeo.setAttribute('position', pePosAttr);
  pyroEmberGeo.setAttribute('aColor', peColAttr);
  pyroEmberGeo.setAttribute('aSize', peSizeAttr);
  pyroEmberGeo.setAttribute('aAlpha', peAlphaAttr);

  const pyroEmberPoints = new THREE.Points(pyroEmberGeo, fwMat);
  pyroEmberPoints.frustumCulled = false;
  pyroEmberPoints.visible = false;
  pyroEmberPoints.renderOrder = 5;
  scene.add(pyroEmberPoints);

  // 3C. Trailing Pyro Smoke Dissipation Plumes
  const pyroSmokeGeo = new THREE.BufferGeometry();
  const psPos = new Float32Array(PYRO_SMOKE_COUNT * 3);
  const psSize = new Float32Array(PYRO_SMOKE_COUNT);
  const psAlpha = new Float32Array(PYRO_SMOKE_COUNT);
  const psRot = new Float32Array(PYRO_SMOKE_COUNT);
  const psSeed = new Float32Array(PYRO_SMOKE_COUNT);

  const psActive = new Uint8Array(PYRO_SMOKE_COUNT);
  const psVx = new Float32Array(PYRO_SMOKE_COUNT);
  const psVy = new Float32Array(PYRO_SMOKE_COUNT);
  const psVz = new Float32Array(PYRO_SMOKE_COUNT);
  const psAge = new Float32Array(PYRO_SMOKE_COUNT);
  const psMaxAge = new Float32Array(PYRO_SMOKE_COUNT);
  const psBaseSize = new Float32Array(PYRO_SMOKE_COUNT);
  const psRotSpd = new Float32Array(PYRO_SMOKE_COUNT);

  const psPosAttr = new THREE.BufferAttribute(psPos, 3);
  const psSizeAttr = new THREE.BufferAttribute(psSize, 1);
  const psAlphaAttr = new THREE.BufferAttribute(psAlpha, 1);
  const psRotAttr = new THREE.BufferAttribute(psRot, 1);
  const psSeedAttr = new THREE.BufferAttribute(psSeed, 1);
  psPosAttr.setUsage(THREE.DynamicDrawUsage);
  psSizeAttr.setUsage(THREE.DynamicDrawUsage);
  psAlphaAttr.setUsage(THREE.DynamicDrawUsage);
  psRotAttr.setUsage(THREE.DynamicDrawUsage);

  pyroSmokeGeo.setAttribute('position', psPosAttr);
  pyroSmokeGeo.setAttribute('aSize', psSizeAttr);
  pyroSmokeGeo.setAttribute('aAlpha', psAlphaAttr);
  pyroSmokeGeo.setAttribute('aRotation', psRotAttr);
  pyroSmokeGeo.setAttribute('aSeed', psSeedAttr);

  const pyroSmokeMat = new THREE.ShaderMaterial({
    uniforms: {
      uSmokeTex: { value: smokeTex },
      uViewportHeight: { value: 800 },
      uFireGlow: { value: 0.0 },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aAlpha;
      attribute float aRotation;
      attribute float aSeed;
      uniform float uViewportHeight;
      varying float vAlpha;
      varying float vRotation;
      varying float vSeed;

      void main() {
        vAlpha = aAlpha;
        vRotation = aRotation;
        vSeed = aSeed;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        float dist = max(1.8, -mvPos.z);
        gl_PointSize = clamp(aSize * (uViewportHeight / dist) * 0.72, 0.0, 360.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uSmokeTex;
      uniform float uFireGlow;
      varying float vAlpha;
      varying float vRotation;
      varying float vSeed;

      void main() {
        if (vAlpha <= 0.004) discard;
        vec2 centered = gl_PointCoord - vec2(0.5);
        float c = cos(vRotation);
        float s = sin(vRotation);
        vec2 rotUv = vec2(
          centered.x * c - centered.y * s,
          centered.x * s + centered.y * c
        ) + vec2(0.5);
        vec4 tex = texture2D(uSmokeTex, clamp(rotUv, 0.0, 1.0));
        float alpha = tex.a * vAlpha;
        if (alpha <= 0.004) discard;
        vec3 ash = vec3(0.24, 0.23, 0.25) * (0.75 + 0.35 * vSeed);
        vec3 warmBounce = vec3(0.85, 0.36, 0.08) * uFireGlow * 0.55;
        gl_FragColor = vec4(clamp(ash + warmBounce, 0.0, 0.92), clamp(alpha, 0.0, 0.46));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });

  const pyroSmokePoints = new THREE.Points(pyroSmokeGeo, pyroSmokeMat);
  pyroSmokePoints.frustumCulled = false;
  pyroSmokePoints.visible = false;
  pyroSmokePoints.renderOrder = 3;
  scene.add(pyroSmokePoints);

  // Dynamic Warm Orange Point Lights casting firelight onto trusses & crowd
  const pyroLightL = new THREE.PointLight(0xff6b14, 0, 56, 1.02);
  const pyroLightR = new THREE.PointLight(0xff7722, 0, 56, 1.02);
  pyroLightL.position.set(-5.0, 4.2, -0.5);
  pyroLightR.position.set(5.0, 4.2, -0.5);
  scene.add(pyroLightL, pyroLightR);

  let pfCursor = 0;
  let peCursor = 0;
  let psCursor = 0;
  let pyroFlameEmitAcc = 0;
  let pyroEmberEmitAcc = 0;
  let pyroSmokeEmitAcc = 0;
  let pyroGlowEnvelope = 0;
  let cannonCursor = 0;

  const spawnPyroFireball = (anchor: FlameCannonAnchor) => {
    const idx = pfCursor;
    pfCursor = (pfCursor + 1) % PYRO_FLAME_COUNT;
    pfActive[idx] = 1;
    pfPos[idx * 3] = anchor.x + (Math.random() - 0.5) * 0.22;
    pfPos[idx * 3 + 1] = anchor.y + (Math.random() - 0.5) * 0.14;
    pfPos[idx * 3 + 2] = anchor.z + (Math.random() - 0.5) * 0.22;

    const speed = 14.5 + Math.random() * 5.2;
    pfVx[idx] = anchor.dirX * speed + (Math.random() - 0.5) * 1.15;
    pfVy[idx] = anchor.dirY * speed + (Math.random() - 0.5) * 1.15;
    pfVz[idx] = anchor.dirZ * speed + (Math.random() - 0.5) * 1.15;
    pfAge[idx] = 0;
    pfMaxAge[idx] = 0.62 + Math.random() * 0.34;
    pfBaseSize[idx] = 1.25 + Math.random() * 0.78;
    pfRot[idx] = Math.random() * Math.PI * 2;
    pfRotSpd[idx] = (Math.random() - 0.5) * 3.8;
    pfSeed[idx] = Math.random();
    pfLife[idx] = 0;
    pfSize[idx] = pfBaseSize[idx];
    pfAlpha[idx] = 0.92;
  };

  const spawnPyroEmber = (anchor: FlameCannonAnchor) => {
    const idx = peCursor;
    peCursor = (peCursor + 1) % PYRO_EMBER_COUNT;
    peActive[idx] = 1;
    const offset = 0.15 + Math.random() * 1.2;
    pePos[idx * 3] = anchor.x + anchor.dirX * offset + (Math.random() - 0.5) * 0.35;
    pePos[idx * 3 + 1] = anchor.y + anchor.dirY * offset + (Math.random() - 0.5) * 0.25;
    pePos[idx * 3 + 2] = anchor.z + anchor.dirZ * offset + (Math.random() - 0.5) * 0.35;

    const speed = 13.5 + Math.random() * 9.5;
    peVx[idx] = anchor.dirX * speed + (Math.random() - 0.5) * 3.4;
    peVy[idx] = anchor.dirY * speed + (Math.random() - 0.5) * 3.4;
    peVz[idx] = anchor.dirZ * speed + (Math.random() - 0.5) * 3.4;
    peAge[idx] = 0;
    peMaxAge[idx] = 0.9 + Math.random() * 0.95;
    peBaseSize[idx] = 0.24 + Math.random() * 0.24;
    peSeed[idx] = Math.random() * 20;
    peCol[idx * 3] = _colPyroCore.r;
    peCol[idx * 3 + 1] = _colPyroCore.g;
    peCol[idx * 3 + 2] = _colPyroCore.b;
    peSize[idx] = peBaseSize[idx];
    peAlpha[idx] = 1.0;
  };

  const spawnPyroSmoke = (anchor: FlameCannonAnchor) => {
    const idx = psCursor;
    psCursor = (psCursor + 1) % PYRO_SMOKE_COUNT;
    psActive[idx] = 1;
    const offset = 2.8 + Math.random() * 2.6;
    psPos[idx * 3] = anchor.x + anchor.dirX * offset + (Math.random() - 0.5) * 0.85;
    psPos[idx * 3 + 1] = anchor.y + anchor.dirY * offset + (Math.random() - 0.5) * 0.55;
    psPos[idx * 3 + 2] = anchor.z + anchor.dirZ * offset + (Math.random() - 0.5) * 0.85;

    const speed = 2.6 + Math.random() * 1.8;
    psVx[idx] = anchor.dirX * speed + (Math.random() - 0.5) * 1.25;
    psVy[idx] = anchor.dirY * speed + (Math.random() - 0.5) * 1.25;
    psVz[idx] = anchor.dirZ * speed + (Math.random() - 0.5) * 1.25;
    psAge[idx] = 0;
    psMaxAge[idx] = 1.65 + Math.random() * 1.1;
    psBaseSize[idx] = 2.0 + Math.random() * 1.4;
    psRot[idx] = Math.random() * Math.PI * 2;
    psRotSpd[idx] = (Math.random() - 0.5) * 0.7;
    psSeed[idx] = Math.random();
    psSize[idx] = psBaseSize[idx];
    psAlpha[idx] = 0.0;
  };

  let lastAnchorCentroidX = 0;
  let lastAnchorSpanX = 4.0;
  let lastAnchorMidY = 4.2;
  let lastAnchorMidZ = 0;

  return {
    setFlameCannonAnchors(anchors: FlameCannonAnchor[]) {
      pyroAnchors.length = 0;
      for (const src of anchors) {
        pyroAnchors.push({ ...src });
      }
      if (pyroAnchors.length > 0) {
        let minX = Infinity;
        let maxX = -Infinity;
        let sumY = 0;
        let sumZ = 0;
        for (const a of pyroAnchors) {
          if (a.x < minX) minX = a.x;
          if (a.x > maxX) maxX = a.x;
          sumY += a.y;
          sumZ += a.z;
        }
        lastAnchorCentroidX = (minX + maxX) * 0.5;
        lastAnchorSpanX = Math.max(3.5, (maxX - minX) * 0.34);
        lastAnchorMidY = sumY / pyroAnchors.length + 3.6;
        lastAnchorMidZ = sumZ / pyroAnchors.length + 0.8;
      }
    },

    update({
      delta,
      wallNow,
      viewportHeight,
      consoleState,
      fakeoutScale,
      stageLightColor,
      stageLightsActive,
    }) {
      const dt = Math.min(0.05, Math.max(0.001, delta));
      const powerOn =
        consoleState.masterPower &&
        !consoleState.momentaryBlackoutHold &&
        consoleState.masterDimmer > 0.01;

      // ---------------------------------------------------------------------
      // A. Update Heavy Arena Smoke Blast (Always neutral silver-white #e2e8f0)
      // ---------------------------------------------------------------------
      const targetSmoke = powerOn && consoleState.megaSmokeActive ? 1.0 : 0.0;
      const dampRate = targetSmoke > smokeEnvelope ? 3.4 : 0.45;
      smokeEnvelope = THREE.MathUtils.damp(smokeEnvelope, targetSmoke, dampRate, dt);

      let activeSmokeVisible = false;
      if (smokeEnvelope > 0.015 || consoleState.megaSmokeActive) {
        const emitActive = powerOn && consoleState.megaSmokeActive;
        for (let i = 0; i < SMOKE_COUNT; i++) {
          smokeAge[i] += dt;
          if (smokeAge[i] >= smokeMaxAge[i]) {
            if (emitActive) {
              resetSmokeParticle(i, 0);
            } else {
              smokeAlpha[i] = 0;
              continue;
            }
          }

          const lifeNorm = smokeAge[i] / smokeMaxAge[i];
          const env = Math.sin(lifeNorm * Math.PI);
          const curlX = Math.sin(wallNow * 0.95 + i * 0.8 + smokeSeed[i] * 6.0) * 0.72;
          const curlY = Math.cos(wallNow * 0.7 + i * 1.1) * 0.18;

          smokePos[i * 3] += (smokeVx[i] + curlX) * dt;
          smokePos[i * 3 + 1] = Math.max(
            0.35,
            smokePos[i * 3 + 1] + (smokeVy[i] + curlY) * dt
          );
          smokePos[i * 3 + 2] += smokeVz[i] * dt;

          smokeRot[i] += smokeRotSpeed[i] * dt;
          smokeSize[i] = smokeBaseSize[i] * (0.65 + lifeNorm * 1.35);

          const fadeOut = emitActive ? 1.0 : Math.min(1.0, smokeEnvelope * 1.35);
          const alphaVal = env * 0.36 * fadeOut * (0.45 + 0.55 * smokeEnvelope);
          smokeAlpha[i] = alphaVal;
          if (alphaVal > 0.005) activeSmokeVisible = true;
        }
      }

      smokePoints.visible = activeSmokeVisible;
      if (activeSmokeVisible) {
        smokePosAttr.needsUpdate = true;
        smokeSizeAttr.needsUpdate = true;
        smokeAlphaAttr.needsUpdate = true;
        smokeRotAttr.needsUpdate = true;

        smokeMat.uniforms.uSmokeColor.value.setHex(0xe2e8f0);
        if (stageLightsActive && stageLightColor && powerOn) {
          smokeMat.uniforms.uSmokeColor.value.lerp(stageLightColor, 0.15);
        }
        smokeMat.uniforms.uViewportHeight.value = viewportHeight;
        smokeMat.uniforms.uDimmer.value = powerOn ? consoleState.masterDimmer * fakeoutScale : 0.25;
      }

      // ---------------------------------------------------------------------
      // B. Update Aerial Sky Fireworks
      // ---------------------------------------------------------------------
      const curFwSeq = consoleState.fireworksSeq ?? 0;
      if (curFwSeq !== lastFireworksSeq) {
        lastFireworksSeq = curFwSeq;
        if (powerOn) {
          enqueueSalvo();
        }
      }

      for (let i = pendingShells.length - 1; i >= 0; i--) {
        pendingShells[i].delay -= dt;
        if (pendingShells[i].delay <= 0) {
          spawnRocket(pendingShells[i]);
          pendingShells.splice(i, 1);
        }
      }

      let anyFwActive = false;
      for (let i = 0; i < FW_MAX_PARTICLES; i++) {
        const kind = fwKind[i];
        if (kind === 0) continue;

        fwAge[i] += dt;
        const age = fwAge[i];
        const maxAge = fwMaxAge[i];

        if (age >= maxAge) {
          fwKind[i] = 0;
          fwAlpha[i] = 0;
          continue;
        }

        const dragFactor = Math.exp(-fwDrag[i] * dt);
        fwVx[i] *= dragFactor;
        fwVy[i] = fwVy[i] * dragFactor - fwGrav[i] * dt;
        fwVz[i] *= dragFactor;

        const px = (fwPos[i * 3] += fwVx[i] * dt);
        const py = (fwPos[i * 3 + 1] += fwVy[i] * dt);
        const pz = (fwPos[i * 3 + 2] += fwVz[i] * dt);

        if (kind === 1) {
          fwTrailTimer[i] += dt;
          if (fwTrailTimer[i] >= 0.022) {
            fwTrailTimer[i] = 0;
            spawnTrailEmber(
              px,
              py,
              pz,
              (Math.random() - 0.5) * 0.8,
              -1.6 - Math.random() * 1.2,
              (Math.random() - 0.5) * 0.8,
              1.0,
              0.82,
              0.42,
              0.68,
              0.38,
              2
            );
          }
          if (fwVy[i] <= 1.65 || age >= maxAge - 0.08) {
            detonateShell(px, py, pz, fwStyle[i]);
            fwKind[i] = 0;
            fwAlpha[i] = 0;
            continue;
          }
          fwAlpha[i] = 1.0;
          fwSize[i] = fwBaseSize[i];
          anyFwActive = true;
        } else if (kind === 3) {
          const lifeNorm = age / maxAge;
          if (lifeNorm < 0.72) {
            fwTrailTimer[i] += dt;
            if (fwTrailTimer[i] >= 0.045) {
              fwTrailTimer[i] = 0;
              spawnTrailEmber(
                px,
                py,
                pz,
                fwVx[i] * 0.14,
                fwVy[i] * 0.14 - 0.4,
                fwVz[i] * 0.14,
                fwCol[i * 3],
                fwCol[i * 3 + 1],
                fwCol[i * 3 + 2],
                fwBaseSize[i] * 0.52,
                0.34,
                4
              );
            }
          }

          if (fwStyle[i] === 0) {
            if (lifeNorm < 0.45) {
              _colTmp.copy(_colGoldCore).lerp(_colGoldMid, lifeNorm / 0.45);
            } else {
              _colTmp.copy(_colGoldMid).lerp(_colGoldEmber, (lifeNorm - 0.45) / 0.55);
            }
            fwCol[i * 3] = _colTmp.r;
            fwCol[i * 3 + 1] = _colTmp.g;
            fwCol[i * 3 + 2] = _colTmp.b;
          } else if (fwStyle[i] === 2 && lifeNorm > 0.55) {
            _colTmp.copy(_colCyanCore).lerp(_colCyanTrail, (lifeNorm - 0.55) / 0.45);
            fwCol[i * 3] = _colTmp.r;
            fwCol[i * 3 + 1] = _colTmp.g;
            fwCol[i * 3 + 2] = _colTmp.b;
          }

          const twinkle =
            lifeNorm > 0.52 ? 0.55 + 0.45 * Math.sin(wallNow * 36 + fwFlicker[i]) : 1.0;
          fwAlpha[i] = Math.pow(1 - lifeNorm, 1.35) * twinkle;
          fwSize[i] = fwBaseSize[i] * (1.0 - lifeNorm * 0.35);
          anyFwActive = true;
        } else {
          const lifeNorm = age / maxAge;
          fwAlpha[i] = (1 - lifeNorm) * 0.72;
          fwSize[i] = fwBaseSize[i] * (1 - lifeNorm * 0.5);
          anyFwActive = true;
        }
      }

      fwPoints.visible = anyFwActive;
      if (anyFwActive) {
        fwPosAttr.needsUpdate = true;
        fwColAttr.needsUpdate = true;
        fwSizeAttr.needsUpdate = true;
        fwAlphaAttr.needsUpdate = true;
        fwMat.uniforms.uViewportHeight.value = viewportHeight;
      }

      if (skyLightFlash > 0.005) {
        skyLightFlash = Math.max(0, skyLightFlash - dt * 2.1);
        fireworkSkyLight.intensity =
          (powerOn ? 1.0 : 0.0) * skyLightFlash * 38.0 * consoleState.masterDimmer * fakeoutScale;
      } else {
        skyLightFlash = 0;
        fireworkSkyLight.intensity = 0;
      }

      // ---------------------------------------------------------------------
      // C. Update Festival Stage Flame Cannon / Pyro Throwers
      // ---------------------------------------------------------------------
      const cannonCount = pyroAnchors.length;
      const flameCannonFiring =
        powerOn && Boolean(consoleState.flameCannonHold) && cannonCount > 0;

      if (flameCannonFiring) {
        const rateScale = Math.min(1.5, Math.max(0.28, cannonCount / 6));
        pyroFlameEmitAcc += dt * 310 * rateScale;
        while (pyroFlameEmitAcc >= 1) {
          pyroFlameEmitAcc -= 1;
          const anchor = pyroAnchors[cannonCursor % cannonCount];
          cannonCursor++;
          spawnPyroFireball(anchor);
        }

        pyroEmberEmitAcc += dt * 135 * rateScale;
        while (pyroEmberEmitAcc >= 1) {
          pyroEmberEmitAcc -= 1;
          const anchor = pyroAnchors[cannonCursor % cannonCount];
          cannonCursor++;
          spawnPyroEmber(anchor);
        }

        pyroSmokeEmitAcc += dt * 38 * rateScale;
        while (pyroSmokeEmitAcc >= 1) {
          pyroSmokeEmitAcc -= 1;
          const anchor = pyroAnchors[cannonCursor % cannonCount];
          cannonCursor++;
          spawnPyroSmoke(anchor);
        }
      } else {
        pyroFlameEmitAcc = 0;
        pyroEmberEmitAcc = 0;
        pyroSmokeEmitAcc = 0;
      }

      let anyPyroFlame = false;
      let liveFlameEnergy = 0;
      for (let i = 0; i < PYRO_FLAME_COUNT; i++) {
        if (!pfActive[i]) continue;
        pfAge[i] += dt;
        const age = pfAge[i];
        const maxAge = pfMaxAge[i];
        if (age >= maxAge) {
          pfActive[i] = 0;
          pfAlpha[i] = 0;
          continue;
        }
        const lifeNorm = age / maxAge;
        const drag = Math.exp(-1.42 * dt);
        pfVx[i] *= drag;
        pfVy[i] = pfVy[i] * drag + 1.85 * dt; // hot buoyant fireball lift
        pfVz[i] *= drag;

        const swirlX = Math.sin(wallNow * 8.5 + pfSeed[i] * 14.0 + age * 6.0) * 1.15;
        const swirlZ = Math.cos(wallNow * 7.8 + pfSeed[i] * 11.0 + age * 5.0) * 1.15;

        pfPos[i * 3] += (pfVx[i] + swirlX) * dt;
        pfPos[i * 3 + 1] += pfVy[i] * dt;
        pfPos[i * 3 + 2] += (pfVz[i] + swirlZ) * dt;

        pfRot[i] += pfRotSpd[i] * dt;
        pfLife[i] = lifeNorm;
        const env = Math.sin(Math.pow(lifeNorm, 0.72) * Math.PI);
        pfSize[i] = pfBaseSize[i] * (0.72 + Math.sin(lifeNorm * Math.PI) * 1.15 + lifeNorm * 0.45);
        pfAlpha[i] = Math.min(1.0, env * 0.94 * consoleState.masterDimmer * fakeoutScale);
        if (pfAlpha[i] > 0.005) {
          anyPyroFlame = true;
          liveFlameEnergy += 1.0 - lifeNorm * 0.55;
        }
      }

      pyroFlamePoints.visible = anyPyroFlame;
      if (anyPyroFlame) {
        pfPosAttr.needsUpdate = true;
        pfSizeAttr.needsUpdate = true;
        pfAlphaAttr.needsUpdate = true;
        pfLifeAttr.needsUpdate = true;
        pfRotAttr.needsUpdate = true;
        pfSeedAttr.needsUpdate = true;
        pyroFlameMat.uniforms.uViewportHeight.value = viewportHeight;
        pyroFlameMat.uniforms.uTime.value = wallNow;
      }

      let anyPyroEmber = false;
      for (let i = 0; i < PYRO_EMBER_COUNT; i++) {
        if (!peActive[i]) continue;
        peAge[i] += dt;
        const age = peAge[i];
        const maxAge = peMaxAge[i];
        if (age >= maxAge) {
          peActive[i] = 0;
          peAlpha[i] = 0;
          continue;
        }
        const lifeNorm = age / maxAge;
        const drag = Math.exp(-1.15 * dt);
        peVx[i] *= drag;
        peVy[i] = peVy[i] * drag - 4.4 * dt;
        peVz[i] *= drag;

        pePos[i * 3] += (peVx[i] + Math.sin(wallNow * 11 + peSeed[i]) * 0.9) * dt;
        pePos[i * 3 + 1] = Math.max(0.1, pePos[i * 3 + 1] + peVy[i] * dt);
        pePos[i * 3 + 2] += (peVz[i] + Math.cos(wallNow * 9 + peSeed[i]) * 0.9) * dt;

        if (lifeNorm < 0.4) {
          _colTmp.copy(_colPyroCore).lerp(_colPyroMid, lifeNorm / 0.4);
        } else {
          _colTmp.copy(_colPyroMid).lerp(_colPyroTip, (lifeNorm - 0.4) / 0.6);
        }
        peCol[i * 3] = _colTmp.r;
        peCol[i * 3 + 1] = _colTmp.g;
        peCol[i * 3 + 2] = _colTmp.b;

        const twinkle = 0.55 + 0.45 * Math.sin(wallNow * 42 + peSeed[i]);
        peSize[i] = peBaseSize[i] * (1.0 - lifeNorm * 0.45);
        peAlpha[i] = Math.pow(1 - lifeNorm, 1.2) * twinkle * consoleState.masterDimmer * fakeoutScale;
        if (peAlpha[i] > 0.005) anyPyroEmber = true;
      }

      pyroEmberPoints.visible = anyPyroEmber;
      if (anyPyroEmber) {
        pePosAttr.needsUpdate = true;
        peColAttr.needsUpdate = true;
        peSizeAttr.needsUpdate = true;
        peAlphaAttr.needsUpdate = true;
        if (!anyFwActive) {
          fwMat.uniforms.uViewportHeight.value = viewportHeight;
        }
      }

      let anyPyroSmoke = false;
      for (let i = 0; i < PYRO_SMOKE_COUNT; i++) {
        if (!psActive[i]) continue;
        psAge[i] += dt;
        const age = psAge[i];
        const maxAge = psMaxAge[i];
        if (age >= maxAge) {
          psActive[i] = 0;
          psAlpha[i] = 0;
          continue;
        }
        const lifeNorm = age / maxAge;
        const drag = Math.exp(-0.95 * dt);
        psVx[i] *= drag;
        psVy[i] = psVy[i] * drag + 0.45 * dt;
        psVz[i] *= drag;

        psPos[i * 3] += (psVx[i] + Math.sin(wallNow * 1.4 + psSeed[i] * 8.0) * 0.65) * dt;
        psPos[i * 3 + 1] += psVy[i] * dt;
        psPos[i * 3 + 2] += psVz[i] * dt;
        psRot[i] += psRotSpd[i] * dt;
        psSize[i] = psBaseSize[i] * (0.65 + lifeNorm * 1.65);
        psAlpha[i] = Math.sin(lifeNorm * Math.PI) * 0.34 * (1.0 - lifeNorm * 0.45);
        if (psAlpha[i] > 0.005) anyPyroSmoke = true;
      }

      const energyNorm = Math.max(18, Math.min(6, cannonCount || 1) * 11.5);
      const rawFireGlow = Math.min(1.0, liveFlameEnergy / energyNorm);
      pyroGlowEnvelope = THREE.MathUtils.damp(
        pyroGlowEnvelope,
        rawFireGlow,
        rawFireGlow > pyroGlowEnvelope ? 22 : 6.5,
        dt
      );

      pyroSmokePoints.visible = anyPyroSmoke;
      if (anyPyroSmoke) {
        psPosAttr.needsUpdate = true;
        psSizeAttr.needsUpdate = true;
        psAlphaAttr.needsUpdate = true;
        psRotAttr.needsUpdate = true;
        pyroSmokeMat.uniforms.uViewportHeight.value = viewportHeight;
        pyroSmokeMat.uniforms.uFireGlow.value = pyroGlowEnvelope;
      }

      if (pyroGlowEnvelope > 0.008) {
        const flickerL = 0.8 + 0.22 * Math.sin(wallNow * 37.0) + 0.1 * Math.cos(wallNow * 59.0);
        const flickerR = 0.8 + 0.22 * Math.sin(wallNow * 41.0 + 1.4) + 0.1 * Math.cos(wallNow * 53.0);

        pyroLightL.position.set(lastAnchorCentroidX - lastAnchorSpanX, lastAnchorMidY, lastAnchorMidZ);
        pyroLightR.position.set(lastAnchorCentroidX + lastAnchorSpanX, lastAnchorMidY, lastAnchorMidZ);
        const baseLightInt = 34.0 * pyroGlowEnvelope * consoleState.masterDimmer * fakeoutScale;
        pyroLightL.intensity = baseLightInt * flickerL;
        pyroLightR.intensity = baseLightInt * flickerR;
      } else {
        pyroLightL.intensity = 0;
        pyroLightR.intensity = 0;
      }

      return {
        smokeDensityBoost: smokeEnvelope * 0.014,
        fireworkFlashBoost: powerOn ? Math.min(0.2, skyLightFlash * 0.14) : 0,
        flameCannonGlow: powerOn ? pyroGlowEnvelope : 0,
      };
    },

    dispose() {
      scene.remove(
        smokePoints,
        fwPoints,
        fireworkSkyLight,
        pyroFlamePoints,
        pyroEmberPoints,
        pyroSmokePoints,
        pyroLightL,
        pyroLightR
      );
      smokeGeo.dispose();
      smokeMat.dispose();
      smokeTex.dispose();
      fwGeo.dispose();
      fwMat.dispose();
      pyroFlameGeo.dispose();
      pyroFlameMat.dispose();
      pyroEmberGeo.dispose();
      pyroSmokeGeo.dispose();
      pyroSmokeMat.dispose();
    },
  };
}
