/**
 * @file src/content/packs/fauna/wildland_raider_specialists/cfam_goblin_bombardier_sapper.js
 * T2/T3 Monster Camp Tactical Specialist (`FireBomber`) for `goblin_watchtower_camp`:
 *   Goblin Bombardier Sapper (~1.25m tall).
 *
 * Sculptural anatomy (0.016m voxel pitch, 12-bone humanoid rig, drawCalls === 18):
 * - Wiry hunched green-skinned goblin demolitions fanatic with wide swept pointed ears,
 *   hooked nose, jagged grinning tusks, and manic amber glare.
 * - Oversized riveted brass blast-goggles (`brass`) with glowing amber blast-lenses (`emissive_rune`).
 * - Dark oil-stained leather sapper jerkin and crossed diagonal fuse-bandolier (`fur`)
 *   loaded with cylindrical blasting charges and strapped tightly around his shoulders.
 * - Bulging vertical-stave oak powder-keg backpack (`timber`) bound with three heavy
 *   riveted iron hoops (`iron`) and topped with a coiled sizzling spark-fuse (`emissive_rune`).
 * - Patched ragged loin kilt (`fabric`) with stitched pockets, soot-black leather mitts (`fur`),
 *   and an iron-banded round hand-bomb with lit blazing fuse (`iron` + `emissive_rune`) in right hand.
 * - Thick flat-soled patched sapper boots grounded cleanly at `y = 0` at LOD0 and LOD1.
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

export const ASSET_ID = 'cfam_goblin_bombardier_sapper';
export const CAMP_ROLE = 'FireBomber';
export const CAMP_ROLE_ID = 'fire_bomber';
export const BIOME_ID = 'whispering_forest';
const ASSET_NAME_ZH = '哥布林爆破工兵';
const ASSET_NAME_EN = 'Goblin Bombardier Sapper';
const ASSET_LORE_ZH =
  '盘踞于哥布林瞭望营地的狂热爆破手，瘦削绿皮脊背背负铁箍鼓肚火药桶，引信火星在脑后嘶鸣爆裂。硕大黄铜铆钉防爆护目镜后双瞳闪烁火光，斜挎装满火药筒的皮质弹带，右手紧攥点燃引信的铸铁圆弹。';

const VOXEL_SIZE_METERS = 0.016;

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
  'eye_luminous',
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

      const clear = (x0, y0, z0, x1, y1, z1) => {
        const ax0 = Math.max(lo[0], Math.round(Math.min(x0, x1)));
        const ax1 = Math.min(hi[0], Math.round(Math.max(x0, x1)));
        const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
        const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
        const az0 = Math.max(lo[2], Math.round(Math.min(z0, z1)));
        const az1 = Math.min(hi[2], Math.round(Math.max(z0, z1)));
        g.clearBox(ax0 - ox, ay0 - oy, az0 - oz, ax1 - ox, ay1 - oy, az1 - oz);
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

      drawFn({ g, point, box, clear, ellipsoid, sweep });
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  };
}

// Wiry moss-green goblin skin, oil-dark leather, bulging oak keg, riveted brass goggles & fiery spark fuse
const skinMid = paint('plaster', 0x567d35, { variance: 0.08 });
const skinHi = paint('plaster', 0x709c44, { variance: 0.07 });
const skinDark = paint('plaster', 0x3b5723, { variance: 0.07 });
const earInner = paint('plaster', 0x8d8f52, { variance: 0.06 });
const mouthDark = paint('plaster', 0x261d19, { variance: 0.04 });
const toothIvory = paint('plaster', 0xdcd2b4, { variance: 0.04 });
const leatherDark = paint('fur', 0x2e2119, { variance: 0.08 });
const leatherMid = paint('fur', 0x4d3423, { variance: 0.08 });
const leatherStrap = paint('fur', 0x6b472b, { variance: 0.07 });
const fuseCord = paint('fur', 0xc9b283, { variance: 0.06 });
const fuseRed = paint('fur', 0x9c2b22, { variance: 0.06 });
const ragBase = paint('plaster', 0x5a4c3a, { variance: 0.09 });
const ragPatchRust = paint('plaster', 0x823728, { variance: 0.08 });
const ragPatchOlive = paint('plaster', 0x475234, { variance: 0.08 });
const ragDark = paint('plaster', 0x30271e, { variance: 0.07 });
const kegOak = paint('timber', 0x6b4528, { variance: 0.08 });
const kegDark = paint('timber', 0x422916, { variance: 0.08 });
const kegChar = paint('timber', 0x291c14, { variance: 0.07 });
const ironDark = paint('metal', 0x2c3035, { variance: 0.07 });
const ironMid = paint('metal', 0x474e54, { variance: 0.08 });
const ironRivet = paint('metal', 0x767f87, { variance: 0.06 });
const brassMid = paint('metal', 0xb88934, { variance: 0.08 });
const brassHi = paint('metal', 0xdec064, { variance: 0.06 });
const brassDark = paint('metal', 0x78551a, { variance: 0.07 });

function goblinSkin(x, y, z) {
  if (z >= 4 && y >= 50 && Math.abs(x) <= 5) return skinHi(x, y, z);
  const w = Math.sin(x * 0.55 + y * 0.45);
  if (w < -0.55) return skinDark(x, y, z);
  if (w > 0.6) return skinHi(x, y, z);
  return skinMid(x, y, z);
}

function patchedRag(x, y, z) {
  const sector = Math.floor((x + 14) / 6) * 3 + Math.floor((y - 16) / 5);
  if (y <= 21) return ragDark(x, y, z);
  if (sector % 5 === 0) return ragPatchRust(x, y, z);
  if (sector % 4 === 1) return ragPatchOlive(x, y, z);
  if (z >= 6 && Math.abs(x) <= 2) return ragDark(x, y, z);
  return ragBase(x, y, z);
}

function kegStave(x, y, z) {
  // Authentic vertical barrel staves around keg center (0, 48, -12)
  const ang = Math.atan2(x, z + 12);
  const stave = Math.abs(Math.sin(ang * 7.5));
  if (y >= 58 || y <= 38) return kegChar(x, y, z);
  if (stave < 0.22) return kegDark(x, y, z);
  return Math.sin(y * 0.35 + x * 0.2) > 0.45 ? kegDark(x, y, z) : kegOak(x, y, z);
}

function goggleLens(x, y) {
  const ax = Math.abs(x);
  if (y === 59 && (ax === 3 || ax === 5)) return 0xfff0a8;
  if (y >= 57 && y <= 59 && ax >= 2 && ax <= 5) return 0xffb32c;
  return 0xd66d11;
}

function sparkBurst(x, y, z) {
  const dy = y - 72.5;
  const d = Math.hypot(x - 5.2, dy * 0.72, z + 15.2);
  if (d <= 1.2 && dy >= -1.0 && dy <= 1.2) return 0xfff8c7;
  if (d <= 2.3 || (dy >= 2.0 && Math.abs(x - 5.5) <= 1.0)) return 0xffb82e;
  return 0xe64f12;
}

function bombSpark(x, y, z) {
  const d = Math.hypot(x - 16, y - 35.5, z - 15.5);
  if (d <= 1.2) return 0xfff6bd;
  return d <= 2.1 ? 0xffae26 : 0xe34a10;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'goblinoid',
  archetype: 'biped',
  intelligenceTier: 'Cunning',
  dignityTier: 'Specialist',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.85,
  moodTint: Object.freeze([1.0, 0.72, 0.22]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.096, 0.08, 0.144]),
      max: Object.freeze([-0.032, 0.144, 0.208]),
    }),
    center: Object.freeze([-0.064, 0.112, 0.176]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffb32c',
    eyelidHex: '#3b5723',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.032, 0.08, 0.144]),
      max: Object.freeze([0.096, 0.144, 0.208]),
    }),
    center: Object.freeze([0.064, 0.112, 0.176]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffb32c',
    eyelidHex: '#3b5723',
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
      eyeHeightV: 3,
      lashHex: '#2e2119',
      eyelidHex: '#3b5723',
    },
    mouth: {
      bone: 'head',
      lipHex: '#3b5723',
      backingHex: '#261d19',
    },
    overlays: {
      eyeGlow01: 0.85,
      eyeGlowHex: '#ffb32c',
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
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'Cunning',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['flee_panic', 'taunt_dance']),
  idle: 'guard',
  strideHz: 1.45,
  sway: 0.095,
  lateral: 0.048,
  counter: 0.18,
  crestLag: 0.22,
  breathHz: 0.52,
  breath: 0.014,
  curiosity: 0.34,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.38,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({ id: 'L', chain: Object.freeze(['leg_L_upper', 'leg_L_lower']), at: Object.freeze([-0.02, -0.32, 0.04]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'R', chain: Object.freeze(['leg_R_upper', 'leg_R_lower']), at: Object.freeze([0.02, -0.32, 0.04]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.04, 0.16]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.2, -0.32]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.04, -0.08]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'goblin_watchtower_sapper',
    look: Object.freeze({ familyId: 'goblin_bombardier_sapper', rank: 'specialist', role: 'fire_bomber', form: 'powder_keg_sapper', regional: BIOME_ID }),
    structuralSummary: 'Wiry green-skinned goblin sapper with oversized riveted brass blast-goggles, leather fuse-bandolier, iron-banded powder-keg backpack with glowing spark-fuse, patched rag kilt, and lit cast-iron bomb.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.32, y: 0, z: -0.35 }),
  max: Object.freeze({ x: 0.32, y: 1.25, z: 0.35 }),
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
    tag: 'camp_specialist_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_bomb_r', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.02, y: -0.14, z: 0.18 }) }),
  Object.freeze({ id: 'socket_keg_fuse', bone: 'torso', offset: Object.freeze({ x: 0.08, y: 0.62, z: -0.24 }) }),
  Object.freeze({ id: 'socket_goggles', bone: 'head', offset: Object.freeze({ x: 0, y: 0.12, z: 0.16 }) }),
]);

// drawCalls exact: pelvis(1: fabric) + torso(4: fur,timber,iron,emissive_rune) +
// neck(1: skin_living) + head(3: skin_living,brass,emissive_rune) +
// arm_L_upper(1: skin_living) + arm_R_upper(1: skin_living) +
// arm_L_lower(1: fur) + arm_R_lower(2: iron,emissive_rune) +
// leg_L_upper(1: skin_living) + leg_R_upper(1: skin_living) +
// leg_L_lower(1: fur) + leg_R_lower(1: fur) = 18 <= 18
export function buildGoblinBombardierSapperVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.24, 0.34], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.42 },
      neck: { rx: [-0.32, 0.36], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.5 },
      head: { rx: [-0.36, 0.38], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.58 },
      arm_L_upper: { rx: [-1.15, 0.6], ry: [-0.4, 0.4], rz: [-0.52, 0.32] },
      arm_R_upper: { rx: [-1.35, 0.6], ry: [-0.42, 0.42], rz: [-0.32, 0.52] },
      arm_L_lower: { rx: [-1.05, 0.2], ry: [-0.35, 0.35], rz: [-0.3, 0.3] },
      arm_R_lower: { rx: [-1.15, 0.25], ry: [-0.35, 0.35], rz: [-0.3, 0.3] },
      leg_L_upper: { rx: [-0.58, 0.48], ry: [-0.22, 0.22], rz: [-0.18, 0.18] },
      leg_R_upper: { rx: [-0.58, 0.48], ry: [-0.22, 0.22], rz: [-0.18, 0.18] },
      leg_L_lower: { rx: [-0.16, 0.72], ry: [-0.14, 0.14], rz: [-0.12, 0.12] },
      leg_R_lower: { rx: [-0.16, 0.72], ry: [-0.14, 0.14], rz: [-0.12, 0.12] },
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PELVIS (1 drawCall: fabric patched ragged kilt)
  part('pelvis', 'root', [0, 29, 0], [-14, 15, -10], [14, 34, 10], ({ ellipsoid, box, clear }) => {
    ellipsoid(0, 29, 0, 9.5, 4.8, 7.2, ragBase, 'fabric');
    for (let y = 18; y <= 31; y += 1) {
      const flare = (31 - y) * 0.22;
      const hw = Math.round(9.4 + flare);
      const rz = Math.round(-7.2 - flare * 0.45);
      const fz = Math.round(6.6 + flare * 0.35);
      box(-hw, y, rz, hw, y, fz, patchedRag, 'fabric');
    }
    // Hollow core beneath kilt for distinct ragged skirt silhouette
    clear(-6, 17, -4, 6, 23, 4);
    // Asymmetric tattered notches around bottom hem
    clear(-5, 17, 6, -2, 20, 10);
    clear(3, 17, 6, 6, 19, 10);
    clear(-9, 17, -10, -5, 21, -7);
    clear(4, 17, -10, 8, 20, -7);
    clear(-13, 17, -3, -10, 20, 2);
    // Bulging sewn side rag flap pouch on right hip
    box(8, 22, -2, 12, 29, 4, ragPatchRust, 'fabric');
  }, 'fabric');

  // 2. TORSO (4 drawCalls: fur leather jerkin & fuse-bandolier, timber powder-keg, iron hoops, emissive_rune spark-fuse)
  part('torso', 'pelvis', [0, 32, 0], [-14, 29, -24], [14, 78, 12], ({ ellipsoid, box, sweep }) => {
    // Hunched wiry sapper leather jerkin + heavy waist belt
    ellipsoid(0, 41, 1, 9.6, 8.8, 6.8, leatherMid, 'fur');
    ellipsoid(0, 33, 0.5, 10.2, 3.6, 7.6, leatherDark, 'fur');
    // Broad waist satchel pouches tucked onto front belt
    box(-8, 31, 5, -3, 37, 9.5, leatherStrap, 'fur');
    box(3, 31, 5, 8, 37, 9.5, leatherStrap, 'fur');

    // Heavy crossed diagonal leather fuse-bandolier straps (`fur`) + red-wax blasting tubes
    sweep(
      [
        [-9, 47, 1, 2.2, 2.2, 2.4],
        [-5, 44, 6.8, 2.1, 2.2, 2.1],
        [0, 39, 8.2, 2.2, 2.1, 2.0],
        [6, 35, 6.8, 2.1, 2.2, 2.1],
        [9.5, 34, 0, 2.0, 2.0, 2.2],
      ],
      leatherStrap,
      'fur'
    );
    sweep(
      [
        [9, 47, 1, 2.2, 2.2, 2.4],
        [5, 44, 6.8, 2.1, 2.2, 2.1],
        [0, 40, 7.6, 2.0, 2.0, 2.0],
        [-6, 35, 6.8, 2.1, 2.2, 2.1],
        [-9.5, 34, 0, 2.0, 2.0, 2.2],
      ],
      leatherDark,
      'fur'
    );
    // Cylindrical wax-dipped fuse charges strapped diagonally on chest
    for (const [tx, ty, tz] of [[-5, 45, 8.5], [-1.5, 42, 9.4], [2.5, 39, 9.0], [5.5, 45, 8.5]]) {
      box(tx - 1, ty - 2, tz - 1, tx + 1, ty + 2, tz + 1, fuseRed, 'fur');
      box(tx, ty + 2, tz, tx, ty + 3.5, tz, fuseCord, 'fur');
    }
    // Keg harness shoulder straps wrapping back to barrel
    sweep([[-7, 48, 2, 2.0, 2.0, 2.0], [-7.5, 50, -6, 2.0, 2.0, 2.0], [-7.5, 44, -10, 2.0, 2.0, 2.0]], leatherStrap, 'fur');
    sweep([[7, 48, 2, 2.0, 2.0, 2.0], [7.5, 50, -6, 2.0, 2.0, 2.0], [7.5, 44, -10, 2.0, 2.0, 2.0]], leatherStrap, 'fur');

    // Bulging vertical-stave oak POWDER-KEG backpack (`timber`) centered behind shoulders
    ellipsoid(0, 48, -12.5, 10.6, 12.2, 9.6, kegStave, 'timber');
    // Flattened solid barrel heads (top & bottom rims with plank cross-brace)
    box(-7.5, 58, -19.5, 7.5, 60.5, -5.5, (x, y, z) => (
      Math.abs(x) <= 1 || Math.abs(z + 12.5) <= 1 ? kegChar(x, y, z) : kegDark(x, y, z)
    ), 'timber');
    box(-7.5, 35.5, -19.5, 7.5, 38, -5.5, kegChar, 'timber');
    // Solid wooden dorsal mounting brace locking keg directly into torso back
    box(-7, 36, -6, 7, 50, -1, kegDark, 'timber');

    // Three sleek continuous riveted IRON barrel hoops encircling the powder-keg (`iron`)
    for (const [hy, radX, radZ] of [[40, 10.0, 9.0], [48, 11.0, 9.8], [56, 10.0, 9.0]]) {
      for (let z = -23; z <= -2; z += 1) {
        for (let x = -12; x <= 12; x += 1) {
          const d = Math.hypot(x / radX, (z + 12.5) / radZ);
          if (d >= 0.9 && d <= 1.07) {
            const ang = Math.atan2(x, z + 12.5);
            const isRivet = Math.abs(Math.sin(ang * 4)) > 0.96;
            box(x, hy - 1, z, x, hy + 1, z, isRivet ? ironRivet : ironDark, 'iron');
          }
        }
      }
    }
    // Iron front chest buckle & bung collar on top of keg
    box(-2, 37, 8, 2, 41, 10.5, ironMid, 'iron');
    box(-2.5, 59.5, -15, 2.5, 62.5, -10, ironMid, 'iron');

    // Sizzling curved spark-fuse rising from keg bung into asymmetric roaring spark plume (`emissive_rune`, peaks y=78 -> 1.248m!)
    sweep(
      [
        [0, 61.5, -12.5, 1.7, 1.7, 1.7],
        [2, 65.5, -14.5, 1.5, 1.5, 1.5],
        [4.2, 69, -15.5, 1.5, 1.5, 1.5],
        [5.2, 72.5, -15.2, 2.1, 2.5, 2.1],
      ],
      sparkBurst,
      'emissive_rune'
    );
    // Asymmetric flame tongues & sputtering crackling spark crown (no boxy bullseye!)
    box(3.5, 72, -16.5, 7, 74.5, -13.5, sparkBurst, 'emissive_rune');
    box(4.5, 74.5, -16, 6.2, 77.5, -14, sparkBurst, 'emissive_rune');
    box(6.5, 71, -15, 8.2, 73, -13.5, 0xff9a1f, 'emissive_rune');
    box(2.0, 73, -16.5, 3.6, 75, -15, 0xffe46b, 'emissive_rune');
  }, 'fur');

  // 3. NECK (1 drawCall: skin_living)
  part('neck', 'torso', [0, 47, 2], [-5, 45, -3], [5, 53, 7], ({ sweep }) => {
    sweep(
      [
        [0, 46, 1.5, 3.6, 2.6, 3.6],
        [0, 52, 3.5, 3.4, 2.6, 3.4],
      ],
      goblinSkin,
      'skin_living'
    );
  }, 'skin_living');

  // 4. HEAD (3 drawCalls: skin_living goblin head/ears/nose, brass oversized riveted goggles, emissive_rune lenses)
  part('head', 'neck', [0, 51, 4], [-18, 49, -6], [18, 68, 16], ({ ellipsoid, box, sweep, clear }) => {
    // Broad cheeky goblin cranium pitched slightly forward
    ellipsoid(0, 58, 4, 7.6, 7.2, 7.2, goblinSkin, 'skin_living');
    // Prominent pointed goblin snout/hooked nose
    sweep(
      [
        [0, 57, 9, 2.6, 2.4, 2.6],
        [0, 54.5, 13.5, 1.8, 1.6, 2.0],
        [0, 52.5, 15.2, 1.2, 1.2, 1.2],
      ],
      skinHi,
      'skin_living'
    );
    // Wide grinning jaw + toothy sneer cavity
    ellipsoid(0, 52.5, 6.2, 6.2, 3.0, 5.2, goblinSkin, 'skin_living');
    clear(-4, 52, 10, 4, 53.5, 12.2);
    box(-4, 52, 9.2, 4, 53.2, 10.2, mouthDark, 'skin_living');
    // Lower protruding ivory fangs painted crisply on grin
    box(-4, 52.5, 10.5, -3, 54.2, 11.4, toothIvory, 'skin_living');
    box(3, 52.5, 10.5, 4, 54.2, 11.4, toothIvory, 'skin_living');
    box(-1, 52.2, 10.6, 1, 53.2, 11.2, toothIvory, 'skin_living');

    // Iconic wide swept-back pointed goblin ears spanning x = -17..+17 (thick 2+ vox for LOD1!)
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 7, 58, 3, 2.2, 2.4, 2.4],
          [s * 12, 60.5, 0.5, 2.0, 2.0, 2.0],
          [s * 16.5, 62.5, -2.5, 1.3, 1.4, 1.4],
        ],
        (x, y, z) => (z >= 0 && Math.abs(x) <= 13 ? earInner(x, y, z) : goblinSkin(x, y, z)),
        'skin_living'
      );
    }

    // Thick wrap-around leather-and-BRASS goggle head strap (`brass`)
    for (let a = 0; a < 36; a += 1) {
      const th = (a / 36) * Math.PI * 2;
      const gx = Math.round(Math.cos(th) * 8.1);
      const gz = Math.round(4 + Math.sin(th) * 7.8);
      if (gz <= 7) {
        box(gx - 1, 57, gz - 1, gx + 1, 60.5, gz + 1, a % 4 === 0 ? brassHi : brassDark, 'brass');
      }
    }
    // OVERSIZED riveted brass double blast-goggles dominating front face (`brass`)
    for (const s of [-1, 1]) {
      const cx = s * 3.8;
      // Heavy protruding brass goggle cylinder bezel
      ellipsoid(cx, 58.6, 10.6, 4.3, 4.3, 2.8, (x, y, z) => (
        z >= 12 ? brassHi(x, y, z) : (Math.abs(y - 58.6) >= 3.2 ? brassDark(x, y, z) : brassMid(x, y, z))
      ), 'brass');
      // Corner brass rivets
      box(cx + s * 3, 61.5, 11.5, cx + s * 3.6, 62.2, 12.6, brassHi, 'brass');
      box(cx + s * 3, 55.2, 11.5, cx + s * 3.6, 56, 12.6, brassHi, 'brass');
      // Clear inner pocket for glowing amber lens
      clear(cx - 2.4, 56.4, 11.0, cx + 2.4, 60.8, 14.0);
    }
    // Riveted brass nose-bridge clamp joining both goggles
    box(-1.5, 57.5, 10.2, 1.5, 60.2, 12.8, brassHi, 'brass');

    // Glowing fiery amber blast-goggle lenses (`emissive_rune`, 2 vox deep for LOD1 survival!)
    for (const s of [-1, 1]) {
      const cx = s * 3.8;
      box(cx - 2.2, 56.8, 10.8, cx + 2.2, 60.4, 12.6, goggleLens, 'eye_luminous');
    }
  }, 'skin_living');

  // 5. ARMS (upper: skin_living, L lower: fur sapper glove gripping bandolier, R lower: iron bomb + emissive_rune spark!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const shPivot = [s * 9.5, 44, 1];
    const uLo = s < 0 ? [-16, 31, -4] : [8, 31, -4];
    const uHi = s < 0 ? [-8, 48, 7] : [16, 48, 7];

    part(`arm_${side}_upper`, 'torso', shPivot, uLo, uHi, ({ sweep }) => {
      sweep(
        [
          [s * 9.5, 44, 1, 3.2, 3.2, 3.2],
          [s * 12, 38, 1.8, 2.7, 2.8, 2.8],
          [s * 13, 33, 3, 2.8, 2.6, 2.8],
        ],
        goblinSkin,
        'skin_living'
      );
    }, 'skin_living');

    const elPivot = [s * 13, 33, 3];
    if (side === 'L') {
      // Left leather demolitionist gauntlet clutching spare red blasting tube
      part('arm_L_lower', 'arm_L_upper', elPivot, [-19, 19, -1], [-8, 36, 13], ({ sweep, box }) => {
        sweep(
          [
            [-13, 33, 3, 3.2, 2.8, 3.2],
            [-13.5, 27.5, 5.5, 2.8, 2.8, 2.8],
            [-13, 24, 8.5, 3.0, 2.6, 3.0],
          ],
          leatherDark,
          'fur'
        );
        // Oversized rolled leather cuff
        box(-16.5, 30, 0.5, -10, 33.5, 6, leatherStrap, 'fur');
        // Spare twine-banded blasting-stick bundle held forward-angled in fist
        sweep(
          [
            [-14, 23.5, 6.5, 2.2, 2.2, 2.2],
            [-14, 23.5, 11.5, 2.2, 2.2, 2.2],
          ],
          (x, y, z) => (z === 8 || z === 10 ? leatherDark(x, y, z) : fuseRed(x, y, z)),
          'fur'
        );
        // Protruding unlit pale hemp fuse cord tip
        box(-14.5, 23, 12.5, -13.5, 24.5, 14.2, fuseCord, 'fur');
      }, 'fur');
    } else {
      // Right armored iron-mitt hand cradling a chunky round cast-IRON bomb with blazing lit spark fuse!
      part('arm_R_lower', 'arm_R_upper', elPivot, [9, 20, -1], [22, 39, 20], ({ sweep, ellipsoid, box }) => {
        sweep(
          [
            [13, 33, 3, 3.0, 2.8, 3.0],
            [14.5, 28, 7, 2.8, 2.6, 2.8],
            [15.5, 26, 11.5, 3.0, 2.8, 3.0],
          ],
          ironDark,
          'iron'
        );
        // Chunky iron-rimmed hand-bomb sphere perched proudly atop right gauntlet
        ellipsoid(16, 27.5, 14.5, 4.4, 4.4, 4.4, (x, y, z) => (
          Math.abs(y - 27.5) <= 0.8 ? ironRivet(x, y, z) : (z >= 17 ? ironMid(x, y, z) : ironDark(x, y, z))
        ), 'iron');
        box(14.5, 31, 13, 17.5, 33, 16, ironMid, 'iron');
        // Blazing lit orange-gold fuse spark atop held iron bomb (`emissive_rune`)
        box(14.5, 33, 13.5, 17.5, 36.5, 17.5, bombSpark, 'emissive_rune');
        box(15.5, 36.5, 14.5, 16.5, 38, 16.5, bombSpark, 'emissive_rune');
      }, 'iron');
    }
  }

  // 6. LEGS (upper: wiry green goblin thighs, lower: oversized patched leather sapper boots grounded y = 0..2!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const hip = [s * 5.2, 26, 0];
    const uLo = s < 0 ? [-10, 13, -5] : [1, 13, -5];
    const uHi = s < 0 ? [-1, 30, 5] : [10, 30, 5];

    part(`leg_${side}_upper`, 'pelvis', hip, uLo, uHi, ({ sweep }) => {
      sweep(
        [
          [s * 5.2, 27, 0, 3.2, 3.4, 3.4],
          [s * 6.0, 20, 0.8, 2.8, 3.0, 3.0],
          [s * 5.8, 14, 0.8, 2.6, 2.8, 2.8],
        ],
        goblinSkin,
        'skin_living'
      );
    }, 'skin_living');

    const knee = [s * 5.8, 14, 0.5];
    const lLo = s < 0 ? [-11, 0, -5] : [1, 0, -5];
    const lHi = s < 0 ? [-1, 16, 11] : [11, 16, 11];

    part(`leg_${side}_lower`, `leg_${side}_upper`, knee, lLo, lHi, ({ sweep, box }) => {
      // Turned-down patched leather sapper boot cuff
      sweep(
        [
          [s * 5.8, 14.5, 0.5, 3.6, 2.8, 3.6],
          [s * 6.0, 10, 0, 3.2, 3.0, 3.2],
          [s * 6.0, 3.5, 1.2, 3.4, 2.8, 4.0],
        ],
        (x, y, z) => (y >= 11 ? leatherStrap(x, y, z) : leatherDark(x, y, z)),
        'fur'
      );
      // Thick flat-soled sapper boot grounded cleanly at y = 0..2 for LOD0 & LOD1!
      const bx0 = s < 0 ? -9.5 : 2.5;
      const bx1 = s < 0 ? -2.5 : 9.5;
      box(bx0, 0, -3.5, bx1, 2, 9.5, leatherDark, 'fur');
      box(bx0, 2, 4, bx1, 4.5, 9, leatherMid, 'fur');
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
      level: 4,
      maxHp: 56,
      ac: 13,
      speed: 8.5,
      abilities: { STR: 10, DEX: 16, CON: 12, INT: 13, WIS: 9, CHA: 8 },
      actions: ['powder_bomb_lob', 'satchel_charge_plant', 'panic_fuse_sprint'],
      xpReward: 420,
    },
    buildRigFn() {
      return buildGoblinBombardierSapperVisual();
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
  subBiomes: Object.freeze(['whispering_forest', 'wildflower_meadow', 'eastmere_woods', 'goblin_watchtower_camp']),
  tier: 3,
  isApexBoss: false,
  tags: Object.freeze(['fauna', 'creature', 'goblin', 'specialist', 'fire_bomber', 'sapper', 'goblin_watchtower_camp']),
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
    sharedMaterialKeys: Object.freeze(['skin_living', 'fur', 'fabric', 'timber', 'iron', 'brass', 'emissive_rune', 'eye_luminous']),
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
  campRole: CAMP_ROLE,
  campRoleId: CAMP_ROLE_ID,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'small',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.25,
      width: 0.72,
      bodyLength: 0.72,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Cunning',
    tier: 3,
    campRole: CAMP_ROLE,
    campRoleId: CAMP_ROLE_ID,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildGoblinBombardierSapperVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
