
function _semWrapRigBones(rigObj, bonePrimaryFn, hexTable, overrideFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const bn = String(bName || '');
      const primary = bonePrimaryFn(bn);
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      const out = sculptFn(g, ...rest);
      if (g && g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          let mk = overrideFn ? overrideFn(bn, rgb) : null;
          if (!mk) {
            let bestDist = Infinity;
            mk = primary;
            const r = (rgb >> 16) & 255, gr = (rgb >> 8) & 255, b = rgb & 255;
            for (let j = 0; j < hexTable.length; j += 1) {
              const hx = hexTable[j][0];
              const dr = r - ((hx >> 16) & 255);
              const dg = gr - ((hx >> 8) & 255);
              const db = b - (hx & 255);
              const d = dr * dr + dg * dg + db * db;
              if (d < bestDist) {
                bestDist = d;
                mk = hexTable[j][1];
              }
            }
          }
          if (mk === 'eye_cornea' || mk === 'eyelid_skin') continue;
          if (mk && mk !== primary) {
            g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
          }
        }
      }
      return out;
    }
  );
  return rigObj;
}

/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_abyss_lantern_shark.js
 * S5 Phase 2 (Wave P2F27 / Seat neon02) standalone V3.2 monster ecology module:
 * `c6_mhe_abyss_lantern_shark` (pack_c6_mh_monster_ecology_parts).
 *
 * Abyssal Lantern Shark (large deep-sea apex predator) V3.2 sculpt:
 * - Massive ink-navy and obsidian-slate shark body studded with rows of eerie
 *   cyan-teal bioluminescent photophores along flanks, gill ridges, and fin margins.
 * - Dedicated articulated forehead lantern stalk (`esca_lure`) arching over the snout
 *   with a glowing cyan-white abyssal esca bulb.
 * - Fierce underslung shark jaws articulated via `oralSculpt` (`oral: mouth.meta`)
 *   armed with double-row serrated ivory fangs, five sculpted vertical gill slits,
 *   and pale-cyan deep-sea predator eyes.
 * - Continuous multi-segment flexible spine (`spine_0..spine_3` + `tail_0..tail_2`)
 *   with seamless `loftSocketPlug` overlaps, broad hydrofoil pectoral fins (`fin_L`, `fin_R`),
 *   paired pelvic fins (`pelvic_L`, `pelvic_R`), towering sickle dorsal fin (`dorsal_fin`),
 *   and powerful asymmetric heterocercal shark tail fin (`tail_2`).
 * - Calibrated `JointConstraints`, `motionFit`, dual LOD (`LOD0` / `LOD1`), and
 *   apex aquatic `idle`, `swim`, `dash`, `run`, `dive`, `surface`, `roar`, and `attack` actions.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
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
      eyelidHex: "#38464c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#70e8ff",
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
        -0.192,
        0,
        0.352
      ],
      "max": [
        -0.128,
        0.064,
        0.48
      ]
    },
    "center": [
      -0.16,
      0.032,
      0.416
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e8b832",
    "eyelidHex": "#10141c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b832",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.192,
        0,
        0.352
      ],
      "max": [
        0.224,
        0.064,
        0.48
      ]
    },
    "center": [
      0.208,
      0.032,
      0.416
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "VerticalSlit",
    "irisHex": "#e8b832",
    "eyelidHex": "#10141c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b832",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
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


export const ITEM_ID = 'c6_mhe_abyss_lantern_shark';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
export const VOXEL_SIZE_M = 0.032;

const RIG_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'dive',
  'surface',
  'bank',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_tail_sweep',
  'attack_charge',
  'attack_breach_slam',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const availableActions = Object.freeze([
  ...RIG_ACTIONS,
  'dash',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.72, nightGlow: 0.55, moodTint: 'predator_gold' });

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.224, -0.032, 0.32]),
      max: Object.freeze([-0.128, 0.16, 0.48]),
    }),
    center: Object.freeze([-0.176, 0.048, 0.4]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.032,
    pupilShape: 'VerticalSlit',
    irisHex: 0xe8b832,
    eyelidHex: 0x10141c,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.16, -0.032, 0.32]),
      max: Object.freeze([0.256, 0.16, 0.48]),
    }),
    center: Object.freeze([0.208, 0.048, 0.4]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.032,
    pupilShape: 'VerticalSlit',
    irisHex: 0xe8b832,
    eyelidHex: 0x10141c,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const motionProfile = Object.freeze({
  archetype: 'aquatic',
  idle: 'coil',
  tailLag: 0.92,
  strideHz: 1.55,
  sway: 0.14,
  bob: 0.018,
  jawOpen: 0.62,
  curiosity: 0.16,
  availableActions: RIG_ACTIONS,
  intelligenceTier: 'Low',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'gel',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -14 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const SHARK_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.20, 0.20], ry: [-0.26, 0.26], rz: [-0.12, 0.12], bend: 0.28 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.64], ry: [0, 0], rz: [0, 0] }),
  esca_lure: jointLimits('esca_lure', false, { rx: [-0.30, 0.30], ry: [-0.36, 0.36], rz: [-0.28, 0.28] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.18, 0.18], ry: [-0.30, 0.30], rz: [-0.12, 0.12], bend: 0.32 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.20, 0.20], ry: [-0.36, 0.36], rz: [-0.14, 0.14], bend: 0.38 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.22, 0.22], ry: [-0.42, 0.42], rz: [-0.16, 0.16], bend: 0.44 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.24], ry: [-0.48, 0.48], rz: [-0.18, 0.18], bend: 0.50 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.24], ry: [-0.54, 0.54], rz: [-0.20, 0.20], bend: 0.56 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.26, 0.26], ry: [-0.62, 0.62], rz: [-0.22, 0.22], bend: 0.64 }),
  fin_L: jointLimits('fin_L', false, { rx: [-0.36, 0.36], ry: [-0.42, 0.42], rz: [-0.45, 0.45] }),
  fin_R: jointLimits('fin_R', false, { rx: [-0.36, 0.36], ry: [-0.42, 0.42], rz: [-0.45, 0.45] }),
  pelvic_L: jointLimits('pelvic_L', false, { rx: [-0.28, 0.28], ry: [-0.32, 0.32], rz: [-0.32, 0.32] }),
  pelvic_R: jointLimits('pelvic_R', false, { rx: [-0.28, 0.28], ry: [-0.32, 0.32], rz: [-0.32, 0.32] }),
  dorsal_fin: jointLimits('dorsal_fin', false, { rx: [-0.10, 0.10], ry: [-0.20, 0.20], rz: [-0.18, 0.18] }),
});

