/**
 * @file src/content/packs/fauna/regional_apex_variants/cfam_frostspine_glacier_yeti_alpha.js
 * Sub-biome apex mini-boss for `alpine_frost_ridge`:
 *   Frostspine Glacier Yeti Alpha (~2.5m tall).
 *
 * Sculptural anatomy:
 * - Hulking silver-white and glacier-slate furred alpha yeti in a heavy
 *   forward-leaning gorilla-knuckle posture (`fur`).
 * - Jutting glacial ice-crystal shoulder pauldrons and jagged dorsal frostspine
 *   crest built from paired `ice` and glossy `glaze` facets peaking at ~2.5m.
 * - Weathered slate-blue ape visage framed in thick shaggy white mane and beard,
 *   twin curled frost-ivory tusks (`glaze`), and glowing pale cyan eyes (`eye_cornea`).
 * - Pillar-thick hind legs planted on 5x2x6 grounded feet (`minY === 0` at LOD0 & LOD1).
 * - Pure JS (zero `three` imports), zero non-canonical materials, 6-connected bones,
 *   strict `drawCalls <= 18`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'cfam_frostspine_glacier_yeti_alpha';
export const BIOME_ID = 'alpine_frost_ridge';
const ASSET_NAME_ZH = '霜脊冰原雪人王';
const ASSET_NAME_EN = 'Frostspine Glacier Yeti Alpha';
const ASSET_LORE_ZH =
  '雄踞高寒霜脊冰原的巨型雪人头领，银白厚毛披覆如山峦般前倾的猿臂宽肩，双肩与背脊生出参差冰晶甲刺，獠牙弯卷如霜角，冰蓝双目透出刺骨寒威。';

const VOXEL_SIZE_METERS = 0.025;

const CANONICAL_MATERIALS = new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'feather',
  'scale',
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'ice',
  'snow',
  'glaze',
  'endgrain',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

function checkMat(matKey, fallback) {
  const k = matKey ?? fallback;
  if (!CANONICAL_MATERIALS.has(k)) {
    throw new RangeError(`Non-canonical material "${String(matKey)}" in ${ASSET_ID}`);
  }
  return k;
}

function makeWorldSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'fur') => {
    const safeDef = checkMat(defaultMat);
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];
    boneFn(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;
      const inLat = (x, y, z) =>
        x >= lo[0] && x <= hi[0] && y >= lo[1] && y <= hi[1] && z >= lo[2] && z <= hi[2];
      const resolveCol = (col, x, y, z) => (typeof col === 'function' ? col(x, y, z) : col);

      const point = (x, y, z, col, mat = safeDef) => {
        const ix = Math.round(x);
        const iy = Math.round(y);
        const iz = Math.round(z);
        if (!inLat(ix, iy, iz)) return;
        const c = resolveCol(col, ix, iy, iz);
        if (c != null) g.set(ix - ox, iy - oy, iz - oz, c, checkMat(mat, safeDef));
      };

      const box = (x0, y0, z0, x1, y1, z1, col, mat = safeDef) => {
        const ax0 = Math.max(lo[0], Math.round(Math.min(x0, x1)));
        const ax1 = Math.min(hi[0], Math.round(Math.max(x0, x1)));
        const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
        const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
        const az0 = Math.max(lo[2], Math.round(Math.min(z0, z1)));
        const az1 = Math.min(hi[2], Math.round(Math.max(z0, z1)));
        const mk = checkMat(mat, safeDef);
        for (let y = ay0; y <= ay1; y += 1) {
          for (let z = az0; z <= az1; z += 1) {
            for (let x = ax0; x <= ax1; x += 1) {
              const c = resolveCol(col, x, y, z);
              if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
            }
          }
        }
      };

      const ellipsoid = (cx, cy, cz, rx, ry, rz, col, mat = safeDef) => {
        const ix0 = Math.max(lo[0], Math.floor(cx - rx - 1));
        const ix1 = Math.min(hi[0], Math.ceil(cx + rx + 1));
        const iy0 = Math.max(lo[1], Math.floor(cy - ry - 1));
        const iy1 = Math.min(hi[1], Math.ceil(cy + ry + 1));
        const iz0 = Math.max(lo[2], Math.floor(cz - rz - 1));
        const iz1 = Math.min(hi[2], Math.ceil(cz + rz + 1));
        const mk = checkMat(mat, safeDef);
        const irx = 1 / Math.max(0.5, rx);
        const iry = 1 / Math.max(0.5, ry);
        const irz = 1 / Math.max(0.5, rz);
        for (let y = iy0; y <= iy1; y += 1) {
          const dy = (y - cy) * iry;
          const dy2 = dy * dy;
          if (dy2 > 1.02) continue;
          for (let z = iz0; z <= iz1; z += 1) {
            const dz = (z - cz) * irz;
            const dyz2 = dy2 + dz * dz;
            if (dyz2 > 1.02) continue;
            for (let x = ix0; x <= ix1; x += 1) {
              const dx = (x - cx) * irx;
              if (dx * dx + dyz2 <= 1.0) {
                const c = resolveCol(col, x, y, z);
                if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
              }
            }
          }
        }
      };

      const sweep = (nodes, col, mat = safeDef) => {
        const mk = checkMat(mat, safeDef);
        for (let i = 0; i < nodes.length - 1; i += 1) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          const steps = Math.max(2, Math.ceil(dist * 2.5));
          for (let s = 0; s <= steps; s += 1) {
            const t = s / steps;
            const cx = a[0] + (b[0] - a[0]) * t;
            const cy = a[1] + (b[1] - a[1]) * t;
            const cz = a[2] + (b[2] - a[2]) * t;
            const rx = a[3] + (b[3] - a[3]) * t;
            const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
            const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
            ellipsoid(cx, cy, cz, rx, ry, rz, col, mk);
          }
        }
      };

      drawFn({ g, point, box, ellipsoid, sweep });
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  };
}

// Silver-white alpine fur, glacier slate hide, crystalline ice & glossy glaze
const yetiFurBright = paint('fur', 0xe4edf4, { variance: 0.06 });
const yetiFurSilver = paint('fur', 0xbacbd9, { variance: 0.07 });
const yetiFurSlate = paint('fur', 0x73899e, { variance: 0.08 });
const yetiKnuckleHide = paint('fur', 0x45586b, { variance: 0.06 });
const yetiSkinMain = paint('plaster', 0x4e6478, { variance: 0.07 });
const yetiSkinDark = paint('plaster', 0x354656, { variance: 0.06 });
const glacialIceCore = paint('glaze', 0x8ce0ff, { variance: 0.08 });
const glacialGlazeTip = paint('glaze', 0xdbf8ff, { variance: 0.06 });
const frostTuskIvory = paint('glaze', 0xe2d4b4, { variance: 0.05 });
const frostTuskBase = paint('glaze', 0xa89778, { variance: 0.05 });

function furCoatShade(x, y, z) {
  // Natural alpine silver-white coat on crown/shoulders/dorsal ridge, cooling to glacier slate on
  // undersides, inner flanks, lower shins, and subtle vertical shaggy lock grooves (zero diagonal stripes!).
  const lock = Math.sin(x * 0.95) * 0.55 + Math.cos(z * 0.85) * 0.45;
  if (y >= 70 || (y >= 54 && z >= 3 && Math.abs(x) <= 13)) {
    return lock < -0.78 ? yetiFurSilver(x, y, z) : yetiFurBright(x, y, z);
  }
  if (y <= 16 || (Math.abs(x) <= 8 && y <= 44 && z <= 4) || (z <= -10 && y <= 62)) {
    return lock > 0.65 ? yetiFurSilver(x, y, z) : yetiFurSlate(x, y, z);
  }
  if (lock > 0.42) return yetiFurBright(x, y, z);
  if (lock < -0.72) return yetiFurSlate(x, y, z);
  return yetiFurSilver(x, y, z);
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'bear_ursid',
  archetype: 'heavy_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'ApexPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.88,
  moodTint: Object.freeze([0.45, 0.92, 1.0]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, 0.075, 0.175]),
      max: Object.freeze([-0.075, 0.15, 0.25]),
    }),
    center: Object.freeze([-0.1125, 0.1125, 0.2125]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#6aefff',
    eyelidHex: '#354656',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.075, 0.075, 0.175]),
      max: Object.freeze([0.15, 0.15, 0.25]),
    }),
    center: Object.freeze([0.1125, 0.1125, 0.2125]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#6aefff',
    eyelidHex: '#354656',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#232f3a',
      eyelidHex: '#354656',
    },
    mouth: {
      bone: 'head',
      lipHex: '#2c3a48',
      backingHex: '#18242e',
    },
    overlays: {
      eyeGlow01: 0.88,
      eyeGlowHex: '#6aefff',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_stomp',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'backstep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  idle: 'guard',
  strideHz: 0.92,
  sway: 0.095,
  lateral: 0.036,
  counter: 0.16,
  crestLag: 0.18,
  breathHz: 0.36,
  breath: 0.012,
  curiosity: 0.14,
  windup: 0.44,
  strike: 0.2,
  recovery: 0.5,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({ id: 'L', chain: Object.freeze(['leg_L_upper', 'leg_L_lower']), at: Object.freeze([0, -0.45, 0.05]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'R', chain: Object.freeze(['leg_R_upper', 'leg_R_lower']), at: Object.freeze([0, -0.45, 0.05]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.05, 0.28]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.5, -0.35]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.05, -0.1]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'apex_frostspine_alpha',
    look: Object.freeze({ familyId: 'frostspine_yeti_alpha', rank: 'apex', form: 'glacier_alpha', regional: BIOME_ID }),
    structuralSummary: 'Hulking silver-white alpine frost-yeti alpha with heavy gorilla-knuckle posture, jutting glacial ice shoulder pauldrons, curled frost-tusks, and pale cyan eyes.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.9625, y: 0, z: -0.625 }),
  max: Object.freeze({ x: 0.9625, y: 2.525, z: 0.625 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'apex_boss_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_fist_l', bone: 'arm_L_lower', offset: Object.freeze({ x: -0.1, y: -0.78, z: 0.14 }) }),
  Object.freeze({ id: 'socket_fist_r', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.1, y: -0.78, z: 0.14 }) }),
  Object.freeze({ id: 'socket_frostspine', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.72, z: -0.25 }) }),
]);

// Total drawCalls: pelvis(1) + torso(3) + neck(1) + head(4) + 4 arm bones(4) +
// 4 leg bones(4) = 17 <= 18
export function buildFrostspineGlacierYetiAlphaVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.22, 0.28], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.32 },
      neck: { rx: [-0.32, 0.38], ry: [-0.36, 0.36], rz: [-0.2, 0.2], bend: 0.42 },
      head: { rx: [-0.35, 0.4], ry: [-0.45, 0.45], rz: [-0.22, 0.22], bend: 0.48 },
      arm_L_upper: { rx: [-1.15, 0.75], ry: [-0.4, 0.4], rz: [-0.55, 0.4] },
      arm_R_upper: { rx: [-1.15, 0.75], ry: [-0.4, 0.4], rz: [-0.4, 0.55] },
      arm_L_lower: { rx: [-1.05, 0.2], ry: [-0.28, 0.28], rz: [-0.22, 0.22] },
      arm_R_lower: { rx: [-1.05, 0.2], ry: [-0.28, 0.28], rz: [-0.22, 0.22] },
    },
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'special') {
        // Chest-beating alpha yeti bellow
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          const beat = Math.sin(t * 7.5 + (n.name === 'arm_L_upper' ? 0 : Math.PI));
          n.rotation.x -= 0.72 + 0.22 * beat;
          n.rotation.z += n.side * 0.26;
        }
        if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') n.rotation.x -= 0.55;
        if (n.name === 'head') n.rotation.x -= 0.24;
      } else if (clip === 'attack' || clip === 'attack_charge') {
        const slam = Math.max(0, Math.sin(t * 4.8));
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') n.rotation.x -= 0.95 * slam;
        if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') n.rotation.x -= 0.35;
      } else if (clip === 'attack_stomp') {
        if (n.name === 'leg_R_upper') n.rotation.x -= 0.42 * Math.max(0, Math.sin(t * 5));
        if (n.name === 'leg_R_lower') n.rotation.x += 0.35 * Math.max(0, Math.sin(t * 5));
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PELVIS ([0, 35, -7]) - Heavy wide silver-white furred ape hip basin shifted back for gorilla hunch
  part('pelvis', 'root', [0, 35, -7], [-19, 24, -20], [19, 48, 10], ({ ellipsoid, sweep }) => {
    ellipsoid(0, 36, -7, 14.5, 8.2, 10.6, furCoatShade, 'fur');
    ellipsoid(0, 42, -5, 13.0, 6.8, 10.0, yetiFurSilver, 'fur');
    for (const s of [-1, 1]) {
      ellipsoid(s * 11.0, 34, -7, 6.6, 6.8, 7.2, yetiFurSlate, 'fur');
      sweep(
        [
          [s * 12.5, 35, -7, 3.6, 3.2, 4.2],
          [s * 14.0, 28, -8, 2.6, 2.6, 3.0],
        ],
        yetiFurBright,
        'fur'
      );
    }
  }, 'fur');

  // 2. TORSO ([0, 44, -4]) - Hulking forward-leaning gorilla barrel chest + glacial ice-crystal
  //    shoulder pauldrons (`ice` + `glaze`) + jagged dorsal frostspine crest peaking at y=100 (2.50m!)
  part('torso', 'pelvis', [0, 44, -4], [-39, 40, -26], [39, 100, 23], ({ ellipsoid, sweep, box }) => {
    // Barrel ribcage pitched heavily forward into gorilla hump
    sweep(
      [
        [0, 43, -5.5, 13.0, 8.0, 10.5],
        [0, 55, -1.5, 16.5, 9.5, 12.2],
        [0, 67, 2.5, 19.2, 10.0, 13.5],
        [0, 77, 4.0, 17.5, 9.0, 12.5],
        [0, 83, 1.5, 11.5, 6.2, 9.5],
      ],
      furCoatShade,
      'fur'
    );
    // Broad drooping chest pectorals & shaggy silver-white upper mane
    for (const s of [-1, 1]) {
      ellipsoid(s * 9.0, 66, 11.0, 8.2, 6.6, 6.2, yetiFurBright, 'fur');
      // Massive hunched furred deltoid shelves pitched forward
      ellipsoid(s * 18.5, 74, 4.5, 8.5, 8.0, 8.8, yetiFurSilver, 'fur');
      ellipsoid(s * 22.0, 78, 2.0, 6.2, 5.4, 6.6, yetiFurBright, 'fur');
    }
    // Thick shaggy fur mantle over shoulders & hunched nape
    ellipsoid(0, 80, -1.5, 16.2, 8.4, 10.8, yetiFurBright, 'fur');

    // JUTTING GLACIAL ICE-CRYSTAL SHOULDER PAULDRONS (`ice` + `glaze`, peaking at y=100 -> 2.50m!)
    for (const s of [-1, 1]) {
      ellipsoid(s * 21.0, 78.5, 2.5, 7.6, 4.8, 7.8, glacialIceCore, 'ice');
      sweep(
        [
          [s * 20.0, 79, 2.0, 4.2, 4.2, 4.2],
          [s * 27.5, 87, 0.5, 3.3, 3.4, 3.4],
          [s * 33.5, 94, -0.5, 2.3, 2.4, 2.4],
          [s * 37.0, 99, -1.5, 1.5, 1.6, 1.5],
        ],
        (x, y) => (y >= 91 ? glacialGlazeTip(x, y, 0) : glacialIceCore(x, y, 0)),
        'ice'
      );
      sweep(
        [
          [s * 21.5, 81, 5.5, 2.8, 2.8, 2.6],
          [s * 28.5, 89, 4.0, 2.2, 2.2, 2.2],
          [s * 33.5, 95, 2.5, 1.5, 1.6, 1.5],
        ],
        glacialGlazeTip,
        'glaze'
      );
      sweep(
        [
          [s * 15.0, 81, 0.0, 3.2, 3.2, 3.2],
          [s * 18.0, 90, -1.0, 2.4, 2.4, 2.4],
          [s * 20.0, 96, -2.0, 1.6, 1.6, 1.6],
        ],
        glacialIceCore,
        'ice'
      );
      sweep(
        [
          [s * 24.5, 77, 4.0, 2.9, 2.8, 2.9],
          [s * 31.5, 79.5, 3.5, 2.2, 2.0, 2.2],
          [s * 37.0, 81.0, 3.0, 1.5, 1.5, 1.5],
        ],
        glacialGlazeTip,
        'glaze'
      );
    }

    // Jagged dorsal frostspine glacier crest marching down the hunched spine
    const dorsalSpines = [
      { y: 83, z: -4, tipY: 98, tipZ: -12, r: 3.4, mat: 'ice' },
      { y: 74, z: -7, tipY: 87, tipZ: -17, r: 3.2, mat: 'glaze' },
      { y: 64, z: -8, tipY: 73, tipZ: -19, r: 2.9, mat: 'ice' },
      { y: 54, z: -9, tipY: 61, tipZ: -18, r: 2.5, mat: 'glaze' },
    ];
    for (const sp of dorsalSpines) {
      sweep(
        [
          [0, sp.y, sp.z, sp.r, sp.r, sp.r],
          [0, Math.round((sp.y + sp.tipY) * 0.5), Math.round((sp.z + sp.tipZ) * 0.5), sp.r * 0.72, sp.r * 0.72, sp.r * 0.72],
          [0, sp.tipY, sp.tipZ, 1.5, 1.6, 1.6],
        ],
        sp.mat === 'glaze' ? glacialGlazeTip : glacialIceCore,
        sp.mat
      );
    }
    box(-10, 79, -5, 10, 82, 5, yetiFurBright, 'fur');
  }, 'fur');

  // 3. NECK ([0, 78, 8]) - Thick forward-thrust gorilla neck seated low between shoulders
  part('neck', 'torso', [0, 78, 8], [-10, 73, 1], [10, 87, 17], ({ ellipsoid }) => {
    ellipsoid(0, 79.5, 9.5, 7.6, 6.2, 6.8, yetiFurSilver, 'fur');
  }, 'fur');

  // 4. HEAD ([0, 81, 13]) - Fierce silver-white maned alpha head jutting forward,
  //    dark slate face (`skin_living`), wide roaring snarl, BOLD outward-flaring curled ivory tusks (`glaze`)
  part('head', 'neck', [0, 81, 13], [-16, 68, 4], [16, 95, 34], ({ ellipsoid, sweep, box }) => {
    // Shaggy silver-white mane, hunched brow crown & thick beard ruff
    ellipsoid(0, 83.0, 12.5, 9.8, 9.2, 9.0, (x, y, z) => (y >= 84 || z <= 10 ? yetiFurBright(x, y, z) : yetiFurSilver(x, y, z)), 'fur');
    ellipsoid(0, 89.5, 13.5, 7.8, 5.2, 7.4, yetiFurBright, 'fur');
    // Heavy overhanging frost brow ridge casting shadow over glowing cyan eyes
    box(-8, 85, 16, 8, 88, 23, yetiFurBright, 'fur');
    // Thick beard ruff framing chin & chest top
    ellipsoid(0, 74.0, 15.0, 7.6, 4.8, 5.4, yetiFurSilver, 'fur');

    // Weathered slate-blue alpha face & snarling jaw clearly proud in front of white mane!
    ellipsoid(0, 81.5, 18.0, 6.6, 6.2, 5.4, yetiSkinMain, 'skin_living');
    ellipsoid(0, 78.2, 20.5, 5.8, 3.8, 4.4, yetiSkinDark, 'skin_living');
    // Wide dark snarling roar mouth cavity (no goofy buck-tooth look!)
    box(-5, 76, 22, 5, 79, 24, 0x101921, 'skin_living');

    // Luminous pale cyan alpha eyes (2 vox deep in Z inside dark brow shadow!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -5 : 3;
      const ex1 = s < 0 ? -3 : 5;
      box(s < 0 ? -6 : 2, 82, 21, s < 0 ? -2 : 6, 85, 22, yetiSkinDark, 'skin_living');
      box(ex0, 83, 22, ex1, 84, 24, (x, y) => (y === 84 && (x === (s < 0 ? -4 : 4)) ? 0xeaffff : 0x52ebff), 'eye_cornea');
    }

    // Twin MASSIVE outward-flaring curled ivory frost-tusks clearing the face silhouette (`glaze`)
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 4.5, 76.5, 21.5, 2.3, 2.2, 2.2],
          [s * 8.6, 77.2, 26.2, 2.1, 2.1, 2.1],
          [s * 11.6, 81.5, 29.2, 1.85, 1.85, 1.85],
          [s * 11.4, 86.8, 29.5, 1.5, 1.5, 1.5],
          [s * 9.8, 90.0, 28.0, 1.3, 1.3, 1.3],
        ],
        (x, y) => (y <= 78 ? frostTuskBase(x, y, 24) : frostTuskIvory(x, y, 28)),
        'glaze'
      );
    }
    // Lower sharp jaw canines flanking dark mouth
    box(-4, 76, 23, -3, 77, 24, frostTuskIvory, 'glaze');
    box(3, 76, 23, 4, 77, 24, frostTuskIvory, 'glaze');
  }, 'fur');

  // 5. MASSIVE GORILLA-KNUCKLE FORE-ARMS (sweeping outward & forward to heavy fists near knee level!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const ax0 = Math.min(s * 14, s * 34);
    const ax1 = Math.max(s * 14, s * 34);
    part(`arm_${side}_upper`, 'torso', [s * 20, 74, 4], [ax0, 41, -7], [ax1, 82, 14], ({ sweep, ellipsoid }) => {
      ellipsoid(s * 20, 74, 4, 6.8, 6.8, 7.0, yetiFurBright, 'fur');
      sweep(
        [
          [s * 21, 72, 4, 6.4, 6.2, 6.4],
          [s * 25.5, 58, 1.5, 6.0, 5.8, 6.0],
          [s * 26.5, 44, 0.5, 6.0, 5.8, 6.0],
        ],
        (x, y, z) => (y >= 62 || x * s >= 27 ? yetiFurBright(x, y, z) : furCoatShade(x, y, z)),
        'fur'
      );
    }, 'fur');

    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 26.5, 44, 0.5], [ax0 - 4, 10, -8], [ax1 + 4, 49, 20], ({ sweep, ellipsoid, box }) => {
      sweep(
        [
          [s * 26.5, 44, 0.5, 6.0, 6.0, 6.0],
          [s * 27.5, 31, 6.5, 6.6, 6.2, 6.6],
          [s * 27.0, 19, 12.0, 7.0, 6.4, 7.0],
        ],
        (x, y, z) => (y >= 34 ? yetiFurSilver(x, y, z) : yetiFurBright(x, y, z)),
        'fur'
      );
      // Heavy curled dark-slate gorilla knuckle fist hovering menacingly forward!
      ellipsoid(s * 27.0, 14.5, 13.5, 6.4, 5.2, 6.4, yetiKnuckleHide, 'fur');
      box(s * 27 - 4, 10, 14, s * 27 + 4, 16, 19, yetiKnuckleHide, 'fur');
    }, 'fur');
  }

  // 6. PILLAR-THICK HIND LEGS (bent-knee crouching gorilla stance!) & BROAD GROUNDED SNOW-FEET
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const lx0 = Math.min(s * 3, s * 22);
    const lx1 = Math.max(s * 3, s * 22);
    part(`leg_${side}_upper`, 'pelvis', [s * 12, 34, -7], [lx0, 15, -16], [lx1, 41, 10], ({ sweep }) => {
      sweep(
        [
          [s * 11.5, 36, -7, 7.2, 6.6, 7.2],
          [s * 13.0, 26, -1.0, 6.4, 6.0, 6.4],
          [s * 13.5, 18, 3.5, 6.0, 5.8, 6.0],
        ],
        furCoatShade,
        'fur'
      );
    }, 'fur');

    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 13.5, 18, 3.5], [lx0 - 2, 0, -14], [lx1 + 2, 21, 14], ({ sweep, box }) => {
      sweep(
        [
          [s * 13.5, 18, 3.5, 6.0, 5.8, 6.0],
          [s * 13.5, 10, -3.5, 6.2, 5.8, 6.4],
          [s * 13.5, 3, -1.5, 6.6, 4.2, 7.6],
        ],
        (x, y, z) => (y <= 6 ? yetiFurSlate(x, y, z) : yetiFurSilver(x, y, z)),
        'fur'
      );
      // Huge broad grounded snow-stomp foot pad (2+ voxels thick at y = 0..1!)
      box(s * 13.5 - 5, 0, -8, s * 13.5 + 5, 2, 8, yetiKnuckleHide, 'fur');
      box(s * 13.5 - 4, 0, 7, s * 13.5 + 4, 2, 10, yetiFurSlate, 'fur');
    }, 'fur');
  }

  const handle = r.complete();
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function createPolymorphicInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: ASSET_NAME_ZH,
    nameEn: ASSET_NAME_EN,
    lore: ASSET_LORE_ZH,
    tags: [...ASSET_ENTRY.tags],
    icon: ASSET_ENTRY.iconRecipe.recipeId,
    rigCategory: 'biped',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 8,
      maxHp: 156,
      ac: 16,
      speed: 8.5,
      abilities: { STR: 21, DEX: 11, CON: 19, INT: 6, WIS: 12, CHA: 9 },
      actions: ['glacier_knuckle_slam', 'frostspine_roar', 'avalanche_charge'],
      xpReward: 1300,
    },
    buildRigFn() {
      return buildFrostspineGlacierYetiAlphaVisual();
    },
    animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
      return rigHandle?.animate?.(elapsed, animState) ?? null;
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  subBiomeId: BIOME_ID,
  subBiomes: Object.freeze([BIOME_ID]),
  tier: 3,
  isApexBoss: true,
  tags: Object.freeze(['fauna', 'creature', 'apex_boss', 'mini_boss', 'yeti', 'alpine', 'frost', 'biped', BIOME_ID]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 160,
    declaredPrimitives: 13,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['fur', 'ice', 'glaze', 'skin_living', 'eye_cornea']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 34,
    elevationDeg: 18,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 2.5,
      shoulderWidth: 1.9,
      bodyLength: 1.2,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Medium',
    tier: 3,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildFrostspineGlacierYetiAlphaVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
