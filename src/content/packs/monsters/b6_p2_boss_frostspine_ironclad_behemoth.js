/**
 * @file src/content/packs/monsters/b6_p2_boss_frostspine_ironclad_behemoth.js
 * S5_PHASE2 Wave P2F04 Seat neon03:
 * `c2_mon_boss_frostspine_ironclad_behemoth` (packId: `pack_c2_monsters_isekai_ecology`)
 * 霜脊铁甲巨兽首领 / Frostspine Ironclad Behemoth Boss.
 *
 * V3.2 colossal quadruped boss mastercraft:
 * - Continuous axial-lofted anatomy (`axialProfile`, `loft`, `loftSocketPlug`) from
 *   the 4-segment armored war-hammer tail (`tail_0..3`) through the heavy pelvis,
 *   riveted cold-iron shoulder hump with glacier-crystal dorsal spines, thick bull
 *   neck, and ironclad horned skull.
 * - Authentic gaping oral cavity (`oralSculpt`) with frost-mist palate, throat wall,
 *   gums, tongue, articulated `jaw` hinge (`oral: mouth.meta`), and sweeping glacier-
 *   ivory tusks.
 * - Four massive columnar pillar legs (`leg_{FL,FR,BL,BR}_upper/lower -> paw_{FL,FR,BL,BR}`)
 *   with thick multi-layer armored wrists (zero thin bridges) and flat soles grounded
 *   strictly at `y = 0`, paired with `motionFit` (`preset: 'heavy'`, `contacts: FL/FR/BL/BR`)
 *   and `motionProfile` (`archetype: 'colossal_boss'`, `idle: 'guard'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube, coatFlowRelief } from '../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 parallel-transport & superellipse helpers (Wave-13A)
function __w13aSweep(point, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.35,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.35, dorsalKeel: 0.14, ventralKeel: 0.06,
      flankFlat: 0.18, pearBias: 0.1, croupGroove: 0.08,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.18, 0.27, 7),
  });
}
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "megafauna_proboscidean",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Medium",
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
      eyelidHex: "#3b3634",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#74e4ff",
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
        -0.3,
        0.025,
        0.25
      ],
      "max": [
        -0.225,
        0.1,
        0.35
      ]
    },
    "center": [
      -0.2625,
      0.0625,
      0.3
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#72d8ff",
    "eyelidHex": "#3a4856",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#72d8ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.25,
        0.025,
        0.25
      ],
      "max": [
        0.325,
        0.1,
        0.35
      ]
    },
    "center": [
      0.2875,
      0.0625,
      0.3
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#72d8ff",
    "eyelidHex": "#3a4856",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#72d8ff",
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


export const ASSET_ID = 'c2_mon_boss_frostspine_ironclad_behemoth';
export const PACK_ID = 'pack_c2_monsters_isekai_ecology';
const VOXEL_SIZE = 0.025; // 2.5cm per voxel (~2.6m tall colossal boss)

/* ============================================================================
 * 1. Coherent Frost-Iron, Glacier Crystal & Thick Tundra Hide Palettes
 * ========================================================================== */

const paired = (fn) => (x, y, z) => fn(x & ~3, y & ~1, z & ~3);
const IRON_PLATE = paired(paint('metal', 0x4b5a6e));
const IRON_BRIGHT = paint('metal', 0x7689a3);
const IRON_DARK = paired(paint('metal', 0x2c3542));
const BRONZE_RIVET = paint('metal', 0x9c8252);
const HIDE_TUNDRA = paired(paint('fur', 0x3b4048));
const HIDE_SHAG = paired(paint('fur', 0x525a66));
const HIDE_BELLY = paired(paint('fur', 0x6c7582));
const FROST_CRYSTAL = paint('glaze', 0x7ce6ff);
const FROST_CORE = 0xbef5ff;
const FROST_DEEP = paint('glaze', 0x3898c4);
const TUSK_IVORY = paint('ashlar', 0xe5e9ee);
const CLAW_STEEL = paint('ashlar', 0x232a33);
const EYE_GLOW = 0x7ef2ff;

const ORAL_GUM = 0x563d66;
const ORAL_PALATE = 0x3d5c80;
const ORAL_TONGUE = 0x6978a6;