const PALETTE = Object.freeze({
  abyssBlack: 0x0b1220,
  abyssNavy: 0x132038,
  abyssSlate: 0x1e3050,
  bellySlate: 0x354b6e,
  bellyPale: 0x4b658a,
  gillSlit: 0x060a12,
  gillRidge: 0x263d61,
  bioCore: 0x9efcf9,
  bioCyan: 0x22e8e0,
  bioHalo: 0x127d8f,
  lureStalk: 0x16243d,
  toothIvory: 0xf2eee4,
  toothBase: 0xd4cbb8,
  eyeGlow: 0x6ef7f0,
  eyeSlit: 0x070c14,
  finDark: 0x0f1a2e,
  finMid: 0x1a2c4a,
  gum: 0x2e2420,
  palate: 0x54222e,
  tongue: 0x994858,
});

function hideHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Heavy apex deep-sea shark profile: thick peduncle (-44) to broad blunt predator snout (+40).
const sharkProfile = axialProfile([
  [-45, 14.0, 1.5, 2.0],
  [-40, 14.0, 2.2, 2.8],
  [-32, 14.2, 3.4, 4.2],
  [-24, 14.4, 4.8, 5.8],
  [-14, 14.8, 6.4, 7.6],
  [-4, 15.2, 7.8, 8.8],
  [6, 15.4, 8.8, 9.6],
  [16, 15.0, 8.6, 9.0],
  [24, 14.4, 7.4, 7.6],
  [31, 13.8, 5.8, 5.8],
  [36, 13.4, 4.0, 3.8],
  [40, 13.2, 2.2, 2.2],
]);

