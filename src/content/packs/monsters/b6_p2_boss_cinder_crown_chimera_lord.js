/**
 * @file src/content/packs/monsters/b6_p2_boss_cinder_crown_chimera_lord.js
 * S5 Phase 2 (Wave P2F04 / Seat neon02) standalone V3.2 boss monster module:
 * `c2_mon_boss_cinder_crown_chimera_lord` (pack_c2_monsters_isekai_ecology).
 *
 * Boss-tier V3.2 craft:
 * - Four-segment articulated folded wings (`wing_{L,R}_shoulder` -> `_inner` ->
 *   `_wrist` -> `_tip`) with continuous chord-filled camber panels sharing each
 *   Z-hinge line, leading spars, finger ribs, and wrist thumb spurs.
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` spine (`pelvis` ->
 *   `torso` -> `neck_0` -> `neck_1` -> `head` + 4-segment venomous viper tail
 *   `tail_0..3`), cinder-crown lion mane, sweeping magma horns, and deep
 *   `oralSculpt` mouth cavity with fangs and articulated `jaw` hinge.
 * - Heavy load-bearing four-limb rig (`leg_{FL,FR,BL,BR}_upper/lower` +
 *   `paw_{FL,FR,BL,BR}`) with `motionFit: { preset: 'heavy' }` grounded cleanly
 *   at `y = 0` on both LOD0 and LOD1.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor, sweepTransportTube } from '../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "dragon",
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
        -0.325,
        0.05,
        0.425
      ],
      "max": [
        -0.25,
        0.125,
        0.55
      ]
    },
    "center": [
      -0.2875,
      0.0875,
      0.4875
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ff7a24",
    "eyelidHex": "#3a241c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ff7a24",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.275,
        0.05,
        0.425
      ],
      "max": [
        0.35,
        0.125,
        0.55
      ]
    },
    "center": [
      0.3125,
      0.0875,
      0.4875
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ff7a24",
    "eyelidHex": "#3a241c",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ff7a24",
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


export const ITEM_ID = 'c2_mon_boss_cinder_crown_chimera_lord';
export const PACK_ID = 'pack_c2_monsters_isekai_ecology';
export const VOXEL_SIZE_M = 0.025;

export const EYE_PROFILE = Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.72, nightGlow: 0.55, moodTint: 'predator_gold' });

export const motionProfile = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'heavy',
  idle: 'guard',
  strideHz: 1.12,
  wingLag: 0.66,
  glideRatio: 0.45,
  tailLag: 0.72,
  crestLag: 0.28,
  breathHz: 0.34,
  breath: 0.012,
  sway: 0.048,
  counter: 0.065,
  curiosity: 0.09,
  windup: 0.62,
  strike: 0.22,
  recovery: 0.66,
  intelligenceTier: 'Medium',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'sleep', 'flee_panic']),
  wingBind: 'spread',
  eyeProfile: EYE_PROFILE,
});

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_wing_gust',
  'attack_breath',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Paw pivots sit at y = 8 voxels (0.20m); heavy clawed soles sit flat at global y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -8 * VOXEL_SIZE_M, 4 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -8 * VOXEL_SIZE_M, 4 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -8 * VOXEL_SIZE_M, 4 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -8 * VOXEL_SIZE_M, 4 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const PALETTE = Object.freeze({
  hideCrimson: 0x8f261e,
  hideRust: 0xb53c24,
  hideCharcoal: 0x321c1d,
  hideObsidian: 0x221518,
  bellyBrass: 0xc98646,
  bellyScale: 0xa45e32,
  maneEmber: 0xe6641c,
  maneFlame: 0xf59e24,
  maneCrownGold: 0xffd152,
  hornBase: 0x2c1b1d,
  hornMid: 0x6b2822,
  hornTip: 0xf29f38,
  wingSpar: 0x451b20,
  wingRib: 0x692328,
  wingMembraneOuter: 0x561924,
  wingMembraneInner: 0x7c222a,
  wingEmberEdge: 0xc94d26,
  clawIvory: 0xe2c79d,
  pawPad: 0x251718,
  eyeMolten: 0xffd447,
  viperScale: 0x3b6e3c,
  viperStripe: 0x8c2920,
  viperBelly: 0xc2b26b,
  viperEye: 0xffc83d,
  gum: 0x2e2420,
  palate: 0x87323f,
  tongue: 0xda5c68,
});

// Continuous spine loft from serpent tail tip (-116) through heavy chimera torso to lion snout (+96).
const spineProfile = axialProfile([
  [-116, 48, 2.2, 2.0],
  [-108, 49, 4.6, 3.6],
  [-92, 44, 4.2, 4.2],
  [-70, 44, 6.0, 6.2],
  [-46, 48, 8.6, 9.0],
  [-24, 52, 14.2, 13.8],
  [0, 54, 15.8, 15.6],
  [20, 58, 18.8, 19.6],
  [34, 64, 14.2, 15.4],
  [49, 77, 10.6, 11.4],
  [62, 87, 10.4, 10.6],
  [72, 91, 12.2, 11.6],
  [82, 90, 11.2, 9.6],
  [93, 87, 7.6, 6.2],
  [96, 87, 4.2, 3.4],
]);

function shadeChimeraBody(x, y, z, v, u) {
  // Venomous viper tail segment coloration for z <= -44
  if (z <= -44) {
    if (v < -0.45) return PALETTE.viperBelly;
    return Math.floor((z + y * 0.5) / 4) % 3 === 0 ? PALETTE.viperStripe : PALETTE.viperScale;
  }
  // Armored brass belly scutes
  if (v < -0.50) return Math.floor(z / 5) % 2 === 0 ? PALETTE.bellyScale : PALETTE.bellyBrass;
  // Blazing solar-lion ember mane collar over shoulders and neck
  if (z >= 14 && z <= 64 && v > 0.22) {
    const wave = Math.abs(Math.sin(z * 0.28 + x * 0.22));
    if (v > 0.72) return wave > 0.5 ? PALETTE.maneCrownGold : PALETTE.maneFlame;
    return wave > 0.45 ? PALETTE.maneEmber : PALETTE.hideRust;
  }
  if (v > 0.76 && Math.abs(u) < 0.34) return PALETTE.hideCharcoal;
  return Math.floor((y + z * 0.45) / 6) % 4 === 0 ? PALETTE.hideRust : PALETTE.hideCrimson;
}

function buildFourFoldWing(part, s, side) {
  const names = ['shoulder', 'inner', 'wrist', 'tip'];
  const cuts = [14, 34, 56, 78, 102];
  const chordAt = (u, along) =>
    Math.floor(
      Math.min(
        11 + 1.15 * (u - 14),
        4 + Math.pow(Math.max(0.02, 1 - (u - 14) / 92), 0.6) * (44 - 9 * Math.sin(Math.PI * along)),
      ),
    );
  const ridge = (u) => 67 + Math.round(8 * Math.sin((u - 14) * 0.042));
  const edge = (u) => 20 + Math.round(6 * Math.sin((u - 14) * 0.046) - 0.21 * (u - 14));

  for (let i = 0; i < 4; i++) {
    const start = cuts[i];
    const end = cuts[i + 1];
    const bonePrefix = `wing_${side}_`;
    const parent = i === 0 ? 'torso' : `${bonePrefix}${names[i - 1]}`;
    const xLo = s < 0 ? -end - 1 : start - 1;
    const xHi = s < 0 ? 1 - start : end + 1;

    part(
      `${bonePrefix}${names[i]}`,
      parent,
      [s * start, ridge(start), edge(start)],
      [xLo, 42, -38],
      [xHi, 84, 32],
      ({ point, rod }) => {
        // Fill every chord across the span with shared Z-hinges so panels fold cleanly
        for (let u = start - 1; u <= end; u++) {
          const along = (u - start) / (end - start);
          const chord = chordAt(u, along);
          const top = ridge(u);
          const front = edge(u);
          let previous = top;
          for (let z = 0; z <= chord; z++) {
            const camber = Math.max(0, Math.sin(Math.PI * along));
            const y = top - camber * (4.5 * (z / chord) + 2.8 * Math.sin((Math.PI * z) / chord));
            const tint =
              z < 3
                ? PALETTE.wingEmberEdge
                : z > chord - 3
                  ? PALETTE.hideObsidian
                  : z < chord * 0.40
                    ? PALETTE.wingMembraneInner
                    : PALETTE.wingMembraneOuter;
            const next = Math.round(y);
            for (let j = Math.min(previous, next) - 1; j <= Math.max(previous, next); j++) {
              point(s * u, j, front - z, tint);
            }
            previous = next;
          }
        }
        // Leading wing spar
        __w17cSweep(point, 
          [
            [s * start, ridge(start), edge(start), 2.8],
            [s * end, ridge(end), edge(end), 1.5],
          ],
          PALETTE.wingSpar,
        );
        // Finger rib radiating backward along each hinge
        const reach = chordAt(start, 0);
        __w17cSweep(point, 
          [
            [s * start, ridge(start), edge(start), 1.9],
            [s * (start + 3), ridge(start) - 1, edge(start) - reach + 4, 1.0],
          ],
          PALETTE.wingRib,
        );
        // Ivory wrist thumb spur at wing bend
        if (i === 2) {
          __w17cSweep(point, 
            [
              [s * start, ridge(start), edge(start), 2.3],
              [s * (start + 4), ridge(start) + 6, edge(start) + 5, 1.0],
            ],
            PALETTE.clawIvory,
          );
        }
      },
    );
  }
}

function buildHeavyLimb(part, s, side, isFront) {
  const tag = `${isFront ? 'F' : 'B'}${side}`;
  const legName = `leg_${tag}`;
  const z = isFront ? 20 : -20;
  const hip = [s * 13, isFront ? 52 : 49, z];
  const knee = [s * 17, 28, z + (isFront ? -6 : 7)];
  const ankle = [s * 17, 8, z + (isFront ? 0 : -5)];
  const xLo = s < 0 ? -27 : 3;
  const xHi = s < 0 ? -3 : 27;

  part(`${legName}_upper`, isFront ? 'torso' : 'pelvis', hip, [xLo, 18, z - 16], [xHi, 62, z + 16], ({ point }) => {
    __w17cSweep(point, [[...hip, isFront ? 7.2 : 8.4], [...knee, 5.2]], PALETTE.hideCrimson);
    __w17cSweep(point, [[s * 16, 42, z, 4.4], [...knee, 3.8]], PALETTE.hideRust);
  });

  // Lower shin stops cleanly at ankle y >= 7 so distal bone never clips below floor
  part(`${legName}_lower`, `${legName}_upper`, knee, [xLo, 7, z - 14], [xHi, 34, z + 14], ({ point }) => {
    __w17cSweep(point, [[...knee, 4.6], [ankle[0], 9.2, ankle[2], 3.8]], PALETTE.hideCharcoal);
    __w17cSweep(point, [[...knee, 2.8], [s * 19, 20, z, 2.6]], PALETTE.hideRust);
  });

  // Grounded heavy lion-drake paw with flat sole at y = 0 and triple ivory claws
  part(`paw_${tag}`, `${legName}_lower`, ankle, [xLo, 0, z - 12], [xHi, 13, z + 20], ({ rod, point }) => {
    __w17cSweep(point, [[...ankle, 3.8], [ankle[0], 4.2, ankle[2] + 4, 4.4]], PALETTE.hideCharcoal);
    // Flat grounded paw pad at y = 0..2
    for (let y = 0; y <= 2; y++) {
      for (let dx = -4; dx <= 4; dx++) {
        for (let dz = -2; dz <= 8; dz++) {
          if (Math.abs(dx) === 4 && (dz === -2 || dz >= 7)) continue;
          point(ankle[0] + dx, y, ankle[2] + dz, y === 0 ? PALETTE.pawPad : PALETTE.hideCharcoal);
        }
      }
    }
    // Triple curved ivory claws resting flush at y = 0..1
    for (const dx of [-3, 0, 3]) {
      __w17cSweep(point, 
        [
          [ankle[0] + dx, 3.8, ankle[2] + 6, 1.8],
          [ankle[0] + dx * 1.25, 1.0, ankle[2] + 12 - Math.abs(dx) * 0.5, 1.1],
        ],
        PALETTE.clawIvory,
      );
    }
  });
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 85, 70];
  const mouth = oralSculpt(spineProfile, {
    hinge,
    lip: () => 86,
    tip: 96,
    baleen: false,
    skin: shadeChimeraBody,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'winged_drake', ctx, {
    oral: mouth.meta,
    lodStep: 2,
    motionProfile,
    motionFit,
    availableActions,
    limits: {
      leg_FL_lower: { rx: [-1.1, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      leg_FR_lower: { rx: [-1.1, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      leg_BL_lower: { rx: [0, 1.25], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      leg_BR_lower: { rx: [0, 1.25], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      tail_1: { rx: [-0.24, 0.24], ry: [-0.3, 0.3], rz: [-0.16, 0.16] },
      tail_3: { rx: [-0.26, 0.26], ry: [-0.32, 0.32], rz: [-0.16, 0.16] },
    },
  });

  const _origBone = model.bone.bind(model);
  model.bone = (bName, parent, origin, dims, anchor, sculptFn) =>
    typeof sculptFn !== 'function' ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(bName, parent, origin, dims, anchor, (g, ...rest) => {
      const bn = String(bName || '');

const _I6W12_SEM_PAL = [[0x8f261e, 'fur'], [0xb53c24, 'fur'], [0x321c1d, 'fur'], [0x221518, 'fur'], [0xc98646, 'fur'], [0xa45e32, 'scale'], [0xe6641c, 'emissive_rune'], [0xf59e24, 'emissive_rune'], [0xffd152, 'emissive_rune'], [0x2c1b1d, 'plaster'], [0x6b2822, 'plaster'], [0xf29f38, 'plaster'], [0x451b20, 'scale'], [0x692328, 'scale'], [0x561924, 'scale'], [0x7c222a, 'scale'], [0xc94d26, 'emissive_rune'], [0xe2c79d, 'plaster'], [0x251718, 'skin_living'], [0x3b6e3c, 'scale'], [0x8c2920, 'scale'], [0xc2b26b, 'scale'], [0x2e2420, 'skin_living'], [0x87323f, 'skin_living'], [0xda5c68, 'skin_living']];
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
      const primary = /wing|tail/.test(bn) ? 'scale' : 'fur';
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

  // 1. Continuous Spine Chain (pelvis, torso, dual-segment neck, 4-segment venomous viper tail)
  const spineChain = [
    ['pelvis', 'root', -36, -1, -18],
    ['torso', 'pelvis', 0, 33, 0],
    ['neck_0', 'torso', 34, 48, 34],
    ['neck_1', 'neck_0', 49, 63, 49],
    ['tail_0', 'pelvis', -58, -37, -37],
    ['tail_1', 'tail_0', -78, -59, -59],
    ['tail_2', 'tail_1', -98, -79, -79],
    ['tail_3', 'tail_2', -116, -99, -99],
  ];

  for (const [name, parent, from, to, pivot] of spineChain) {
    const isTail = name.startsWith('tail');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(spineProfile, pivot, isTail ? 1 : -1, isTail ? 0.56 : name === 'torso' ? 0.24 : 0.36);
    const pivotY = Math.round(spineProfile(pivot)[0]);
    const zLo = Math.min(from - 6, plug?.from ?? from);
    const zHi = Math.max(to + 10, plug?.to ?? to);

    part(name, parent, [0, pivotY, pivot], [-22, 26, zLo], [22, 108, zHi], ({ loft, rod, point }) => {
      plug?.draw(loft, (_x, _y, _z, v) => (v < -0.5 ? PALETTE.bellyScale : PALETTE.hideCharcoal));
      if (isTail) {
        const [cy, w, h] = spineProfile(pivot);
        const radius = Math.max(4.4, Math.min(w, h) + 0.5);
        __w17cSweep(point, [[0, cy, pivot - 2, radius], [0, cy, pivot + 8, radius * 0.92]], PALETTE.hideCharcoal);
      }
      loft(spineProfile, from, to, shadeChimeraBody);
      if (name === 'pelvis') {
        const [pCy, pRx, pRy] = spineProfile(to);
        for (const [dz, sc] of [[1, 0.90], [2, 0.76], [3, 0.56], [4, 0.34]]) {
          loft(() => [pCy, pRx * sc, pRy * sc], to + dz, to + dz, shadeChimeraBody);
        }
      }

      // Dorsal flame-mane spines along torso and neck
      if (name === 'torso' || name === 'neck_0' || name === 'neck_1') {
        for (let z = from + 4; z < to; z += 8) {
          const [cy, , ry] = spineProfile(z);
          const yTop = cy + ry - 1;
          __w17cSweep(point, 
            [
              [0, yTop - 1, z, 2.4],
              [0, yTop + Math.min(9, ry * 0.58), z - 5, 1.0],
            ],
            z > 20 ? PALETTE.maneFlame : PALETTE.maneEmber,
          );
        }
      }

      // Venomous viper head with flared hood and fangs at `tail_3`
      if (name === 'tail_3') {
        for (const s of [-1, 1]) {
          __w17cSweep(point, [[s * 3.0, 50.0, -106.0, 2.2], [s * 5.2, 51.0, -109.0, 1.4]], PALETTE.viperStripe);
          point(s * 3, 50, -112, PALETTE.viperEye);
          point(s * 2, 46, -115, PALETTE.clawIvory);
        }
      }
    });
  }

  // 2. Lion-Lord Head with Cinder Crown, Twin Blazing Horns, Oral Upper Cavity and Fangs
  partEye('head', 'neck_1', [0, 88, 63], [-22, 74, 45], [22, 122, 98], ({ loft, rod, point }, setMat) => {
    loftSocketPlug(spineProfile, 63, -1, 0.45).draw(loft, PALETTE.hideCharcoal);
    __w17cSweep((x, y, z, col) => setMat(x, y, z, col, 'scale'), [[0, 86, 58, 9.2], [0, 87, 61, 9.2], [0, 88, 64, 9.2]], PALETTE.hideCharcoal);
    loft(spineProfile, 63, 96, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c === mouth.meta.throat && y < 83) return shadeChimeraBody(x, y, z, v, u, depth);
      return c;
    });
    mouth.dentition({ point }, true);

    // Radiant Cinder Crown Mane spikes framing the lion skull
    for (let deg = -120; deg <= 120; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      const sx = Math.sin(rad);
      const sy = Math.cos(rad);
      __w17cSweep(point, 
        [
          [sx * 10.5, 91.0 + sy * 8.5, 67.0, 2.6],
          [sx * 15.5, 93.0 + sy * 13.0, 61.0, 1.6],
          [sx * 18.0, 94.5 + sy * 15.5, 57.0, 0.9],
        ],
        Math.abs(deg) <= 60 ? PALETTE.maneCrownGold : PALETTE.maneEmber,
      );
    }

    // Twin Sweeping Blazing Chimera Horns & Molten Eyes
    for (const s of [-1, 1]) {
      __w17cSweep(point, 
        [
          [s * 7.5, 97.5, 74.0, 3.4],
          [s * 12.5, 108.0, 64.0, 2.5],
          [s * 16.0, 117.5, 52.0, 1.2],
        ],
        PALETTE.hornBase,
      );
      __w17cSweep(point, 
        [
          [s * 12.5, 108.0, 64.0, 2.2],
          [s * 15.6, 116.5, 53.0, 1.2],
        ],
        PALETTE.hornTip,
      );
      // Fierce brow ridge and glowing molten eyes (semantic eyelid + cornea)
      __w17cSweep(point, [[s * 9.0, 94.5, 82.0, 2.0], [s * 12.0, 95.0, 74.0, 1.6]], PALETTE.hideCharcoal);
      for (let ax = 11; ax <= 13; ax++) {
        const x = s * ax;
        for (let y = 90; y <= 93; y++) {
          for (let z = 80; z <= 84; z++) {
            const isCore = y >= 90 && y <= 92 && z >= 80 && z <= 84;
            if (isCore) {
              setMat(x, y, z, PALETTE.eyeMolten, 'eye_luminous');
            } else if (ax <= 13 && y === 93) {
              setMat(x, y, z, PALETTE.hideCharcoal, 'eyelid_skin');
            }
          }
        }
      }
      // Flared nostrils
      __w17cSweep(point, [[s * 4.5, 90.0, 92.0, 2.0], [s * 5.2, 92.5, 93.5, 1.0]], PALETTE.hideObsidian);
    }
  });

  // 3. Articulated Lower Jaw with Oral Cavity, Tongue, Condyle Plug, and Lower Fangs
  part('jaw', 'head', hinge, [-14, 74, 64], [14, 91, 97], ({ loft, rod, point }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w17cSweep(point, [[-3.714, 85, 70, 4], [3.714, 85, 70, 4]], mouth.meta.gum);
    const mandible = (z) => {
      const [cy, w, h] = spineProfile(z);
      return [cy - 2, w, h + 2];
    };
    loft(mandible, 72, 96, (x, y, z, v, u, depth) => {
      if (z >= 75 && z <= 93 && Math.abs(x) <= 4) {
        const ax = Math.abs(x);
        const troughY = 85 - (ax <= 1 ? 4 : ax === 2 ? 2 : 0);
        if (y > troughY) return null;
        if (y === troughY) return ax <= 2 ? PALETTE.tongue : PALETTE.gum;
      }
      return mouth.lower(x, y, z, v, u, depth);
    });
    for (let z = 75; z <= 93; z++) {
      for (let x = -4; x <= 4; x++) {
        const ax = Math.abs(x);
        const troughY = 85 - (ax <= 1 ? 4 : ax === 2 ? 2 : 0);
        point(x, troughY, z, ax <= 2 ? PALETTE.tongue : PALETTE.gum);
      }
    }
    mouth.dentition({ point }, false);
  });

  // 4. Independent Ears, Four-Segment Folded Wings, and Four Heavy Limbs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(
      `ear_${side}`,
      'head',
      [s * 9, 95, 72],
      [s < 0 ? -19 : 5, 88, 58],
      [s < 0 ? -5 : 19, 106, 78],
      ({ point }) => {
        __w17cSweep(point, 
          [
            [s * 8.5, 95.0, 72.0, 2.6],
            [s * 14.5, 99.5, 67.0, 2.2],
            [s * 17.0, 101.0, 62.0, 1.0],
          ],
          PALETTE.hideCharcoal,
        );
        __w17cSweep(point, [[s * 10.0, 96.0, 73.5, 1.6], [s * 14.5, 99.5, 68.0, 1.2]], PALETTE.maneEmber);
      },
    );
    buildFourFoldWing(part, s, side);
    buildHeavyLimb(part, s, side, true);
    buildHeavyLimb(part, s, side, false);
  }

  const handle = model.complete();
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
  min: Object.freeze({ x: -2.60, y: 0, z: -2.90 }),
  max: Object.freeze({ x: 2.60, y: 3.05, z: 2.45 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 1.15,
  height: 2.95,
  center: Object.freeze({ x: 0, y: 1.48, z: 0 }),
});

function _w7b_orig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ITEM_ID,
    name: '烬冠奇美拉领主首领',
    nameEn: 'Cinder-Crown Chimera Lord Boss',
    lore: '盘踞灰烬火山裂口的灾厄奇美拉领主，生有熔金烬冠雄狮首级、四段折翼熔岩蝠翼与四节赤鳞毒蛇长尾，四足重踏可震裂玄武岩层。',
    icon: `icon_${ITEM_ID}`,
    tags: ['monster', 'boss', 'chimera', 'cinder_crown', 'fire_lord', 'winged_drake'],
    rigCategory: 'winged_drake',
    voxelSize: VOXEL_SIZE_M,
    buildRigFn() {
      return buildVisual({ lodLevel: 0 });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.325, 0.025, 0.4]),
      max: Object.freeze([-0.225, 0.15, 0.575]),
    }),
    center: Object.freeze([-0.2875, 0.0875, 0.4875]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'VerticalSlit',
    irisHex: 0xff7a24,
    eyelidHex: 0x3a241c,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.25, 0.025, 0.4]),
      max: Object.freeze([0.35, 0.15, 0.575]),
    }),
    center: Object.freeze([0.3125, 0.0875, 0.4875]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'VerticalSlit',
    irisHex: 0xff7a24,
    eyelidHex: 0x3a241c,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.monsters.${ITEM_ID}.name`,
  i18nLoreKey: `pack.monsters.${ITEM_ID}.lore`,
  name: '烬冠奇美拉领主首领',
  nameEn: 'Cinder-Crown Chimera Lord Boss',
  lore: '盘踞灰烬火山裂口的灾厄奇美拉领主，生有熔金烬冠雄狮首级、四段折翼熔岩蝠翼与四节赤鳞毒蛇长尾，四足重踏可震裂玄武岩层。',
  category: 'monster',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'boss',
    'chimera',
    'cinder_crown',
    'fire_lord',
    'winged_drake',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeProfile: EYE_PROFILE,
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'winged_drake',
    sizeTier: 'huge',
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
