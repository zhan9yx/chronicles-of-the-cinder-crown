/**
 * @file src/content/packs/fauna/wildland_raider_specialists/cfam_bandit_frost_highwayman_captain.js
 * T3 Monster Camp Tactical Specialist (`Chief`) for `bandit_ruined_watchpost`:
 *   Bandit Frost Highwayman Captain (~1.85m tall).
 *
 * Sculptural anatomy (0.020m voxel pitch, 12-bone humanoid rig, drawCalls === 18):
 * - Imposing northern highland outlaw chief clad in dark diamond-quilted leather (`fur`)
 *   layered with riveted gunmetal iron brigandine chestplates & waist tassets (`iron`).
 * - Broad frost-silver & slate-grey wolf-fur shoulder mantle (`fur`) clasped across the
 *   chest with a tarnished ornate brass wolf-head brooch (`brass`).
 * - Deep oxblood-crimson coiled wool neck-scarf (`fabric`) with a windswept trailing tail
 *   draped over the left chest and sweeping back shoulder.
 * - Forged steel half-visor face mask (`iron`) shielding nose/jaw beneath piercing grim eyes
 *   framed by a flared wide-brimmed plumed iron kettle-helm (`iron` + crimson `fabric` plume).
 * - Riveted steel gauntlets (`iron`), right hand gripping a forged notched highland falchion;
 *   swept charcoal split-tail highwayman coat & frost-cuffed riding boots grounded at `y = 0`.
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

export const ASSET_ID = 'cfam_bandit_frost_highwayman_captain';
export const CAMP_ROLE = 'Chief';
export const CAMP_ROLE_ID = 'chief';
export const BIOME_ID = 'highland_steppe';
const ASSET_NAME_ZH = '霜原劫匪首领';
const ASSET_NAME_EN = 'Bandit Frost Highwayman Captain';
const ASSET_LORE_ZH =
  '盘踞于北境废墟哨站的悍匪首领，身着深色菱格皮甲与铆钉黑铁板甲，双肩披挂银灰霜狼皮裘并扣以黄铜狼首胸针。半面精钢护面掩住冷峻面容，宽檐羽饰铁釜盔下猩红围巾随寒风翻飞。';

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

// Quilted charcoal leather, frost-silver wolf fur, riveted gunmetal iron, oxblood crimson scarf/plume & brass brooch
const quiltDark = paint('fur', 0x1c191a, { variance: 0.06 });
const quiltMid = paint('fur', 0x2e2829, { variance: 0.07 });
const quiltStitch = paint('fur', 0x453d3d, { variance: 0.05 });
const wolfDark = paint('fur', 0x424852, { variance: 0.08 });
const wolfMid = paint('fur', 0x737c85, { variance: 0.09 });
const wolfFrost = paint('fur', 0xb6c0c9, { variance: 0.07 });
const ironDark = paint('metal', 0x2d343b, { variance: 0.07 });
const ironMid = paint('metal', 0x4e5863, { variance: 0.08 });
const ironSteel = paint('metal', 0x808c99, { variance: 0.06 });
const brassDark = paint('metal', 0x785820, { variance: 0.07 });
const brassHi = paint('metal', 0xd1ab4f, { variance: 0.06 });
const coatDark = paint('plaster', 0x1e2226, { variance: 0.07 });
const coatMid = paint('plaster', 0x31363d, { variance: 0.08 });
const trouserDark = paint('plaster', 0x25282e, { variance: 0.07 });
const crimsonDark = paint('plaster', 0x5c1117, { variance: 0.07 });
const crimsonMid = paint('plaster', 0x991e27, { variance: 0.08 });
const crimsonBright = paint('plaster', 0xc4313b, { variance: 0.06 });
const skinPale = paint('plaster', 0xc7a793, { variance: 0.06 });
const skinBrow = paint('plaster', 0x8f7161, { variance: 0.05 });
const bootDark = paint('fur', 0x241f1c, { variance: 0.07 });
const bootTrim = paint('fur', 0x5e6770, { variance: 0.06 });

function quiltedLeather(x, y, z) {
  const diagA = (Math.round(x + y) % 4 + 4) % 4;
  const diagB = (Math.round(x - y) % 4 + 4) % 4;
  if (diagA === 0 || diagB === 0) return quiltStitch(x, y, z);
  return (Math.floor(x / 2) + Math.floor(z / 2)) % 2 === 0 ? quiltDark(x, y, z) : quiltMid(x, y, z);
}

function wolfFur(x, y, z) {
  const clump = Math.sin(x * 0.55 + z * 0.45) + Math.cos(y * 0.65);
  if (y >= 67 || clump > 0.72) return wolfFrost(x, y, z);
  if (clump < -0.55) return wolfDark(x, y, z);
  return wolfMid(x, y, z);
}

function brigandineIron(x, y, z) {
  const row = Math.abs(Math.round(y)) % 4 === 0;
  const rivet = row && Math.abs(Math.round(x)) % 3 === 0 && z >= 6;
  if (rivet) return ironSteel(x, y, z);
  if (y % 4 === 1) return ironDark(x, y, z);
  return ironMid(x, y, z);
}

function crimsonFabric(x, y, z) {
  const fold = Math.sin(y * 0.5 + x * 0.45 + z * 0.35);
  if (fold > 0.55) return crimsonBright(x, y, z);
  if (fold < -0.45) return crimsonDark(x, y, z);
  return crimsonMid(x, y, z);
}

function coatShade(x, y, z) {
  const fold = Math.sin(x * 0.6 + z * 0.45);
  if (y <= 31 || fold < -0.5) return coatDark(x, y, z);
  return coatMid(x, y, z);
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'human_bandit',
  archetype: 'biped',
  intelligenceTier: 'Cunning',
  dignityTier: 'EliteWarrior',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.0,
  moodTint: Object.freeze([0.74, 0.84, 0.94]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.08, 0.06, 0.12]),
      max: Object.freeze([-0.02, 0.1, 0.16]),
    }),
    center: Object.freeze([-0.05, 0.08, 0.14]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'Round',
    irisHex: '#6c8aa3',
    eyelidHex: '#8f7161',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.02, 0.06, 0.12]),
      max: Object.freeze([0.08, 0.1, 0.16]),
    }),
    center: Object.freeze([0.05, 0.08, 0.14]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'Round',
    irisHex: '#6c8aa3',
    eyelidHex: '#8f7161',
    nocturnal: false,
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
      lashHex: '#241f1c',
      eyelidHex: '#8f7161',
    },
    mouth: {
      bone: 'head',
      lipHex: '#4e5863',
      backingHex: '#2d343b',
    },
    overlays: {
      eyeGlow01: 0,
      eyeGlowHex: '#808c99',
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
  emergentActions: Object.freeze(['whistle_rally', 'taunt_dance']),
  idle: 'guard',
  strideHz: 1.0,
  sway: 0.055,
  lateral: 0.03,
  counter: 0.14,
  crestLag: 0.24,
  breathHz: 0.32,
  breath: 0.009,
  curiosity: 0.2,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.4,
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
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.04, 0.16]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.28, -0.2]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.04, -0.08]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'frost_highwayman_captain',
    look: Object.freeze({ familyId: 'bandit_frost_highwayman_captain', rank: 'chief', role: 'chief', form: 'brigandine_wolf_mantle', regional: BIOME_ID }),
    structuralSummary: 'Imposing northern highland outlaw chief in dark quilted leather and riveted iron brigandine, frost-grey wolf-fur shoulder mantle with brass clasp, steel half-visor mask, crimson neck-scarf, plumed iron kettle-helm, and forged falchion.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.41, y: 0, z: -0.46 }),
  max: Object.freeze({ x: 0.41, y: 1.88, z: 0.46 }),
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
  Object.freeze({ id: 'socket_falchion_r', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.04, y: -0.2, z: 0.34 }) }),
  Object.freeze({ id: 'socket_mantle_brooch', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.32, z: 0.2 }) }),
  Object.freeze({ id: 'socket_helm_plume', bone: 'head', offset: Object.freeze({ x: 0, y: 0.34, z: -0.14 }) }),
]);

// drawCalls exact: pelvis(2: fabric,iron) + torso(4: fur,iron,fabric,brass) +
// neck(1: fabric) + head(3: skin_living,iron,fabric) +
// arm_L_upper(1: fur) + arm_R_upper(1: fur) +
// arm_L_lower(1: iron) + arm_R_lower(1: iron) +
// leg_L_upper(1: fabric) + leg_R_upper(1: fabric) +
// leg_L_lower(1: fur) + leg_R_lower(1: fur) = 18 <= 18
export function buildBanditFrostHighwaymanCaptainVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.22, 0.26], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.36 },
      neck: { rx: [-0.26, 0.28], ry: [-0.36, 0.36], rz: [-0.15, 0.15], bend: 0.44 },
      head: { rx: [-0.3, 0.3], ry: [-0.46, 0.46], rz: [-0.18, 0.18], bend: 0.5 },
      arm_L_upper: { rx: [-1.1, 0.58], ry: [-0.38, 0.38], rz: [-0.48, 0.28] },
      arm_R_upper: { rx: [-1.25, 0.58], ry: [-0.4, 0.4], rz: [-0.28, 0.48] },
      arm_L_lower: { rx: [-1.05, 0.2], ry: [-0.35, 0.35], rz: [-0.3, 0.3] },
      arm_R_lower: { rx: [-1.08, 0.2], ry: [-0.35, 0.35], rz: [-0.3, 0.3] },
      leg_L_upper: { rx: [-0.52, 0.44], ry: [-0.2, 0.2], rz: [-0.16, 0.16] },
      leg_R_upper: { rx: [-0.52, 0.44], ry: [-0.2, 0.2], rz: [-0.16, 0.16] },
      leg_L_lower: { rx: [-0.14, 0.65], ry: [-0.14, 0.14], rz: [-0.12, 0.12] },
      leg_R_lower: { rx: [-0.14, 0.65], ry: [-0.14, 0.14], rz: [-0.12, 0.12] },
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PELVIS (2 drawCalls: fabric split-tail highwayman coat, iron studded waist tassets & sword belt)
  part('pelvis', 'root', [0, 43, 0], [-15, 26, -13], [15, 50, 11], ({ ellipsoid, box, clear }) => {
    ellipsoid(0, 44, 0, 9.8, 5.2, 7.2, coatDark, 'fabric');
    for (let y = 29; y <= 45; y += 1) {
      const flare = (45 - y) * 0.22;
      const hw = Math.round(10 + flare);
      const rz = Math.round(-7.4 - flare * 0.6);
      box(-hw, y, rz, hw, y, rz + 2, coatShade, 'fabric');
      box(-hw, y, rz, -hw + 2, y, 4.5, coatShade, 'fabric');
      box(hw - 2, y, rz, hw, y, 4.5, coatShade, 'fabric');
    }
    // Split riding vent up the center rear of the coat
    clear(-2, 27, -13, 2, 37, -6);
    // Heavy riveted IRON belt, wide buckle & layered hip tassets (`iron`)
    box(-10.5, 43, -7.8, 10.5, 46.5, 8.2, (x, y, z) => (
      Math.abs(x) <= 2.2 && z >= 7 ? ironSteel(x, y, z) : brigandineIron(x, y, z)
    ), 'iron');
    // Left & right sloped iron hip tasset plates
    box(-12, 36, -3, -7.5, 44, 6.2, brigandineIron, 'iron');
    box(7.5, 36, -3, 12, 44, 6.2, brigandineIron, 'iron');
  }, 'fabric');

  // 2. TORSO (4 drawCalls: fur quilted leather + frost-wolf mantle, iron brigandine, fabric crimson neck-scarf, brass wolf-clasp!)
  part('torso', 'pelvis', [0, 48, 0], [-18, 42, -16], [18, 74, 13], ({ ellipsoid, box, sweep }) => {
    // Dark diamond-quilted brigandine leather core
    ellipsoid(0, 56, 0, 11.4, 9.6, 8.0, quiltedLeather, 'fur');
    // Riveted gunmetal IRON brigandine breastplate & layered abdominal lames
    ellipsoid(0, 59, 2.2, 10.8, 8.0, 6.8, brigandineIron, 'iron');
    box(-8, 50, 4.5, 8, 56, 8.8, brigandineIron, 'iron');
    // Steel shoulder gorget edge above breastplate
    ellipsoid(0, 67, 1, 9.2, 2.6, 7.2, ironDark, 'iron');

    // Broad imposing FROST-SILVER WOLF-FUR shoulder mantle draping over shoulders & upper back (`fur`)
    ellipsoid(0, 66.5, -2.2, 15.8, 5.8, 10.4, wolfFur, 'fur');
    sweep(
      [
        [-13.5, 65, 1.5, 5.2, 4.4, 6.4],
        [-10, 67.5, -6, 6.2, 4.8, 5.6],
        [0, 68, -9.5, 8.2, 5.2, 5.4],
        [10, 67.5, -6, 6.2, 4.8, 5.6],
        [13.5, 65, 1.5, 5.2, 4.4, 6.4],
      ],
      wolfFur,
      'fur'
    );
    // Trailing shaggy wolf-pelt mantle tail tapering organically down mid-back
    sweep(
      [
        [0, 63, -8.5, 9.2, 5.2, 4.0],
        [0, 54, -9.8, 7.6, 5.0, 3.2],
        [0, 46.5, -10.2, 4.8, 3.0, 2.2],
      ],
      wolfFur,
      'fur'
    );

    // Ornate tarnished BRASS wolf-head mantle clasp brooch & gilt brigandine rivets (`brass`)
    box(-3.2, 62.5, 7.2, 3.2, 66.5, 9.8, brassDark, 'brass');
    box(-2.2, 63.2, 8.8, 2.2, 65.8, 10.6, brassHi, 'brass');
    box(-0.9, 64.0, 10.2, 0.9, 65.0, 11.2, brassDark, 'brass');
    box(-7.5, 63.5, 7.0, -5.5, 65.5, 9.2, brassHi, 'brass');
    box(5.5, 63.5, 7.0, 7.5, 65.5, 9.2, brassHi, 'brass');

    // Thick coiled CRIMSON neck-scarf wrapping neck with fluttering swept front & rear tails!
    sweep(
      [
        [-8.5, 69, 2.5, 3.2, 2.8, 3.2],
        [-3, 68, 7.2, 3.4, 2.8, 3.4],
        [4, 68.5, 7.0, 3.2, 2.8, 3.2],
        [8.5, 69, 2.5, 3.2, 2.8, 3.2],
      ],
      crimsonFabric,
      'fabric'
    );
    sweep(
      [
        [-6, 68, 7.5, 2.8, 2.4, 2.0],
        [-7.5, 61, 9.2, 2.6, 2.4, 1.8],
        [-6, 53, 9.8, 2.2, 2.2, 1.5],
      ],
      crimsonFabric,
      'fabric'
    );
    sweep(
      [
        [-8, 69, 0.5, 2.4, 2.4, 2.4],
        [-8.5, 66, -6.5, 2.2, 2.2, 2.2],
        [-6.5, 60, -10.2, 1.9, 1.9, 1.8],
      ],
      crimsonFabric,
      'fabric'
    );
  }, 'fur');

  // 3. NECK (1 drawCall: fabric coiled crimson neck-scarf collar)
  part('neck', 'torso', [0, 68, 0.5], [-6, 66, -5], [6, 74, 7], ({ sweep }) => {
    sweep(
      [
        [0, 67, 0.5, 5.2, 2.8, 5.2],
        [0, 72.5, 1.2, 4.8, 2.8, 4.8],
      ],
      crimsonFabric,
      'fabric'
    );
  }, 'fabric');

  // 4. HEAD (3 drawCalls: skin_living stern brow & steel-grey eyes, iron half-visor & wide kettle-helm, fabric crimson plume!)
  part('head', 'neck', [0, 72, 1], [-12, 70, -17], [12, 93, 13], ({ ellipsoid, box, sweep }) => {
    // Narrow visible face band & solid cranium supporting visor and kettle-helm
    ellipsoid(0, 78, 1, 6.2, 6.6, 6.4, skinPale, 'skin_living');
    // Stern shaded brow line & crisp cold steel-grey eyes staring past visor rim
    box(-5.5, 79, 5.5, 5.5, 80.5, 7.8, skinBrow, 'skin_living');
    for (const s of [-1, 1]) {
      const ex = s * 3;
      box(ex - 1, 77.5, 6.2, ex + 1, 79, 7.8, (x) => (
        Math.abs(x) === 3 ? 0x262e36 : 0xbac7d1
      ), 'eye_cornea');
    }

    // Forged riveted STEEL HALF-VISOR MASK covering nose, cheekbones & jaw (`iron`)
    ellipsoid(0, 74.5, 3.2, 6.6, 4.2, 6.0, (x, y, z) => (
      y === 77 && z >= 6 ? ironSteel(x, y, z) : (Math.abs(x) === 4 && y === 74 ? ironSteel(x, y, z) : ironMid(x, y, z))
    ), 'iron');
    // Vertical nasal guard linking half-visor upward into helmet brow!
    box(-1.2, 76, 6.5, 1.2, 81.5, 8.8, ironSteel, 'iron');
    // Side cheek-plates linking visor solidly into kettle-helm rim
    box(-6.8, 74, 0, -5, 82, 4.5, ironDark, 'iron');
    box(5, 74, 0, 6.8, 82, 4.5, ironDark, 'iron');

    // Iconic wide flared medieval IRON KETTLE-HELM (`iron`)
    ellipsoid(0, 84, 0.5, 7.6, 5.2, 7.8, (x, y, z) => (
      Math.abs(x) <= 1.2 ? ironSteel(x, y, z) : (y >= 86 ? ironMid(x, y, z) : ironDark(x, y, z))
    ), 'iron');
    // Broad sloped circular kettle-helm brim extending far past cheeks
    ellipsoid(0, 81.2, 0.5, 11.4, 2.0, 11.6, (x, y, z) => {
      const r = Math.hypot(x, z - 0.5);
      return r >= 9.6 ? ironSteel(x, y, z) : ironDark(x, y, z);
    }, 'iron');
    // Raised central helmet ridge comb & crest plume socket
    box(-1.6, 86, -5.5, 1.6, 89.5, 4.5, ironSteel, 'iron');

    // Bold sweeping CRIMSON horsehair/feather helmet plume arching backwards (`fabric`, 2-3 vox thick!)
    sweep(
      [
        [0, 88.5, -1, 2.2, 2.8, 2.6],
        [0, 91, -5.5, 2.6, 2.6, 3.0],
        [0, 88.5, -10.5, 2.4, 2.4, 2.6],
        [0, 83.5, -14, 1.8, 2.2, 2.2],
        [0, 79, -15.5, 1.4, 1.8, 1.6],
      ],
      crimsonFabric,
      'fabric'
    );
  }, 'iron');

  // 5. ARMS (upper: quilted dark leather sleeves, lower: riveted iron gauntlets + right highland falchion!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const shPivot = [s * 12.2, 63, 0];
    const uLo = s < 0 ? [-20, 46, -6] : [9, 46, -6];
    const uHi = s < 0 ? [-9, 69, 6] : [20, 69, 6];

    part(`arm_${side}_upper`, 'torso', shPivot, uLo, uHi, ({ sweep, box }) => {
      sweep(
        [
          [s * 12.2, 63, 0, 4.6, 4.6, 4.6],
          [s * 14.8, 56, 1.0, 4.2, 4.4, 4.4],
          [s * 15.2, 49, 2.5, 4.4, 4.0, 4.4],
        ],
        quiltedLeather,
        'fur'
      );
      // Shaggy frost-wolf forearm cuff band
      box(s * 11.2, 47, -1.5, s * 18.6, 51, 6.5, wolfFur, 'fur');
    }, 'fur');

    const elPivot = [s * 15.2, 49, 2.5];
    if (side === 'L') {
      // Left articulated steel gauntlet & vambrace held ready in guarded stance
      part('arm_L_lower', 'arm_L_upper', elPivot, [-21, 30, -3], [-10, 52, 12], ({ sweep, box }) => {
        sweep(
          [
            [-15.2, 49, 2.5, 3.6, 3.4, 3.6],
            [-16, 42, 5.5, 3.2, 3.2, 3.2],
            [-15.5, 36, 8.5, 3.4, 3.0, 3.4],
          ],
          brigandineIron,
          'iron'
        );
        box(-18, 32, 7.5, -13, 37, 11.5, ironSteel, 'iron');
      }, 'iron');
    } else {
      // Right riveted steel gauntlet gripping a thick forged highland falchion blade!
      part('arm_R_lower', 'arm_R_upper', elPivot, [11, 24, -3], [24, 52, 29], ({ sweep, box }) => {
        sweep(
          [
            [15.2, 49, 2.5, 3.6, 3.4, 3.6],
            [16.2, 42.5, 5.5, 3.2, 3.2, 3.2],
            [16.8, 37.5, 9.0, 3.5, 3.1, 3.5],
          ],
          brigandineIron,
          'iron'
        );
        // Heavy iron crossguard & clean tapered forged highland falchion blade (`iron`)
        box(14.5, 34.5, 8.5, 19.5, 41, 11.2, ironDark, 'iron');
        for (let z = 11; z <= 27; z += 1) {
          const t = (z - 11) / 16;
          const cx = Math.round(17.2 + t * 1.4);
          const botY = Math.round(35.8 - t * 3.2);
          const topY = Math.round(38.8 - t * 1.6 - (t > 0.78 ? (t - 0.78) * 14 : 0));
          for (let y = botY; y <= topY; y += 1) {
            const edge = y <= botY + 1 || t > 0.84;
            box(cx, y, z, cx + 1, y, z, edge ? ironSteel : (y === topY ? ironDark : ironMid), 'iron');
          }
        }
        // Forged pommel counterweight cap behind hand
        box(15.5, 37, 5.5, 18.2, 39.8, 8.5, ironSteel, 'iron');
      }, 'iron');
    }
  }

  // 6. LEGS (heavy dark wool trousers & frost-cuffed highland riding boots grounded at y = 0..2!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const hip = [s * 5.8, 41, 0];
    const uLo = s < 0 ? [-11, 22, -6] : [1, 22, -6];
    const uHi = s < 0 ? [-1, 45, 6] : [11, 45, 6];

    part(`leg_${side}_upper`, 'pelvis', hip, uLo, uHi, ({ sweep }) => {
      sweep(
        [
          [s * 5.8, 42, 0, 4.6, 4.6, 4.8],
          [s * 6.0, 33, 0.5, 4.2, 4.2, 4.4],
          [s * 6.2, 23, 1.0, 3.8, 3.8, 4.0],
        ],
        trouserDark,
        'fabric'
      );
    }, 'fabric');

    const knee = [s * 6.2, 23, 0.5];
    const lLo = s < 0 ? [-12, 0, -6] : [1, 0, -6];
    const lHi = s < 0 ? [-1, 26, 13] : [12, 26, 13];

    part(`leg_${side}_lower`, `leg_${side}_upper`, knee, lLo, lHi, ({ sweep, box }) => {
      // Turned-down frost-trimmed dark leather highland riding boot cuff
      sweep(
        [
          [s * 6.2, 24.5, 0.5, 4.4, 3.4, 4.6],
          [s * 6.4, 18.5, 0, 4.0, 3.4, 4.2],
        ],
        bootTrim,
        'fur'
      );
      sweep(
        [
          [s * 6.4, 18.5, 0, 3.6, 3.6, 3.8],
          [s * 6.4, 10, -0.5, 3.2, 3.2, 3.4],
          [s * 6.4, 3.5, 1.5, 3.6, 2.8, 4.2],
        ],
        bootDark,
        'fur'
      );
      // Solid 3-vox thick flat-soled riding boot base grounded cleanly at y = 0..2 for LOD0 & LOD1!
      const bx0 = s < 0 ? -10 : 3;
      const bx1 = s < 0 ? -3 : 10;
      box(bx0, 0, -4, bx1, 2.2, 11, bootDark, 'fur');
      box(bx0, 2.2, 4.5, bx1, 4.5, 10, bootTrim, 'fur');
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
      level: 7,
      maxHp: 132,
      ac: 16,
      speed: 8.0,
      abilities: { STR: 16, DEX: 14, CON: 15, INT: 13, WIS: 12, CHA: 15 },
      actions: ['highland_falchion_cleave', 'whistle_flank_order', 'iron_shoulder_check'],
      xpReward: 780,
    },
    buildRigFn() {
      return buildBanditFrostHighwaymanCaptainVisual();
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
  subBiomes: Object.freeze(['highland_steppe', 'windward_meadows', 'wildflower_meadow', 'bandit_ruined_watchpost']),
  tier: 3,
  isApexBoss: true,
  tags: Object.freeze(['fauna', 'creature', 'bandit', 'boss', 'chief', 'highwayman', 'bandit_ruined_watchpost']),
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
    sharedMaterialKeys: Object.freeze(['fur', 'iron', 'fabric', 'brass', 'skin_living', 'eye_cornea']),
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
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.85,
      width: 0.92,
      bodyLength: 0.94,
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
  buildVisual: buildBanditFrostHighwaymanCaptainVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