function shadeAbyssShark(x, y, z, ny = 0, nx = 0) {
  const n = hideHash(x + 7, y + 19, z + 37);
  // Five vertical shark gill slits behind the head (z = 14..22)
  if (z >= 14 && z <= 22 && Math.abs(nx) > 0.72 && ny > -0.35 && ny < 0.35) {
    if (z % 2 === 0) return PALETTE.gillSlit;
    return PALETTE.gillRidge;
  }
  // Bioluminescent cyan photophore rows running along both flanks
  if (Math.abs(nx) > 0.74 && z >= -34 && z <= 28) {
    const onUpperRow = Math.abs(ny - 0.14) < 0.09;
    const onLowerRow = Math.abs(ny + 0.18) < 0.08;
    if ((onUpperRow || onLowerRow) && ((z % 4 + 4) % 4 === 0)) {
      return PALETTE.bioCyan;
    }
    if ((onUpperRow || onLowerRow) && ((z % 4 + 4) % 4 === 1)) {
      return PALETTE.bioHalo;
    }
  }
  // Pale abyssal slate underbelly
  if (ny < -0.45) {
    return n > 0.52 ? PALETTE.bellyPale : PALETTE.bellySlate;
  }
  // Deep ink-navy dorsal armor hide
  if (ny > 0.42) {
    return n > 0.55 ? PALETTE.abyssBlack : PALETTE.abyssNavy;
  }
  return n > 0.50 ? PALETTE.abyssSlate : PALETTE.abyssNavy;
}