/* ============================================================================
 * 2. Boss Motion Profile, Heavy Contact Fit & 16+ Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber' });

export const MOTION_PROFILE = Object.freeze({
  archetype: 'colossal_boss',
  anatomicalPreset: 'heavy',
  idle: 'guard',
  strideHz: 0.88,
  sway: 0.044,
  lateral: 0.022,
  counter: 0.058,
  tailLag: 0.62,
  crestLag: 0.25,
  breathHz: 0.34,
  breath: 0.018,
  curiosity: 0.08,
  windup: 0.72,
  strike: 0.24,
  recovery: 0.74,
  intelligenceTier: 'Low',
  attackStyle: 'club_overhead',
  emergentActions: Object.freeze(['chest_beat_roar', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_charge',
  'attack_stomp',
  'attack_breath',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

// All four heavy pillar paw pivots sit at y = 10 voxels, soles strictly at y = 0 (-10 * 0.025 = -0.25m)
const SOLE_Y_M = Number((-10 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((3 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-4 * VOXEL_SIZE).toFixed(5)), Number((27 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Unified Continuous Colossal Spine Profile (Hammer Tail -> Shoulders -> Maw)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-114, 32, 3.5, 3.5],
  [-104, 34, 9.5, 9.5],
  [-94, 36, 5.2, 5.2],
  [-80, 40, 6.4, 6.4],
  [-64, 45, 8.2, 8.2],
  [-46, 50, 11.2, 10.6],
  [-30, 55, 20.5, 19.0],
  [-14, 57, 22.8, 21.0],
  [4, 60, 25.5, 23.8],
  [20, 62, 26.8, 25.0],
  [32, 58, 21.0, 20.5],
  [46, 53, 16.5, 16.5],
  [56, 50, 15.8, 15.2],
  [66, 47, 12.2, 11.6],
  [74, 45, 7.6, 7.2],
]);

const MOUTH_LIP = (z) => 44.5 - Math.max(0, (z - 52) * 0.095);

function shadeBehemothBody(x, y, z, v, u) {
  const ax = Math.abs(x);
  // Riveted cold-iron armor carapace covering upper back and flanks
  if (v > 0.05) {
    // Frost-glowing seam veins between armor lames
    if (z % 12 === 0 && v > 0.25) return FROST_DEEP(x, y, z);
    // Bronze rivets along armor plate borders
    if ((z + 6) % 12 === 0 && ax > 4 && Math.round(v * 10) % 3 === 0) return BRONZE_RIVET(x, y, z);
    if (v > 0.65 && ax <= 4) return IRON_BRIGHT(x, y, z);
    return Math.abs(u) > 0.8 ? IRON_DARK(x, y, z) : IRON_PLATE(x, y, z);
  }
  // Shaggy frost-dusted tundra hide along lower flanks & belly
  if (v < -0.55) return HIDE_BELLY(x, y, z);
  if (v < -0.15) return HIDE_SHAG(x, y, z);
  return HIDE_TUNDRA(x, y, z);
}

function shadeHeadArmor(x, y, z, v) {
  const ax = Math.abs(x);
  // Glowing glacier-cyan boss eyes tucked beneath heavy iron brow plates
  if (z >= 56 && z <= 59 && ax >= 10 && ax <= 12 && y >= 54 && y <= 56) return EYE_GLOW;
  // Ironclad brow & nasal war-plate with bronze trim
  if (v > 0.1) {
    if (ax <= 2 && z >= 50) return BRONZE_RIVET(x, y, z);
    if (z === 54 || z === 64) return FROST_DEEP(x, y, z);
    return v > 0.55 ? IRON_BRIGHT(x, y, z) : IRON_PLATE(x, y, z);
  }
  return HIDE_TUNDRA(x, y, z);
}

function shadeTailArmor(x, y, z, v) {
  // Heavy ironclad tail rings culminating in frost-crystal war-hammer club
  if (z <= -96) {
    if (Math.abs(x) >= 6 || Math.abs(v) > 0.72) return FROST_CRYSTAL(x, y, z);
    if (z % 4 === 0) return BRONZE_RIVET(x, y, z);
    return IRON_DARK(x, y, z);
  }
  if (v > 0.15) return (z & 7) === 0 ? BRONZE_RIVET(x, y, z) : IRON_PLATE(x, y, z);
  return HIDE_TUNDRA(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Frost Spines & Heavy Columnar Pillar Limbs)
 * ========================================================================== */

function fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.25));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r * r) {
            const px = Math.round(cx + dx);
            const py = Math.round(cy + dy);
            const pz = Math.round(cz + dz);
            const col = shadeFn(px, py, pz, t);
            if (col != null) point(px, py, pz, col);
          }
        }
      }
    }
  }
}

