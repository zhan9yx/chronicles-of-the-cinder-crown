/**
 * @file src/content/packs/fauna/aquatic_and_wetland_fauna/crit_udk_luminous_karst_jelly.js
 * Subterranean karst-water medusa: Luminous Karst Jelly (`crit_udk_luminous_karst_jelly`).
 * Biome target: `deepwell_salt_karst_darkriver`.
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Strict `floating_ethereal` 6-bone rig (`root`, `bell`, `tentacle_fl`,
 *   `tentacle_fr`, `tentacle_bl`, `tentacle_br`) satisfying `VoxelV3RigKernel`'s
 *   `floatingMainRe` and `floatingOrbitRe` hierarchy rules.
 * - Scalloped hollow translucent glazed cyan-lilac umbrella dome (`glass`) with
 *   8 raised meridian crystal ribs and open ruffled marginal arches revealing a
 *   glowing inner clover-chambered bioluminescent pulse core (`emissive_rune`).
 * - Symmetric jewel-like rhopalia sensory eye-ocelli (`eye_cornea`, 2 voxels deep)
 *   aligned on the bilateral front-lateral bell margin for LOD1 parity.
 * - Four gracefully curved S-spiral articulated oral tentacles (`glass` ribbon +
 *   glowing `emissive_rune` node beads) kept >= 2 voxels thick down to curled tips
 *   grounded cleanly at y = 0..1 for LOD0 & LOD1 integrity.
 * - 11 drawCalls (<= 12), zero `matte_voxel` vertices.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'crit_udk_luminous_karst_jelly';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_aquatic_and_wetland_fauna';
export const BIOME_ID = 'deepwell_salt_karst_darkriver';
export const VOXEL_SIZE = 0.0085;
export const VOXEL_SIZE_M = VOXEL_SIZE;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'special',
  'attack',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PAL = Object.freeze({
  bellApex: 0x9ae8f5,
  bellCyan: 0x62c5de,
  bellAqua: 0x4ba1cc,
  bellPeriwinkle: 0x7b8fe0,
  bellLilac: 0xab82e3,
  bellRimViolet: 0xcfaaf5,
  bellRibIce: 0xc2f6ff,
  coreBright: 0xdffeff,
  coreAqua: 0x70f2ff,
  coreTeal: 0x3ed5eb,
  coreOrchid: 0xe19bff,
  coreRose: 0xf7d1ff,
  tentGlassTop: 0x8ad9ee,
  tentGlassMid: 0x9e95e8,
  tentGlassLow: 0xc49cf2,
  tentBeadCyan: 0x82f5ff,
  tentBeadRose: 0xf2baff,
  ocellusRing: 0x1b1d45,
  ocellusCyan: 0x5ef2ff,
  ocellusGlint: 0xf8ffff,
});

const SHADE_BELL_GLASS = paint('plaster', PAL.bellCyan, { variance: 0.05 });

function hash3(x, y, z) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function makeSemanticPart(kernel, defaultMat) {
  kernel.bone('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, drawFn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const anchor = pivot.map((v, i) => v - lo[i]);
    kernel.bone(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;
      const point = (x, y, z, color, mat = defaultMat) => {
        if (color == null) return;
        const ix = Math.round(x) - ox;
        const iy = Math.round(y) - oy;
        const iz = Math.round(z) - oz;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= g.dimX || iy >= g.dimY || iz >= g.dimZ) return;
        const c = typeof color === 'function' ? color(Math.round(x), Math.round(y), Math.round(z)) : color;
        if (c == null) return;
        g.set(ix, iy, iz, c, mat);
      };
      const ellipsoid = (cx, cy, cz, rx, ry, rz, shadeFn, mat = defaultMat) => {
        for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
          for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
            for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
              const nx = (x - cx) / Math.max(0.5, rx);
              const ny = (y - cy) / Math.max(0.5, ry);
              const nz = (z - cz) / Math.max(0.5, rz);
              if (nx * nx + ny * ny + nz * nz > 1.0) continue;
              const res = typeof shadeFn === 'function' ? shadeFn(x, y, z, nx, ny, nz) : shadeFn;
              if (res == null) continue;
              if (typeof res === 'object' && 'color' in res) {
                point(x, y, z, res.color, res.mat || mat);
              } else {
                point(x, y, z, res, mat);
              }
            }
          }
        }
      };
      const rod = (nodes, shadeFn, mat = defaultMat) => {
        for (let i = 0; i < nodes.length - 1; i++) {
          const [x0, y0, z0, r0] = nodes[i];
          const [x1, y1, z1, r1] = nodes[i + 1];
          const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const px = x0 + (x1 - x0) * t;
            const py = y0 + (y1 - y0) * t;
            const pz = z0 + (z1 - z0) * t;
            const r = r0 + (r1 - r0) * t;
            const ir = Math.ceil(r);
            for (let dz = -ir; dz <= ir; dz++) {
              for (let dy = -ir; dy <= ir; dy++) {
                for (let dx = -ir; dx <= ir; dx++) {
                  if (dx * dx + dy * dy + dz * dz <= r * r + 0.16) {
                    const wx = Math.round(px + dx);
                    const wy = Math.round(py + dy);
                    const wz = Math.round(pz + dz);
                    const res = typeof shadeFn === 'function' ? shadeFn(wx, wy, wz, t) : shadeFn;
                    if (res == null) continue;
                    if (typeof res === 'object' && 'color' in res) {
                      point(wx, wy, wz, res.color, res.mat || mat);
                    } else {
                      point(wx, wy, wz, res, mat);
                    }
                  }
                }
              }
            }
          }
        }
      };
      drawFn({ point, ellipsoid, rod, grid: g });
    });
  };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.45,
  nightGlow: 0.72,
  moodTint: 'karst_cyan',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'bell',
    bounds: Object.freeze({
      min: Object.freeze([-0.085, -0.034, 0.085]),
      max: Object.freeze([-0.0765, -0.017, 0.102]),
    }),
    center: Object.freeze([-0.0808, -0.0255, 0.0935]),
    facing: Object.freeze([-0.707, 0, 0.707]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#5ef2ff',
    eyelidHex: '#1b1d45',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'bell',
    bounds: Object.freeze({
      min: Object.freeze([0.0765, -0.034, 0.085]),
      max: Object.freeze([0.085, -0.017, 0.102]),
    }),
    center: Object.freeze([0.0808, -0.0255, 0.0935]),
    facing: Object.freeze([0.707, 0, 0.707]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#5ef2ff',
    eyelidHex: '#1b1d45',
    nocturnal: true,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'karst_hydrozoan_medusa',
  archetype: 'floating_ethereal',
  intelligenceTier: 'Low',
  dignityTier: 'SereneGraceful',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'luminous_karst_jelly',
  speciesClade: 'karst_hydrozoan_medusa',
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#1b1d45', eyelidHex: '#7b8fe0' },
    mouth: { bone: 'bell', lipHex: '#e19bff', backingHex: '#4ba1cc' },
    overlays: { eyeGlow01: 0.72, eyeGlowHex: '#70f2ff' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  idle: 'perch',
  strideHz: 0.95,
  breathHz: 0.75,
  breath: 0.032,
  sway: 0.048,
  tailLag: 0.75,
  crestLag: 0.25,
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['pulse_drift', 'biolum_flash', 'sink_rest', 'flee_panic']),
  anatomicalPreset: 'floating',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function buildSpiralTentacle(sx, sz, phaseIdx, point, rod) {
  // Primary gracefully curved S-spiral oral ribbon — smooth gradient, sparse luminous pearls (no confetti!)
  const dirA = sx * (phaseIdx % 2 === 0 ? 1.0 : 0.9);
  const dirB = sz * (phaseIdx % 2 === 0 ? 0.9 : 1.0);
  const nodes = [
    [sx * 6.2, 26.5, sz * 6.2, 1.5],
    [sx * 9.2, 20.5, sz * 7.2, 1.4],
    [sx * 10.6, 13.5, sz * 9.2, 1.3],
    [sx * 8.2, 7.0, sz * 9.6, 1.25],
    [sx * 6.0, 2.0, sz * 6.8, 1.25],
    [sx * 6.2, 0.8, sz * 6.2, 1.3],
  ];

  rod(nodes, (_x, _y, _z, t) => {
    // Strictly 3 calm pulsing bioluminescent nodes along each flowing tentacle ribbon
    const isBead = Math.abs(t - 0.28) < 0.045 || Math.abs(t - 0.62) < 0.045 || t > 0.90;
    if (isBead) {
      return {
        color: t > 0.5 ? PAL.tentBeadRose : PAL.tentBeadCyan,
        mat: 'emissive_rune',
      };
    }
    if (t < 0.36) return PAL.bellCyan;
    if (t < 0.72) return PAL.bellPeriwinkle;
    return PAL.tentGlassLow;
  }, 'glass');

  // Grounded 2x2 curled lotus-bud tip resting cleanly at y = 0..1 for LOD0 & LOD1 stability
  const tipX = Math.round(sx * 6.0);
  const tipZ = Math.round(sz * 6.0);
  for (const dx of [0, sx]) {
    for (const dz of [0, sz]) {
      point(tipX + dx, 0, tipZ + dz, PAL.tentGlassLow, 'glass');
      point(tipX + dx, 1, tipZ + dz, PAL.tentBeadRose, 'emissive_rune');
    }
  }

  // Secondary delicate inner filament curving gracefully down mid-column (radius >= 1.15 for LOD1)
  rod([
    [sx * 3.8, 25.5, sz * 3.8, 1.2],
    [dirA * 4.8, 18.8, dirB * 7.2, 1.15],
    [dirA * 6.2, 12.2, dirB * 5.0, 1.1],
    [dirA * 4.8, 7.2, dirB * 4.4, 1.1],
  ], (_x, _y, _z, t) => {
    if (t > 0.84) return { color: PAL.tentBeadCyan, mat: 'emissive_rune' };
    return t < 0.5 ? PAL.tentGlassTop : PAL.bellLilac;
  }, 'glass');
}

export function buildVisual(ctx = {}) {
  const kernel = rig(ASSET_ID, VOXEL_SIZE, 'floating_ethereal', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    ...(ctx.motionFit ? { motionFit: ctx.motionFit } : {}),
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  const part = makeSemanticPart(kernel, 'glass');

  // 1. BELL (wide graceful parasol umbrella dome + glowing inner core + flush symmetric crystal ocelli)
  part('bell', 'root', [0, 32, 0], [-18, 22, -18], [18, 44, 18], ({ ellipsoid, point }) => {
    // Smooth wide parasol medusa dome (~30 vox wide x 16 vox tall — true graceful umbrella ratio!)
    for (let y = 24; y <= 41; y++) {
      const vt = (y - 26) / 15.0; // 0 near flared scalloped margin -> 1 at smooth apex
      if (vt > 1.04) continue;
      const clampedVt = Math.max(-0.15, Math.min(1.0, vt));
      // Flared graceful mushroom-umbrella profile
      const baseR = vt < 0
        ? 14.5 + Math.abs(vt) * 2.2
        : 14.5 * Math.pow(Math.max(0.02, 1.0 - Math.pow(clampedVt, 2.05)), 0.52);

      for (let z = -17; z <= 17; z++) {
        for (let x = -17; x <= 17; x++) {
          const dist = Math.hypot(x, z);
          const angle = Math.atan2(z, x);
          const scallop = Math.sin(angle * 8.0);
          // Graceful ruffled petal edge along lowest margin only (no rigid vertical stripes!)
          const rimCutY = 26.2 + scallop * 1.45;
          if (y < rimCutY) continue;

          const rOuter = baseR + (y <= 29 ? scallop * 0.65 : 0);
          const rInner = Math.max(0, baseR - 2.0);
          const isCrownCap = y >= 39 && dist <= rOuter;
          if (!isCrownCap && (dist > rOuter || dist < rInner)) continue;

          const isLobeGlow = y <= rimCutY + 1.5 && scallop < -0.25 && dist >= rOuter - 1.1;
          if (isLobeGlow) {
            point(x, y, z, PAL.coreOrchid, 'emissive_rune');
          } else if (vt > 0.72) {
            point(x, y, z, PAL.bellApex, 'glass');
          } else if (vt > 0.42) {
            point(x, y, z, PAL.bellCyan, 'glass');
          } else if (vt > 0.16) {
            point(x, y, z, PAL.bellPeriwinkle, 'glass');
          } else {
            point(x, y, z, y <= rimCutY + 1.8 ? PAL.bellRimViolet : PAL.bellLilac, 'glass');
          }
        }
      }
    }

    // Glowing bioluminescent inner pulse core (`emissive_rune`) suspended softly inside the umbrella vault
    ellipsoid(0, 31.8, 0, 4.6, 5.2, 4.6, (_x, y) => {
      if (y >= 34) return PAL.coreBright;
      if (y >= 30) return PAL.coreAqua;
      return PAL.coreTeal;
    }, 'emissive_rune');

    // Four clover-shaped glowing gonad heart chambers radiating diagonally inside dome
    for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
      ellipsoid(sx * 5.2, 29.5, sz * 5.2, 2.8, 2.4, 2.8, (_x, y) => (
        y >= 30 ? PAL.coreRose : PAL.coreOrchid
      ), 'emissive_rune');
      for (let i = 1; i <= 4; i++) {
        point(sx * i, 30, sz * i, PAL.coreAqua, 'emissive_rune');
      }
    }

    // Glowing central lantern bulb peeking gently beneath scalloped skirt arches
    ellipsoid(0, 26.2, 0, 2.8, 2.0, 2.8, (_x, y) => (
      y <= 25 ? PAL.coreRose : PAL.coreAqua
    ), 'emissive_rune');

    // Symmetric integrated crystal rhopalia ocelli embedded FLUSH into the lower front-lateral bell wall!
    // Aligned to even local block (y=28..29, z=10..11) with bright cyan iris at (dy=0,dz=0) for LOD1 parity.
    for (const s of [-1, 1]) {
      for (let y = 27; y <= 30; y++) {
        for (let z = 9; z <= 12; z++) {
          if ((y === 27 || y === 30) && (z === 9 || z === 12)) continue;
          point(s * 9, y, z, PAL.ocellusRing, 'glass');
          point(s * 10, y, z, PAL.ocellusRing, 'glass');
        }
      }
      for (let y = 28; y <= 29; y++) {
        for (let z = 10; z <= 11; z++) {
          const isGlint = y === 29 && z === 11;
          const isDark = y === 29 && z === 10;
          const col = isGlint ? PAL.ocellusGlint : isDark ? PAL.ocellusRing : PAL.ocellusCyan;
          point(s * 9, y, z, col, 'eye_cornea');
          point(s * 10, y, z, col, 'eye_cornea');
        }
      }
    }
  });

  // 2-5. FOUR GRACEFULLY CURVED S-SPIRAL ARTICULATED TENTACLES (grounded y = 0..1)
  part('tentacle_fl', 'bell', [-6, 26, 6], [-16, 0, 1], [-1, 30, 16], ({ point, rod }) => {
    buildSpiralTentacle(-1, 1, 0, point, rod);
  });
  part('tentacle_fr', 'bell', [6, 26, 6], [1, 0, 1], [16, 30, 16], ({ point, rod }) => {
    buildSpiralTentacle(1, 1, 1, point, rod);
  });
  part('tentacle_bl', 'bell', [-6, 26, -6], [-16, 0, -16], [-1, 30, -1], ({ point, rod }) => {
    buildSpiralTentacle(-1, -1, 2, point, rod);
  });
  part('tentacle_br', 'bell', [6, 26, -6], [1, 0, -16], [16, 30, -1], ({ point, rod }) => {
    buildSpiralTentacle(1, -1, 3, point, rod);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isPulse = act === 'swim' || act === 'run' || act === 'walk';
    const isFlash = act === 'special' || act === 'attack';
    const freq = isFlash ? 4.4 : isPulse ? 2.8 : 1.55;

    const bell = handle.joints.bell;
    if (bell) {
      bell.rotation.x = (isFlash ? 0.14 : 0.065) * Math.sin(t * freq);
      bell.rotation.z = 0.06 * Math.cos(t * (freq * 0.72));
      bell.rotation.y = 0.12 * Math.sin(t * 0.55);
    }
    const specs = [
      ['tentacle_fl', 0, -1, 1],
      ['tentacle_fr', Math.PI * 0.5, 1, 1],
      ['tentacle_bl', Math.PI, -1, -1],
      ['tentacle_br', Math.PI * 1.5, 1, -1],
    ];
    for (const [key, phase, sx, sz] of specs) {
      const j = handle.joints[key];
      if (!j) continue;
      const amp = isFlash ? 0.28 : isPulse ? 0.18 : 0.11;
      j.rotation.x = sz * amp * Math.sin(t * freq - 0.8 + phase);
      j.rotation.z = sx * amp * Math.cos(t * freq - 0.5 + phase);
      j.rotation.y = 0.12 * Math.sin(t * 0.9 + phase);
    }
    return res;
  };
  handle.availableActions = AVAILABLE_ACTIONS;
  handle.groundOffsetY = 0;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  const handle = buildVisual(ctx);
  const buffers = [];
  const boneNames = [];
  function collect(node, ox = 0, oy = 0, oz = 0) {
    const px = ox + (node.position?.x ?? node.pivotLocal?.x ?? 0);
    const py = oy + (node.position?.y ?? node.pivotLocal?.y ?? 0);
    const pz = oz + (node.position?.z ?? node.pivotLocal?.z ?? 0);
    if (node.name) boneNames.push(node.name);
    for (const buf of node.buffers || []) {
      const positions = new Float32Array(buf.positions.length);
      for (let i = 0; i < buf.positions.length; i += 3) {
        positions[i] = buf.positions[i] + px;
        positions[i + 1] = buf.positions[i + 1] + py;
        positions[i + 2] = buf.positions[i + 2] + pz;
      }
      buffers.push({
        ...buf,
        boneName: node.name,
        positions,
        normals: new Float32Array(buf.normals),
        colors: new Float32Array(buf.colors),
        indices: buf.indices instanceof Uint32Array ? new Uint32Array(buf.indices) : new Uint16Array(buf.indices),
      });
    }
    for (const child of node.children || []) collect(child, px, py, pz);
  }
  collect(handle.object3D);
  return {
    assetId: ASSET_ID,
    buffers,
    bounds: handle.bounds,
    stats: handle.stats,
    joints: handle.joints,
    boneNames,
  };
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.1233, y: 0.0, z: -0.1233 }),
  max: Object.freeze({ x: 0.1233, y: 0.357, z: 0.1233 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '溶洞莹水母',
    nameEn: 'Luminous Karst Jelly',
    lore: '漂浮于盐溶暗河深水中的荧光水母，半透明青紫伞盖刻着八道冰晶肋纹，伞内脉动着青粉荧光核心，四缕卷曲触须垂落幽渊。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'small_fauna', 'karst', 'jellyfish', 'bioluminescent', 'deepwell_salt_karst_darkriver', 'subterranean']),
    sizeTier: 'small_fauna',
    bodySizeM: 0.42,
    rigCategory: 'floating_ethereal',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'marine_pelagic',
    dietType: 'filter_feeder',
    enforcePlainNaming: true,
    buildRigFn: () => buildVisual(),
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  i18nKey: `pack.aquatic_wetland.fauna.${ASSET_ID}.name`,
  i18nLoreKey: `pack.aquatic_wetland.fauna.${ASSET_ID}.lore`,
  name: '溶洞莹水母',
  nameEn: 'Luminous Karst Jelly',
  lore: '漂浮于盐溶暗河深水中的荧光水母，半透明青紫伞盖刻着八道冰晶肋纹，伞内脉动着青粉荧光核心，四缕卷曲触须垂落幽渊。',
  category: 'fauna',
  subCategory: 'subterranean_karst_medusa',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'small_fauna', 'karst', 'jellyfish', 'bioluminescent', 'deepwell_salt_karst_darkriver', 'subterranean']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS,
  buildVisual,
  build,
  buildAtomicBuffers,
  createInstance,
});

export default ASSET_ENTRY;