function resolveActionName(action) {
  if (action === 'dash') return 'run';
  return action;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 11, 25];
  const mouth = oralSculpt(sharkProfile, {
    hinge,
    lip: (z) => 11.4 + 0.06 * (z - 25),
    tip: 39,
    baleen: false,
    skin: shadeAbyssShark,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  // Seamless socket plugs across all continuous flexible spine & tail joints
  const plugHead = loftSocketPlug(sharkProfile, 18, -1, 0.34, 3);
  const plugS1 = loftSocketPlug(sharkProfile, 6, 1, 0.36, 3);
  const plugS2 = loftSocketPlug(sharkProfile, -4, 1, 0.38, 3);
  const plugS3 = loftSocketPlug(sharkProfile, -14, 1, 0.40, 3);
  const plugT0 = loftSocketPlug(sharkProfile, -24, 1, 0.42, 3);
  const plugT1 = loftSocketPlug(sharkProfile, -32, 1, 0.42, 3);
  const plugT2 = loftSocketPlug(sharkProfile, -40, 1, 0.44, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'serpentine_aquatic', ctx, {
    oral: { ...mouth.meta, back: 29, tip: 36 },
    limits: SHARK_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions: RIG_ACTIONS,
    lodStep: 2,
  });
  _semWrapRigBones(model, (b) => 'scale', [[0x0b1220, 'scale'], [0x132038, 'scale'], [0x1e3050, 'scale'], [0x354b6e, 'scale'], [0x4b658a, 'scale'], [0x060a12, 'scale'], [0x263d61, 'scale'], [0x16243d, 'scale'], [0x0f1a2e, 'scale'], [0x1a2c4a, 'scale'], [0x9efcf9, 'emissive_rune'], [0x22e8e0, 'emissive_rune'], [0x127d8f, 'emissive_rune'], [0xf2eee4, 'plaster'], [0xd4cbb8, 'plaster'], [0x2e2420, 'skin_living'], [0x54222e, 'skin_living'], [0x994858, 'skin_living']], null);

  const part = sculptor(model);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    model.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (c && ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.set(ix, iy, iz, c, mat);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  // 1. SPINE_0 (massive muscular anterior shark trunk, z = 6..18)
  part('spine_0', 'root', [0, 15, 12], [-10, 4, 2], [10, 26, 22], (draw) => {
    draw.loft(sharkProfile, 6, 18, shadeAbyssShark, { capStart: true, capEnd: true });
    const [cyF, rxF, ryF] = sharkProfile(18);
    for (let step = 1; step <= 3; step++) {
      const zc = 18 + step;
      const sc = Math.sqrt(Math.max(0.08, 1 - (step / 3.4) ** 2));
      const rrx = Math.max(1, rxF * sc);
      const rry = Math.max(1, ryF * sc);
      for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
        for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
          if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
            draw.point(dx, Math.round(cyF + dy), zc, PALETTE.abyssBlack);
          }
        }
      }
    }
    const [cyB, rxB, ryB] = sharkProfile(6);
    for (let step = 1; step <= 3; step++) {
      const zc = 6 - step;
      const sc = Math.sqrt(Math.max(0.08, 1 - (step / 3.4) ** 2));
      const rrx = Math.max(1, rxB * sc);
      const rry = Math.max(1, ryB * sc);
      for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
        for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
          if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
            draw.point(dx, Math.round(cyB + dy), zc, PALETTE.abyssBlack);
          }
        }
      }
    }
  });

  // 2. HEAD (fierce broad shark head, 5 gill slits, glowing eyes, double-row upper fangs)
  partEye('head', 'spine_0', [0, 15, 18], [-10, 5, 11], [10, 25, 42], (draw, setMat) => {
    plugHead.draw(draw.loft, PALETTE.abyssBlack);
    draw.loft(sharkProfile, 18, 40, (x, y, z, v, u, depth) => {
      if (z >= 31 && z <= 33 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 14 : 12;
        if (y < yRoof) return null;
        if (y === yRoof && ax === 0) return PALETTE.palate;
        return shadeAbyssShark(x, y, z, v, u, depth);
      }
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shadeAbyssShark(x, y, z, v, u, depth);
      }
      return col;
    });
    // Interior-only sealed throat bulkhead at z = 25 wrapped in dark abyssal hide
    for (let x = -2; x <= 2; x++) {
      for (let y = 9; y <= 13; y++) draw.point(x, y, 25, mouth.meta.throat);
      draw.point(x, 8, 25, PALETTE.bellySlate);
    }
    for (let y = 9; y <= 13; y++) {
      for (const sx of [-3, 3]) draw.point(sx, y, 25, PALETTE.abyssNavy);
    }
    mouth.dentition(draw, true);

    // Glowing cyan-slit abyssal predator eyes aligned strictly to single LOD1 X-bins (L:[-6,-5], R:[6])
    // with y=[15,16] and z=[29..32] so both LOD0 and LOD1 produce 2/2 lateral clusters (zero 3/2 split)
    for (const [s, cxList] of [[-1, [-6, -5]], [1, [6]]]) {
      for (let y = 14; y <= 18; y++) {
        for (let z = 28; z <= 33; z++) {
          const isCore = y >= 15 && y <= 16 && z >= 29 && z <= 32;
          if (isCore) {
            // Solid dark inner backing so cornea only exposes its lateral outward face
            setMat(s < 0 ? -4 : 5, y, z, PALETTE.abyssBlack, 'eyelid_skin');
            for (const x of cxList) {
              const col = (y === 16 && (z === 30 || z === 31)) ? PALETTE.eyeSlit : PALETTE.eyeGlow;
              setMat(x, y, z, col, 'eye_luminous');
            }
          } else if (y >= 17 || y === 14 || z === 28 || z === 33) {
            for (const x of [s * 5, s * 6]) {
              setMat(x, y, z, PALETTE.abyssBlack, 'eyelid_skin');
            }
          }
        }
      }
      // Double-row serrated upper shark fangs along jaw rim
      for (let z = 27; z <= 37; z += 2) {
        const w = Math.max(1, Math.round(4.6 - (z - 27) * 0.30));
        draw.point(s * w, 11, z, PALETTE.toothIvory);
        draw.point(s * w, 10, z, PALETTE.toothIvory);
        if (w >= 2) draw.point(s * (w - 1), 11, z + 1, PALETTE.toothBase);
      }
    }
  });

  // 3. ESCA LURE (`esca_lure`, arched bioluminescent forehead lantern stalk parented to `head`)
  part('esca_lure', 'head', [0, 21, 27], [-4, 15, 25], [4, 32, 48], (draw) => {
    // Arched abyssal fishing stalk curving up and forward over snout
    draw.rod(
      [
        [0, 21.0, 27.5, 1.35],
        [0, 26.5, 31.0, 1.10],
        [0, 29.2, 37.5, 0.95],
        [0, 26.8, 43.0, 0.85],
        [0, 22.8, 45.2, 0.75],
      ],
      PALETTE.lureStalk,
    );
    // Glowing cyan-white photophore lantern esca bulb dangling in front of jaws
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          const d = Math.hypot(dx, dy, dz);
          if (d <= 2.3) {
            const col = d <= 1.15 ? PALETTE.bioCore : d <= 1.85 ? PALETTE.bioCyan : PALETTE.bioHalo;
            draw.point(dx, 20 + dy, 45 + dz, col);
          }
        }
      }
    }
    // Delicate glowing lantern lure filaments beneath the esca bulb
    draw.point(0, 17, 45, PALETTE.bioCyan);
    draw.point(-1, 18, 46, PALETTE.bioCore);
    draw.point(1, 18, 46, PALETTE.bioCore);
  });

  // 4. JAW (articulated fierce lower shark jaw with double-row serrated fangs via oralSculpt)
  part('jaw', 'head', hinge, [-7, 5, 23], [7, 15, 40], (draw) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    draw.rod([[-1.847, 11, 25, 2.75], [1.847, 11, 25, 2.75]], PALETTE.abyssNavy);
    draw.loft(sharkProfile, 24, 38, (x, y, z, v, u, depth) => {
      if (z >= 31 && z <= 33 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yTop = ax <= 1 ? 8 : 10;
        if (y > yTop) return null;
        if (y === yTop && ax === 0) return PALETTE.tongue;
        return shadeAbyssShark(x, y, z, v, u, depth);
      }
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeAbyssShark(x, y, z, v, u, depth);
      }
      return col;
    });
    for (let z = 31; z <= 33; z++) {
      for (let x = -2; x <= 2; x++) draw.point(x, 7, z, PALETTE.bellySlate);
    }
    draw.point(0, 8, 34, PALETTE.bellySlate);
    mouth.dentition(draw, false);

    // Double-row serrated lower fangs angling upward into mouth cavity
    for (const s of [-1, 1]) {
      for (let z = 28; z <= 36; z += 2) {
        const w = Math.max(1, Math.round(4.0 - (z - 28) * 0.28));
        draw.point(s * w, 12, z, PALETTE.toothIvory);
        if (w >= 2) draw.point(s * (w - 1), 12, z - 1, PALETTE.toothBase);
      }
    }
  });

  // 5-6. BROAD HYDROFOIL PECTORAL FINS (`fin_L`, `fin_R`) touching y = 0 cleanly with glowing rim
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -24 : 6;
    const xHi = s < 0 ? -6 : 24;
    part(`fin_${tag}`, 'spine_0', [s * 8, 9, 14], [xLo, 0, -4], [xHi, 13, 18], (draw) => {
      for (let i = 0; i <= 15; i++) {
        const t = i / 15;
        const x = s * (8 + i);
        const y = Math.max(0, Math.round(8.8 - t * 8.8));
        const zLead = Math.round(15.5 - t * 12.0);
        const chord = Math.max(2, Math.round(10.0 * (1 - t * 0.72)));
        for (let dz = 0; dz <= chord; dz++) {
          const z = zLead - dz;
          const isTrailGlow = dz === chord && i % 2 === 0;
          const col = isTrailGlow
            ? PALETTE.bioCyan
            : dz === 0
              ? PALETTE.abyssBlack
              : dz === chord - 1
                ? PALETTE.bioHalo
                : PALETTE.finMid;
          draw.point(x, y, z, col);
          if (i < 8 && dz < chord - 1) draw.point(x, y + 1, z, PALETTE.finDark);
        }
      }
    });
  }

  // 7. SPINE_1 (muscular dorsal-crest mid-body, z = -4..6)
  part('spine_1', 'spine_0', [0, 15, 6], [-10, 4, -6], [10, 26, 14], (draw) => {
    plugS1.draw(draw.loft, PALETTE.abyssBlack);
    draw.loft(sharkProfile, -4, 6, shadeAbyssShark);
  });

  // 8. TOWERING SICKLE DORSAL FIN (`dorsal_fin`, parented to `spine_1`, glowing cyan edge)
  part('dorsal_fin', 'spine_1', [0, 24, 5], [-3, 20, -14], [3, 41, 10], (draw) => {
    for (let dy = 0; dy <= 16; dy++) {
      const t = dy / 16;
      const y = 24 + dy;
      const zLead = Math.round(7.5 - Math.pow(t, 1.15) * 14.0);
      const chord = Math.max(2, Math.round(11.5 * (1 - t * 0.76)));
      const halfX = dy < 5 ? 1 : 0;
      for (let dz = 0; dz <= chord; dz++) {
        const z = zLead - dz;
        const isTrailGlow = dz === chord && dy % 2 === 0;
        const col = isTrailGlow
          ? PALETTE.bioCyan
          : dz === 0
            ? PALETTE.abyssBlack
            : dz === chord - 1
              ? PALETTE.bioHalo
              : PALETTE.finMid;
        for (let dx = -halfX; dx <= halfX; dx++) {
          draw.point(dx, y, z, col);
        }
      }
    }
  });

  // 9-10. PAIRED VENTRAL PELVIC FINS (`pelvic_L`, `pelvic_R`) touching y = 0 cleanly
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -13 : 2;
    const xHi = s < 0 ? -2 : 13;
    part(`pelvic_${tag}`, 'spine_1', [s * 4, 7, -1], [xLo, 0, -12], [xHi, 9, 2], (draw) => {
      for (let i = 0; i <= 7; i++) {
        const t = i / 7;
        const x = s * Math.round(3.5 + t * 7.5);
        const y = Math.max(0, Math.round(6.6 - t * 6.6));
        const chord = Math.max(2, Math.round(6.0 - t * 2.6));
        for (let dz = 0; dz <= chord; dz++) {
          const z = -1 - Math.round(t * 3.5) - dz;
          const col = dz === chord ? PALETTE.bioHalo : dz === 0 ? PALETTE.abyssBlack : PALETTE.finMid;
          draw.point(x, y, z, col);
        }
      }
    });
  }

  // 11. SPINE_2 (mid-posterior body, z = -14..-4)
  part('spine_2', 'spine_1', [0, 15, -4], [-9, 4, -16], [9, 25, 4], (draw) => {
    plugS2.draw(draw.loft, PALETTE.abyssBlack);
    draw.loft(sharkProfile, -14, -4, shadeAbyssShark);
  });

  // 12. SPINE_3 (posterior trunk + second dorsal fin & ventral anal fin, z = -24..-14)
  part('spine_3', 'spine_2', [0, 14, -14], [-7, 2, -26], [7, 27, -6], (draw) => {
    plugS3.draw(draw.loft, PALETTE.abyssBlack);
    draw.loft(sharkProfile, -24, -14, shadeAbyssShark);

    // Second swept dorsal fin & opposing ventral anal fin with bioluminescent tip
    for (let z = -23; z <= -15; z++) {
      const t = (-15 - z) / 8;
      const h = Math.max(1, Math.round(5.0 * (1 - t * 0.65)));
      const [cy, , ry] = sharkProfile(z);
      const topY = Math.floor(cy + ry);
      const botY = Math.ceil(cy - ry);
      for (let dy = 0; dy <= h; dy++) {
        const col = dy === h ? PALETTE.bioCyan : z === -15 ? PALETTE.abyssBlack : PALETTE.finMid;
        draw.point(0, topY + dy, z, col);
        draw.point(0, Math.max(2, botY - dy), z, dy === h ? PALETTE.bioHalo : PALETTE.finDark);
      }
    }
  });

  // 13. TAIL_0 (muscular anterior caudal trunk, z = -32..-24)
  part('tail_0', 'spine_3', [0, 14, -24], [-6, 7, -34], [6, 22, -16], (draw) => {
    plugT0.draw(draw.loft, PALETTE.abyssBlack);
    draw.loft(sharkProfile, -32, -24, shadeAbyssShark);
  });

  // 14. TAIL_1 (thick caudal peduncle with lateral swimming keel, z = -40..-32)
  part('tail_1', 'tail_0', [0, 14, -32], [-5, 9, -42], [5, 20, -24], (draw) => {
    plugT1.draw(draw.loft, PALETTE.abyssBlack);
    draw.loft(sharkProfile, -40, -32, shadeAbyssShark);
    // Lateral hydrodynamic keel ridges
    for (let z = -40; z <= -33; z++) {
      draw.point(-3, 14, z, PALETTE.bioHalo);
      draw.point(3, 14, z, PALETTE.bioHalo);
    }
  });

  // 15. TAIL_2 (powerful asymmetric heterocercal shark tail fin, z = -58..-40)
  part('tail_2', 'tail_1', [0, 14, -40], [-4, 1, -60], [4, 36, -32], (draw) => {
    plugT2.draw(draw.loft, PALETTE.abyssBlack);
    draw.loft(sharkProfile, -44, -40, shadeAbyssShark);

    // Sweeping tall upper heterocercal lobe (extends high & back to y = 34, z = -58)
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const z = -40 - i;
      const yLead = Math.round(15.5 + Math.pow(t, 0.92) * 18.5);
      const bladeW = Math.max(2, Math.round(6.8 * (1 - t * 0.62)));
      for (let dw = 0; dw <= bladeW; dw++) {
        const y = yLead - dw;
        if (y < 14) continue;
        const col = dw === bladeW && i % 2 === 0
          ? PALETTE.bioCyan
          : dw === 0
            ? PALETTE.abyssBlack
            : dw === bladeW - 1
              ? PALETTE.bioHalo
              : PALETTE.finMid;
        draw.point(0, y, z, col);
        if (i < 7 && dw < bladeW - 1) {
          draw.point(-1, y, z, PALETTE.finDark);
          draw.point(1, y, z, PALETTE.finDark);
        }
      }
    }

    // Shorter powerful lower shark tail blade (extends down to y = 2, z = -51)
    for (let i = 0; i <= 11; i++) {
      const t = i / 11;
      const z = -40 - i;
      const yLead = Math.max(2, Math.round(13.0 - Math.pow(t, 0.90) * 11.0));
      const bladeW = Math.max(1, Math.round(4.8 * (1 - t * 0.68)));
      for (let dw = 0; dw <= bladeW; dw++) {
        const y = yLead + dw;
        if (y > 14) continue;
        const col = dw === bladeW && i % 2 === 0
          ? PALETTE.bioCyan
          : dw === 0
            ? PALETTE.abyssBlack
            : PALETTE.finMid;
        draw.point(0, y, z, col);
      }
    }
  });

  const handle = model.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec) => baseAnimate(timeSec, resolveActionName(action), dtSec);
  if (typeof handle.bindMotion === 'function') {
    const baseBind = handle.bindMotion.bind(handle);
    handle.bindMotion = (opts = {}) => {
      const ctrl = baseBind(opts);
      if (ctrl && typeof ctrl.setAction === 'function') {
        const baseSet = ctrl.setAction.bind(ctrl);
        ctrl.setAction = (action, ...rest) => baseSet(resolveActionName(action), ...rest);
      }
      return ctrl;
    };
  }
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.78, y: 0, z: -1.90 }),
  max: Object.freeze({ x: 0.78, y: 1.32, z: 1.54 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.56,
  height: 3.10,
  center: Object.freeze({ x: 0, y: 0.56, z: -0.15 }),
});

