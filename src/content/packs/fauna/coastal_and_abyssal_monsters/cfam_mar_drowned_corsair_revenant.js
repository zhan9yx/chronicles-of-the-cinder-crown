/**
 * @file src/content/packs/fauna/coastal_and_abyssal_monsters/cfam_mar_drowned_corsair_revenant.js
 * Coastal tide-cave & pirate-cove undead monster for `coastal_saltmarsh_harbor`:
 *   Drowned Corsair Revenant (~1.88m tall).
 *
 * Sculptural anatomy:
 * - Sodden waterlogged skeletal Black Sail bosun rendered at 0.020m voxel pitch
 *   for razor-sharp ribcage, skull, tattered tricorne, kelp tendrils & chain links.
 * - Flared weather-beaten deep-navy coat encrusted with pale chalk barnacles (`ashlar`)
 *   and draped in hanging wet emerald sea-kelp ribbons (`foliage`).
 * - Diagonal corroded iron anchor-chain sash (`iron`) suspending a rusted fluke tag.
 * - Rakishly cocked tattered pirate tricorne crowning a bleached hollow-socket skull
 *   with blazing sea-foam spectral eyes (`emissive_rune`, 2 vox deep).
 * - Skeletal left claw forearm & rusted boarding cutlass-hook right forearm planted
 *   atop thick waterlogged buccaneer sea-boots (`minY === 0` at LOD0 and LOD1).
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

export const ASSET_ID = 'cfam_mar_drowned_corsair_revenant';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
const ASSET_NAME_ZH = '溺亡黑帆副手';
const ASSET_NAME_EN = 'Drowned Corsair Revenant';
const ASSET_LORE_ZH =
  '黑帆海盗沉船后自盐沼潮窟爬起的溺亡水手长，残破海军大衣结满藤壶并挂着湿漉翡翠海带，斜挎锈蚀铁锚锁链，破洞三角帽下惨白骷髅双目泛起幽青鬼火。';

const VOXEL_SIZE_METERS = 0.02;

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
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'fabric') => {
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

// Sodden naval greatcoat, emerald sea-kelp, salt-bleached bone, rusted iron chain & spectral teal eyes
const coatDark = paint('plaster', 0x1a2c38, { variance: 0.08 });
const coatMid = paint('plaster', 0x26434d, { variance: 0.09 });
const coatSalt = paint('plaster', 0x456369, { variance: 0.07 });
const coatTrim = paint('plaster', 0x6f5a38, { variance: 0.06 });
const hatDark = paint('plaster', 0x181f26, { variance: 0.07 });
const hatTrim = paint('plaster', 0x7b6a48, { variance: 0.06 });
const breechDark = paint('plaster', 0x2a3338, { variance: 0.08 });
const bonePale = paint('ashlar', 0xd6ceb8, { courseH: 3, blockW: 6, blockD: 6, variance: 0.06 });
const boneWeathered = paint('ashlar', 0x99917b, { courseH: 3, blockW: 6, blockD: 6, variance: 0.07 });
const boneDark = paint('ashlar', 0x4d493e, { courseH: 3, blockW: 6, blockD: 6, variance: 0.05 });
const kelpDeep = paint('plaster', 0x1a5e3c, { variance: 0.08 });
const kelpBright = paint('plaster', 0x3da366, { variance: 0.09 });
const kelpTip = paint('plaster', 0x64c786, { variance: 0.06 });
const ironRust = paint('metal', 0x6e4733, { variance: 0.09 });
const ironDark = paint('metal', 0x383e42, { variance: 0.07 });
const ironVerdigris = paint('metal', 0x3e6b62, { variance: 0.06 });
const bootDark = paint('fur', 0x241d19, { variance: 0.07 });
const bootWorn = paint('fur', 0x40332b, { variance: 0.08 });

const spectralEye = (x, y) => {
  const ax = Math.abs(x);
  if (y === 80 && (ax === 3 || ax === 4)) return 0xd8fff6;
  if (y === 79 && ax === 3) return 0x68ffe0;
  return 0x16b892;
};

function coatShade(x, y, z) {
  if (y <= 34 || (Math.abs(x) >= 11 && y <= 46)) {
    const drip = Math.sin(x * 0.7 + z * 0.5);
    return drip > 0.35 ? coatSalt(x, y, z) : coatDark(x, y, z);
  }
  const fold = Math.sin(x * 0.65 + z * 0.45);
  if (fold > 0.55) return coatSalt(x, y, z);
  if (fold < -0.5) return coatDark(x, y, z);
  return coatMid(x, y, z);
}

function kelpShade(x, y, z) {
  const wave = Math.sin(y * 0.45 + x * 0.6 + z * 0.3);
  if (y <= 38 || wave > 0.55) return kelpTip(x, y, z);
  if (wave < -0.35) return kelpDeep(x, y, z);
  return kelpBright(x, y, z);
}

function chainShade(x, y, z) {
  const r = Math.sin(x * 0.9 + y * 0.8 + z * 0.7);
  if (r > 0.48) return ironRust(x, y, z);
  if (r < -0.55) return ironVerdigris(x, y, z);
  return ironDark(x, y, z);
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'undead_corsair',
  archetype: 'biped',
  intelligenceTier: 'Cunning',
  dignityTier: 'EliteWarrior',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.96,
  moodTint: Object.freeze([0.32, 1.0, 0.84]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.08, 0.06, 0.1]),
      max: Object.freeze([-0.02, 0.12, 0.16]),
    }),
    center: Object.freeze([-0.05, 0.09, 0.13]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#45ffd0',
    eyelidHex: '#4d493e',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.02, 0.06, 0.1]),
      max: Object.freeze([0.08, 0.12, 0.16]),
    }),
    center: Object.freeze([0.05, 0.09, 0.13]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#45ffd0',
    eyelidHex: '#4d493e',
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
      lashHex: '#33302a',
      eyelidHex: '#4d493e',
    },
    mouth: {
      bone: 'head',
      lipHex: '#b3aa92',
      backingHex: '#26231e',
    },
    overlays: {
      eyeGlow01: 0.96,
      eyeGlowHex: '#45ffd0',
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
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  idle: 'guard',
  strideHz: 1.05,
  sway: 0.068,
  lateral: 0.036,
  counter: 0.14,
  crestLag: 0.25,
  breathHz: 0.34,
  breath: 0.01,
  curiosity: 0.24,
  windup: 0.4,
  strike: 0.18,
  recovery: 0.42,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({ id: 'L', chain: Object.freeze(['leg_L_upper', 'leg_L_lower']), at: Object.freeze([-0.02, -0.44, 0.06]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'R', chain: Object.freeze(['leg_R_upper', 'leg_R_lower']), at: Object.freeze([0.02, -0.44, 0.06]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.04, 0.18]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.28, -0.18]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.04, -0.08]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'drowned_blacksail_bosun',
    look: Object.freeze({ familyId: 'drowned_corsair_revenant', rank: 'elite', form: 'kelp_chain_bosun', regional: BIOME_ID }),
    structuralSummary: 'Waterlogged skeletal Black Sail bosun in a barnacle-crusted navy coat, draped emerald kelp, tattered tricorne, corroded iron anchor-chain sash, and rusted boarding blade.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.42, y: 0, z: -0.42 }),
  max: Object.freeze({ x: 0.42, y: 1.9, z: 0.42 }),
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
  Object.freeze({ id: 'socket_blade_r', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.04, y: -0.28, z: 0.34 }) }),
  Object.freeze({ id: 'socket_claw_l', bone: 'arm_L_lower', offset: Object.freeze({ x: -0.04, y: -0.26, z: 0.08 }) }),
  Object.freeze({ id: 'socket_hat_crown', bone: 'head', offset: Object.freeze({ x: 0, y: 0.3, z: 0 }) }),
]);

// Total drawCalls: pelvis(2: fabric,iron) + torso(4: fabric,ashlar,foliage,iron) +
// neck(1: ashlar) + head(3: ashlar,fabric,emissive_rune) +
// arm_L_upper(1: fabric) + arm_R_upper(1: fabric) + arm_L_lower(1: ashlar) + arm_R_lower(1: iron) +
// leg_L_upper(1: fabric) + leg_R_upper(1: fabric) + leg_L_lower(1: fur) + leg_R_lower(1: fur) = 18 <= 18
export function buildDrownedCorsairRevenantVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.25, 0.3], ry: [-0.28, 0.28], rz: [-0.15, 0.15], bend: 0.38 },
      neck: { rx: [-0.3, 0.32], ry: [-0.38, 0.38], rz: [-0.16, 0.16], bend: 0.45 },
      head: { rx: [-0.34, 0.34], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.54 },
      arm_L_upper: { rx: [-1.1, 0.6], ry: [-0.4, 0.4], rz: [-0.5, 0.3] },
      arm_R_upper: { rx: [-1.2, 0.6], ry: [-0.4, 0.4], rz: [-0.3, 0.5] },
      arm_L_lower: { rx: [-1.05, 0.2], ry: [-0.35, 0.35], rz: [-0.3, 0.3] },
      arm_R_lower: { rx: [-1.05, 0.2], ry: [-0.35, 0.35], rz: [-0.3, 0.3] },
      leg_L_upper: { rx: [-0.55, 0.45], ry: [-0.2, 0.2], rz: [-0.16, 0.16] },
      leg_R_upper: { rx: [-0.55, 0.45], ry: [-0.2, 0.2], rz: [-0.16, 0.16] },
      leg_L_lower: { rx: [-0.15, 0.68], ry: [-0.14, 0.14], rz: [-0.12, 0.12] },
      leg_R_lower: { rx: [-0.15, 0.68], ry: [-0.14, 0.14], rz: [-0.12, 0.12] },
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PELVIS (2 drawCalls: fabric flared coattails + iron anchor belt/fluke)
  part('pelvis', 'root', [0, 44, 0], [-16, 26, -15], [16, 51, 11], ({ ellipsoid, box, sweep, clear }) => {
    ellipsoid(0, 45, 0, 9.5, 5.2, 7.0, breechDark, 'fabric');
    // Flared tattered naval greatcoat skirts hanging below waist (open front for skeletal silhouette!)
    for (let y = 29; y <= 46; y += 1) {
      const flare = (46 - y) * 0.22;
      const hw = Math.round(10 + flare);
      const rearZ = Math.round(-7 - flare * 0.7);
      // Side/back wrap
      box(-hw, y, rearZ, hw, y, rearZ + 2, coatShade, 'fabric');
      box(-hw, y, rearZ, -hw + 2, y, 5, coatShade, 'fabric');
      box(hw - 2, y, rearZ, hw, y, 5, coatShade, 'fabric');
      // Gold-tarnished coat lapel front edge
      box(-hw, y, 4, -hw + 1, y, 6, coatTrim, 'fabric');
      box(hw - 1, y, 4, hw, y, 6, coatTrim, 'fabric');
    }
    // Tattered notches chewed out of hem
    clear(-3, 27, -14, 1, 32, -8);
    clear(7, 27, -14, 10, 31, -8);
    clear(-13, 27, -4, -9, 32, 3);
    // Heavy corroded iron chain belt & hanging rusted anchor loop on left hip
    sweep(
      [
        [-9.5, 46, 2, 1.5, 1.5, 1.5],
        [-5, 45.5, 6.8, 1.6, 1.5, 1.5],
        [0, 45.2, 7.6, 1.8, 1.8, 1.6],
        [5, 45.5, 6.8, 1.6, 1.5, 1.5],
        [9.5, 46, 2, 1.5, 1.5, 1.5],
      ],
      chainShade,
      'iron'
    );
    // Small hanging rusted anchor tag on right hip
    box(9, 35, 3, 12, 44, 5, chainShade, 'iron');
    box(7, 34, 3, 14, 36, 5, ironRust, 'iron');
    box(7, 36, 3, 8, 38, 5, ironRust, 'iron');
    box(13, 36, 3, 14, 38, 5, ironRust, 'iron');
  }, 'fabric');

  // 2. TORSO (4 drawCalls: fabric coat + ashlar ribs/barnacles + foliage sea-kelp + iron anchor-chain sash)
  part('torso', 'pelvis', [0, 49, 0], [-18, 32, -16], [18, 76, 13], ({ box, ellipsoid, sweep, clear, point }) => {
    // Open-front weathered greatcoat shell (broad corsair shoulders & raised collar!)
    ellipsoid(0, 62, -1, 13.5, 11.2, 8.6, coatShade, 'fabric');
    ellipsoid(0, 52, 0, 10.2, 6.2, 7.2, coatShade, 'fabric');
    // Hollow chest front opening revealing exposed skeletal ribcage!
    clear(-5.5, 50, 2, 5.5, 69, 10);
    // Tapered upturned pirate captain collar framing neck naturally
    ellipsoid(0, 71, -6.5, 8.8, 3.2, 3.4, coatDark, 'fabric');
    box(-9, 69, -6, -6, 73.5, 1, coatTrim, 'fabric');
    box(6, 69, -6, 9, 73.5, 1, coatTrim, 'fabric');
    // Left/right open coat lapels with weathered brass-ochre trim
    box(-8, 50, 4, -5, 69, 8, (x, y, z) => (x === -5 ? coatTrim(x, y, z) : coatMid(x, y, z)), 'fabric');
    box(5, 50, 4, 8, 69, 8, (x, y, z) => (x === 5 ? coatTrim(x, y, z) : coatMid(x, y, z)), 'fabric');

    // Exposed pale skeletal spine, sternum & curved ribcage inside open coat (`ashlar`)
    box(-1.5, 48, -2, 1.5, 72, 2, boneWeathered, 'ashlar');
    box(-2, 56, 4.5, 2, 68, 6.5, bonePale, 'ashlar');
    for (const ry of [54, 58, 62, 66]) {
      sweep(
        [
          [-6, ry, 2.5, 1.4, 1.3, 1.4],
          [-3, ry + 0.5, 5.8, 1.3, 1.2, 1.3],
          [3, ry + 0.5, 5.8, 1.3, 1.2, 1.3],
          [6, ry, 2.5, 1.4, 1.3, 1.4],
        ],
        bonePale,
        'ashlar'
      );
    }
    // Clavicle collarbones
    sweep([[-8, 69, 3, 1.3, 1.2, 1.3], [0, 68, 6, 1.3, 1.2, 1.3], [8, 69, 3, 1.3, 1.2, 1.3]], bonePale, 'ashlar');
    // Crusted pale barnacles clinging to left shoulder & rear coat hump
    for (const [bx, by, bz, br] of [[-11, 70, -1, 2.6], [-8, 66, -9, 2.4], [10, 64, -8, 2.2], [-12, 62, 5, 2.0]]) {
      ellipsoid(bx, by, bz, br, br * 0.8, br, bonePale, 'ashlar');
      point(bx, by + 1, bz - 1, boneDark, 'ashlar');
    }

    // Thick hanging wet emerald sea-kelp ribbons draped over shoulders & down back (`foliage`, 2 vox thick!)
    const kelpStrands = [
      [[-11, 71, 2, 2.2], [-12, 63, 7, 1.8], [-11, 52, 8.5, 1.6], [-10, 41, 8, 1.4], [-9, 33, 7.5, 1.1]],
      [[-8, 72, -5, 2.4], [-9, 60, -10, 2.0], [-7, 47, -12, 1.7], [-5, 34, -12, 1.3]],
      [[6, 72, -6, 2.2], [8, 61, -10, 1.9], [10, 49, -11, 1.6], [11, 38, -10, 1.2]],
      [[10, 70, 1, 2.0], [12, 62, 6, 1.7], [13, 53, 6.5, 1.4], [12, 44, 6, 1.1]],
    ];
    for (const strand of kelpStrands) {
      sweep(strand, kelpShade, 'foliage');
    }

    // Heavy diagonal corroded iron anchor-chain sash sweeping across chest & back (`iron`)
    sweep(
      [
        [10, 70, -2, 2.1, 2.0, 2.1],
        [7, 65, 6.5, 2.0, 2.0, 2.0],
        [1.5, 59, 8.2, 2.1, 2.0, 2.0],
        [-4.5, 53, 8.2, 2.1, 2.0, 2.0],
        [-9, 49, 5.2, 2.0, 2.0, 2.0],
      ],
      chainShade,
      'iron'
    );
    // Rear return of chain sash
    sweep(
      [
        [10, 70, -2, 2.0, 2.0, 2.0],
        [3, 62, -9.5, 2.0, 2.0, 2.0],
        [-5, 54, -9.2, 2.0, 2.0, 2.0],
        [-9, 49, -4, 2.0, 2.0, 2.0],
      ],
      chainShade,
      'iron'
    );
    // Prominent chest iron chain padlock/ring clasp
    box(-1, 57, 7, 3, 61, 10, ironRust, 'iron');
    point(1, 59, 10, ironVerdigris, 'iron');
  }, 'fabric');

  // 3. NECK (1 drawCall: ashlar skeletal vertebrae)
  part('neck', 'torso', [0, 69, 0], [-5, 67, -5], [5, 77, 5], ({ sweep }) => {
    sweep(
      [
        [0, 68, 0, 2.6, 2.2, 2.6],
        [0, 75, 1, 2.4, 2.2, 2.4],
      ],
      boneWeathered,
      'ashlar'
    );
  }, 'ashlar');

  // 4. HEAD (3 drawCalls: ashlar skull + fabric tattered tricorne hat + emissive_rune eyes!)
  part('head', 'neck', [0, 74, 1], [-14, 71, -12], [14, 94, 15], ({ ellipsoid, box, clear, sweep, point }) => {
    // Bleached skeletal cranium & protruding maxilla teeth
    ellipsoid(0, 80, 1, 6.2, 6.6, 6.4, (x, y, z) => (
      y >= 83 ? boneWeathered(x, y, z) : bonePale(x, y, z)
    ), 'ashlar');
    // Strong cheekbone zygomatic arches & hinged lower jaw
    box(-5, 73, 1, 5, 77, 7.5, bonePale, 'ashlar');
    // Recessed mouth/teeth grin & nasal cavity
    clear(-3, 74, 6.5, 3, 75.5, 8);
    for (const tx of [-3, -1, 1, 3]) point(tx, 75, 7, bonePale, 'ashlar');
    clear(-1, 76.5, 6.5, 1, 78, 8);
    // Deep recessed hollow eye sockets backed by dark bone (fierce narrower sockets!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -5 : 2;
      const ex1 = s < 0 ? -2 : 5;
      clear(ex0, 78.5, 6, ex1, 80.5, 8.5);
      box(ex0, 78, 4.5, ex1, 81.5, 5.5, boneDark, 'ashlar');
      // Blazing spectral sea-foam eyes (2 vox deep for LOD1 survival, non-checkerboard!)
      box(ex0, 79, 5.8, ex1, 80.5, 7.4, spectralEye, 'eye_luminous');
    }

    // Iconic wide cocked tattered pirate TRICORNE HAT (`fabric`, peaks y = 94 -> 1.88m!)
    ellipsoid(0, 86, 0, 10.5, 3.8, 10.2, hatDark, 'fabric');
    // Three boldly upturned cocked brim flaps (front peak + left/right flared wings!)
    // Front upturned brim peak
    sweep(
      [
        [-8, 85, 5, 2.2, 2.2, 2.2],
        [0, 90, 10.5, 3.4, 3.6, 2.4],
        [8, 85, 5, 2.2, 2.2, 2.2],
      ],
      (x, y, z) => (y >= 91 ? hatTrim(x, y, z) : hatDark(x, y, z)),
      'fabric'
    );
    // Left upturned broad brim wing
    sweep(
      [
        [-11, 86, 6, 2.0, 2.4, 2.2],
        [-12, 91, -2, 2.2, 3.2, 3.4],
        [-7, 89, -10, 2.2, 2.6, 2.6],
      ],
      (x, y, z) => (y >= 92 ? hatTrim(x, y, z) : hatDark(x, y, z)),
      'fabric'
    );
    // Right upturned broad brim wing (with tattered corsair notch!)
    sweep(
      [
        [11, 86, 6, 2.0, 2.4, 2.2],
        [12, 91, -2, 2.2, 3.2, 3.4],
        [7, 89, -10, 2.2, 2.6, 2.6],
      ],
      (x, y, z) => (y >= 92 ? hatTrim(x, y, z) : hatDark(x, y, z)),
      'fabric'
    );
    // Rounded crown dome rising inside upturned brims (tops at y = 94!)
    ellipsoid(0, 89, -1, 7.2, 4.6, 7.2, hatDark, 'fabric');
    box(-1, 89, 5, 1, 91, 7.5, hatTrim, 'fabric');
    // Tattered notch on right hat brim
    clear(10, 90, -5, 14, 94, -1);
  }, 'ashlar');

  // 5. ARMS (upper: fabric sleeves, L lower: ashlar skeletal claw, R lower: iron rusted cutlass-hook!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const shPivot = [s * 12, 65, 0];
    const uLo = s < 0 ? [-20, 48, -6] : [9, 48, -6];
    const uHi = s < 0 ? [-9, 71, 6] : [20, 71, 6];

    part(`arm_${side}_upper`, 'torso', shPivot, uLo, uHi, ({ sweep, box }) => {
      sweep(
        [
          [s * 12, 65, 0, 4.6, 4.6, 4.6],
          [s * 14.5, 58, 0.5, 4.0, 4.2, 4.2],
          [s * 15, 51, 2, 4.4, 4.0, 4.4],
        ],
        coatShade,
        'fabric'
      );
      // Folded corsair turnback sleeve cuff
      box(s * 11, 49, -2, s * 18, 53, 6, (x, y, z) => (
        y === 53 ? coatTrim(x, y, z) : coatDark(x, y, z)
      ), 'fabric');
    }, 'fabric');

    const elPivot = [s * 15, 51, 2];
    if (side === 'L') {
      // Left skeletal bony forearm & clawed undead fingers
      part('arm_L_lower', 'arm_L_upper', elPivot, [-21, 30, -3], [-10, 53, 12], ({ sweep, box }) => {
        sweep(
          [
            [-15, 51, 2, 2.5, 2.5, 2.5],
            [-15.5, 43, 4.5, 2.1, 2.1, 2.1],
            [-15, 36, 7, 2.6, 2.4, 2.6],
          ],
          bonePale,
          'ashlar'
        );
        // Skeletal palm & curved hooked fingers
        box(-17, 32, 6, -13, 36, 10, boneWeathered, 'ashlar');
        for (const fx of [-17, -15, -13]) {
          box(fx, 30, 8, fx, 33, 11, bonePale, 'ashlar');
        }
      }, 'ashlar');
    } else {
      // Right iron-cuffed corroded boarding cutlass-blade flared outward with pirate swagger!
      part('arm_R_lower', 'arm_R_upper', elPivot, [10, 22, -4], [28, 53, 30], ({ sweep, box }) => {
        // Rusted iron manacle & shackle collar welded to forearm stump
        sweep(
          [
            [15, 51, 2, 2.8, 2.8, 2.8],
            [16.5, 44, 5, 2.6, 2.6, 2.6],
            [17.5, 38, 8.5, 3.6, 3.2, 3.6],
          ],
          chainShade,
          'iron'
        );
        // Broad curved pirate boarding cutlass guard & blade (`iron`, thick 2-vox spine for LOD1!)
        box(15, 34, 8, 20, 41, 11, ironRust, 'iron');
        sweep(
          [
            [17.5, 37, 10, 1.5, 2.4, 2.0],
            [19.5, 34, 16, 1.3, 2.6, 2.0],
            [21.0, 31, 22, 1.1, 2.2, 1.8],
            [21.5, 28, 27.5, 0.9, 1.2, 1.2],
          ],
          (x, y, z) => (y <= 30 ? ironVerdigris(x, y, z) : (z >= 18 ? ironDark(x, y, z) : ironRust(x, y, z))),
          'iron'
        );
        // Jagged dorsal blade notch hook
        box(20, 32, 21, 22, 36, 23, ironRust, 'iron');
      }, 'iron');
    }
  }

  // 6. LEGS (upper: fabric breeches, lower: fur sodden buccaneer sea-boots grounded at y = 0..2!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const hip = [s * 5.8, 42, 0];
    const uLo = s < 0 ? [-11, 23, -6] : [1, 23, -6];
    const uHi = s < 0 ? [-1, 46, 6] : [11, 46, 6];

    part(`leg_${side}_upper`, 'pelvis', hip, uLo, uHi, ({ sweep }) => {
      sweep(
        [
          [s * 5.8, 43, 0, 4.4, 4.4, 4.6],
          [s * 6.0, 34, 0.5, 4.0, 4.0, 4.2],
          [s * 6.2, 24, 1.0, 3.6, 3.6, 3.8],
        ],
        breechDark,
        'fabric'
      );
    }, 'fabric');

    const knee = [s * 6.2, 24, 0.5];
    const lLo = s < 0 ? [-12, 0, -6] : [1, 0, -6];
    const lHi = s < 0 ? [-1, 27, 13] : [12, 27, 13];

    part(`leg_${side}_lower`, `leg_${side}_upper`, knee, lLo, lHi, ({ sweep, box }) => {
      // Turned-down buccaneer boot cuff
      sweep(
        [
          [s * 6.2, 25, 0.5, 4.2, 3.2, 4.4],
          [s * 6.4, 19, 0.0, 3.8, 3.4, 4.0],
        ],
        bootWorn,
        'fur'
      );
      sweep(
        [
          [s * 6.4, 19, 0.0, 3.4, 3.4, 3.6],
          [s * 6.4, 10, -0.5, 3.1, 3.2, 3.3],
          [s * 6.4, 3, 1.5, 3.4, 2.8, 4.2],
        ],
        bootDark,
        'fur'
      );
      // Solid 2-3 vox thick flat-soled sea-boot pad at y = 0..2 for LOD0 & LOD1 exact grounding
      const bx0 = s < 0 ? -10 : 3;
      const bx1 = s < 0 ? -3 : 10;
      box(bx0, 0, -4, bx1, 2, 11, bootDark, 'fur');
      box(bx0, 2, 5, bx1, 4, 10, bootWorn, 'fur');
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
      level: 5,
      maxHp: 88,
      ac: 14,
      speed: 7.5,
      abilities: { STR: 15, DEX: 14, CON: 14, INT: 10, WIS: 11, CHA: 11 },
      actions: ['rusted_cutlass_slash', 'anchor_chain_lash', 'brine_curse_wail'],
      xpReward: 560,
    },
    buildRigFn() {
      return buildDrownedCorsairRevenantVisual();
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
  tags: Object.freeze(['fauna', 'creature', 'coastal', 'undead', 'pirate', 'corsair', BIOME_ID]),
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
    sharedMaterialKeys: Object.freeze(['fabric', 'ashlar', 'foliage', 'iron', 'fur', 'emissive_rune', 'eye_luminous']),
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
    azimuthDeg: 32,
    elevationDeg: 20,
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
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.9,
      width: 0.84,
      bodyLength: 0.84,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Cunning',
    tier: 2,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildDrownedCorsairRevenantVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
