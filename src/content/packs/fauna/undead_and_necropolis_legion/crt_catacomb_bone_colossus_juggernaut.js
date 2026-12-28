/**
 * @file src/content/packs/fauna/undead_and_necropolis_legion/crt_catacomb_bone_colossus_juggernaut.js
 * Towering fused-ossuary undead brute for `deepwell_salt_karst_darkriver`:
 *   Catacomb Bone Colossus Juggernaut (~2.90m tall).
 *
 * Sculptural anatomy:
 * - Colossal hunched biped fused from aged catacomb skulls, femurs & ribs
 *   (`plaster`) at 0.035m voxel pitch.
 * - Open-arch giant chest ribcage framing an unobstructed blazing cerulean
 *   soul-core (`emissive_rune`) suspended right inside the sternum cavity.
 * - Heavy diagonal forged-iron chains (`iron`) crisscrossing pectorals, massive
 *   ossuary boulder shoulders, and dorsal spine hump.
 * - Grinning horned skull-crown bound by a spiked forged-iron circlet with
 *   sweeping curved ossuary bull-horns and symmetric blazing cerulean eyes
 *   (`emissive_rune`, 3x2x3 flush forward for symmetric LOD1 survival).
 * - Massive swelling bone-club forearms studded with knuckle bone-spurs and
 *   pillar-thick ossuary legs grounded on 3-toed fused-bone feet (`y = 0..2`).
 * - Pure JS (zero `three` imports), canonical non-matte semantic materials only,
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

export const ASSET_ID = 'crt_catacomb_bone_colossus_juggernaut';
export const BIOME_ID = 'deepwell_salt_karst_darkriver';
const ASSET_NAME_ZH = '地下墓窟骸骨巨煞';
const ASSET_NAME_EN = 'Catacomb Bone Colossus Juggernaut';
const ASSET_LORE_ZH =
  '盘踞深井盐喀斯特暗河墓窟的巨型拼骸重装巨怪，由无数古墓枯骨与颅首熔铸而成，胸膛巨型肋骨牢笼内封存着炽烈湛蓝魂核，粗重锻铁锁链交叉缚住双肩，巨臂化作开山骨锤。';

const VOXEL_SIZE_METERS = 0.035;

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
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'plaster') => {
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

// Aged ossuary bone palette, dark catacomb marrow seams, heavy forged iron chains & glowing cerulean soul-core
const boneLight = paint('plaster', 0xede5d2, { variance: 0.06 });
const boneOchre = paint('plaster', 0xc9b898, { variance: 0.07 });
const boneChar = paint('plaster', 0x7a6c5a, { variance: 0.07 });
const marrowVoid = 0x26211d;

const chainIron = paint('metal', 0x3b424d, { variance: 0.06 });
const chainSteel = paint('metal', 0x788496, { variance: 0.05 });

function ossuaryTone(x, y, z) {
  const ribBand = Math.sin(y * 0.42 + Math.atan2(z, x) * 1.5);
  if (y <= 7) return boneChar(x, y, z);
  if (y >= 54 || ribBand > 0.35) return boneLight(x, y, z);
  if (ribBand < -0.78) return boneChar(x, y, z);
  return boneOchre(x, y, z);
}

function ceruleanCoreColor(x, y, z) {
  const dist = Math.hypot(x, y - 49.5, z - 4.5);
  if (dist < 3.6) return 0xe6fbff;
  if (dist < 5.8) return 0x5ed8ff;
  return 0x1680eb;
}

function ceruleanEyeColor(x, y) {
  const ax = Math.abs(x);
  if (y === 70 && ax === 5) return 0xe8fbff;
  if (y === 70 || ax === 5) return 0x5cd8ff;
  return 0x1a7ef0;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'undead_ossuary_golem',
  archetype: 'heavy_biped',
  intelligenceTier: 'Low',
  dignityTier: 'ApexPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: true,
  nightGlow: 0.98,
  moodTint: Object.freeze([0.28, 0.82, 1.0]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.21, 0.14, 0.21]),
      max: Object.freeze([-0.105, 0.21, 0.315]),
    }),
    center: Object.freeze([-0.1575, 0.175, 0.2625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#5cd8ff',
    eyelidHex: '#7a6c5a',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.105, 0.14, 0.21]),
      max: Object.freeze([0.21, 0.21, 0.315]),
    }),
    center: Object.freeze([0.1575, 0.175, 0.2625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#5cd8ff',
    eyelidHex: '#7a6c5a',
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
      lashHex: '#26211d',
      eyelidHex: '#7a6c5a',
    },
    mouth: {
      bone: 'head',
      lipHex: '#c9b898',
      backingHex: '#26211d',
    },
    overlays: {
      eyeGlow01: 0.96,
      eyeGlowHex: '#5cd8ff',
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
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['guard']),
  idle: 'guard',
  strideHz: 0.65,
  sway: 0.08,
  lateral: 0.036,
  counter: 0.14,
  crestLag: 0.24,
  breathHz: 0.28,
  breath: 0.012,
  curiosity: 0.08,
  windup: 0.54,
  strike: 0.24,
  recovery: 0.56,
});

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({ id: 'L', chain: Object.freeze(['leg_L_upper', 'leg_L_lower']), at: Object.freeze([0, -0.525, 0.07]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'R', chain: Object.freeze(['leg_R_upper', 'leg_R_lower']), at: Object.freeze([0, -0.525, 0.07]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
  anchors: Object.freeze([
    Object.freeze({ id: 'muzzle', bone: 'head', at: Object.freeze([0, 0.07, 0.35]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'back', bone: 'torso', at: Object.freeze([0, 0.52, -0.49]), up: UP_AXIS, forward: FWD_AXIS }),
    Object.freeze({ id: 'seat', bone: 'pelvis', at: Object.freeze([0, -0.07, -0.1]), up: UP_AXIS, forward: FWD_AXIS }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'deepwell_ossuary_juggernaut',
    look: Object.freeze({
      familyId: 'catacomb_bone_colossus_juggernaut',
      rank: 'apex',
      form: 'chained_soul_core',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Towering fused-ossuary juggernaut bound in heavy forged-iron chains with an open chest ribcage encasing a glowing cerulean soul-core, horned iron-crowned skull, and massive bone-club forearms.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.2425, y: 0, z: -0.6825 }),
  max: Object.freeze({ x: 1.2425, y: 2.94, z: 0.6825 }),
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
    tag: 'bone_colossus_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_club_l', bone: 'arm_L_lower', offset: Object.freeze({ x: -0.14, y: -0.78, z: 0.25 }) }),
  Object.freeze({ id: 'socket_club_r', bone: 'arm_R_lower', offset: Object.freeze({ x: 0.14, y: -0.78, z: 0.25 }) }),
  Object.freeze({ id: 'socket_soul_core', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.42, z: 0.22 }) }),
]);

// Draw calls: pelvis(1: plaster) + torso(3: plaster,iron,emissive_rune) + neck(1: plaster)
//   + head(3: plaster,iron,emissive_rune) + arm_L_upper(2: plaster,iron) + arm_R_upper(2: plaster,iron)
//   + arm_L_lower(1: plaster) + arm_R_lower(1: plaster) + 4 legs(4: plaster) = 18 <= 18
export function buildCatacombBoneColossusJuggernautVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'biped', ctx, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.18, 0.22], ry: [-0.2, 0.2], rz: [-0.12, 0.12], bend: 0.25 },
      neck: { rx: [-0.22, 0.26], ry: [-0.28, 0.28], rz: [-0.15, 0.15], bend: 0.32 },
      head: { rx: [-0.24, 0.28], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.4 },
      arm_L_upper: { rx: [-1.05, 0.65], ry: [-0.35, 0.35], rz: [-0.48, 0.36] },
      arm_R_upper: { rx: [-1.05, 0.65], ry: [-0.35, 0.35], rz: [-0.36, 0.48] },
      arm_L_lower: { rx: [-0.95, 0.18], ry: [-0.22, 0.22], rz: [-0.2, 0.2] },
      arm_R_lower: { rx: [-0.95, 0.18], ry: [-0.22, 0.22], rz: [-0.2, 0.2] },
    },
    solve(n, t, clip) {
      if (clip === 'roar' || clip === 'special') {
        const pulse = Math.sin(t * 4.2);
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
          n.rotation.x -= 0.72;
          n.rotation.z += n.side * (0.24 + 0.08 * pulse);
        }
        if (n.name === 'head') n.rotation.x -= 0.16;
      } else if (clip === 'attack') {
        const slam = Math.max(0, Math.sin(t * 4.2));
        if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') n.rotation.x -= 0.94 * slam;
        if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') n.rotation.x -= 0.3;
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. PELVIS ([0, 30, -2]) - Massive fused ossuary iliac bone basin with jagged sacral bone loin apron
  part('pelvis', 'root', [0, 30, -2], [-18, 20, -13], [18, 39, 10], ({ ellipsoid, sweep }) => {
    ellipsoid(0, 31.0, -2.0, 12.6, 6.8, 8.8, boneOchre, 'plaster');
    // Broad iliac hip bone crests
    for (const s of [-1, 1]) {
      ellipsoid(s * 10.2, 32.8, -1.8, 4.8, 5.2, 5.4, boneLight, 'plaster');
      // Tapered pelvic rib-tasset guards flanking front hips
      sweep(
        [
          [s * 7.8, 33.5, 5.2, 2.5, 2.2, 2.4],
          [s * 6.5, 27.5, 6.2, 2.2, 2.0, 2.2],
          [s * 5.0, 23.0, 5.5, 1.8, 1.8, 1.8],
        ],
        boneLight,
        'plaster'
      );
    }
    // Tapered central sacral bone loin-shield (eliminates boxy slot hole!)
    sweep(
      [
        [0, 35.0, 6.0, 4.2, 3.0, 2.8],
        [0, 29.0, 6.8, 3.2, 2.6, 2.4],
        [0, 22.8, 6.0, 1.9, 2.2, 1.9],
      ],
      boneLight,
      'plaster'
    );
  }, 'plaster');

  // 2. TORSO ([0, 37, -1]) - Towering hunched fused-ossuary ribcage encasing glowing cerulean soul-core,
  //    crossed by heavy forged-iron chains & dorsal fused skull mounds
  part('torso', 'pelvis', [0, 37, -1], [-24, 34, -19], [24, 67, 17], ({ sweep, ellipsoid, box }) => {
    // Hunched massive ossuary spine & dorsal wall backing the hollow ribcage
    sweep(
      [
        [0, 36.5, -2.5, 11.2, 6.5, 8.2],
        [0, 46.5, -5.5, 13.8, 8.0, 8.5],
        [0, 56.5, -3.5, 15.8, 8.2, 9.2],
        [0, 62.5, 0.5, 12.0, 5.2, 8.0],
      ],
      ossuaryTone,
      'plaster'
    );
    // Extra hunched dorsal skull-mound hump giving imposing profile from side & rear
    ellipsoid(0, 56.0, -9.8, 12.2, 9.2, 7.8, boneOchre, 'plaster');
    for (const [sx, sy, sz] of [[-7, 61, -8], [7, 61, -8], [0, 63, -7], [-5, 53, -14], [6, 54, -14]]) {
      ellipsoid(sx, sy, sz, 3.6, 3.8, 3.6, boneLight, 'plaster');
      box(sx - 1.5, sy - 1, sz - 4, sx + 1.5, sy + 1, sz - 2, marrowVoid, 'plaster');
    }
    // Dark recessed interior thoracic cavity strictly behind the glowing cerulean soul-core
    ellipsoid(0, 49.5, -0.5, 9.8, 9.5, 5.5, marrowVoid, 'plaster');

    // BLINDING CERULEAN SOUL-CORE seated solidly inside ribcage cavity (`emissive_rune`)
    ellipsoid(0, 49.5, 4.5, 6.8, 7.2, 5.6, ceruleanCoreColor, 'emissive_rune');
    // Connect core directly backward into spine marrow backing so 6-connectivity is guaranteed
    box(-4, 46, -1, 4, 53, 3, 0x1680eb, 'emissive_rune');

    // 4 GIANT ARCHING IVORY RIB PAIRS curving around left/right flanks leaving wide central sternum window!
    for (let i = 0; i < 4; i += 1) {
      const ry = 42.5 + i * 4.4;
      const ribOut = 14.5 + (i === 2 ? 1.8 : i === 1 ? 1.2 : 0);
      const tipX = i === 3 ? 3.5 : 5.2;
      for (const s of [-1, 1]) {
        sweep(
          [
            [s * 8.5, ry + 1.2, -3.0, 2.0, 1.8, 2.0],
            [s * ribOut, ry + 0.5, 4.0, 1.8, 1.6, 1.9],
            [s * (ribOut * 0.72), ry - 0.5, 10.2, 1.7, 1.6, 1.8],
            [s * tipX, ry - 0.8, 12.2, 1.6, 1.5, 1.6],
          ],
          boneLight,
          'plaster'
        );
      }
    }
    // Heavy collarbone clavicles crowning upper ribcage above soul-core
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 3.0, 60.5, 8.5, 2.4, 2.2, 2.4],
          [s * 11.0, 61.5, 5.0, 2.6, 2.4, 2.6],
          [s * 18.0, 59.5, 1.5, 3.0, 2.8, 3.0],
        ],
        boneLight,
        'plaster'
      );
    }

    // HEAVY DIAGONAL FORGED-IRON CHAINS (`iron`) crisscrossing pectorals, shoulders & back
    const chainTone = (x, y, z) => ((Math.floor(x + y + z) & 2) === 0 ? chainSteel(x, y, z) : chainIron(x, y, z));
    // Left-high -> right-low front chest chain passing beneath/beside soul-core window
    sweep(
      [
        [-17, 61.5, 2.5, 1.7, 1.7, 1.8],
        [-11.5, 55.0, 11.2, 1.6, 1.6, 1.6],
        [-5.5, 43.0, 12.6, 1.6, 1.6, 1.6],
        [4.5, 38.5, 9.5, 1.7, 1.7, 1.7],
      ],
      chainTone,
      'iron'
    );
    // Right-high -> left-low front chest chain
    sweep(
      [
        [17, 61.5, 2.5, 1.7, 1.7, 1.8],
        [11.5, 55.0, 11.2, 1.6, 1.6, 1.6],
        [5.5, 43.0, 12.6, 1.6, 1.6, 1.6],
        [-4.5, 38.5, 9.5, 1.7, 1.7, 1.7],
      ],
      chainTone,
      'iron'
    );
    // Thick iron waist binding collar anchoring chains securely across lower torso
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 12, 38.5, 6.5, 1.7, 1.6, 1.7],
          [s * 13, 38.5, -5.5, 1.7, 1.6, 1.7],
          [0, 39.0, -12.0, 1.8, 1.7, 1.8],
        ],
        chainTone,
        'iron'
      );
      // Rear dorsal X-chain wrapping back hump
      sweep(
        [
          [s * 16, 60.0, -5.0, 1.7, 1.7, 1.7],
          [s * 6, 52.0, -15.5, 1.6, 1.6, 1.6],
          [0, 44.0, -14.5, 1.7, 1.7, 1.7],
        ],
        chainTone,
        'iron'
      );
    }
  }, 'plaster');

  // 3. NECK ([0, 62, 2]) - Thick column of fused giant cervical vertebrae
  part('neck', 'torso', [0, 62, 2], [-8, 59, -4], [8, 67, 8], ({ ellipsoid }) => {
    ellipsoid(0, 63.0, 2.0, 6.4, 4.0, 5.8, boneOchre, 'plaster');
  }, 'plaster');

  // 4. HEAD ([0, 65, 4]) - Grinning horned skull-crown, tapered forged-iron spikes & cerulean 3x2x3 eyes!
  part('head', 'neck', [0, 65, 4], [-17, 60, -7], [17, 83, 16], ({ ellipsoid, sweep, box, point }) => {
    // Broad sculpted ossuary cranium
    ellipsoid(0, 71.5, 4.8, 7.6, 6.8, 7.2, boneLight, 'plaster');
    // Heavy angular cheekbones & brow ridges
    for (const s of [-1, 1]) {
      ellipsoid(s * 5.8, 68.5, 9.0, 2.4, 2.2, 2.8, boneLight, 'plaster');
      sweep(
        [
          [s * 1.5, 72.8, 11.4, 1.5, 1.4, 1.5],
          [s * 5.5, 72.5, 10.6, 1.6, 1.4, 1.6],
        ],
        boneLight,
        'plaster'
      );
    }
    // Rounded sculpted skeletal maxilla & fierce protruding jaw fang teeth
    ellipsoid(0, 65.8, 10.2, 5.2, 3.0, 4.0, boneOchre, 'plaster');
    ellipsoid(0, 63.0, 10.0, 4.0, 2.0, 3.2, boneLight, 'plaster');
    box(-3, 64.0, 11.8, 3, 65.6, 13.8, (x) => (Math.abs(x) % 2 === 1 ? boneLight(x, 64, 12) : marrowVoid), 'plaster');
    // Inverted triangle dark nasal hollow
    box(-1, 67.2, 11.4, 1, 68.2, 13.5, marrowVoid, 'plaster');
    point(0, 68.8, 13, marrowVoid, 'plaster');

    // Antique FORGED-IRON CROWN circlet with tapered jagged spikes (`iron`)
    ellipsoid(0, 74.8, 4.8, 7.9, 1.8, 7.8, chainIron, 'iron');
    for (const [cx, cz, h] of [[-6.5, 8.5, 80], [-3.2, 11.2, 80.5], [0, 11.8, 82.8], [3.2, 11.2, 80.5], [6.5, 8.5, 80], [0, -2.2, 79]]) {
      sweep(
        [
          [cx, 75.2, cz, 1.5, 1.4, 1.5],
          [cx * 1.05, h, cz * 1.02, 0.9, 1.0, 0.9],
        ],
        h >= 82 ? chainSteel : chainIron,
        'iron'
      );
    }

    // Sweeping colossal curved ossuary BULL-HORNS flaring outward and curling high to y = 82 (~2.87m!)
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 6.2, 73.5, 4.5, 2.6, 2.5, 2.6],
          [s * 12.2, 76.2, 2.5, 2.2, 2.1, 2.2],
          [s * 15.6, 80.2, 4.8, 1.7, 1.7, 1.7],
          [s * 14.2, 82.2, 8.2, 1.25, 1.3, 1.25],
        ],
        (x, y) => (y >= 79 ? boneLight(x, y, 5) : boneOchre(x, y, 5)),
        'plaster'
      );
    }

    // Dark recessed eye socket backing strictly behind front emissive plane
    box(-7, 68, 8, -3, 71, 10, marrowVoid, 'plaster');
    box(3, 68, 8, 7, 71, 10, marrowVoid, 'plaster');
    // Blazing CERULEAN emissive eyes (3x2x3 flush forward so BOTH survive LOD1 symmetrically!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -6 : 4;
      const ex1 = s < 0 ? -4 : 6;
      for (let ey = 69; ey <= 70; ey += 1) {
        for (let ex = ex0; ex <= ex1; ex += 1) {
          for (let ez = 11; ez <= 13; ez += 1) {
            point(ex, ey, ez, ceruleanEyeColor(ex, ey), 'eye_luminous');
          }
        }
      }
    }
  }, 'plaster');

  // 5-6. ARMS UPPER - Massive boulder-like fused ossuary shoulders wrapped in forged-iron chains
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const x0 = Math.min(s * 14, s * 34);
    const x1 = Math.max(s * 14, s * 34);
    part(`arm_${side}_upper`, 'torso', [s * 20, 58, 1], [x0, 34, -9], [x1, 67, 12], ({ sweep, ellipsoid }) => {
      // Colossal ossuary shoulder boulder studded with protruding fused skulls
      ellipsoid(s * 22.0, 58.0, 1.0, 8.2, 7.6, 8.4, ossuaryTone, 'plaster');
      ellipsoid(s * 27.2, 61.5, 2.5, 3.8, 3.8, 3.8, boneLight, 'plaster');
      sweep(
        [
          [s * 21.0, 55.5, 1.0, 6.2, 6.0, 6.4],
          [s * 24.5, 45.5, 1.5, 5.8, 5.6, 5.8],
          [s * 25.5, 36.5, 1.5, 5.5, 5.2, 5.5],
        ],
        ossuaryTone,
        'plaster'
      );
      // Heavy forged-iron shoulder shackle chain wrapping boulder (`iron`)
      const chCol = (x, y, z) => ((Math.floor(x + y + z) & 2) === 0 ? chainSteel(x, y, z) : chainIron(x, y, z));
      sweep(
        [
          [s * 16.5, 59.5, 6.5, 1.8, 1.8, 1.8],
          [s * 24.5, 56.5, 8.2, 1.8, 1.8, 1.8],
          [s * 30.0, 53.5, 1.5, 1.8, 1.8, 1.8],
          [s * 25.5, 51.0, -6.2, 1.8, 1.8, 1.8],
          [s * 18.0, 55.5, -6.5, 1.7, 1.7, 1.7],
        ],
        chCol,
        'iron'
      );
    }, 'plaster');
  }

  // 7-8. ARMS LOWER - MASSIVE BONE-CLUB FOREARMS swelling into spiky ossuary maul-fists!
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const x0 = Math.min(s * 18, s * 36);
    const x1 = Math.max(s * 18, s * 36);
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 25.5, 36.5, 1.5], [x0, 9, -7], [x1, 41, 21], ({ sweep, ellipsoid, box }) => {
      // Heavy swelling bone-club forearm expanding dramatically toward spiked maul-fist
      sweep(
        [
          [s * 25.5, 36.5, 1.5, 5.2, 5.2, 5.4],
          [s * 27.0, 27.0, 6.5, 6.6, 6.4, 6.8],
          [s * 26.8, 17.5, 11.5, 8.0, 7.6, 8.2],
        ],
        ossuaryTone,
        'plaster'
      );
      // Giant flared ossuary maul-head ridges & jagged protruding knuckle bone-spurs
      ellipsoid(s * 26.8, 14.8, 12.2, 7.8, 5.8, 7.4, boneOchre, 'plaster');
      for (const ox of [-4.5, 0, 4.5]) {
        box(s * 26.8 + ox - 1.2, 11.5, 17.0, s * 26.8 + ox + 1.2, 18.0, 20.2, boneLight, 'plaster');
      }
      box(s * 32.5, 14.5, 10.5, s * 35.0, 17.5, 13.5, boneLight, 'plaster');
      box(s * 26.0, 24.0, 12.0, s * 28.0, 28.0, 14.8, boneLight, 'plaster');
    }, 'plaster');
  }

  // 9-12. PILLAR-THICK FUSED OSSUARY LEGS grounded on 3-toed bone stomp feet (y = 0..2!)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const x0 = Math.min(s * 2, s * 20);
    const x1 = Math.max(s * 2, s * 20);
    part(`leg_${side}_upper`, 'pelvis', [s * 10, 29, -2], [x0, 12, -11], [x1, 34, 9], ({ sweep, ellipsoid }) => {
      sweep(
        [
          [s * 10.0, 30.0, -2.0, 6.2, 5.8, 6.4],
          [s * 11.0, 22.0, 1.0, 5.6, 5.4, 5.8],
          [s * 11.2, 15.0, 2.5, 5.4, 5.2, 5.6],
        ],
        ossuaryTone,
        'plaster'
      );
      // Fused skull-knee boss protecting front knee
      ellipsoid(s * 11.2, 15.5, 6.5, 4.0, 3.6, 2.8, boneLight, 'plaster');
    }, 'plaster');

    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 11.2, 15, 2.5], [x0 - 2, 0, -10], [x1 + 2, 18, 15], ({ sweep, box }) => {
      sweep(
        [
          [s * 11.2, 15.0, 2.5, 5.2, 5.2, 5.4],
          [s * 11.5, 8.2, -1.5, 5.6, 5.4, 5.8],
          [s * 11.5, 3.2, 0.2, 6.2, 4.0, 6.8],
        ],
        ossuaryTone,
        'plaster'
      );
      // Broad solid 3-toed ossuary stomp foot (y = 0..2 for rock-solid LOD0 & LOD1 minY === 0!)
      box(s * 11.5 - 5.2, 0, -7, s * 11.5 + 5.2, 2, 8, boneChar, 'plaster');
      box(s * 11.5 - 5.0, 0, 6, s * 11.5 - 2.6, 2, 12, boneLight, 'plaster');
      box(s * 11.5 - 1.2, 0, 7, s * 11.5 + 1.2, 2, 13, boneLight, 'plaster');
      box(s * 11.5 + 2.6, 0, 6, s * 11.5 + 5.0, 2, 12, boneLight, 'plaster');
    }, 'plaster');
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
      level: 10,
      maxHp: 215,
      ac: 17,
      speed: 6.5,
      abilities: { STR: 22, DEX: 7, CON: 20, INT: 5, WIS: 10, CHA: 8 },
      actions: ['bone_club_quake', 'soul_core_blast', 'chain_cleave'],
      xpReward: 1800,
    },
    buildRigFn() {
      return buildCatacombBoneColossusJuggernautVisual();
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
  tier: 4,
  isApexBoss: true,
  tags: Object.freeze(['fauna', 'creature', 'undead', 'necropolis', 'colossus', 'juggernaut', 'ossuary', 'biped', BIOME_ID]),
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
    declaredVertices: 7600,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['plaster', 'iron', 'emissive_rune', 'eye_luminous']),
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
    sizeTier: 'huge',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 2.94,
      shoulderWidth: 2.485,
      bodyLength: 1.365,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Low',
    tier: 4,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildCatacombBoneColossusJuggernautVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