function _w7b_orig_createInstance() {
  const inst = new IsekaiMonsterEcologyArchetypeBase({
    id: ITEM_ID,
    name: '深海灯鲛',
    nameEn: 'Abyssal Lantern Shark',
    lore: '游猎于幽暗海底裂谷与暗河深潭的掠食魔鲨，深墨蓝黑厚实躯体镶嵌幽青生物发光斑列，前额弯弧钓竿悬垂发光灯笼诱饵，配备双排利齿巨颌、镰刀背鳍与强劲歪形尾鳍。',
    tags: ['monster', 'ecology', 'abyssal_shark', 'abyss_lantern_shark', 'bioluminescent', 'aquatic'],
    icon: `icon_${ITEM_ID}`,
    rigCategory: 'serpentine_aquatic',
    voxelSize: VOXEL_SIZE_M,
    combatStats: {
      level: 11,
      maxHp: 185,
      ac: 19,
      speed: 10.5,
      abilities: { STR: 22, DEX: 15, CON: 20, INT: 6, WIS: 14, CHA: 8 },
      actions: ['attack_bite', 'attack_tail_sweep', 'attack_charge', 'attack_breach_slam', 'roar'],
      xpReward: 840,
    },
    primaryStratumIndex: 5,
    habitatStrata: ['subterranean_abyss_trench', 'deep_cavern_rift'],
    dietCategory: 'carnivore',
    trophicTier: 5,
    preyIds: ['blueback_mackerel', 'abyssal_squid'],
    predatorIds: [],
    circadianHabit: 'subterranean_aseasonal',
    magicStoneTier: 'A',
    ecologicalWeaknesses: [
      {
        id: 'wk_abyss_shark_shatter_esca',
        mechanismType: 'thunder_shatter_esca_lure',
        triggerTags: ['thunder', 'lightning', 'piercing'],
        requiredToolOrElement: 'thunder_piercing',
        checkSkill: '自然',
        checkDc: 16,
        damageMultiplier: 1.6,
      },
    ],
  });
  inst.sizeTier = 'colossal_megafauna';
  return inst;
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.c6_mh_ecology.${ITEM_ID}.name`,
  i18nLoreKey: `pack.c6_mh_ecology.${ITEM_ID}.lore`,
  name: '深海灯鲛',
  nameEn: 'Abyssal Lantern Shark',
  lore: '游猎于幽暗海底裂谷与暗河深潭的掠食魔鲨，深墨蓝黑厚实躯体镶嵌幽青生物发光斑列，前额弯弧钓竿悬垂发光灯笼诱饵，配备双排利齿巨颌、镰刀背鳍与强劲歪形尾鳍。',
  category: 'monster',
  subCategory: 'abyssal_aquatic_monster',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  craftTier: MASTER,
  rigCategory: 'serpentine_aquatic',
  sizeTier: 'colossal_megafauna',
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze([
    'monster',
    'ecology',
    'abyssal_shark',
    'abyss_lantern_shark',
    'bioluminescent',
    'aquatic',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    sizeTier: 'colossal_megafauna',
    bodySizeM: 3.10,
    withersHeightM: 1.28,
    shoulderHeightM: 1.28,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
