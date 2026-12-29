/**
 * @file src/content/packs/monsters/b6_p2_boss_karst_abyss_hydra_matriarch.js
 * S5_PHASE2 | Wave P2F04 | Seat neon04
 *
 * Asset: `c2_mon_boss_karst_abyss_hydra_matriarch`
 * Pack: `pack_c2_monsters_isekai_ecology`
 * Name: 喀斯特深渊九头蛇母首领 / Karst-Abyss Hydra Matriarch
 *
 * V3.2 Colossal Boss Craft & Rig Highlights:
 * - Karst-limestone and abyssal-slate scaled axial spine (`pelvis -> torso -> neck_0 -> neck_1 -> head`)
 *   plus 4-segment aquatic whip tail (`tail_0..3`), seamlessly joined via `axialProfile` + `loft`
 *   + `loftSocketPlug` across every joint.
 * - Central matriarch hydra skull (`head`) + independent hinged `jaw` sculpted via `oralSculpt`
 *   (deep vaulted palate, sealed dark pharynx, elongated fangs, forked venom tongue, `oral: mouth.meta`).
 * - Dual flanking shoulder serpent heads (`crest_L` / `crest_R`) driven by `crestLag: 0.42` for the
 *   iconic multi-headed hydra boss silhouette.
 * - Four heavy webbed aquatic limbs (`leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR}`)
 *   with thick continuous joints grounded flush at y = 0 on both LOD0 and LOD1, paired with
 *   `motionFit` (`preset: 'heavy'`, FL/FR/BL/BR contacts) and 19 valid `CreatureActions.js` clips.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "draconic_wyrm_serpent",
  archetype: "draconic_winged_apex",
  intelligenceTier: "High",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#342c28",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.68,
      eyeGlowHex: "#ffb02e",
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
        -0.225,
        0.075,
        0.225
      ],
      "max": [
        -0.15,
        0.15,
        0.3
      ]
    },
    "center": [
      -0.1875,
      0.1125,
      0.2625
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#62f098",
    "eyelidHex": "#243c32",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#62f098",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.15,
        0.075,
        0.225
      ],
      "max": [
        0.225,
        0.15,
        0.3
      ]
    },
    "center": [
      0.1875,
      0.1125,
      0.2625
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#62f098",
    "eyelidHex": "#243c32",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#62f098",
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


export const ASSET_ID = 'c2_mon_boss_karst_abyss_hydra_matriarch';
export const PACK_ID = 'pack_c2_monsters_isekai_ecology';
const VOXEL_SIZE_M = 0.025;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Karst-limestone, abyssal-slate, bioluminescent cyan & toxic-maw boss palette (never 0)
const PAL = Object.freeze({
  // Abyssal deep-water reptile scales
  scaleAbyss: 0x1a2838,
  scaleSlate: 0x263c52,
  scaleTeal: 0x2d546b,
  scaleBelly: 0x6f8591,
  underCore: 0x162230,
  // Karst limestone armor ridges & dorsal plates
  karstDark: 0x5c6266,
  karstMid: 0x82888a,
  karstLight: 0xaab0ae,
  karstMoss: 0x3b6352,
  // Bioluminescent abyssal fin membranes & glow veins
  finDeep: 0x1d6c7a,
  finCyan: 0x38bdd1,
  finGlow: 0x8ef5ff,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x5e2545,
  gum: 0x2e2420,
  tongue: 0xc24874,
  fangIvory: 0xf4ead2,
  // Eyes & clawed webbed feet
  eyeRim: 0x131d29,
  eyeGlow: 0x7df9ff,
  eyeCore: 0xe6ffff,
  webMembrane: 0x2a6978,
  clawDark: 0x3a3e44,
  clawIvory: 0xcac2ae,
  solePad: 0x222c36,
});

function shadeHydraScale(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Karst limestone dorsal ridge armor along spine
  if (v > 0.45 && Math.abs(x) <= 10) {
    if (Math.abs(x) <= 2 && z % 4 === 0) return PAL.finCyan;
    if (n > 0.72) return PAL.karstLight;
    if (n > 0.32) return PAL.karstMid;
    return n > 0.14 ? PAL.karstDark : PAL.karstMoss;
  }
  // Bioluminescent lateral spots along flanks
  if (Math.abs(v) < 0.25 && ((x + z) & 7) === 0 && n > 0.65) {
    return PAL.finCyan;
  }
  // Pale armored ventral belly scutes
  if (v < -0.48) {
    return (z & 3) === 0 ? PAL.scaleTeal : PAL.scaleBelly;
  }
  if (n > 0.7) return PAL.scaleTeal;
  if (n > 0.28) return PAL.scaleSlate;
  return PAL.scaleAbyss;
}

function shadeLimbScale(x, y, z) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (y >= 20 && n > 0.68) return PAL.karstMid;
  if (n > 0.65) return PAL.scaleTeal;
  if (n > 0.25) return PAL.scaleSlate;
  return PAL.scaleAbyss;
}

export const EYE_PROFILE = Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.72, nightGlow: 0.55, moodTint: 'predator_gold' });

export const HYDRA_MOTION_PROFILE = Object.freeze({
  archetype: 'colossal_boss',
  anatomicalPreset: 'heavy',
  bendSign: -1,
  idle: 'guard',
  strideHz: 1.24,
  sway: 0.048,
  lateral: 0.04,
  counter: 0.052,
  tailLag: 0.85,
  crestLag: 0.42,
  breathHz: 0.34,
  breath: 0.015,
  curiosity: 0.2,
  windup: 0.44,
  strike: 0.17,
  recovery: 0.5,
  intelligenceTier: 'Low',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

// 19 valid CreatureActions.js action keys (>= 16 required)
export const HYDRA_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'prowl',
  'backstep',
  'swim',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_charge',
  'attack_stomp',
  'attack_breath',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

// Continuous axial cross-section profile [z, centreY, rx, ry] from tail tip (-104) to snout (+72)
const HYDRA_SECTIONS = axialProfile([
  [-104, 24.0, 2.0, 6.5],
  [-92, 24.5, 3.6, 5.2],
  [-74, 26.0, 5.8, 5.8],
  [-52, 29.0, 8.6, 8.2],
  [-28, 33.5, 13.5, 12.2],
  [-12, 36.0, 17.5, 14.8],
  [8, 38.5, 19.2, 16.0],
  [24, 42.5, 14.8, 13.5],
  [36, 55.0, 10.2, 10.2],
  [48, 65.5, 9.6, 9.8],
  [58, 66.0, 8.8, 8.6],
  [68, 65.2, 6.6, 6.4],
  [72, 64.6, 4.4, 4.4],
]);

// Heavy quadruped motionFit with exact FL/FR/BL/BR webbed sole contacts grounded at y = 0
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const HYDRA_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -8 * VOXEL_SIZE_M, 0.05]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -8 * VOXEL_SIZE_M, 0.05]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -8 * VOXEL_SIZE_M, 0.05]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -8 * VOXEL_SIZE_M, 0.05]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.04, 0.56]),
      ...FIT_FRAME,
    }),
  ]),
});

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

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 64, 52];
  const mouth = oralSculpt(HYDRA_SECTIONS, {
    hinge: jawHinge,
    lip: () => 65,
    tip: 70,
    baleen: false,
    skin: (x, y, z, v) => shadeHydraScale(x, y, z, v),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    motionFit: ctx.motionFit ?? HYDRA_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? HYDRA_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? HYDRA_AVAILABLE_ACTIONS,
    limits: {
      leg_FL_lower: { rx: [-1.4, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      leg_FR_lower: { rx: [-1.4, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      leg_BL_lower: { rx: [-1.25, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      leg_BR_lower: { rx: [-1.25, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      head: { rx: [-0.22, 0.22], ry: [-0.28, 0.28], rz: [-0.16, 0.16] },
    },
  });


  const _origBone = rigHandle.bone.bind(rigHandle);
  rigHandle.bone = (bName, parent, origin, dims, anchor, sculptFn) =>
    typeof sculptFn !== 'function' ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(bName, parent, origin, dims, anchor, (g, ...rest) => {
      const bn = String(bName || '');

const _I6W12_SEM_PAL = [[0x1a2838, 'scale'], [0x263c52, 'scale'], [0x2d546b, 'scale'], [0x6f8591, 'scale'], [0x162230, 'scale'], [0x5c6266, 'stone'], [0x82888a, 'stone'], [0xaab0ae, 'stone'], [0x3b6352, 'foliage'], [0x1d6c7a, 'scale'], [0x38bdd1, 'scale'], [0x8ef5ff, 'emissive_rune'], [0x351d29, 'skin_living'], [0x5e2545, 'skin_living'], [0x2e2420, 'skin_living'], [0xc24874, 'skin_living'], [0xf4ead2, 'plaster'], [0xcac2ae, 'plaster'], [0x3a3e44, 'plaster'], [0x2a6978, 'scale'], [0x222c36, 'skin_living']];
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
      const primary = 'scale';
      g.materialKeys = [primary];
      g._matIndexByKey = new Map([[primary, 1]]);
      const out = sculptFn(g, ...rest);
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
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    rigHandle.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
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

  // 1. AXIAL SPINE & 4-SEGMENT WHIP TAIL: pelvis -> torso -> neck_0 -> neck_1 + tail_0..3
  const axialChain = [
    { name: 'pelvis', parent: 'root', from: -28, to: -2, pivot: -14, bend: 0.36 },
    { name: 'torso', parent: 'pelvis', from: -2, to: 24, pivot: -2, bend: 0.32 },
    { name: 'neck_0', parent: 'torso', from: 24, to: 36, pivot: 24, bend: 0.44 },
    { name: 'neck_1', parent: 'neck_0', from: 36, to: 48, pivot: 36, bend: 0.46 },
    { name: 'tail_0', parent: 'pelvis', from: -48, to: -28, pivot: -28, bend: 0.46 },
    { name: 'tail_1', parent: 'tail_0', from: -68, to: -48, pivot: -48, bend: 0.5 },
    { name: 'tail_2', parent: 'tail_1', from: -86, to: -68, pivot: -68, bend: 0.54 },
    { name: 'tail_3', parent: 'tail_2', from: -104, to: -86, pivot: -86, bend: 0.56 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialChain) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(HYDRA_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = HYDRA_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    // Compute safe Y bounds from sampled profile along this segment
    let minY = Infinity;
    let maxY = -Infinity;
    for (let z = Math.max(-104, zLo); z <= Math.min(72, zHi); z += 2) {
      const [cy, , ry] = HYDRA_SECTIONS(z);
      if (cy - ry < minY) minY = cy - ry;
      if (cy + ry > maxY) maxY = cy + ry;
    }
    const yLo = evenLo(Math.max(10, Math.floor(minY - 4)));
    const yHi = Math.ceil(maxY + 12);

    const isTorso = name === 'torso';
    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [isTorso ? -36 : evenLo(-24), yLo, zLo],
      [isTorso ? 36 : 24, isTorso ? Math.max(yHi, 78) : yHi, isTorso ? Math.max(zHi, 56) : zHi],
      ({ point, loft, rod }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = HYDRA_SECTIONS(pivot);
          const hubR = Math.max(2.6, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-104, Math.min(72, pivot + dir * 4));
          const [pCy] = HYDRA_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(HYDRA_SECTIONS, from, to, (x, y, z, v) => shadeHydraScale(x, y, z, v), { capStart: true, capEnd: true });

        if (name === 'pelvis') {
          const [cyF, rxF, ryF] = HYDRA_SECTIONS(to);
          for (let step = 1; step <= 3; step++) {
            const zc = to + step;
            const s = Math.sqrt(Math.max(0.08, 1 - (step / 3.4) ** 2));
            const rrx = Math.max(1, rxF * s);
            const rry = Math.max(1, ryF * s);
            for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
              for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
                if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
                  point(dx, Math.round(cyF + dy), zc, PAL.underCore);
                }
              }
            }
          }
          const [cyB, rxB, ryB] = HYDRA_SECTIONS(from);
          for (let step = 1; step <= 2; step++) {
            const zc = from - step;
            const s = Math.sqrt(Math.max(0.12, 1 - (step / 2.6) ** 2));
            const rrx = Math.max(1, rxB * s);
            const rry = Math.max(1, ryB * s);
            for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
              for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
                if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
                  point(dx, Math.round(cyB + dy), zc, PAL.underCore);
                }
              }
            }
          }
        }

        // Bioluminescent dorsal fin crest spikes along torso, neck & whip tail
        for (let z = from + 2; z <= to - 2; z += 4) {
          const [cy, , ry] = HYDRA_SECTIONS(z);
          const spineY = Math.round(cy + ry);
          const crestH = name === 'torso' ? 7 : name === 'tail_3' ? 8 : 5;
          for (let h = 0; h < crestH; h++) {
            const col = h >= crestH - 2 ? PAL.finGlow : h >= 2 ? PAL.finCyan : PAL.karstLight;
            point(0, spineY + h, z, col);
            if (h < crestH - 2) {
              point(-1, spineY + h, z, PAL.finDeep);
              point(1, spineY + h, z, PAL.finDeep);
            }
          }
        }
        // Fold twin flanking hydra side-heads onto torso to stay within 24 draw-call budget
        if (isTorso) {
          for (const s of [-1, 1]) {
            rod(
              [
                [s * 14, 42, 20, 5.2],
                [s * 22, 50, 28, 4.4],
                [s * 26, 62, 36, 4.0],
                [s * 24, 66, 44, 4.6],
              ],
              shadeHydraScale
            );
            fillEllipsoid(point, s * 24, 67, 46, 4.8, 3.8, 6.2, shadeHydraScale);
            fillEllipsoid(point, s * 24, 64.5, 49, 3.0, 2.0, 4.2, PAL.palate);
            rod([[s * 24, 62, 44, 2.8], [s * 24, 61, 51, 2.0]], PAL.scaleSlate);
            for (const fx of [-2, 2]) {
              point(s * 24 + fx, 66, 51, PAL.fangIvory);
              point(s * 24 + fx, 65, 51, PAL.fangIvory);
              point(s * 24 + fx, 63, 50, PAL.fangIvory);
            }
            rod([[s * 24, 70, 44, 1.8], [s * 28, 76, 39, 1.0]], PAL.karstLight);
            point(s * 28, 68, 47, PAL.eyeGlow);
            point(s * 28, 69, 47, PAL.eyeCore);
            point(s * 20, 68, 47, PAL.eyeGlow);
          }
        }
      }
    );
  }

  // 2. HEAD: Central matriarch hydra skull with vaulted oral cavity (`oralSculpt.upper`), horn crown & glowing eyes
  const headPlug = loftSocketPlug(HYDRA_SECTIONS, 48, -1, 0.56, 2);
  partEye(
    'head',
    'neck_1',
    [0, 66, 48],
    [evenLo(-16), evenLo(52), evenLo(Math.min(36, headPlug.from))],
    [16, 92, 74],
    ({ point, loft, rod }, setMat) => {
      headPlug.draw(loft, PAL.underCore);
      rod([[0, 66, 49, 8.4], [0, 65, 40, 7.6]], PAL.underCore);
      // Solid cranial throat housing behind jaw hinge
      fillEllipsoid(point, 0, 64, 50, 8.2, 6.2, 5.4, PAL.throat);

      loft(HYDRA_SECTIONS, 48, 72, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 70) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeHydraScale(x, y, z, v);
      }, { capStart: true, capEnd: true });

      // Upper fangs via oralSculpt.dentition
      mouth.dentition({ point }, true);

      // Swept-back karst limestone matriarch crown horns & bioluminescent frill
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 5, 74, 52, 2.2],
            [s * 9, 82, 46, 1.7],
            [s * 12, 88, 42, 1.0],
          ],
          (x, y) => (y >= 84 ? PAL.karstLight : PAL.karstMid)
        );
        // Glowing abyssal aqua eyes (semantic eyelid + cornea)
        for (let x = Math.min(s * 6, s * 9); x <= Math.max(s * 6, s * 9); x++) {
          for (let y = 68; y <= 73; y++) {
            for (let z = 55; z <= 60; z++) {
              const isCore = Math.abs(x) >= 7 && y >= 69 && y <= 71 && z >= 57 && z <= 59;
              if (isCore) {
                const col = (Math.abs(x) >= 8 && y === 71 && z === 58) ? PAL.eyeCore : PAL.eyeGlow;
                setMat(x, y, z, col, 'eye_luminous');
              } else if (y >= 72 || y === 68 || z === 55 || z === 60) {
                setMat(x, y, z, PAL.eyeRim, 'eyelid_skin');
              }
            }
          }
        }
      }
      // Central dorsal crown fin
      for (let z = 48; z <= 64; z += 2) {
        const h = Math.max(2, Math.round((66 - z) * 0.45));
        for (let dy = 0; dy < h; dy++) {
          point(0, 75 + dy, z, dy >= h - 2 ? PAL.finGlow : PAL.finCyan);
        }
      }
    }
  );

  // 3. JAW: Independent hinged lower serpent mandible (`oralSculpt.lower` + lower teeth + condyle)
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-12), evenLo(54), evenLo(48)],
    [12, 70, 72],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-4.046, 64, 52, 4], [4.046, 64, 52, 4]], mouth.meta.gum);
      loft(HYDRA_SECTIONS, jawHinge[2], 70, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // Flanking hydra side-heads are sculpted onto `torso` above to stay within the 24 draw-call budget.

  // 5. FOUR HEAVY WEBBED AQUATIC LIMBS: leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR}
  // Continuous thick joints (radius >= 4.5-6.2 voxels) grounded flush at y = 0 on both LOD0 and LOD1.
  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', hipZ: 14, kneeZ: 16, wristZ: 18 },
    { id: 'FR', s: 1, parent: 'torso', hipZ: 14, kneeZ: 16, wristZ: 18 },
    { id: 'BL', s: -1, parent: 'pelvis', hipZ: -16, kneeZ: -18, wristZ: -16 },
    { id: 'BR', s: 1, parent: 'pelvis', hipZ: -16, kneeZ: -18, wristZ: -16 },
  ];

  for (const { id, s, parent, hipZ, kneeZ, wristZ } of limbs) {
    const hipX = s * 16;
    const kneeX = s * 22;
    const wristX = s * 22;

    part(
      `leg_${id}_upper`,
      parent,
      [hipX, 34, hipZ],
      [evenLo(Math.min(hipX, kneeX) - 8), evenLo(16), evenLo(Math.min(hipZ, kneeZ) - 8)],
      [Math.max(hipX, kneeX) + 8, 44, Math.max(hipZ, kneeZ) + 8],
      ({ point, rod }) => {
        rod(
          [
            [hipX, 34, hipZ, 6.4],
            [s * 19, 27, Math.round((hipZ + kneeZ) * 0.5), 5.8],
            [kneeX, 20, kneeZ, 5.4],
          ],
          shadeLimbScale
        );
        fillEllipsoid(point, kneeX, 20, kneeZ, 5.4, 4.4, 5.4, shadeLimbScale);
      }
    );

    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [kneeX, 20, kneeZ],
      [evenLo(kneeX - 8), evenLo(4), evenLo(Math.min(kneeZ, wristZ) - 8)],
      [kneeX + 8, 26, Math.max(kneeZ, wristZ) + 8],
      ({ point, rod }) => {
        rod(
          [
            [kneeX, 20, kneeZ, 5.4],
            [wristX, 14, Math.round((kneeZ + wristZ) * 0.5), 5.0],
            [wristX, 8, wristZ, 4.8],
          ],
          shadeLimbScale
        );
        fillEllipsoid(point, wristX, 8, wristZ, 4.8, 3.6, 4.8, shadeLimbScale);
      }
    );

    part(
      `paw_${id}`,
      `leg_${id}_lower`,
      [wristX, 8, wristZ],
      [evenLo(wristX - 10), 0, evenLo(wristZ - 8)],
      [wristX + 10, 12, wristZ + 14],
      ({ point, rod }) => {
        // Thick continuous wrist cuff transitioning smoothly into broad webbed foot
        rod(
          [
            [wristX, 10, wristZ, 4.8],
            [wristX, 6, wristZ + 1, 5.6],
            [wristX, 3, wristZ + 2, 6.2],
          ],
          shadeLimbScale
        );
        // Grounded flat webbed sole at y = 0..2 (survives LOD1 step=2 at y = 0)
        for (let z = wristZ - 5; z <= wristZ + 8; z++) {
          for (let x = wristX - 7; x <= wristX + 7; x++) {
            const dx = (x - wristX) / 7.2;
            const dz = (z - (wristZ + 2)) / 7.0;
            if (dx * dx + dz * dz <= 1) {
              const isWeb = Math.abs(dx) > 0.45 && dz > 0.1;
              point(x, 0, z, PAL.solePad);
              point(x, 1, z, isWeb ? PAL.webMembrane : PAL.scaleSlate);
              point(x, 2, z, isWeb ? PAL.finDeep : shadeLimbScale(x, 2, z));
            }
          }
        }
        // Four heavy curved karst-ivory aquatic talons protruding forward (+Z)
        for (const tx of [-4.5, -1.5, 1.5, 4.5]) {
          const zStart = wristZ + (Math.abs(tx) > 3 ? 6.5 : 7.8);
          rod(
            [
              [wristX + tx, 2.6, zStart, 1.4],
              [wristX + tx, 2.0, zStart + 2.4, 1.1],
              [wristX + tx, 1.0, zStart + 4.2, 0.7],
            ],
            (x, y, z) => (z >= zStart + 3.2 ? PAL.clawDark : PAL.clawIvory)
          );
        }
      }
    );
  }

  return rigHandle.complete();
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_createInstance() {
  const inst = new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '喀斯特深渊九头蛇母首领',
    nameEn: 'Karst-Abyss Hydra Matriarch',
    lore: '统治地下暗河交汇深潭的多首水蛇母皇，石灰岩鳞甲躯干耸起主副冠鳍长颈，四足厚蹼踏水生澜，能同时掀起沸腾暗潮与高压寒毒吐息。',
    icon: `icon_${ASSET_ID}`,
    tags: ['monster', 'boss', 'hydra', 'karst_abyss', 'tidal_leviathan'],
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_M,
    combatStats: {
      level: 11,
      maxHp: 280,
      ac: 18,
      speed: 9.5,
      abilities: { STR: 21, DEX: 14, CON: 22, INT: 8, WIS: 15, CHA: 13 },
      actions: ['attack_bite', 'attack_breath', 'attack_tail_sweep', 'attack_stomp', 'roar'],
      xpReward: 2400,
    },
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        eyeProfile: EYE_PROFILE,
  motionProfile: HYDRA_MOTION_PROFILE,
  motionFit: HYDRA_MOTION_FIT,
        availableActions: HYDRA_AVAILABLE_ACTIONS,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
  inst.sizeTier = 'huge';
  return inst;
}

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.225, 0.05, 0.175]),
      max: Object.freeze([-0.125, 0.2, 0.325]),
    }),
    center: Object.freeze([-0.1875, 0.1125, 0.2625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'VerticalSlit',
    irisHex: 0x62f098,
    eyelidHex: 0x243c32,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.15, 0.05, 0.175]),
      max: Object.freeze([0.25, 0.2, 0.325]),
    }),
    center: Object.freeze([0.2125, 0.1125, 0.2625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'VerticalSlit',
    irisHex: 0x62f098,
    eyelidHex: 0x243c32,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '喀斯特深渊九头蛇母首领',
  nameEn: 'Karst-Abyss Hydra Matriarch',
  category: 'monster',
  baseClass: 'ArticulatedCreatureSculptBase',
  rigCategory: 'quadruped',
  sizeTier: 'huge',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['monster', 'boss', 'hydra', 'karst_abyss', 'tidal_leviathan']),
  motionProfile: HYDRA_MOTION_PROFILE,
  availableActions: HYDRA_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual(ctx = {}) {
    const handle = buildVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export const MOTION_FIT = HYDRA_MOTION_FIT;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
