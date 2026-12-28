/**
 * @file src/content/packs/fauna/coastal_and_abyssal_monsters/cfam_mar_reef_krakenspawn_brute.js
 * Coastal tide-cave monster for `coastal_saltmarsh_harbor`:
 *   Reef Krakenspawn Brute (~2.20m tall).
 *
 * Sculptural anatomy:
 * - Hunched amphibious brute with broad abyssal blue-teal musculature (`scale`),
 *   crusted chalk-white barnacle colonies (`ashlar`) across shoulders and brow,
 *   and fiery branching reef-coral antlers bursting from the dorsal hump (`glaze`).
 * - Squid-beaked visage framed by hanging facial beard tentacles, heavy brow ridges,
 *   and glowing sea-green bioluminescent eyes (`emissive_rune`, 2 vox deep).
 * - Massive asymmetric coiled tentacle forearms ending in curling abyssal tips lined
 *   with pale pearlescent glossy suction cups (`glaze`).
 * - Pillar-thick amphibious legs terminating in splayed webbed feet planted solidly
 *   at y = 0..2 (`minY === 0` at LOD0 and LOD1).
 * - Pure JS (zero `three` imports), canonical semantic materials only,
 *   6-connected bones, strict `drawCalls <= 18`.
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

export const ASSET_ID = 'cfam_mar_reef_krakenspawn_brute';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
const ASSET_NAME_ZH = '珊壳海妖巨卒';
const ASSET_NAME_EN = 'Reef Krakenspawn Brute';
const ASSET_LORE_ZH =
  '潜伏于咸沼海蚀洞与礁滩暗潮中的两栖海妖重卒，宽厚拱肩覆满灰白藤壶与殷红枝状珊瑚，颌垂卷须，幽绿双目透出深海微光，粗壮触手双臂生满珠白吸盘。';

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
  'eye_luminous',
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
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'scale') => {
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

// Abyssal slate-teal hide, sea-foam belly, chalk barnacles, fiery staghorn coral, pearl suckers
const hideDeep = paint('scale', 0x163945, { variance: 0.08 });
const hideMid = paint('scale', 0x245866, { variance: 0.09 });
const hideTealLight = paint('scale', 0x3b7d85, { variance: 0.08 });
const bellyFoam = paint('scale', 0x6ba69d, { variance: 0.07 });
const tentacleUnder = paint('scale', 0x454f6e, { variance: 0.08 });
const tentacleDark = paint('scale', 0x28344f, { variance: 0.07 });
const barnacleLight = paint('ashlar', 0xd5ceb9, { courseH: 3, blockW: 5, blockD: 5, variance: 0.06 });
const barnacleMid = paint('ashlar', 0x9b947f, { courseH: 3, blockW: 5, blockD: 5, variance: 0.06 });
const barnaclePit = paint('ashlar', 0x332e26, { courseH: 3, blockW: 5, blockD: 5, variance: 0.05 });
const coralBase = paint('glaze', 0xc23e34, { variance: 0.07 });
const coralMid = paint('glaze', 0xe2694f, { variance: 0.08 });
const coralTip = paint('glaze', 0xf2b599, { variance: 0.05 });
const suckerPearl = paint('glaze', 0xeae1d1, { variance: 0.05 });
const beakIvory = paint('ashlar', 0xdfd4bc, { courseH: 3, blockW: 6, blockD: 6, variance: 0.05 });

const bioSeaGreen = (x, y, z) => {
  const wave = Math.sin(x * 0.8 + y * 0.7) + Math.cos(z * 0.6);
  if (wave > 0.65) return 0xb8ffe8;
  if (wave > -0.25) return 0x39ebb0;
  return 0x16a87d;
};

const eyeGlowSeaGreen = (x, y) => {
  const isCenter = Math.abs(x) === 4 || Math.abs(x) === 5;
  if (y === 69 && isCenter) return 0xd4fff2;
  if (y === 70 && isCenter) return 0x52ffcb;
  return 0x14b888;
};

function hideShade(x, y, z) {
  const ridge = Math.sin(y * 0.55 + Math.atan2(z, x) * 2.0);
  if (z >= 7 && Math.abs(x) <= 9 && y >= 28 && y <= 55) {
    return ridge > 0.35 ? bellyFoam(x, y, z) : hideTealLight(x, y, z);
  }
  if (y >= 56 && z <= 1) {
    return ridge < -0.45 ? hideMid(x, y, z) : hideDeep(x, y, z);
  }
  if (y <= 14) return hideDeep(x, y, z);
  if (ridge > 0.45) return hideTealLight(x, y, z);
  if (ridge < -0.5) return hideDeep(x, y, z);
  return hideMid(x, y, z);
}

function coralShade(y, yStart, yTop) {
  const t = (y - yStart) / Math.max(1, yTop - yStart);
  if (t > 0.76) return coralTip;
  if (t > 0.32) return coralMid;
  return coralBase;
}

function stampBarnacleCluster(ellipsoid, point, cx, cy, cz, r, nx, ny, nz) {
  ellipsoid(cx, cy, cz, r, r * 0.82, r, (x, y, z) => {
    const d = Math.hypot(x - cx, y - cy, z - cz);
    return d > r * 0.62 ? barnacleLight(x, y, z) : barnacleMid(x, y, z);
  }, 'ashlar');
  point(cx + nx * (r * 0.9), cy + ny * (r * 0.85), cz + nz * (r * 0.9), barnaclePit, 'ashlar');
  point(cx + nx * (r * 0.65), cy + ny * (r * 0.65), cz + nz * (r * 0.65), barnaclePit, 'ashlar');
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'krakenspawn_amphibian',
  archetype: 'heavy_biped',
  intelligenceTier: 'Low',
  dignityTier: 'ApexPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.94,
  moodTint: Object.freeze([0.3, 1.0, 0.78]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, 0.075, 0.2]),
      max: Object.freeze([-0.075, 0.15, 0.275]),
    }),
    center: Object.freeze([-0.1125, 0.1125, 0.2375]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#4effc2',
    eyelidHex: '#163945',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.075, 0.075, 0.2]),
      max: Object.freeze([0.15, 0.15, 0.275]),
    }),
    center: Object.freeze([0.1125, 0.1125, 0.2375]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#4effc2',
    eyelidHex: '#163945',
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
      lashHex: '#122b33',
      eyelidHex: '#204a57',
    },
    mouth: {
      bone: 'head',
      lipHex: '#1d4450',
      backingHex: '#10242c',
    },
    overlays: {
      eyeGlow01: 0.94,
      eyeGlowHex: '#4effc2',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'attack_claw_l',
  'attack_claw_r',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'heavy',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  idle: 'guard',
  strideHz: 0.92,
  sway: 0.072,
  lateral: 0.044,
  counter: 0.12,
  crestLag: 0.22,
  breathHz: 0.36,
  breath: 0.015,
  curiosity: 0.18,
  windup: 0.44,
  strike: 0.2,
  recovery: 0.46,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({ id: 'L', chain: Object.freeze(['leg_L_upper', 'leg_L_lower']), at: Object.freeze([-0.05, -0.45, 0.08]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'R', chain: Object.freeze(['leg_R_upper', 'leg_R_lower']), at: Object.freeze([0.05, -0.45, 0.08]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, -0.02, 0.32]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.38, -0.32]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.05, -0.14]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'coastal_reef_krakenspawn',
    look: Object.freeze({ familyId: 'reef_krakenspawn', rank: 'elite', form: 'barnacle_coral_brute', regional: BIOME_ID }),
    structuralSummary: 'Hunched amphibious krakenspawn brute armored in barnacles and crimson coral horns, glowing sea-green eyes, bearded squid jaw, and coiled sucker-lined tentacle forearms.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.0125, y: 0, z: -0.5625 }),
  max: Object.freeze({ x: 1.0125, y: 2.225, z: 0.5625 }),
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
    tag: 'coastal_monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_tentacle_l', bone: 'arm_L_lower', offset: Object.freeze({ x: -0.15, y: -0.58, z: 0.32 }) }),
  Object.freeze({ id: 'socket_tentacle_r', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.15, y: -0.58, z: 0.35 }) }),
  Object.freeze({ id: 'socket_coral_crest', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.72, z: -0.18 }) }),
]);

// Total drawCalls: pelvis(1) + torso(3: scale,ashlar,glaze) + neck(1) + head(3: scale,ashlar,emissive_rune) +
// arm_L_upper(1) + arm_R_upper(1) + arm_L_lower(2: scale,glaze) + arm_R_lower(2: scale,glaze) +
// leg_L_upper(1) + leg_R_upper(1) + leg_L_lower(1) + leg_R_lower(1) = 18 <= 18
export function buildReefKrakenspawnBruteVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.26, 0.32], ry: [-0.26, 0.26], rz: [-0.16, 0.16], bend: 0.38 },
      neck: { rx: [-0.28, 0.3], ry: [-0.32, 0.32], rz: [-0.16, 0.16], bend: 0.42 },
      head: { rx: [-0.3, 0.35], ry: [-0.45, 0.45], rz: [-0.2, 0.2], bend: 0.52 },
      arm_L_upper: { rx: [-1.15, 0.65], ry: [-0.45, 0.45], rz: [-0.55, 0.35] },
      arm_R_upper: { rx: [-1.15, 0.65], ry: [-0.45, 0.45], rz: [-0.35, 0.55] },
      arm_L_lower: { rx: [-1.05, 0.25], ry: [-0.35, 0.35], rz: [-0.35, 0.35] },
      arm_R_lower: { rx: [-1.05, 0.25], ry: [-0.35, 0.35], rz: [-0.35, 0.35] },
      leg_L_upper: { rx: [-0.52, 0.45], ry: [-0.2, 0.2], rz: [-0.18, 0.18] },
      leg_R_upper: { rx: [-0.52, 0.45], ry: [-0.2, 0.2], rz: [-0.18, 0.18] },
      leg_L_lower: { rx: [-0.15, 0.65], ry: [-0.15, 0.15], rz: [-0.12, 0.12] },
      leg_R_lower: { rx: [-0.15, 0.65], ry: [-0.15, 0.15], rz: [-0.12, 0.12] },
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PELVIS (1 drawCall: scale)
  part('pelvis', 'root', [0, 32, -2], [-17, 23, -15], [17, 40, 11], ({ ellipsoid, sweep, box }) => {
    ellipsoid(0, 32, -1, 13.5, 7.6, 10.2, hideShade, 'scale');
    // Armored overlapping kraken chitin loin-skirt front & back
    for (const zOff of [7, -9]) {
      box(-7, 25, zOff - 1, 7, 33, zOff + 1, (x, y, z) => (
        Math.abs(x) % 4 === 0 ? hideDeep(x, y, z) : hideMid(x, y, z)
      ), 'scale');
    }
    // Muscular webbed caudal vestige tail fin trailing behind pelvis
    sweep(
      [
        [0, 31, -8, 4.5, 3.6, 4.2],
        [0, 27, -12, 3.2, 2.8, 3.0],
        [0, 25, -14, 1.8, 2.4, 1.8],
      ],
      hideDeep,
      'scale'
    );
  }, 'scale');

  // 2. TORSO (3 drawCalls: scale + ashlar barnacles + glaze coral horns!)
  part('torso', 'pelvis', [0, 38, -2], [-25, 35, -23], [25, 88, 17], ({ ellipsoid, sweep, point, box }) => {
    // Tapered muscular waist rising to massive hunched gorilla-like shoulders
    sweep(
      [
        [0, 39, -1, 12.2, 6.2, 9.4],
        [0, 48, 2, 15.2, 8.2, 11.4],
        [0, 58, 3, 19.6, 9.8, 13.0],
        [0, 64, -3, 16.5, 8.5, 12.2],
      ],
      hideShade,
      'scale'
    );
    // Pronounced pale sea-foam pectoral & abdominal gill-rib plates
    for (const s of [-1, 1]) {
      ellipsoid(s * 7.8, 56, 10.5, 7.2, 5.2, 4.6, bellyFoam, 'scale');
    }
    for (let y = 41; y <= 50; y += 3) {
      box(-6, y, 10, 6, y + 1, 12, (x, py, z) => (
        Math.abs(x) <= 1 ? hideDeep(x, py, z) : bellyFoam(x, py, z)
      ), 'scale');
    }
    // Bulging dorsal hump & sweeping spinal armor flowing organically into lower back
    ellipsoid(0, 62, -7.5, 14.5, 10.2, 10.6, hideDeep, 'scale');
    ellipsoid(0, 51, -8.0, 12.2, 8.8, 9.2, hideDeep, 'scale');
    for (const sc of [[0, 69, -9, 3.2], [0, 62, -14.5, 2.9], [0, 53, -15, 2.6], [0, 44, -12, 2.2]]) {
      ellipsoid(sc[0], sc[1], sc[2], sc[3] * 0.85, sc[3], sc[3] * 1.15, hideTealLight, 'scale');
    }

    // Thick crusted chalk-white barnacle colonies across shoulders & dorsal hump (`ashlar`)
    stampBarnacleCluster(ellipsoid, point, -13, 66, -1, 3.8, -0.5, 0.85, 0.1);
    stampBarnacleCluster(ellipsoid, point, -17, 62, -6, 3.1, -0.8, 0.6, -0.3);
    stampBarnacleCluster(ellipsoid, point, 14, 67, -2, 3.4, 0.6, 0.8, 0.1);
    stampBarnacleCluster(ellipsoid, point, 9, 64, -12, 3.3, 0.3, 0.6, -0.8);
    stampBarnacleCluster(ellipsoid, point, -6, 56, -15.5, 3.1, -0.2, 0.2, -0.95);
    stampBarnacleCluster(ellipsoid, point, 11, 51, -13, 2.7, 0.5, 0.1, -0.85);
    stampBarnacleCluster(ellipsoid, point, -11, 47, -11, 2.5, -0.5, -0.1, -0.85);
    stampBarnacleCluster(ellipsoid, point, 10, 52, 11, 2.4, 0.5, 0.1, 0.85);
    stampBarnacleCluster(ellipsoid, point, -11, 61, 8, 2.5, -0.6, 0.3, 0.75);

    // Branching crimson-orange calcified reef coral antlers bursting from hump (`glaze`, peaks y = 88 -> 2.20m!)
    const coralBranches = [
      // Towering left dorsal staghorn cluster
      { pts: [[-8, 67, -7, 2.6], [-12, 74, -9, 2.1], [-16, 82, -11, 1.5], [-19, 87, -11, 1.1]], y0: 67, y1: 87 },
      { pts: [[-12, 74, -9, 1.9], [-9, 81, -7, 1.4], [-8, 86, -6, 1.0]], y0: 74, y1: 86 },
      { pts: [[-14, 78, -10, 1.6], [-18, 80, -6, 1.2]], y0: 77, y1: 81 },
      // Central tall jagged reef crown spire
      { pts: [[-1, 69, -9, 2.8], [-2, 77, -11, 2.1], [-1, 84, -12, 1.5], [-2, 88, -12, 1.05]], y0: 69, y1: 88 },
      { pts: [[-1, 77, -11, 1.8], [4, 83, -10, 1.3], [6, 86, -9, 1.0]], y0: 76, y1: 86 },
      // Asymmetric shorter right shoulder coral fan
      { pts: [[10, 66, -6, 2.4], [15, 73, -8, 1.9], [20, 79, -9, 1.3], [23, 83, -8, 1.0]], y0: 66, y1: 83 },
      { pts: [[15, 73, -8, 1.6], [13, 79, -4, 1.2]], y0: 72, y1: 80 },
      // Front-shoulder coral rim spur
      { pts: [[-16, 63, 2, 1.9], [-21, 68, 4, 1.3]], y0: 63, y1: 69 },
    ];
    for (const br of coralBranches) {
      sweep(br.pts, (_x, y) => coralShade(y, br.y0, br.y1)(_x, y, 0), 'glaze');
    }
  }, 'scale');

  // 3. NECK (1 drawCall: scale)
  part('neck', 'torso', [0, 63, 5], [-10, 57, -2], [10, 71, 14], ({ sweep, box }) => {
    sweep(
      [
        [0, 61, 3, 8.8, 5.2, 7.6],
        [0, 66, 7, 7.6, 4.8, 6.8],
      ],
      hideMid,
      'scale'
    );
    // Layered gill pleats along lateral neck
    for (const s of [-1, 1]) {
      for (const y of [61, 64, 67]) {
        box(s * 6, y, 5, s * 8, y + 1, 9, hideDeep, 'scale');
      }
    }
  }, 'scale');

  // 4. HEAD (3 drawCalls: scale + ashlar barnacles/beak + emissive_rune eyes/lures)
  part('head', 'neck', [0, 66, 9], [-12, 49, 4], [12, 81, 25], ({ ellipsoid, sweep, box, point }) => {
    // Broad bulbous cephalopod-brute cranium pushed menacingly forward
    ellipsoid(0, 69, 13, 8.8, 8.2, 8.4, (x, y, z) => (
      y >= 73 ? hideDeep(x, y, z) : hideMid(x, y, z)
    ), 'scale');
    // Flared abyssal mantle crest sweeping back over crown
    sweep(
      [
        [0, 73, 11, 7.8, 4.8, 6.2],
        [0, 77, 7, 6.2, 4.2, 4.8],
        [0, 79, 5, 3.8, 2.8, 3.2],
      ],
      hideDeep,
      'scale'
    );
    // Heavy furrowed brow shelves shielding glowing eyes
    for (const s of [-1, 1]) {
      box(s * 2, 71, 18, s * 7, 73, 21, hideDeep, 'scale');
      // Four coiling beard tentacles cascading down from jaw around beak
      const inner = s * 2.2;
      const outer = s * 5.8;
      sweep(
        [
          [inner, 62, 18, 2.1, 2.0, 2.1],
          [inner + s * 1.4, 57, 20, 1.8, 1.8, 1.8],
          [inner + s * 0.4, 52, 22, 1.4, 1.4, 1.4],
          [inner - s * 0.6, 50, 20, 1.1, 1.1, 1.1],
        ],
        tentacleUnder,
        'scale'
      );
      sweep(
        [
          [outer, 63, 16, 1.9, 1.9, 1.9],
          [outer + s * 2.2, 58, 17, 1.6, 1.6, 1.6],
          [outer + s * 3.0, 54, 15, 1.2, 1.2, 1.2],
        ],
        tentacleDark,
        'scale'
      );
    }

    // Crusted barnacle brow crown & hooked ivory squid beak (`ashlar`)
    stampBarnacleCluster(ellipsoid, point, -4, 77, 11, 2.4, -0.3, 0.9, 0.2);
    stampBarnacleCluster(ellipsoid, point, 5, 76, 9, 2.2, 0.4, 0.9, -0.1);
    sweep(
      [
        [0, 65, 19, 2.5, 2.2, 2.0],
        [0, 62, 22, 1.8, 1.8, 1.6],
        [0, 60, 23, 1.1, 1.4, 1.1],
      ],
      beakIvory,
      'ashlar'
    );

    // Glowing sea-green eyes (2 vox deep in Z so LOD1 retains luminous symmetry!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -6 : 3;
      const ex1 = s < 0 ? -3 : 6;
      box(ex0, 68.5, 20, ex1, 70, 21.5, eyeGlowSeaGreen, 'eye_luminous');
      // Subtle bioluminescent side-temple lure spots
      point(s * 8, 70, 14, bioSeaGreen, 'emissive_rune');
      point(s * 8, 71, 14, bioSeaGreen, 'emissive_rune');
    }
    // Crown center abyssal lure dot
    box(-1, 75, 17, 1, 76, 18, bioSeaGreen, 'emissive_rune');
  }, 'scale');

  // 5. MASSIVE ARMS -> COILED SUCKER-LINED TENTACLE FOREARMS
  // upper: 1 drawCall (scale), lower: 2 drawCalls (scale + glaze pale suction cups)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const isRight = side === 'R';
    const shPivot = [s * 18, 57, 2];
    const uLo = s < 0 ? [-32, 34, -8] : [13, 34, -8];
    const uHi = s < 0 ? [-13, 66, 12] : [32, 66, 12];

    part(`arm_${side}_upper`, 'torso', shPivot, uLo, uHi, ({ ellipsoid, sweep }) => {
      ellipsoid(s * 20, 58, 2, 7.6, 7.2, 7.2, hideDeep, 'scale');
      sweep(
        [
          [s * 19, 57, 2, 6.2, 5.8, 6.0],
          [s * 24, 48, 3, 5.6, 5.4, 5.6],
          [s * 26, 38, 6, 5.4, 5.2, 5.4],
        ],
        hideMid,
        'scale'
      );
      // Dorsal ridge spikes down shoulder
      for (const dy of [54, 48, 42]) {
        ellipsoid(s * 26, dy, 0, 2.2, 2.2, 2.8, hideDeep, 'scale');
      }
    }, 'scale');

    const elPivot = [s * 26, 38, 6];
    const lLo = s < 0 ? [-42, 12, 0] : [16, 12, 0];
    const lHi = s < 0 ? [-16, 44, 28] : [42, 44, 28];

    part(`arm_${side}_lower`, `arm_${side}_upper`, elPivot, lLo, lHi, ({ sweep, ellipsoid }) => {
      // Sweeping S-curved abyssal tentacle arm flaring outward so coil & suckers pop from FRONT + 3/4!
      const zReach = isRight ? 23 : 20;
      const tipY = isRight ? 18 : 23;
      const nodes = [
        [s * 26, 39, 6, 5.2, 5.0, 5.2],
        [s * 31, 32, 10, 4.7, 4.5, 4.7],
        [s * 34, 23, 15, 4.2, 3.9, 4.2],
        [s * 31, tipY, zReach, 3.3, 3.2, 3.3],
        [s * 25, tipY + 3, zReach - 1, 2.3, 2.3, 2.3],
        [s * 22, tipY + 7, zReach - 4, 1.5, 1.5, 1.5],
      ];
      sweep(nodes, (x, y, z) => (
        z >= 13 && Math.abs(x) < 33 ? tentacleUnder(x, y, z) : (y <= 26 ? tentacleDark(x, y, z) : hideMid(x, y, z))
      ), 'scale');

      // Bold row of pearlescent glossy suction cups lining the inner/front tentacle curl (`glaze`)
      const cups = [
        [s * 27.5, 34, 11.2, 1.85],
        [s * 30.0, 28, 14.8, 1.75],
        [s * 30.5, 22, 18.8, 1.65],
        [s * 27.5, tipY + 1, zReach + 1.4, 1.45],
        [s * 24.0, tipY + 4.0, zReach - 0.5, 1.3],
        [s * 22.0, tipY + 7.0, zReach - 2.6, 1.05],
      ];
      for (const [cx, cy, cz, cr] of cups) {
        ellipsoid(cx, cy, cz, cr, cr, cr, suckerPearl, 'glaze');
      }
      // Secondary outer tendril wrap curling off mid-forearm
      sweep(
        [
          [s * 32, 28, 12, 2.4, 2.2, 2.4],
          [s * 37.5, 24, 13, 1.9, 1.9, 1.9],
          [s * 39.5, 20, 17, 1.3, 1.3, 1.3],
        ],
        tentacleDark,
        'scale'
      );
    }, 'scale');
  }

  // 6. PILLAR-THICK AMPHIBIOUS LEGS & SPLAYED WEBBED FEET (4 x 1 = 4 drawCalls, exact y = 0..2!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const hip = [s * 9.5, 28, -2];
    const uLo = s < 0 ? [-18, 14, -10] : [2, 14, -10];
    const uHi = s < 0 ? [-2, 34, 9] : [18, 34, 9];

    part(`leg_${side}_upper`, 'pelvis', hip, uLo, uHi, ({ sweep, ellipsoid }) => {
      sweep(
        [
          [s * 9.5, 30, -2, 6.2, 5.4, 6.2],
          [s * 10.5, 22, 0, 5.4, 5.0, 5.6],
          [s * 11.0, 15, 2, 4.8, 4.6, 5.0],
        ],
        hideMid,
        'scale'
      );
      ellipsoid(s * 11, 17, 5.2, 3.6, 3.2, 2.6, hideDeep, 'scale');
    }, 'scale');

    const knee = [s * 11, 16, 1];
    const lLo = s < 0 ? [-20, 0, -9] : [3, 0, -9];
    const lHi = s < 0 ? [-3, 19, 15] : [20, 19, 15];

    part(`leg_${side}_lower`, `leg_${side}_upper`, knee, lLo, lHi, ({ sweep, box }) => {
      sweep(
        [
          [s * 11, 17, 1, 4.6, 4.2, 4.8],
          [s * 11.5, 10, -2, 4.0, 4.2, 4.4],
          [s * 11.5, 4, 0, 4.4, 3.4, 5.0],
        ],
        hideDeep,
        'scale'
      );
      // Heavy splayed amphibious webbed foot pad (solid 2-3 vox thick at y = 0..2 for LOD0 & LOD1 exact grounding!)
      const fx0 = s < 0 ? -17 : 5;
      const fx1 = s < 0 ? -5 : 17;
      box(fx0, 0, -6, fx1, 2, 8, hideDeep, 'scale');
      // Three broad webbed amphibious toes extending forward
      const toes = s < 0 ? [-17, -12, -7] : [5, 10, 15];
      for (const tx of toes) {
        box(tx - 1, 0, 6, tx + 1, 2, 13, hideTealLight, 'scale');
      }
      // Webbing membrane connecting toes at y = 0..1
      box(fx0 + 1, 0, 6, fx1 - 1, 1, 10, tentacleUnder, 'scale');
      // Heel spur pad
      box(fx0 + 2, 0, -8, fx1 - 2, 2, -5, hideDeep, 'scale');
    }, 'scale');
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
      level: 6,
      maxHp: 112,
      ac: 15,
      speed: 7.0,
      abilities: { STR: 18, DEX: 11, CON: 17, INT: 6, WIS: 10, CHA: 6 },
      actions: ['tentacle_slam', 'reef_coral_gore', 'abyssal_constriction'],
      xpReward: 780,
    },
    buildRigFn() {
      return buildReefKrakenspawnBruteVisual();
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
  subBiomes: Object.freeze([BIOME_ID, 'coastal_harbor']),
  tier: 2,
  isApexBoss: false,
  tags: Object.freeze(['fauna', 'creature', 'coastal', 'monster', 'krakenspawn', 'amphibious', BIOME_ID]),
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
    declaredPrimitives: 12,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['scale', 'ashlar', 'glaze', 'emissive_rune', 'eye_luminous']),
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
    elevationDeg: 22,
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
      stature: 2.225,
      width: 2.025,
      bodyLength: 1.125,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Low',
    tier: 2,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildReefKrakenspawnBruteVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
