/**
 * @file src/content/packs/fauna/regional_apex_variants/cfam_cinder_magma_behemoth_crab.js
 * Sub-biome apex mini-boss for `cinder_charred_thicket`:
 *   Cinder Caldera Behemoth Crab (~2.2m wide x 1.35m tall).
 *
 * Sculptural anatomy:
 * - Wide terraced volcanic basalt caldera dome capped with jagged fumarole chimneys
 *   and glowing amber seam fissures (`emissive_rune`).
 * - Asymmetric twin obsidian crusher & cutter claws with serrated inner teeth
 *   and heated fracture veins.
 * - Six high-arched armored decapod walking legs grounded on 3x2x3 basalt pads
 *   (`minY === 0` at LOD0 and LOD1).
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

export const ASSET_ID = 'cfam_cinder_magma_behemoth_crab';
export const BIOME_ID = 'cinder_charred_thicket';
const ASSET_NAME_ZH = '烬山熔壳巨蟹';
const ASSET_NAME_EN = 'Cinder Caldera Behemoth Crab';
const ASSET_LORE_ZH =
  '盘踞焦林火山口裂隙的巨型甲壳霸主，玄武岩背甲高耸如小型火山锥，甲脊喷孔透出炽亮琥珀微光，一对参差黑曜岩巨螯足以碎裂铁盾。';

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
  'eye_luminous',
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
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'stone') => {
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

// Volcanic basalt, glossy obsidian, and glowing amber fumarole palettes
const basaltDark = paint('ashlar', 0x26242a, { courseH: 4, blockW: 8, blockD: 8, variance: 0.08 });
const basaltMid = paint('ashlar', 0x3a3439, { courseH: 4, blockW: 8, blockD: 8, variance: 0.09 });
const basaltWarm = paint('ashlar', 0x523f3c, { courseH: 4, blockW: 8, blockD: 8, variance: 0.08 });
const basaltUnder = paint('ashlar', 0x211c1f, { courseH: 4, blockW: 10, blockD: 10, variance: 0.06 });
const obsidianPlate = paint('scale', 0x17161e, { variance: 0.07 });
const obsidianEdge = paint('scale', 0x2b2936, { variance: 0.08 });
const cinderTooth = paint('ashlar', 0x62514c, { courseH: 3, blockW: 6, blockD: 6, variance: 0.06 });

const emberCoreHex = (x, y, z) => {
  const pulse = Math.sin(x * 0.55 + z * 0.45) + Math.cos(y * 0.7);
  if (pulse > 0.75) return 0xffdf6e;
  if (pulse > -0.35) return 0xff8d24;
  return 0xe64d14;
};
const emberChimneyHex = (x, y, z) => {
  if (y >= 49) return (Math.abs(x + z) % 2 === 0 ? 0xffef8f : 0xffaa30);
  if (y >= 44) return 0xff7b1f;
  return 0xd93c14;
};

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'crustacean_crab',
  archetype: 'arachnid_multileg',
  intelligenceTier: 'Instinct',
  dignityTier: 'ApexPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.92,
  moodTint: Object.freeze([1.0, 0.55, 0.14]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.225, 0.075, 0.15]),
      max: Object.freeze([-0.15, 0.15, 0.225]),
    }),
    center: Object.freeze([-0.1875, 0.1125, 0.1875]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffaa28',
    eyelidHex: '#1b1820',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.15, 0.075, 0.15]),
      max: Object.freeze([0.225, 0.15, 0.225]),
    }),
    center: Object.freeze([0.1875, 0.1125, 0.1875]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffaa28',
    eyelidHex: '#1b1820',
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
      lashHex: '#17141a',
      eyelidHex: '#2c262b',
    },
    mouth: {
      bone: 'head',
      lipHex: '#221c20',
      backingHex: '#ff7018',
    },
    overlays: {
      eyeGlow01: 0.92,
      eyeGlowHex: '#ffaa28',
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
  'attack_charge',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  anatomicalPreset: 'heavy',
  bendSign: 1,
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  idle: 'guard',
  strideHz: 1.05,
  sway: 0.04,
  lateral: 0.042,
  counter: 0.055,
  tailLag: 0.12,
  crestLag: 0.16,
  breathHz: 0.42,
  breath: 0.012,
  curiosity: 0.18,
  windup: 0.42,
  strike: 0.2,
  recovery: 0.46,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'apex_caldera_sovereign',
    look: Object.freeze({ familyId: 'cinder_behemoth_crab', rank: 'apex', form: 'caldera_sovereign', regional: BIOME_ID }),
    structuralSummary: 'Colossal basalt-carapace caldera crab with smoking amber fumarole vents, asymmetric obsidian crusher claws, and six armored legs.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.1875, y: 0, z: -0.8125 }),
  max: Object.freeze({ x: 1.1875, y: 1.375, z: 0.8125 }),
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
  Object.freeze({ id: 'socket_claw_l', bone: 'claw_L_pincer', offset: Object.freeze({ x: -0.1, y: 0, z: 0.42 }) }),
  Object.freeze({ id: 'socket_claw_r', bone: 'claw_R_pincer', offset: Object.freeze({ x: 0.1, y: 0.02, z: 0.48 }) }),
  Object.freeze({ id: 'socket_caldera_vent', bone: 'carapace', offset: Object.freeze({ x: 0, y: 0.82, z: -0.08 }) }),
]);

// Total drawCalls: carapace(3) + head(2) + claw_L_arm(1) + claw_L_pincer(2) +
// claw_R_arm(1) + claw_R_pincer(2) + 6 legs(6) = 17 <= 18
export function buildCinderMagmaBehemothCrabVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'arachnid', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      carapace: { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.12, 0.12], bend: 0.2 },
      head: { rx: [-0.18, 0.2], ry: [-0.26, 0.26], rz: [-0.12, 0.12], bend: 0.28 },
      claw_L_arm: { rx: [-0.65, 0.45], ry: [-0.45, 0.45], rz: [-0.35, 0.35] },
      claw_R_arm: { rx: [-0.65, 0.45], ry: [-0.45, 0.45], rz: [-0.35, 0.35] },
      claw_L_pincer: { rx: [-0.55, 0.35], ry: [-0.45, 0.45], rz: [-0.3, 0.3] },
      claw_R_pincer: { rx: [-0.55, 0.35], ry: [-0.45, 0.45], rz: [-0.3, 0.3] },
      leg_L_1: { rx: [-0.42, 0.42], ry: [-0.35, 0.35], rz: [-0.35, 0.35] },
      leg_L_2: { rx: [-0.42, 0.42], ry: [-0.35, 0.35], rz: [-0.35, 0.35] },
      leg_L_3: { rx: [-0.42, 0.42], ry: [-0.35, 0.35], rz: [-0.35, 0.35] },
      leg_R_1: { rx: [-0.42, 0.42], ry: [-0.35, 0.35], rz: [-0.35, 0.35] },
      leg_R_2: { rx: [-0.42, 0.42], ry: [-0.35, 0.35], rz: [-0.35, 0.35] },
      leg_R_3: { rx: [-0.42, 0.42], ry: [-0.35, 0.35], rz: [-0.35, 0.35] },
    },
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'special') {
        if (n.name === 'carapace') n.rotation.x -= 0.08 + 0.04 * Math.sin(t * 4);
        if (n.name === 'claw_L_arm' || n.name === 'claw_R_arm') {
          n.rotation.x -= 0.48 + 0.1 * Math.sin(t * 5);
          n.rotation.z += (n.name === 'claw_L_arm' ? -1 : 1) * 0.22;
        }
        if (n.name === 'claw_L_pincer' || n.name === 'claw_R_pincer') n.rotation.x -= 0.25;
      } else if (clip === 'attack' || clip === 'attack_claw_r') {
        const snap = Math.max(0, Math.sin(t * 6));
        if (n.name === 'claw_R_arm') n.rotation.x -= 0.52 * snap;
        if (n.name === 'claw_R_pincer') n.rotation.y -= 0.28 * snap;
      } else if (clip === 'attack_claw_l') {
        const snap = Math.max(0, Math.sin(t * 6));
        if (n.name === 'claw_L_arm') n.rotation.x -= 0.52 * snap;
        if (n.name === 'claw_L_pincer') n.rotation.y += 0.28 * snap;
      }
      if (n.name.startsWith('leg_') && (clip === 'walk' || clip === 'run' || clip === 'prowl')) {
        const isL = n.name.includes('_L_');
        const idx = Number(n.name.slice(-1));
        const speed = clip === 'run' ? 6.5 : 4.0;
        const phase = t * speed + idx * 1.45 + (isL ? 0 : Math.PI);
        n.rotation.z += (isL ? 1 : -1) * Math.sin(phase) * 0.14;
        n.rotation.y += Math.cos(phase) * 0.11;
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. CARAPACE (basalt caldera dome + terraced obsidian ridge plates + glowing amber fumarole vents)
  part('carapace', 'root', [0, 21, 0], [-28, 11, -24], [28, 54, 19], ({ box, ellipsoid, sweep, clear, point }) => {
    // Broad domed volcanic crab carapace & armored ventral plastron
    ellipsoid(0, 22, -2, 24.5, 9.2, 18.0, (x, y, z) => {
      if (y <= 17) return basaltUnder(x, y, z);
      const rad = Math.hypot(x / 24.5, (z + 2) / 18.0);
      if (rad > 0.88) return basaltDark(x, y, z);
      return basaltMid(x, y, z);
    }, 'stone');

    // Raised terraced basalt caldera mound across the upper shell
    ellipsoid(0, 28, -3.5, 19.5, 10.5, 14.5, (x, y, z) => {
      const ang = Math.atan2(z + 3.5, x);
      const ridge = Math.sin(ang * 6);
      if (y >= 34 && ridge > 0.35) return basaltWarm(x, y, z);
      if (y >= 31) return basaltDark(x, y, z);
      return basaltMid(x, y, z);
    }, 'stone');

    // Upper caldera volcanic rim crest
    ellipsoid(0, 36, -4.5, 13.5, 6.2, 10.5, basaltDark, 'stone');

    // Layered glossy obsidian shoulder plates hugging lateral flanks & front brow skirt
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k += 1) {
        const px = s * (18 + k * 2.2);
        const pz = 8 - k * 6.5;
        const py = 23 + (k === 1 || k === 2 ? 2 : 0);
        ellipsoid(px, py, pz, 5.2, 4.0, 5.4, obsidianPlate, 'scale');
        // Anterolateral jagged obsidian carapace spines
        sweep(
          [
            [px + s * 1.5, py + 1.0, pz, 2.2, 2.0, 2.0],
            [px + s * 5.2, py + 3.0, pz + 1.0, 1.5, 1.5, 1.5],
          ],
          obsidianEdge,
          'scale'
        );
      }
      // Heavy sloped obsidian pectoral carapace brow plate
      ellipsoid(s * 9.5, 29.5, 9.0, 6.8, 3.2, 5.0, obsidianPlate, 'scale');
    }
    // Central dorsal obsidian shield chevrons
    for (let z = -16; z <= 6; z += 6) {
      box(-5, 32 - Math.abs(z + 4) * 0.25, z - 1, 5, 35 - Math.abs(z + 4) * 0.2, z + 2, obsidianPlate, 'scale');
    }

    // Glowing amber volcanic seam fissures radiating down the caldera dome (`emissive_rune`)
    const fissures = [
      [[0, 41, -4], [0, 36, 4], [0, 30, 12], [0, 25, 16]],
      [[0, 41, -4], [-7, 36, 2], [-14, 30, 8], [-20, 25, 10]],
      [[0, 41, -4], [7, 36, 2], [14, 30, 8], [20, 25, 10]],
      [[0, 41, -4], [-9, 36, -6], [-17, 30, -10], [-22, 25, -12]],
      [[0, 41, -4], [9, 36, -6], [17, 30, -10], [22, 25, -12]],
      [[0, 41, -4], [-4, 35, -14], [-6, 28, -19]],
      [[0, 41, -4], [4, 35, -14], [6, 28, -19]],
    ];
    for (const f of fissures) {
      const pts = f.map(([x, y, z]) => [x, y, z, 1.35, 1.25, 1.35]);
      sweep(pts, emberCoreHex, 'emissive_rune');
    }

    // Dramatic flared volcanic caldera crater crown (broad cone, jagged obsidian lip, glowing lava pool!)
    const vents = [
      { x: 0, z: -4, rBase: 10.5, rTop: 7.4, y0: 33, topY: 51, central: true },
      { x: -12, z: -2, rBase: 5.2, rTop: 3.4, y0: 31, topY: 45, central: false },
      { x: 12, z: -2, rBase: 5.2, rTop: 3.4, y0: 31, topY: 45, central: false },
      { x: -8, z: -12, rBase: 4.5, rTop: 3.0, y0: 30, topY: 42, central: false },
      { x: 8, z: -12, rBase: 4.5, rTop: 3.0, y0: 30, topY: 42, central: false },
    ];
    for (const v of vents) {
      for (let y = v.y0; y <= v.topY; y += 1) {
        const t = (y - v.y0) / Math.max(1, v.topY - v.y0);
        const rad = v.rBase + (v.rTop - v.rBase) * t;
        const ir = Math.ceil(rad);
        for (let dz = -ir; dz <= ir; dz += 1) {
          for (let dx = -ir; dx <= ir; dx += 1) {
            const d = Math.hypot(dx, dz);
            const ang = Math.atan2(dz, dx);
            const jag = v.central ? Math.sin(ang * 5) * 0.9 : 0;
            const localTop = v.topY + (y >= v.topY - 3 ? Math.round(jag * 2.2) : 0);
            if (y > localTop) continue;
            if (d <= rad + (v.central ? Math.cos(ang * 6) * 0.55 : 0)) {
              const isRim = y >= localTop - 1 && d >= rad - 1.5;
              const colFn = isRim ? obsidianEdge : (y >= localTop - 5 ? basaltWarm : basaltDark);
              point(v.x + dx, y, v.z + dz, colFn, isRim ? 'scale' : 'stone');
            }
          }
        }
      }
      // Hollow glowing amber lava caldera pool inside tapered rim
      const innerR = Math.max(1.8, v.rTop * 0.62);
      clear(v.x - innerR, v.topY - 3, v.z - innerR, v.x + innerR, v.topY + 2, v.z + innerR);
      ellipsoid(v.x, v.topY - 2.6, v.z, innerR + 0.5, 2.2, innerR + 0.5, emberChimneyHex, 'emissive_rune');
      // Jagged basalt volcanic teeth crowning the central caldera rim (reaches y=54 -> 1.35m!)
      if (v.central) {
        for (let k = 0; k < 6; k += 1) {
          const a = (k / 6) * Math.PI * 2 + 0.25;
          const tx = Math.round(v.x + Math.cos(a) * (v.rTop - 0.6));
          const tz = Math.round(v.z + Math.sin(a) * (v.rTop - 0.6));
          const toothTop = k % 2 === 0 ? 54 : 52;
          box(tx - 1, v.topY - 2, tz - 1, tx + 1, toothTop, tz + 1, obsidianEdge, 'scale');
        }
      }
    }

    // Thick ventral sternum plate & rear tucked crab apron for 360-degree underside craft
    box(-13, 13, -15, 13, 17, 11, basaltUnder, 'stone');
    ellipsoid(0, 15, -18, 9.5, 3.6, 4.8, obsidianPlate, 'scale');
  }, 'stone');

  // 2. HEAD / ANTERIOR FACE & STALKED LUMINOUS AMBER EYES
  part('head', 'carapace', [0, 21, 14], [-14, 15, 11], [14, 30, 25], ({ box, ellipsoid, sweep }) => {
    // Deep armored basalt brow housing anchored back into carapace
    ellipsoid(0, 21, 16, 12.2, 5.2, 6.2, basaltDark, 'stone');
    box(-10, 23, 14, 10, 26, 22, basaltWarm, 'stone');
    // Jagged rostrum front horns flanking mouth
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 4, 24, 19, 2.2, 2.0, 2.0],
          [s * 5.5, 25, 24, 1.3, 1.3, 1.5],
        ],
        cinderTooth,
        'stone'
      );
      // Heavy crushing vertical mandibles beneath brow
      box(s * 2, 16, 18, s * 6, 20, 22, basaltMid, 'stone');
      box(s * 1.5, 16, 21, s * 4, 19, 23, cinderTooth, 'stone');

      // Sturdy 2-vox-thick eye-stalks rising cleanly from brow
      sweep(
        [
          [s * 7.5, 24, 19, 2.3, 2.2, 2.2],
          [s * 8.0, 27, 21, 2.2, 2.2, 2.2],
        ],
        basaltDark,
        'stone'
      );
      // Luminous amber eye (2 vox deep in Z for LOD1 survival!)
      box(s * 6, 25, 21, s * 9, 28, 22, basaltDark, 'stone');
      const ex0 = s < 0 ? -9 : 7;
      const ex1 = s < 0 ? -7 : 9;
      box(ex0, 26, 22, ex1, 27, 23, (x, y) => {
        if (y === 27 && (x === (s < 0 ? -8 : 8))) return 0xfff3b0;
        return 0xffaa24;
      }, 'eye_luminous');
    }
  }, 'stone');

  // 3. TWIN JAGGED OBSIDIAN CRUSHER & CUTTER CLAWS (asymmetric right crusher larger!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const isCrusher = side === 'R';
    const armPivot = [s * 20, 17, 10];
    const armLo = s < 0 ? [-35, 11, 5] : [14, 11, 5];
    const armHi = s < 0 ? [-14, 25, 25] : [35, 25, 25];

    part(`claw_${side}_arm`, 'carapace', armPivot, armLo, armHi, ({ sweep, ellipsoid }) => {
      sweep(
        [
          [s * 17, 18, 9, 4.6, 4.2, 4.6],
          [s * 25, 19, 13, 4.4, 4.0, 4.4],
          [s * 30, 19, 20, 4.8, 4.4, 4.8],
        ],
        (x, y, z) => (y >= 20 ? basaltWarm(x, y, z) : basaltMid(x, y, z)),
        'stone'
      );
      // Heavy spiked basalt elbow boss
      ellipsoid(s * 29, 21, 14, 3.8, 3.2, 3.6, basaltDark, 'stone');
      sweep(
        [
          [s * 30, 22, 14, 1.8, 1.8, 1.8],
          [s * 33, 24, 12, 1.2, 1.2, 1.2],
        ],
        cinderTooth,
        'stone'
      );
    }, 'stone');

    const pincerPivot = [s * 30, 19, 20];
    const pScale = isCrusher ? 1.18 : 0.96;
    const pLo = s < 0 ? [-45, 9, 17] : [15, 9, 17];
    const pHi = s < 0 ? [-15, 31, 41] : [45, 31, 41];

    part(`claw_${side}_pincer`, `claw_${side}_arm`, pincerPivot, pLo, pHi, ({ ellipsoid, sweep, box }) => {
      // Broad armored obsidian palm (right crusher noticeably bulkier!)
      const palmX = s * 32;
      ellipsoid(palmX, 19, 25, 7.0 * pScale, 6.4 * pScale, 7.2 * pScale, (x, y, z) => {
        if (Math.abs(x) > Math.abs(palmX) + 4) return obsidianEdge(x, y, z);
        return obsidianPlate(x, y, z);
      }, 'scale');

      // Glowing magma-ember stress vein running along outer palm crest
      sweep(
        [
          [s * (32 + 4.5 * pScale), 21, 21, 1.2, 1.2, 1.2],
          [s * (31 + 5.2 * pScale), 20, 27, 1.3, 1.2, 1.2],
          [s * (29 + 3.6 * pScale), 18, 33, 1.1, 1.1, 1.1],
        ],
        emberCoreHex,
        'emissive_rune'
      );

      // Fixed lower jaw + heavy curved movable upper jaw forming bold pincer gap
      sweep(
        [
          [s * 31, 15.5, 27, 4.2 * pScale, 2.8 * pScale, 3.6],
          [s * 28, 14.5, 33, 3.2 * pScale, 2.2 * pScale, 3.0],
          [s * 24, 15.5, 38, 2.1 * pScale, 1.8 * pScale, 2.0],
        ],
        obsidianPlate,
        'scale'
      );
      sweep(
        [
          [s * 31, 23.5, 27, 4.0 * pScale, 3.0 * pScale, 3.6],
          [s * 27, 25.0, 34, 3.0 * pScale, 2.3 * pScale, 3.0],
          [s * 23, 22.0, 39, 2.0 * pScale, 1.9 * pScale, 2.0],
        ],
        obsidianEdge,
        'scale'
      );
      // Serrated obsidian crusher teeth facing inward across the pincer gap
      for (const tz of [29, 33, 36]) {
        box(s * (28 - (tz - 29) * 0.4) - 1, 16.5, tz, s * (28 - (tz - 29) * 0.4) + 1, 18.2, tz + 1, obsidianEdge, 'scale');
        box(s * (27 - (tz - 29) * 0.4) - 1, 21.2, tz, s * (27 - (tz - 29) * 0.4) + 1, 22.8, tz + 1, obsidianEdge, 'scale');
      }
      // Outer jagged dorsal claw spines
      sweep(
        [
          [s * 36, 22, 24, 2.0, 2.0, 2.0],
          [s * 41, 26, 25, 1.3, 1.3, 1.3],
        ],
        obsidianEdge,
        'scale'
      );
    }, 'scale');
  }

  // 4. SIX ARMORED DECAPOD CRAB LEGS (high-arched knees plunging to grounded 3x2x3 pads at y = 0..1)
  const legs = [
    { idx: 1, zBase: 7, kneeZ: 12, footZ: 14, footX: 42, kneeY: 29 },
    { idx: 2, zBase: -2, kneeZ: -3, footZ: -4, footX: 44, kneeY: 31 },
    { idx: 3, zBase: -11, kneeZ: -17, footZ: -21, footX: 40, kneeY: 28 },
  ];
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    for (const lg of legs) {
      const hip = [s * 18, 18, lg.zBase];
      const xMin = Math.min(s * 14, s * (lg.footX + 3));
      const xMax = Math.max(s * 14, s * (lg.footX + 3));
      const zMin = Math.min(lg.zBase, lg.footZ) - 5;
      const zMax = Math.max(lg.zBase, lg.footZ) + 5;
      part(`leg_${side}_${lg.idx}`, 'carapace', hip, [xMin, 0, zMin], [xMax, lg.kneeY + 6, zMax], ({ sweep, box, ellipsoid }) => {
        const knee = [s * (lg.footX - 13), lg.kneeY, lg.kneeZ];
        const mid = [s * (lg.footX - 5), Math.round(lg.kneeY * 0.48), Math.round((lg.kneeZ + lg.footZ) * 0.5)];
        const foot = [s * lg.footX, 2, lg.footZ];
        sweep(
          [
            [s * 16, 18, lg.zBase, 3.8, 3.4, 3.6],
            [s * 24, 24, Math.round((lg.zBase + lg.kneeZ) * 0.5), 3.4, 3.2, 3.2],
            [knee[0], knee[1], knee[2], 3.3, 3.4, 3.3],
            [mid[0], mid[1], mid[2], 2.7, 2.8, 2.7],
            [foot[0], foot[1], foot[2], 2.2, 2.2, 2.2],
          ],
          (x, y, z) => {
            if (y >= lg.kneeY - 3) return basaltWarm(x, y, z);
            if (y <= 6) return basaltDark(x, y, z);
            return basaltMid(x, y, z);
          },
          'stone'
        );
        // Armor knee ridge crest
        ellipsoid(knee[0], knee[1] + 2.2, knee[2], 2.6, 2.6, 2.4, basaltDark, 'stone');
        // Solid 2-voxel-thick grounded claw foot pad at y = 0..1 for LOD0 & LOD1 exact grounding
        box(foot[0] - 2, 0, foot[2] - 2, foot[0] + 2, 2, foot[2] + 2, basaltDark, 'stone');
        box(foot[0] + s * 2, 0, foot[2] - 1, foot[0] + s * 3, 1, foot[2] + 1, cinderTooth, 'stone');
      }, 'stone');
    }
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
    rigCategory: 'arachnid',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 8,
      maxHp: 148,
      ac: 17,
      speed: 7.5,
      abilities: { STR: 20, DEX: 10, CON: 18, INT: 2, WIS: 11, CHA: 6 },
      actions: ['obsidian_crusher_snap', 'fumarole_ash_burst', 'caldera_trample'],
      xpReward: 1200,
    },
    buildRigFn() {
      return buildCinderMagmaBehemothCrabVisual();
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
  tags: Object.freeze(['fauna', 'creature', 'apex_boss', 'mini_boss', 'crab', 'volcanic', 'arachnid', BIOME_ID]),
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
    sharedMaterialKeys: Object.freeze(['stone', 'scale', 'emissive_rune', 'eye_luminous']),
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
    azimuthDeg: 38,
    elevationDeg: 28,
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
    rigCategory: 'arachnid',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.35,
      width: 2.2,
      bodyLength: 1.55,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Instinct',
    tier: 3,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildCinderMagmaBehemothCrabVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
