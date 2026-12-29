/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_thunderhoof_gallop_beast.js
 * S5_PHASE2 Wave P2F39 Seat neon04:
 * `c11_mhb_mon_thunderhoof_gallop_beast` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 雷蹄奔雷兽 / Thunder-Hoof Steppe Charger Beast.
 *
 * Creature V3.2 upgrades:
 * - Monster-Hunter-tier storm-steppe lightning ungulate lofted continuously (`axialProfile` +
 *   `sculptor` + `loftSocketPlug`) from a crackling 2-segment electric-arc streaming tail
 *   (`tail_0 -> tail_1`) through a streamlined deep-slate-blue muscular torso, proud 2-segment
 *   arched neck (`neck_0 -> neck_1`) with glowing electric-blue mane, and noble charger head (`head`).
 * - Spiraled golden thunder-horn crown atop the brow, swept storm-ears, blazing cyan-arc eyes,
 *   and articulated charger jaws via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`,
 *   `mouth.lower`, `mouth.condyle`) with sealed cranial throat housing.
 * - Four long, swift ungulate legs (`leg_{FL,FR,BL,BR}_{upper,lower} -> hoof_{FL,FR,BL,BR}`)
 *   armored with lightning-etched steel greaves and heavy storm-iron hooves resting strictly
 *   flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints` (`jointLimits`) and
 *   `motionFit` (`preset: 'ungulate'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
  loftAnatomical,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { coatFlowRelief } from '../../../../core/creature_motion/AnatomicalSections.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#523e2e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#dea84c",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.196,
        0.084,
        0.196
      ],
      "max": [
        -0.14,
        0.14,
        0.252
      ]
    },
    "center": [
      -0.168,
      0.112,
      0.224
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "HorizontalRect",
    "irisHex": "#4cd4ff",
    "eyelidHex": "#384357",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.168,
        0.084,
        0.196
      ],
      "max": [
        0.224,
        0.14,
        0.252
      ]
    },
    "center": [
      0.196,
      0.112,
      0.224
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "HorizontalRect",
    "irisHex": "#4cd4ff",
    "eyelidHex": "#384357",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w7bAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: handle.eyeSockets || EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (!handle.eyeSockets) handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w7bWrapAssetEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const patched = {
    ...entry,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    eyeSockets: EYE_SOCKETS,
  };
  for (const key of ['buildVisual', 'build', 'createInstance']) {
    if (typeof entry[key] === 'function') {
      const orig = entry[key].bind(entry);
      patched[key] = (...args) => _w7bAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}
// --- End Wave-7B Canonical Block ---


export const ASSET_ID = 'c11_mhb_mon_thunderhoof_gallop_beast';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE_M = 0.028; // 2.8cm per voxel (~2.5m long, ~2.1m tall at thunder-horn crown)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Stormy Slate-Blue Coat, Glowing Electric-Blue Mane & Golden Thunder Horn
 * ========================================================================== */

const PAL = Object.freeze({
  coatDeep: 0x263847,
  coatMid: 0x385266,
  coatBright: 0x4f7087,
  slateFlank: 0x2f4557,
  bellySilver: 0x9cb4c7,
  runeCyan: 0x5cd8ff,
  arcCore: 0xd9fbff,
  arcBright: 0x6ce5ff,
  arcBlue: 0x2ca8e8,
  maneDeep: 0x1d68a8,
  hornGold: 0xe6b83c,
  hornBright: 0xffe27a,
  hornBronze: 0xa67724,
  hornTip: 0xff9f45,
  greaveSteel: 0x5c6d7a,
  greaveTrim: 0x8da4b5,
  hoofDark: 0x1d2329,
  hoofGlow: 0x4ad4ff,
  underCore: 0x18232d,
  eyeArc: 0x70f3ff,
  eyePupil: 0x0d1c2b,
  eyeGlint: 0xffffff,
  throat: 0x3d1c29,
  palate: 0x7e4254,
  gum: 0x2e2420,
  tongue: 0xc26e82,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Ungulate Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: "HorizontalRect",
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: "warm_amber",
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.224, 0.056, 0.196]),
      max: Object.freeze([-0.112, 0.168, 0.252]),
    }),
    center: Object.freeze([-0.168, 0.112, 0.224]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.028,
    pupilShape: 'HorizontalRect',
    irisHex: 0x4cd4ff,
    eyelidHex: 0x384357,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.14, 0.056, 0.196]),
      max: Object.freeze([0.252, 0.168, 0.252]),
    }),
    center: Object.freeze([0.196, 0.112, 0.224]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.028,
    pupilShape: 'HorizontalRect',
    irisHex: 0x4cd4ff,
    eyelidHex: 0x384357,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const THUNDERHOOF_MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "hoof_kick",
  emergentActions: Object.freeze(["hoof_paw_ground", "dust_bathe", "tail_swish", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'ungulate',

  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.72,
  sway: 0.04,
  lateral: 0.024,
  counter: 0.056,
  tailLag: 0.46,
  crestLag: 0.24,
  breathHz: 0.5,
  breath: 0.012,
  curiosity: 0.34,
  windup: 0.26,
  strike: 0.12,
  recovery: 0.3,
});

export const THUNDERHOOF_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const THUNDERHOOF_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.26], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.32], ry: [-0.36, 0.36], rz: [-0.16, 0.16] }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.28, 0.32], ry: [-0.38, 0.38], rz: [-0.16, 0.16] }),
  head: jointLimits('head', false, { rx: [-0.3, 0.36], ry: [-0.46, 0.46], rz: [-0.18, 0.18] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.32], ry: [-0.34, 0.34], rz: [-0.16, 0.16] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.26], ry: [-0.32, 0.32], rz: [-0.14, 0.14] }),
});

// Sleek storm-steppe charger ungulate axial profile [z, centreY, rx, ry] from electric tail (-45) to muzzle (+45)
const BEAST_SECTIONS = axialProfile([
  [-45, 31.0, 2.6, 2.4],
  [-31, 34.5, 4.4, 3.8],
  [-18, 38.0, 8.2, 7.6],
  [-8, 39.5, 9.6, 9.2],
  [4, 41.0, 10.2, 10.0],
  [14, 43.0, 8.4, 8.6],
  [21, 50.0, 6.8, 7.2],
  [27, 56.5, 7.2, 7.4],
  [33, 57.0, 6.4, 6.4],
  [39, 56.4, 5.0, 5.0],
  [45, 55.8, 3.8, 3.8],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const THUNDERHOOF_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.028]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.028]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.028]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.028]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.52]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Deep-Slate Coat, Lightning-Rune Flank & Electric-Blue Mane Shading
 * ========================================================================== */

function shadeBeastBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const ax = Math.abs(x);
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Glowing electric-blue tail plasma
  if (z <= -22) {
    if (v > 0.25 || ax <= 1) return n > 0.5 ? PAL.arcCore : PAL.arcBright;
    return n > 0.45 ? PAL.arcBlue : PAL.maneDeep;
  }
  // Pale silver-blue belly
  if (v < -0.35) {
    return n > 0.45 ? PAL.bellySilver : PAL.coatBright;
  }
  // Glowing cyan lightning-bolt flank markings along ribs & hindquarters
  if (v >= -0.1 && v <= 0.4 && Math.abs(((z + y) % 9)) <= 0 && ax >= 5) {
    return PAL.runeCyan;
  }
  // Dorsal storm-slate ridge
  if (v > 0.55) {
    return n > 0.45 ? PAL.coatDeep : PAL.maneDeep;
  }
  return n > 0.48 ? PAL.coatMid : PAL.slateFlank;
}

function shadeBeastHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  // Sleek dark-slate muzzle nose bridge
  if (z >= 40) return y >= 57 ? PAL.coatDeep : PAL.coatMid;
  // Glowing cyan lightning cheek runes
  if (ax >= 5 && y >= 55 && y <= 57 && (z & 2) === 0) return PAL.runeCyan;
  if (y <= 53) return PAL.bellySilver;
  return n > 0.48 ? PAL.coatBright : PAL.coatMid;
}

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

/* ============================================================================
 * 4. Creature V3.2 Visual Builder
 * ========================================================================== */

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 56, 27];
  const mouth = oralSculpt(BEAST_SECTIONS, {
    hinge: jawHinge,
    lip: () => 57,
    tip: 45,
    baleen: false,
    skin: shadeBeastHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: THUNDERHOOF_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? THUNDERHOOF_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? THUNDERHOOF_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? THUNDERHOOF_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isGallop = clip === 'run' || clip === 'attack' || clip === 'special';
      const isRoar = clip === 'roar';

      // Head-down thunder-horn charge thrust on gallop/attack, proud rear on roar
      if (n.name === 'neck_0' || n.name === 'neck_1') {
        n.rotation.x += isGallop ? 0.16 : isRoar ? -0.18 : 0.03 * Math.sin(t * 2.5);


      }
      if (n.name === 'head') {
        n.rotation.x += isGallop ? 0.18 : isRoar ? -0.14 : 0.02 * Math.sin(t * 2.5);
      }

      // Crackling electric-arc tail whip stream
      if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.split('_')[1] || 0);
        const freq = isGallop ? 6.5 : 3.2;
        n.rotation.y += (isGallop ? 0.24 : 0.14) * Math.sin(t * freq - idx * 0.7);
        n.rotation.x += 0.1 * Math.cos(t * freq - idx * 0.5);
      }
    },
  });

    const _origBone = rigHandle.bone.bind(rigHandle);
  rigHandle.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if (boneName !== 'head' || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      {
        const lx0 = pivot[0] - origin[0];
        const ly0 = pivot[1] - origin[1];
        const lz0 = pivot[2] - origin[2];
        const clearSem = (wx, wy, wz) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.clear(gx, gy, gz);
          }
        };
        const stampSem = (wx, wy, wz, col, mat) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.set(gx, gy, gz, col, mat);
          }
        };
        // Option B eyes in-place: clear old voxels, carve 1-voxel recessed dark socket,
        // place layered eye_cornea + 1-voxel brow overhang & hard-edge eyelid_skin shutter (LOD0 & LOD1)
        for (const s of [-1, 1]) {
          const ex = s * 6;
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                clearSem(ex + s * ox, 59 + oy, 34 + oz);
              }
            }
          }
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(ex - s, 59 + oy, 34 + oz, 0x0e0f12, 1);
            }
          }
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isPupil = ox === 0 && oy === 0 && oz === 1;
                stampSem(ex + s * ox, 59 + oy, 34 + oz, isPupil ? 0x121824 : 0x4cd4ff, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 59 + 2, 34 + oz, 0x384357, 'eyelid_skin');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 59 - 1, 34 + oz, 0x384357, 'eyelid_skin');
            }
          }
        }
      }
    });
  };
  const _pbrOrigBone = rigHandle.bone.bind(rigHandle);
  rigHandle.bone = (bName, parent, origin, dims, anchor, sculptFn) =>
    typeof sculptFn !== 'function' ? _pbrOrigBone(bName, parent, origin, dims, anchor, sculptFn) : _pbrOrigBone(bName, parent, origin, dims, anchor, (g, ...rest) => {
      const bn = String(bName || '');

const _I6W12_SEM_PAL = [[0x263847, 'fur'], [0x385266, 'fur'], [0x4f7087, 'fur'], [0x2f4557, 'fur'], [0x9cb4c7, 'fur'], [0x5cd8ff, 'emissive_rune'], [0xd9fbff, 'emissive_rune'], [0x6ce5ff, 'emissive_rune'], [0x2ca8e8, 'emissive_rune'], [0x1d68a8, 'fur'], [0xe6b83c, 'plaster'], [0xffe27a, 'plaster'], [0xa67724, 'plaster'], [0xff9f45, 'plaster'], [0x5c6d7a, 'iron'], [0x8da4b5, 'iron'], [0x1d2329, 'plaster'], [0x4ad4ff, 'emissive_rune'], [0x18232d, 'fur'], [0x3d1c29, 'skin_living'], [0x7e4254, 'skin_living'], [0x2e2420, 'skin_living'], [0xc26e82, 'skin_living']];
function _i6w12PickMat(rgb, fallback) {
  const r = (rgb >>> 16) & 255, gr = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback;
  let bestD = 1e9;
  for (let k = 0; k < _I6W12_SEM_PAL.length; k += 1) {
    const [hx, mk] = _I6W12_SEM_PAL[k];
    const dr = r - ((hx >>> 16) & 255);
    const dg = gr - ((hx >>> 8) & 255);
    const db = b - (hx & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) {
      bestD = d;
      best = mk;
    }
  }
  return best;
}
      const primary = /hoof|horn|antler/.test(bn) ? 'plaster' : 'fur';
      g.materialKeys = [primary];
      g._matIndexByKey = new Map([[primary, 1]]);
      const out = typeof sculptFn === 'function' ? sculptFn(g, ...rest) : undefined;
      if (g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          const mk = _i6w12PickMat(rgb, primary);
          if (mk !== primary) g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
        }
      }
      return out;
    });

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Pelvis, Sleek Torso, 2-Segment Arched Neck & Electric-Arc Tail
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -18, to: -4, pivot: -10, bend: 0.22 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 14, pivot: -4, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 14, to: 21, pivot: 14, bend: 0.44 },
    { name: 'neck_1', parent: 'neck_0', from: 21, to: 27, pivot: 21, bend: 0.44 },
    { name: 'tail_0', parent: 'pelvis', from: -31, to: -18, pivot: -18, bend: 0.42 },
    { name: 'tail_1', parent: 'tail_0', from: -45, to: -31, pivot: -31, bend: 0.42 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const isNeck = name.startsWith('neck_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(BEAST_SECTIONS, pivot, isTail ? 1 : -1, bend, isTail || isNeck ? 4 : 2);
    const [pivotCy] = BEAST_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = BEAST_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = BEAST_SECTIONS(to);
    const THUNDER_RELIEF = (x, y, z) => coatFlowRelief(x, y, z, 0.48, 0.15, 61) + 0.30;
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + (isTail ? 6 : 6);
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 8;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ point, loft }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loftAnatomical(point, BEAST_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeBeastBody(x, y, z, v, u, depth),
          { relief: THUNDER_RELIEF, maxReliefPad: 2.0 }
        );

        // Glowing swept electric-blue lightning mane along dorsal torso & neck
        if (name === 'torso' || isNeck) {
          for (let z = from + 2; z <= to - 2; z++) {
            const [cy, , ry] = BEAST_SECTIONS(z);
            const topY = Math.round(cy + ry);
            const spikeH = (z % 3 === 0) ? 5 : 3;
            for (let dy = 0; dy <= spikeH; dy++) {
              const col =
                dy >= spikeH - 1
                  ? PAL.arcCore
                  : dy >= spikeH - 2
                    ? PAL.arcBright
                    : PAL.arcBlue;
              point(0, topY + dy, z, col);
              if (dy <= spikeH - 2) {
                point(-1, topY + dy, z, PAL.maneDeep);
                point(1, topY + dy, z, PAL.maneDeep);
              }
            }
          }
        }

        // Crackling lightning-arc filaments streaming along tail_1
        if (name === 'tail_1') {
          for (let z = from; z <= to - 2; z += 2) {
            const [cy, rx] = BEAST_SECTIONS(z);
            const ty = Math.round(cy);
            const spread = Math.round(rx + 2);
            point(-spread, ty + ((z & 2) ? 1 : -1), z, PAL.arcBright);
            point(spread, ty + ((z & 2) ? -1 : 1), z, PAL.arcBright);
            point(0, ty + 3, z, PAL.arcCore);
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Noble Charger Skull, Spiraled Golden Thunder-Horn Crown & Blazing Cyan Eyes
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(BEAST_SECTIONS, 27, -1, 0.42, 4);
  part(
    'head',
    'neck_1',
    [0, 56, 27],
    [evenLo(-11), evenLo(47), evenLo(Math.min(20, headPlug.from))],
    [11, 78, 54],
    ({ point, loft, rod }) => {
      headPlug.draw(loft, PAL.coatDeep);
      // Generous solid cranial throat housing behind & below jaw hinge (zero throat leaks)
      fillEllipsoid(point, 0, 55.5, 25.5, 8.6, 8.4, 7.6, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(BEAST_SECTIONS, 27, 45, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 45) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeBeastHead(x, y, z);
      });

      // Signature spiraled golden thunder-horn spear projecting forward-upward from brow
      rod(
        [
          [0, 62.0, 34.0, 2.8],
          [0, 67.5, 39.5, 2.2],
          [0, 72.5, 45.0, 1.5],
          [0, 76.5, 50.5, 0.9],
        ],
        (x, y, z) => {
          if (z >= 48) return PAL.hornTip;
          return ((Math.round(y) + Math.round(z)) & 2) === 0 ? PAL.hornBright : PAL.hornGold;
        }
      );

      // Swept storm-crown side brow horns & alert equine ears
      for (const s of [-1, 1]) {
        // Side golden crown tines
        rod(
          [
            [s * 4.5, 62.0, 31.0, 1.8],
            [s * 7.5, 67.5, 28.0, 1.3],
            [s * 9.0, 72.0, 24.5, 0.9],
          ],
          (x, y) => (y >= 69 ? PAL.arcCore : PAL.hornBronze)
        );
        // Swept ears
        rod(
          [
            [s * 5.0, 61.5, 27.5, 1.6],
            [s * 7.0, 65.5, 23.0, 1.1],
          ],
          (x, y) => (y >= 64 ? PAL.arcBright : PAL.coatDeep)
        );
        // Blazing electric-cyan eyes
        point(s * 6, 59, 34, PAL.eyeArc);
        point(s * 6, 59, 35, PAL.eyePupil);
        point(s * 6, 60, 35, PAL.eyeGlint, 'eye_cornea');
        point(s * 7, 59, 34, PAL.eyeArc);
      }

      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Articulated Charger Lower Jaw (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-8), evenLo(48), evenLo(22)],
    [8, 61, 46],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-2.177, 56, 27, 4], [2.177, 56, 27, 4]], mouth.meta.gum);
      loft(BEAST_SECTIONS, jawHinge[2], 45, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. FOUR SWIFT UNGULATE LEGS WITH LIGHTNING GREAVES & STORM-IRON HOOVES
  //    `leg_{FL,FR,BL,BR}_{upper,lower} -> hoof_{FL,FR,BL,BR}` strictly flush at y = 0
  // --------------------------------------------------------------------------
  const legDefs = [
    { key: 'FL', parent: 'torso', s: -1, zHip: 9, zKnee: 9, zFoot: 10 },
    { key: 'FR', parent: 'torso', s: 1, zHip: 9, zKnee: 9, zFoot: 10 },
    { key: 'BL', parent: 'pelvis', s: -1, zHip: -13, zKnee: -16, zFoot: -14 },
    { key: 'BR', parent: 'pelvis', s: 1, zHip: -13, zKnee: -16, zFoot: -14 },
  ];

  for (const { key, parent, s, zHip, zKnee, zFoot } of legDefs) {
    const sx = s * 8;

    // Muscular streamlined upper leg
    part(
      `leg_${key}_upper`,
      parent,
      [sx, 34, zHip],
      [evenLo(sx - 5), evenLo(18), evenLo(Math.min(zHip, zKnee) - 5)],
      [sx + 5, 40, Math.max(zHip, zKnee) + 5],
      ({ rod }) => {
        rod(
          [
            [sx, 35, zHip, 4.0],
            [sx, 27, Math.round((zHip + zKnee) / 2), 3.2],
            [sx, 20, zKnee, 2.6],
          ],
          (x, y) => (y >= 28 ? PAL.coatDeep : PAL.coatMid)
        );
      }
    );

    // Lightning-etched metallic greave cannon bone & glowing fetlock sparks
    part(
      `leg_${key}_lower`,
      `leg_${key}_upper`,
      [sx, 20, zKnee],
      [evenLo(sx - 4), evenLo(4), evenLo(Math.min(zKnee, zFoot) - 4)],
      [sx + 4, 23, Math.max(zKnee, zFoot) + 4],
      ({ point, rod }) => {
        rod(
          [
            [sx, 20, zKnee, 2.5],
            [sx, 12, Math.round((zKnee + zFoot) / 2), 2.2],
            [sx, 5, zFoot, 2.2],
          ],
          (x, y) => {
            if (y >= 11 && y <= 17) return (Math.round(y) & 1) === 0 ? PAL.greaveSteel : PAL.greaveTrim;
            if (y <= 8) return PAL.runeCyan;
            return PAL.coatDeep;
          }
        );
        // Trailing electric-blue fetlock tufts
        point(sx, 7, zFoot - 3, PAL.arcBright);
        point(sx, 6, zFoot - 4, PAL.arcCore);
      }
    );

    // Heavy storm-iron cloven thunder-hoof strictly flush at y = 0..1
    part(
      `hoof_${key}`,
      `leg_${key}_lower`,
      [sx, 5, zFoot],
      [evenLo(sx - 4), 0, evenLo(zFoot - 4)],
      [sx + 4, 7, zFoot + 5],
      ({ point, rod }) => {
        rod(
          [
            [sx, 5, zFoot, 2.2],
            [sx, 2, zFoot, 2.5],
          ],
          PAL.hoofDark
        );
        // Heavy armored storm-iron hoof sole flush at y = 0..1 with glowing cyan rim
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 3; dz++) {
            if (Math.abs(dx) + Math.abs(dz) <= 4) {
              const isRim = dz >= 2 || Math.abs(dx) === 2;
              point(sx + dx, 0, zFoot + dz, PAL.hoofDark);
              point(sx + dx, 1, zFoot + dz, isRim ? PAL.hoofGlow : PAL.greaveSteel);
            }
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

export const MOTION_PROFILE = THUNDERHOOF_MOTION_PROFILE;
export const motionProfile = THUNDERHOOF_MOTION_PROFILE;
export const MOTION_FIT = THUNDERHOOF_MOTION_FIT;
export const motionFit = THUNDERHOOF_MOTION_FIT;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionFit: MOTION_FIT,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '雷蹄奔雷兽',
  nameEn: 'Thunder-Hoof Steppe Charger Beast',
  lore: '驰骋辽阔雷暴草原的绀蓝骏兽，疾奔摩擦生电蓄入额顶螺旋金角，放电突刺后金角过热发红时正是斩角最佳时机。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'large',
  ecosystemBiome: 'steppe_canyon',
  polityId: 'neutral_steppe_nomad_khanate',
  magicStoneTier: 'B',
  weaknessTag: 'frost',
  dietCategory: 'herbivore',
  trophicTier: 4,
  circadianHabit: 'diurnal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'steppe_canyon',
    'thunderhoof_beast',
    'creature_v3_2',
  ]),
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

function _w7b_orig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