function addFrostSpine(point, x0, y0, z0, x1, y1, z1, rBase) {
  fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, rBase, 0.9, (x, y, z, t) =>
    t > 0.72 ? FROST_CORE : t > 0.25 ? FROST_CRYSTAL(x, y, z) : FROST_DEEP(x, y, z),
  );
}

/* ============================================================================
 * 5. Articulated Colossal Boss Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 44, 52],
    lip: MOUTH_LIP,
    tip: 72,
    skin: shadeHeadArmor,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless heavy socket plugs across all spine & tail joints
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -14, 1, 0.34, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -14, -1, 0.34, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 32, 1, 0.34, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 32, -1, 0.34, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 46, 1, 0.34, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 46, -1, 0.34, 2);
  const tail0Plug = loftSocketPlug(BODY_PROFILE, -46, 1, 0.35, 2);
  const tail1Plug = loftSocketPlug(BODY_PROFILE, -64, 1, 0.35, 2);
  const tail2Plug = loftSocketPlug(BODY_PROFILE, -80, 1, 0.35, 2);
  const tail3Plug = loftSocketPlug(BODY_PROFILE, -94, 1, 0.35, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
  });


  const _origBone = builder.bone.bind(builder);
  builder.bone = (bName, parent, origin, dims, anchor, sculptFn) =>
    typeof sculptFn !== 'function' ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(bName, parent, origin, dims, anchor, (g, ...rest) => {
      const bn = String(bName || '');

const _I6W12_SEM_PAL = [[0x4b5a6e, 'iron'], [0x2c3542, 'iron'], [0x3b4048, 'fur'], [0x525a66, 'fur'], [0x6c7582, 'fur'], [0x7689a3, 'iron'], [0x9c8252, 'brass'], [0x7ce6ff, 'ice'], [0xbef5ff, 'ice'], [0x3898c4, 'ice'], [0xe5e9ee, 'plaster'], [0x232a33, 'plaster'], [0x563d66, 'skin_living'], [0x3d5c80, 'skin_living'], [0x6978a6, 'skin_living']];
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
      const primary = /chest|torso|spine|back|shoulder/.test(bn) ? 'iron' : 'fur';
      g.materialKeys = [primary];
      g._matIndexByKey = new Map([[primary, 1]]);
      const out = sculptFn(g, ...rest);
      if (g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          const curSlot = v >>> 24;
          if (curSlot === 0) continue;
          const curKey = g.materialKeys[curSlot - 1];
          if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
          const rgb = v & 0xFFFFFF;
          const mk = _i6w12PickMat(rgb, primary);
          if (mk !== curKey) g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
        }
      }
      return out;
    });

  const add = sculptor(builder);
  const addEye = (name, parent, pivot, lo, hi, fn) =>
    builder.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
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
      const clearMat = (x, y, z) => {
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.clear(ix, iy, iz);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat, clearMat));
    });

  // 1. Torso: Colossal Ironclad Shoulder Hump & Glacier-Crystal Dorsal Spines
  add('torso', 'root', [0, 60, 10], [-30, 32, -26], [30, 106, 44], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, -14, 32, shadeBehemothBody);

    // Towering frost-crystal dorsal spines crowning the ironclad back
    addFrostSpine(point, 0, 84, 24, 0, 103, 18, 4.2);
    addFrostSpine(point, 0, 83, 10, 0, 100, 4, 3.8);
    addFrostSpine(point, 0, 81, -4, 0, 95, -9, 3.4);
    for (const sx of [-1, 1]) {
      addFrostSpine(point, sx * 10, 81, 20, sx * 15, 96, 15, 3.2);
      addFrostSpine(point, sx * 11, 79, 4, sx * 16, 92, -1, 2.8);
    }
  });

  // 2. Pelvis: Massive Armored Hindquarters + Rear Frost Spines
  add('pelvis', 'torso', [0, 56, -14], [-26, 33, -50], [26, 92, 0], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, -46, -14, shadeBehemothBody);
    pelvisToTorsoPlug.draw(loft, IRON_DARK);
    addFrostSpine(point, 0, 74, -22, 0, 88, -28, 3.2);
    addFrostSpine(point, 0, 70, -34, 0, 81, -39, 2.6);
  });

  // 3. Neck: Thick Short Ironclad Bull-Neck
  add('neck', 'torso', [0, 58, 32], [-24, 34, 22], [24, 92, 56], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, 32, 46, shadeBehemothBody);
    neckToTorsoPlug.draw(loft, IRON_DARK);
    addFrostSpine(point, 0, 75, 38, 0, 89, 34, 3.2);
  });

  // 4. Head: Ironclad War-Helm Skull, Oral Vault, Brow Horns & Giant Glacier Tusks
  addEye('head', 'neck', [0, 53, 46], [-26, 35, 36], [26, 80, 90], ({ point, loft }, setMat, clearMat) => {
    const isOralBeh = (c) => c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE || c === mouth.meta.throat;
    __w13aLoft(point, BODY_PROFILE, 46, 74, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralBeh(c) && (Math.abs(u) >= 0.72 || z >= 71)) return shadeHeadArmor(x, y, z, v);
      return c;
    });
    // Strictly interior vaulted palate relief + sealed dark throat bulkhead (zero exterior bleed)
    for (let z = 52; z <= 55; z += 1) {
      for (let x = -4; x <= 4; x += 1) {
        for (let y = 41; y <= 46; y += 1) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 58; z <= 67; z += 1) {
      for (let x = -3; x <= 3; x += 1) {
        const ax = Math.abs(x);
        const roofY = 44 + (ax <= 1 ? 4 : ax === 2 ? 2 : 0);
        for (let y = 42; y < roofY; y += 1) clearMat(x, y, z);
        point(x, roofY, z, ax <= 2 ? ORAL_PALATE : HIDE_TUNDRA(x, roofY, z));
      }
    }
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, IRON_DARK);

    // Sweeping glacier-ivory war-tusks jutting forward and upward from the upper jaw flanks
    for (const sx of [-1, 1]) {
      const tuskPts = [
        [sx * 10, 44, 62, 3.2],
        [sx * 16, 42, 72, 2.7],
        [sx * 20, 47, 81, 2.1],
        [sx * 18, 56, 86, 1.2],
      ];
      for (let i = 1; i < tuskPts.length; i += 1) {
        const [x0, y0, z0, r0] = tuskPts[i - 1];
        const [x1, y1, z1, r1] = tuskPts[i];
        fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, (x, y, z, t) =>
          t > 0.7 ? FROST_CORE : TUSK_IVORY(x, y, z),
        );
      }
      // Heavy swept-back ironclad brow horns
      addFrostSpine(point, sx * 10, 62, 52, sx * 19, 76, 44, 3.2);
      // Carve 1-voxel recessed orbital aperture so glowing frost-behemoth eyes shine clearly beneath iron brow
      for (let y = 54; y <= 56; y++) {
        for (let z = 56; z <= 62; z++) {
          for (let ox = 13; ox <= 16; ox++) clearMat(sx * ox, y, z);
        }
      }
      // Glowing frost-behemoth eyes recessed beneath ironclad brow (semantic eyelid + cornea)
      for (let x = Math.min(sx * 10, sx * 12); x <= Math.max(sx * 10, sx * 12); x++) {
        for (let y = 53; y <= 58; y++) {
          for (let z = 55; z <= 60; z++) {
            const isCore = y >= 54 && y <= 56 && z >= 56 && z <= 59;
            if (isCore) setMat(x, y, z, EYE_GLOW, 'eye_luminous');
            else if (y >= 57 || y === 53 || z === 55 || z === 60) setMat(x, y, z, IRON_DARK, 'eyelid_skin');
          }
        }
      }
    }
  });

  // 5. Jaw: Articulated Heavy Armored Lower Jaw & Mandible Fangs
  addEye('jaw', 'head', [0, 44, 52], [-18, 32, 45], [18, 52, 74], ({ point, loft }, _setMat, clearMat) => {
    const isOralJaw = (c) => c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE || c === mouth.meta.throat;
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w13aSweep(point, [[-5, 44, 52, 4], [5, 44, 52, 4]], IRON_DARK);
    __w13aLoft(point, BODY_PROFILE, 50, 73, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralJaw(c) && (Math.abs(u) >= 0.72 || z >= 71)) return shadeHeadArmor(x, y, z, v);
      return c;
    });
    for (let z = 58; z <= 67; z += 1) {
      for (let x = -3; x <= 3; x += 1) {
        const ax = Math.abs(x);
        const floorY = 43 - (ax <= 1 ? 3 : ax === 2 ? 1 : 0);
        for (let y = floorY + 1; y <= 45; y += 1) clearMat(x, y, z);
        point(x, floorY, z, ax <= 2 ? ORAL_TONGUE : HIDE_TUNDRA(x, floorY, z));
        point(x, floorY - 1, z, HIDE_TUNDRA(x, floorY - 1, z));
      }
    }
    mouth.dentition({ point }, false);
  });

  // 6. Four-Segment Heavy Armored War-Hammer Tail (`tail_0 -> tail_1 -> tail_2 -> tail_3`)
  add('tail_0', 'pelvis', [0, 50, -46], [-14, 34, -66], [14, 68, -36], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, -64, -46, shadeTailArmor);
    tail0Plug.draw(loft, IRON_DARK);
    addFrostSpine(point, 0, 55, -54, 0, 64, -58, 2.2);
  });

  add('tail_1', 'tail_0', [0, 45, -64], [-12, 30, -82], [12, 60, -56], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, -80, -64, shadeTailArmor);
    tail1Plug.draw(loft, IRON_DARK);
    addFrostSpine(point, 0, 48, -72, 0, 56, -76, 2.0);
  });

  add('tail_2', 'tail_1', [0, 40, -80], [-11, 28, -96], [11, 54, -72], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, -94, -80, shadeTailArmor);
    tail2Plug.draw(loft, IRON_DARK);
  });

  add('tail_3', 'tail_2', [0, 36, -94], [-16, 22, -116], [16, 50, -86], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, -114, -94, shadeTailArmor);
    tail3Plug.draw(loft, IRON_DARK);
    // Flanged glacier-crystal war-hammer spikes on the tail club
    for (const sx of [-1, 1]) {
      addFrostSpine(point, sx * 7, 34, -104, sx * 14, 36, -106, 2.6);
    }
    addFrostSpine(point, 0, 42, -104, 0, 48, -107, 2.4);
  });

  // 7. Four Massive Columnar Pillar Legs (`leg_{FL,FR,BL,BR}_upper/lower -> paw_{FL,FR,BL,BR}`)
  const legSpecs = [
    { side: 'FL', lx: -18, lz: 18, hipY: 44, kneeY: 24, rTop: 9.6, rKnee: 7.8, rAnkle: 6.8 },
    { side: 'FR', lx: 18, lz: 18, hipY: 44, kneeY: 24, rTop: 9.6, rKnee: 7.8, rAnkle: 6.8 },
    { side: 'BL', lx: -17, lz: -28, hipY: 43, kneeY: 24, rTop: 10.2, rKnee: 8.0, rAnkle: 6.8 },
    { side: 'BR', lx: 17, lz: -28, hipY: 43, kneeY: 24, rTop: 10.2, rKnee: 8.0, rAnkle: 6.8 },
  ];

  for (const leg of legSpecs) {
    const { side, lx, lz, hipY, kneeY, rTop, rKnee, rAnkle } = leg;

    // Upper pillar leg with heavy ironclad pauldron-skirt
    add(
      `leg_${side}_upper`,
      side.startsWith('F') ? 'torso' : 'pelvis',
      [lx, hipY, lz],
      [lx - 12, kneeY - 4, lz - 12],
      [lx + 12, hipY + 12, lz + 12],
      ({ point }) => {
        fillTaperedLimb(point, lx, hipY + 3, lz, lx, kneeY - 1, lz, rTop, rKnee, (x, y, z, t) => {
          if (t < 0.45) return y % 4 === 0 ? BRONZE_RIVET(x, y, z) : IRON_PLATE(x, y, z);
          return HIDE_TUNDRA(x, y, z);
        });
      },
    );

    // Lower pillar leg with thick multi-layer frost-iron vambrace/shackle wrist (NO thin bridges)
    add(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, kneeY, lz],
      [lx - 11, 6, lz - 11],
      [lx + 11, kneeY + 6, lz + 11],
      ({ point }) => {
        fillTaperedLimb(point, lx, kneeY + 3, lz, lx, 8, lz, rKnee + 0.4, rAnkle, (x, y, z, t) => {
          if (t > 0.55) return y === 13 ? FROST_DEEP(x, y, z) : IRON_DARK(x, y, z);
          if (t < 0.25) return IRON_BRIGHT(x, y, z);
          return HIDE_SHAG(x, y, z);
        });
      },
    );

    // Massive Armored Pillar Foot (`paw_*`) strictly flat at y = 0 with heavy iron claws
    add(
      `paw_${side}`,
      `leg_${side}_lower`,
      [lx, 10, lz],
      [lx - 10, 0, lz - 10],
      [lx + 10, 14, lz + 13],
      ({ point }) => {
        // Thick multi-layer ankle overlap core into leg_lower
        fillTaperedLimb(point, lx, 12, lz, lx, 5, lz, rAnkle + 0.3, 7.2, (x, y, z) =>
          y >= 9 ? IRON_PLATE(x, y, z) : HIDE_TUNDRA(x, y, z),
        );
        // Broad flat cylindrical pillar sole strictly grounded at y = 0..5
        for (let y = 0; y <= 5; y += 1) {
          const r = 7.4 - y * 0.1;
          for (let dz = -8; dz <= 8; dz += 1) {
            for (let dx = -8; dx <= 8; dx += 1) {
              if (dx * dx + dz * dz <= r * r) {
                const col =
                  y === 0
                    ? CLAW_STEEL(lx + dx, y, lz + dz)
                    : y === 5 && dx * dx + dz * dz > 38
                      ? BRONZE_RIVET(lx + dx, y, lz + dz)
                      : HIDE_TUNDRA(lx + dx, y, lz + dz);
                point(lx + dx, y, lz + dz, col);
              }
            }
          }
        }
        // Four heavy forward ironclad toes & claws resting flat at y = 0..3
        for (const tx of [-4.5, -1.5, 1.5, 4.5]) {
          for (let z = lz + 5; z <= lz + 11; z += 1) {
            const topY = z >= lz + 9 ? 2 : 3;
            for (let y = 0; y <= topY; y += 1) {
              for (let dx = -1; dx <= 1; dx += 1) {
                const px = Math.round(lx + tx + dx);
                point(px, y, z, z >= lz + 9 ? CLAW_STEEL(px, y, z) : IRON_BRIGHT(px, y, z));
              }
            }
          }
        }
      },
    );
  }

  return builder.complete();
}

/* ============================================================================
 * 6. Asset Entry & Lazy Factory Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.78, y: 0, z: -2.62 }),
  max: Object.freeze({ x: 0.78, y: 2.68, z: 2.62 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.74, y: 0, z: -1.65 }),
      max: Object.freeze({ x: 0.74, y: 2.55, z: 1.95 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-4 * VOXEL_SIZE).toFixed(5)), Number((27 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_hammer: Object.freeze({ bone: 'tail_3', offset: Object.freeze([0, -0.05, -0.25]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 240000,
  maxDrawCalls: 28,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c2_mon_boss_frostspine_ironclad_behemoth',
  kind: 'boss_portrait',
  ironHex: 0x4b5a6e,
  frostHex: 0x7ce6ff,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'quadruped',
  sizeTier: 'colossal',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
});

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = build({
    ...ctx,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
  });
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

function _w7b_orig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '霜脊铁甲巨兽首领',
    nameEn: 'Frostspine Ironclad Behemoth Boss',
    lore: '霜脊极北冰原披挂铆钉寒铁重甲的远古巨兽首领，肩背林立寒晶巨棘，四足如柱踏地，巨口獠牙与四节寒铁锤尾可摧城裂冰。',
    icon: ICON_RECIPE.recipeId,
    tags: ['monster', 'boss', 'behemoth', 'frostspine', 'ironclad_megafauna', 'quadruped'],
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE,
    buildRigFn() {
      return build({
        lodLevel: 0,
        motionProfile: MOTION_PROFILE,
        availableActions: AVAILABLE_ACTIONS,
        motionFit: MOTION_FIT,
      });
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
      min: Object.freeze([-0.3, 0.025, 0.25]),
      max: Object.freeze([-0.225, 0.1, 0.35]),
    }),
    center: Object.freeze([-0.2625, 0.0625, 0.3]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'Round',
    irisHex: '#72d8ff',
    eyelidHex: '#3a4856',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.25, 0.025, 0.25]),
      max: Object.freeze([0.325, 0.1, 0.35]),
    }),
    center: Object.freeze([0.2875, 0.0625, 0.3]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.025,
    pupilShape: 'Round',
    irisHex: '#72d8ff',
    eyelidHex: '#3a4856',
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '霜脊铁甲巨兽首领',
  nameEn: 'Frostspine Ironclad Behemoth Boss',
  lore: '霜脊极北冰原披挂铆钉寒铁重甲的远古巨兽首领，肩背林立寒晶巨棘，四足如柱踏地，巨口獠牙与四节寒铁锤尾可摧城裂冰。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'boss',
    'behemoth',
    'frostspine',
    'ironclad_megafauna',
    'quadruped',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  eyeProfile: EYE_PROFILE,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
