/**
 * @file src/content/packs/monsters/b6_p2_colonial_living_plate_armor.js
 * S5_PHASE2 Wave P2F01 Seat neon03 (Batch 3 P1 revision):
 * `c2_mon_colonial_living_plate_armor` (packId: `pack_c2_monsters_isekai_ecology`)
 * 群体寄生活动板甲 / Colonial Symbiotic Living Plate Armor.
 *
 * Batch 3 P1 core upgrades:
 * - Independent articulated main-hand greatsword (`arm_R_upper -> arm_R_lower -> weapon_R`)
 *   and independent heraldic tower-shield (`arm_L_upper -> arm_L_lower -> shield_L`),
 *   driven by `motionProfile` (`archetype: 'biped'`, `handAction: 'sword'`, `shield: true`,
 *   `idle: 'guard'`) for clean sweep, thrust, and cleave weapon arcs without torso/head clipping.
 * - Full 3-segment biped leg chains (`leg_L/R_upper -> leg_L/R_lower -> foot_L/R`) with
 *   exact `motionFit` (`preset: 'humanoid'`, `contacts: ['L', 'R']`) aligned to the flat
 *   iron sabaton soles at `y = 0` for proper running weight-bearing and counter-phase arm swing.
 * - V3.2 continuous anatomical lofting (`axialProfile`, `sculptor`, `loftSocketPlug`) across
 *   fauld pelvis, fluted gothic cuirass, pauldrons, and visored greathelm, plus an articulated
 *   `oralSculpt` visor/bevor `jaw` hinge revealing the glowing cyan-blue parasitic soul core.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../core/creature_motion/AnatomyLoft.js';

// Wave-16C: parallel-transport tube helper via AnatomyLoft
function __w16cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.24,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "construct_golem",
  archetype: "agile_biped",
  intelligenceTier: "Low",
  dignityTier: "StoicConstruct",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4a4642",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#6ef2d8",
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
        -0.08,
        0.16,
        0.192
      ],
      "max": [
        -0.016,
        0.192,
        0.208
      ]
    },
    "center": [
      -0.048,
      0.176,
      0.2
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.016,
    "pupilShape": "GlowingCore",
    "irisHex": "#72d6ff",
    "eyelidHex": "#48505a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#72d6ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.032,
        0.16,
        0.192
      ],
      "max": [
        0.096,
        0.192,
        0.208
      ]
    },
    "center": [
      0.064,
      0.176,
      0.2
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.016,
    "pupilShape": "GlowingCore",
    "irisHex": "#72d6ff",
    "eyelidHex": "#48505a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#72d6ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w8aAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w8aWrapAssetEntry(entry) {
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
      patched[key] = (...args) => _w8aAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}


export const ASSET_ID = 'c2_mon_colonial_living_plate_armor';
export const PACK_ID = 'pack_c2_monsters_isekai_ecology';
const VOXEL_SIZE = 0.016; // 1.6cm per voxel (~1.82m tall gothic plate armor)

/* ============================================================================
 * 1. Coherent Surface Palettes (High-Gloss Gothic Plate & Parasitic Glow)
 * ========================================================================== */

const PLATE_BRIGHT = paint('metal', 0xcfd7e0);
const PLATE_STEEL = paint('metal', 0x9aa5b4);
const PLATE_DARK = paint('metal', 0x4b5360);
const PLATE_SHADOW = paint('metal', 0x2e343e);
const GILDED_TRIM = paint('metal', 0xc9a24b);
const LEATHER_WRAP = paint('timber', 0x4d3424);
const BLADE_MIRROR = paint('metal', 0xdde6f0);
const BLADE_FULLER = paint('metal', 0x6b7788);

const PARASITE_GLOW = paint('glaze', 0x38d8f5);
const PARASITE_CORE = 0x5ceeff;
const PARASITE_VEIN = 0x2899cc;
const PARASITE_FLESH = paint('scale', 0x4b3b6e);
const PARASITE_GUM = 0x3b2c5c;
const PARASITE_PALATE = 0x226d94;
const PARASITE_TONGUE = 0x48d9f2;

/* ============================================================================
 * 2. Motion Profile, Humanoid Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'GlowingCore', nocturnalDilate: 0.1, nightGlow: 0.85, moodTint: 'arcane_ember' });

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  handAction: 'sword',
  shield: true,
  idle: 'guard',
  strideHz: 1.08,
  sway: 0.036,
  lateral: 0.018,
  counter: 0.095,
  tailLag: 0.35,
  crestLag: 0.24,
  breathHz: 0.36,
  breath: 0.012,
  curiosity: 0.12,
  windup: 0.42,
  strike: 0.19,
  recovery: 0.48,
  intelligenceTier: 'Instinct',
  attackStyle: 'shield_bash',
  emergentActions: Object.freeze(['bone_rattle_idle', 'doze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'backstep',
  'attack_stomp',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Foot pivots sit at y = 8 voxels, sabaton soles sit strictly at y = 0 voxels (-8 * 0.016 = -0.128m)
const SOLE_Y_M = Number((-8 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((3 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'weapon_r',
      bone: 'weapon_R',
      at: Object.freeze([0, 0, 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'shield_l',
      bone: 'shield_L',
      at: Object.freeze([0, 0, 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Parametric Loft Profiles (Bind Lattice Coordinates, +Y Up, +Z Forward)
 * ========================================================================== */

// Continuous axial profile for the gothic fauld/pelvis (z = -10..10)
const PELVIS_PROFILE = axialProfile([
  [-10, 47, 7.5, 4.5],
  [-5, 48, 12.2, 6.2],
  [0, 48, 13.4, 6.6],
  [5, 48, 12.0, 6.0],
  [10, 47, 7.2, 4.4],
]);

// Continuous axial profile for the gothic fluted breastplate cuirass (z = -12..13)
const TORSO_PROFILE = axialProfile([
  [-12, 68, 9.0, 9.5],
  [-6, 69, 15.8, 13.8],
  [0, 70, 17.6, 14.8],
  [6, 70, 16.0, 14.2],
  [10, 69, 11.8, 11.4],
  [13, 68, 5.2, 6.8],
]);

// Continuous axial profile for the armored gorget neck (z = -8..8)
const NECK_PROFILE = axialProfile([
  [-8, 86, 5.4, 3.8],
  [0, 86, 7.2, 4.6],
  [8, 86, 5.6, 3.8],
]);

// Continuous axial profile for the visored greathelm + oral parasitic cavity (z = -11..14)
const HELM_PROFILE = axialProfile([
  [-11, 98, 5.8, 6.8],
  [-6, 99, 9.2, 9.6],
  [0, 99, 9.8, 10.2],
  [5, 98, 9.0, 9.4],
  [10, 97, 6.8, 7.4],
  [14, 96, 3.4, 4.4],
]);

const HELM_LIP = (z) => 94.5 - Math.max(0, (z - 4) * 0.14);

function shadePlateCuirass(x, y, z, v, u) {
  const ax = Math.abs(x);
  // Central vertical keel ridge on front chestplate
  if (z > 8 && ax <= 1.2 && y >= 57 && y <= 81) return GILDED_TRIM(x, y, z);
  // Parasitic cyan-blue glowing seams pulsing along rib lames and waist gap
  if (y <= 57 && (Math.abs(x + z) % 3 === 0)) return PARASITE_GLOW(x, y, z);
  if (z > 4 && (y === 62 || y === 76) && ax > 2 && ax < 13) return PARASITE_VEIN;
  if (z < -4 && ax <= 2 && y % 4 === 0) return PARASITE_CORE;
  // Gothic vertical fluting highlights
  if (z > 3 && ax > 3 && (Math.round(ax) % 4 === 0)) return PLATE_BRIGHT(x, y, z);
  // Gilded gothic gorget & shoulder edge trim
  if (y >= 81 || (Math.abs(u) > 0.88 && v > 0.25)) return GILDED_TRIM(x, y, z);
  if (v < -0.55) return PLATE_DARK(x, y, z);
  return PLATE_STEEL(x, y, z);
}

function shadeHelmShell(x, y, z, v, u) {
  const ax = Math.abs(x);
  // Glowing ocular visor slit across brow
  if (z >= 8 && y >= 100 && y <= 101 && ax >= 1 && ax <= 6) {
    return ax <= 3 ? PARASITE_CORE : PARASITE_GLOW(x, y, z);
  }
  // Vertical gilded nasal rib
  if (z >= 9 && ax <= 1 && y >= 95 && y <= 106) return GILDED_TRIM(x, y, z);
  // Parasitic cyan seam cracks on cheek plates
  if (z >= 2 && z <= 7 && y === 96 && ax >= 5) return PARASITE_VEIN;
  // High-gloss crown & fluted brow
  if (v > 0.55 || (Math.abs(u) < 0.25 && z > 2)) return PLATE_BRIGHT(x, y, z);
  if (v < -0.5) return PLATE_DARK(x, y, z);
  return PLATE_STEEL(x, y, z);
}

/* ============================================================================
 * 4. Articulated Biped Rig Builder (Lazy, Never Called at Top Level)
 * ========================================================================== */

function fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.4));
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
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 <= r * r) {
            const px = Math.round(cx + dx);
            const py = Math.round(cy + dy);
            const pz = Math.round(cz + dz);
            const col = shadeFn(px, py, pz, t, dx, dy, dz, Math.sqrt(d2) / Math.max(0.5, r));
            if (col != null) point(px, py, pz, col);
          }
        }
      }
    }
  }
}

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(HELM_PROFILE, {
    hinge: [0, 93, 2],
    lip: HELM_LIP,
    tip: 13,
    skin: shadeHelmShell,
    gum: PARASITE_GUM,
    palate: PARASITE_PALATE,
    tongue: PARASITE_TONGUE,
  });

  const pelvisPlug = loftSocketPlug(PELVIS_PROFILE, 0, 1, 0.35, 2);
  const torsoNeckPlug = loftSocketPlug(NECK_PROFILE, 0, -1, 0.35, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'biped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      // Subtle independent weapon wrist follow-through & shield guard brace
      if (n.name === 'weapon_R') {
        if (clip === 'attack_sweep' || clip === 'attack') {
          n.rotation.x += 0.22 * Math.sin(t * 6.5);


          n.rotation.y -= 0.18 * Math.cos(t * 6.5);
        } else if (clip === 'attack_thrust') {
          n.rotation.x += 0.38 * Math.max(0, Math.sin(t * 7.0));
        } else if (clip === 'attack_cleave') {
          n.rotation.x += 0.34 * Math.sin(t * 6.0);
        } else if (clip === 'roar') {
          n.rotation.x -= 0.28 + 0.08 * Math.sin(t * 5.0);
        }
      } else if (n.name === 'shield_L') {
        if (clip === 'idle' || clip === 'walk') {
          n.rotation.y += 0.08;
        } else if (clip === 'attack_sweep' || clip === 'attack_thrust' || clip === 'attack_cleave') {
          n.rotation.y += 0.22;
          n.rotation.z -= 0.08;
        } else if (clip === 'roar') {
          n.rotation.y -= 0.16;
        }
      } else if (n.name === 'arm_R_upper' && clip === 'roar') {
        n.rotation.x -= 0.65 + 0.12 * Math.sin(t * 5.0);
        n.rotation.z += 0.22;
      } else if (n.name === 'arm_L_upper' && clip === 'roar') {
        n.rotation.y += 0.25;
        n.rotation.z -= 0.18;
      }
    },
  });
  const _origBone = builder.bone.bind(builder);
  builder.bone = (bName, parent, origin, dims, anchor, sculptFn) =>
    typeof sculptFn !== 'function' ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(bName, parent, origin, dims, anchor, (g, ...rest) => {
      const bn = String(bName || '');

const _I6W12_SEM_PAL = [[0xcfd7e0, 'forged_metal'], [0x9aa5b4, 'forged_metal'], [0x4b5360, 'forged_metal'], [0x2e343e, 'forged_metal'], [0xc9a24b, 'brass'], [0x4d3424, 'fur'], [0xdde6f0, 'forged_metal'], [0x6b7788, 'forged_metal'], [0x38d8f5, 'emissive_rune'], [0x5ceeff, 'emissive_rune'], [0x2899cc, 'skin_living'], [0x4b3b6e, 'skin_living'], [0x3b2c5c, 'skin_living'], [0x226d94, 'skin_living'], [0x48d9f2, 'skin_living']];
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
      const primary = /plume|cape|tabard|banner/.test(bn) ? 'fabric' : 'forged_metal';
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
      const clear = (x, y, z) => {
        const ix = Math.round(x) - lo[0], iy = Math.round(y) - lo[1], iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) g.clear(ix, iy, iz);
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn({ ...ops, clear }, setMat));
    });

  // 1. Pelvis & Gothic Fauld / Tasset Skirt
  add('pelvis', 'root', [0, 48, 0], [-16, 36, -12], [16, 56, 12], ({ point, loft }) => {
    loft(PELVIS_PROFILE, -10, 10, (x, y, z, v) => {
      if (y >= 52 && (Math.abs(x + z) % 3 === 0)) return PARASITE_GLOW(x, y, z);
      if (Math.abs(x) <= 2 && z > 6) return GILDED_TRIM(x, y, z);
      return v > 0.3 ? PLATE_STEEL(x, y, z) : PLATE_DARK(x, y, z);
    });
    pelvisPlug.draw(loft, PARASITE_FLESH);

    // Fluted hanging tasset plates left/right + central armored codpiece
    for (const s of [-1, 1]) {
      for (let y = 38; y <= 46; y += 1) {
        for (let z = -6; z <= 7; z += 1) {
          for (let dx = -4; dx <= 4; dx += 1) {
            const x = s * 8 + dx;
            const isRim = y === 38 || z === 7;
            const col = isRim
              ? GILDED_TRIM(x, y, z)
              : y % 3 === 0
                ? PLATE_DARK(x, y, z)
                : PLATE_BRIGHT(x, y, z);
            if (Math.abs(dx) === 4 && Math.abs(z) > 5) continue;
            point(x, y, z, col);
          }
        }
      }
    }
    // Central armored groin plate
    for (let y = 40; y <= 47; y += 1) {
      for (let z = 5; z <= 9; z += 1) {
        for (let x = -3; x <= 3; x += 1) {
          point(x, y, z, Math.abs(x) <= 1 ? GILDED_TRIM(x, y, z) : PLATE_STEEL(x, y, z));
        }
      }
    }
  });

  // 2. Torso: Continuously Lofted Gothic Fluted Cuirass + Parasitic Core Seams
  add('torso', 'pelvis', [0, 54, 0], [-20, 48, -14], [20, 86, 15], ({ point, rod, loft }) => {
    // Inner pelvic-waist overlap collar
    __w16cSweep(point, 
      [
        [0, 50, 0, 8.5],
        [0, 58, 0, 10.2],
      ],
      PARASITE_FLESH(0, 54, 0),
    );
    loft(TORSO_PROFILE, -12, 13, shadePlateCuirass);

    // Shoulder socket housings at x = +/-17, y = 76
    for (const s of [-1, 1]) {
      __w16cSweep(point, 
        [
          [s * 12, 76, 0, 5.5],
          [s * 18, 76, 0, 4.8],
        ],
        PLATE_DARK(s * 16, 76, 0),
      );
      // Glowing cyan parasitic tendril coils peeking from under the collar & ribs
      __w16cSweep(point, 
        [
          [s * 9, 56, 7, 1.4],
          [s * 13, 53, 9, 1.2],
        ],
        PARASITE_CORE,
      );
      __w16cSweep(point, 
        [
          [s * 10, 80, 6, 1.3],
          [s * 13, 83, 4, 1.1],
        ],
        PARASITE_VEIN,
      );
    }
  });

  // 3. Neck: Armored Gorget & Parasitic Tendril Core
  add('neck', 'torso', [0, 84, 0], [-10, 78, -9], [10, 93, 9], ({ point, loft }) => {
    loft(NECK_PROFILE, -8, 8, (x, y, z) => {
      if (y === 85 || y === 88) return PARASITE_GLOW(x, y, z);
      if (y >= 89) return GILDED_TRIM(x, y, z);
      return PLATE_DARK(x, y, z);
    });
    torsoNeckPlug.draw(loft, PLATE_SHADOW);
    __w16cSweep(point, 
      [
        [0, 80, 0, 4.5],
        [0, 91, 0, 4.2],
      ],
      PARASITE_FLESH(0, 85, 0),
    );
  });

  // 4. Head: Lofted Visored Gothic Greathelm with Oral Parasitic Soul-Core Cavity
  addEye('head', 'neck', [0, 90, 0], [-12, 86, -12], [12, 114, 15], ({ point, clear, rod, loft }, setMat) => {
    // Neck seating plug inside helm base
    __w16cSweep(point, 
      [
        [0, 87, 0, 4.4],
        [0, 94, 0, 4.8],
      ],
      PARASITE_FLESH(0, 90, 0),
    );
    loft(HELM_PROFILE, -11, 14, mouth.upper);
    mouth.dentition({ point }, true);
    for (let z = 7; z <= 10; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const yRoof = 94 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 93; y < yRoof; y += 1) clear(x, y, z);
        point(x, yRoof, z, ax <= 1 ? PARASITE_PALATE : PLATE_DARK(x, yRoof, z));
      }
    }

    // Glowing parasitic ocular visor slit across brow (semantic visor rim eyelid + exposed glowing core)
    for (let x = -6; x <= 6; x++) {
      for (let y = 99; y <= 103; y++) {
        for (let z = 9; z <= 13; z++) {
          const isCore = Math.abs(x) >= 2 && Math.abs(x) <= 5 && y >= 100 && y <= 101 && z >= 10 && z <= 12;
          if (isCore) {
            setMat(x, y, z, Math.abs(x) <= 2 ? 0xe8ffff : (Math.abs(x) <= 4 ? PARASITE_CORE : PARASITE_GLOW), 'eye_luminous');
          } else if (y >= 102 || y === 99 || Math.abs(x) === 6) {
            setMat(x, y, z, PLATE_DARK, 'eyelid_skin');
          }
        }
      }
    }

    // Wave-16C: Sculpted gothic brow visor ridge via sweepTransportTube
    __w16cSweep(point, [
      [-6.5, 102, 10.5, 0.95],
      [-3.2, 103, 12.6, 1.15],
      [0, 102.5, 13.4, 1.25],
      [3.2, 103, 12.6, 1.15],
      [6.5, 102, 10.5, 0.95],
    ], GILDED_TRIM(0, 102, 13));
    __w16cSweep(point, [
      [0, 108.5, 11.0, 1.35],
      [0, 112.0, 3.0, 1.65],
      [0, 111.5, -5.5, 1.55],
      [0, 107.0, -10.5, 1.2],
    ], GILDED_TRIM(0, 112, 3));
    // Fluted Gothic helmet comb crest crowning the skull (y = 106..113)
    for (let z = -8; z <= 8; z += 1) {
      const crestH = Math.round(5.5 * Math.cos((z / 9) * Math.PI * 0.5));
      for (let dy = 0; dy <= crestH; dy += 1) {
        const y = 107 + dy;
        point(0, y, z, dy === crestH ? GILDED_TRIM(0, y, z) : PLATE_BRIGHT(0, y, z));
        if (dy < crestH - 1) {
          point(-1, y, z, PLATE_STEEL(-1, y, z));
          point(1, y, z, PLATE_STEEL(1, y, z));
        }
      }
    }
  });

  // 5. Jaw: Articulated Lower Visor / Bevor Hinge revealing Parasitic Core on Roar
  addEye('jaw', 'head', [0, 93, 2], [-10, 86, -4], [10, 98, 15], ({ point, clear, rod, loft }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w16cSweep(point, [[-2.276, 93, 2, 3], [2.276, 93, 2, 3]], mouth.meta.gum);
    loft(HELM_PROFILE, -2, 14, mouth.lower);
    mouth.dentition({ point }, false);
    for (let z = 7; z <= 10; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const yTop = 93 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = yTop + 1; y <= 95; y += 1) clear(x, y, z);
        point(x, yTop, z, ax <= 1 ? PARASITE_TONGUE : PLATE_DARK(x, yTop, z));
      }
    }
  });

  // 6. Complete 3-Segment Biped Legs (L = -X, R = +X) with Flat Soles at y = 0
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const hipX = sx * 8;

    // Upper Leg: Armored Cuisse
    add(
      `leg_${sideName}_upper`,
      'pelvis',
      [hipX, 46, 0],
      [hipX - 7, 23, -8],
      [hipX + 7, 50, 8],
      ({ point }) => {
        fillTaperedLimb(point, hipX, 48, 0, hipX, 25, 0, 5.2, 4.3, (x, y, z, t) => {
          if (t < 0.14 || t > 0.88) return PLATE_DARK(x, y, z);
          if (z > 3 && Math.abs(x - hipX) <= 1) return PLATE_BRIGHT(x, y, z);
          if (y === 35 && Math.abs(z) <= 2) return PARASITE_VEIN;
          return PLATE_STEEL(x, y, z);
        });
      },
    );

    // Lower Leg: Poleyn Knee Cop + Fluted Greave
    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [hipX, 26, 0],
      [hipX - 7, 6, -8],
      [hipX + 7, 30, 9],
      ({ point }) => {
        fillTaperedLimb(point, hipX, 27, 0, hipX, 7, 0, 4.5, 3.6, (x, y, z, t) => {
          if (t < 0.18 && z > 2) return GILDED_TRIM(x, y, z);
          if (z > 2 && Math.abs(x - hipX) <= 1) return PLATE_BRIGHT(x, y, z);
          if (y === 16 && z < -2) return PARASITE_GLOW(x, y, z);
          return PLATE_STEEL(x, y, z);
        });
        // Flared gothic poleyn knee shield
        for (let dy = -3; dy <= 3; dy += 1) {
          for (let dx = -4; dx <= 4; dx += 1) {
            if (dx * dx + dy * dy <= 16) {
              point(
                hipX + dx,
                26 + dy,
                5 + (Math.abs(dx) <= 1 ? 1 : 0),
                Math.abs(dy) === 3 ? GILDED_TRIM(hipX + dx, 26 + dy, 5) : PLATE_BRIGHT(hipX + dx, 26 + dy, 5),
              );
            }
          }
        }
      },
    );

    // Foot: Flat-Soled Gothic Iron Sabaton strictly grounded at y = 0
    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [hipX, 8, 0],
      [hipX - 6, 0, -7],
      [hipX + 6, 10, 12],
      ({ point }) => {
        // Ankle ball overlapping leg_lower
        fillTaperedLimb(point, hipX, 9, 0, hipX, 4, 0, 3.6, 3.8, (x, y, z) =>
          y >= 7 ? PLATE_DARK(x, y, z) : PLATE_STEEL(x, y, z),
        );
        // Flat grounded sole (y = 0..2) and articulated sabaton toe lames (y = 3..6)
        for (let z = -5; z <= 11; z += 1) {
          const halfW = z < -2 ? 3 : z <= 6 ? 4 : Math.max(1, 4 - Math.floor((z - 6) * 0.65));
          const topY = z < 0 ? 5 : z <= 6 ? 6 : Math.max(2, 6 - Math.floor((z - 6) * 0.75));
          for (let y = 0; y <= topY; y += 1) {
            for (let dx = -halfW; dx <= halfW; dx += 1) {
              const x = hipX + dx;
              let col;
              if (y === 0) col = PLATE_SHADOW(x, y, z);
              else if (y === topY && z > 0 && z % 3 === 0) col = GILDED_TRIM(x, y, z);
              else if (y === topY) col = PLATE_BRIGHT(x, y, z);
              else col = PLATE_STEEL(x, y, z);
              point(x, y, z, col);
            }
          }
        }
      },
    );
  }

  // 7. Right Sword Arm Chain: arm_R_upper -> arm_R_lower -> weapon_R (Independent Greatsword)
  add('arm_R_upper', 'torso', [18, 76, 0], [11, 54, -9], [27, 86, 9], ({ point }) => {
    // Upper arm rerebrace
    fillTaperedLimb(point, 18, 76, 0, 19, 57, 0, 4.2, 3.6, (x, y, z) =>
      y === 66 ? PARASITE_GLOW(x, y, z) : PLATE_STEEL(x, y, z),
    );
    // Layered gothic pauldron dome with upturned haute-piece guard
    for (let y = 71; y <= 84; y += 1) {
      const t = (y - 71) / 13;
      const rx = 6.2 - t * 2.2;
      const rz = 7.4 - t * 2.8;
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
          const d = (dx / rx) ** 2 + (dz / rz) ** 2;
          if (d <= 1.0 && (dx >= -2 || y >= 78)) {
            const px = 20 + dx;
            const col =
              y === 71 || y === 84
                ? GILDED_TRIM(px, y, dz)
                : y === 75 && d > 0.72
                  ? PARASITE_VEIN
                  : d > 0.65
                    ? PLATE_BRIGHT(px, y, dz)
                    : PLATE_STEEL(px, y, dz);
            point(px, y, dz, col);
          }
        }
      }
    }
  });

  add('arm_R_lower', 'arm_R_upper', [19, 58, 0], [13, 40, -6], [26, 63, 13], ({ point }) => {
    // Fluted couter elbow cop + forward-angled vambrace + gripping steel gauntlet
    fillTaperedLimb(point, 19, 58, 0, 20, 44, 8, 3.9, 3.2, (x, y, z, t) => {
      if (t < 0.2) return GILDED_TRIM(x, y, z);
      if (t > 0.78) return PLATE_DARK(x, y, z);
      if (Math.abs(t - 0.5) < 0.08) return PARASITE_VEIN;
      return PLATE_BRIGHT(x, y, z);
    });
    // Articulated gauntlet fingers curled cleanly around sword hilt socket at [20, 44, 8]
    fillTaperedLimb(point, 20, 45, 7, 20, 43, 10, 3.1, 2.7, (x, y, z) =>
      x > 21 ? PLATE_BRIGHT(x, y, z) : PLATE_DARK(x, y, z),
    );
  });

  // Independent Main-Hand Gothic Longsword / Greatsword (`weapon_R`)
  // Extending cleanly forward (+Z) and upward (+Y) at x = 20, clear of head & chest
  add('weapon_R', 'arm_R_lower', [20, 44, 8], [15, 35, 1], [25, 96, 62], ({ point }) => {
    // Weighted gilded pommel ([20, 38, 3])
    fillTaperedLimb(point, 20, 38, 3, 20, 40, 5, 2.1, 1.5, (x, y, z) => GILDED_TRIM(x, y, z));
    // Leather-wrapped two-hand grip ([20, 40, 5] -> [20, 48, 12])
    fillTaperedLimb(point, 20, 40, 5, 20, 48, 12, 1.4, 1.4, (x, y, z) => LEATHER_WRAP(x, y, z));
    // Wide gothic crossguard with downturned quillons ([16..24, 48..50, 11..13])
    for (let x = 16; x <= 24; x += 1) {
      const droop = Math.abs(x - 20) >= 3 ? -1 : 0;
      for (let dy = 0; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          point(
            x,
            49 + dy + droop,
            13 + dz,
            Math.abs(x - 20) <= 1 ? PARASITE_CORE : GILDED_TRIM(x, 49 + dy, 13 + dz),
          );
        }
      }
    }
    // Tapered double-edged broadsword blade ([20, 50, 14] -> tip [20, 93, 57])
    const bladeSteps = 54;
    for (let i = 0; i <= bladeSteps; i += 1) {
      const t = i / bladeSteps;
      const by = Math.round(50 + t * 43);
      const bz = Math.round(14 + t * 43);
      const halfThick = t > 0.84 ? 0 : 1;
      const halfEdge = t < 0.72 ? 2.4 - t * 0.6 : Math.max(0.5, 2.0 * (1 - (t - 0.72) / 0.28));
      for (let dx = -halfThick; dx <= halfThick; dx += 1) {
        for (let de = -Math.ceil(halfEdge); de <= Math.ceil(halfEdge); de += 1) {
          // Cross-section perpendicular to diagonal (+Y, +Z) lies along (-Y, +Z)
          const py = by - Math.round(de * 0.7);
          const pz = bz + Math.round(de * 0.7);
          const isEdge = Math.abs(de) >= Math.floor(halfEdge);
          const isFuller = dx === 0 && Math.abs(de) === 0 && t > 0.08 && t < 0.68;
          const col = isFuller
            ? i % 7 === 0
              ? PARASITE_GLOW(20, py, pz)
              : BLADE_FULLER(20, py, pz)
            : isEdge
              ? BLADE_MIRROR(20 + dx, py, pz)
              : PLATE_BRIGHT(20 + dx, py, pz);
          point(20 + dx, py, pz, col);
        }
      }
    }
  });

  // 8. Left Shield Arm Chain: arm_L_upper -> arm_L_lower -> shield_L (Independent Heraldic Shield)
  add('arm_L_upper', 'torso', [-18, 76, 0], [-27, 54, -9], [-11, 86, 9], ({ point }) => {
    fillTaperedLimb(point, -18, 76, 0, -19, 57, 0, 4.2, 3.6, (x, y, z) =>
      y === 66 ? PARASITE_GLOW(x, y, z) : PLATE_STEEL(x, y, z),
    );
    // Matching layered gothic pauldron dome
    for (let y = 71; y <= 84; y += 1) {
      const t = (y - 71) / 13;
      const rx = 6.2 - t * 2.2;
      const rz = 7.4 - t * 2.8;
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
          const d = (dx / rx) ** 2 + (dz / rz) ** 2;
          if (d <= 1.0 && (dx <= 2 || y >= 78)) {
            const px = -20 + dx;
            const col =
              y === 71 || y === 84
                ? GILDED_TRIM(px, y, dz)
                : y === 75 && d > 0.72
                  ? PARASITE_VEIN
                  : d > 0.65
                    ? PLATE_BRIGHT(px, y, dz)
                    : PLATE_STEEL(px, y, dz);
            point(px, y, dz, col);
          }
        }
      }
    }
  });

  add('arm_L_lower', 'arm_L_upper', [-19, 58, 0], [-26, 40, -6], [-13, 63, 13], ({ point }) => {
    fillTaperedLimb(point, -19, 58, 0, -20, 46, 8, 3.9, 3.2, (x, y, z, t) => {
      if (t < 0.2) return GILDED_TRIM(x, y, z);
      if (t > 0.78) return PLATE_DARK(x, y, z);
      if (Math.abs(t - 0.5) < 0.08) return PARASITE_VEIN;
      return PLATE_BRIGHT(x, y, z);
    });
  });

  // Independent Left Heraldic Gothic Kite/Tower Shield (`shield_L`)
  add('shield_L', 'arm_L_lower', [-21, 48, 10], [-28, 22, -4], [-16, 74, 24], ({ point }) => {
    // Inner iron/leather arm-strap brace connecting cleanly to arm_L_lower
    for (let z = 6; z <= 13; z += 1) {
      for (let y = 45; y <= 50; y += 1) {
        for (let x = -22; x <= -18; x += 1) {
          point(x, y, z, LEATHER_WRAP(x, y, z));
        }
      }
    }
    // Curved gothic kite/tower shield face (y = 24..72, z = -2..22)
    for (let y = 24; y <= 72; y += 1) {
      const ty = (y - 24) / 48; // 0 = pointed bottom, 1 = broad flat-arched top
      const halfZ = ty < 0.45 ? Math.max(1.5, (ty / 0.45) * 11.5) : 11.5 - Math.max(0, (ty - 0.85) * 8);
      for (let dz = -Math.ceil(halfZ); dz <= Math.ceil(halfZ); dz += 1) {
        const z = 10 + dz;
        const curveX = Math.round(Math.cos((dz / Math.max(1, halfZ)) * Math.PI * 0.45) * 2.2);
        const outerX = -24 - curveX;
        const isBorder = Math.abs(dz) >= Math.floor(halfZ) - 1 || y <= 26 || y >= 70;
        const distBoss = Math.hypot(y - 52, dz);
        const isHeraldicCross = Math.abs(dz) <= 1 || Math.abs(y - 52) <= 1;
        for (let t = 0; t <= 2; t += 1) {
          const x = outerX + t;
          let col;
          if (t === 2) {
            col = PLATE_SHADOW(x, y, z);
          } else if (distBoss <= 4.2) {
            col = distBoss <= 2.1 ? PARASITE_CORE : GILDED_TRIM(x, y, z);
          } else if (distBoss <= 5.4) {
            col = PARASITE_GLOW(x, y, z);
          } else if (isBorder) {
            col = GILDED_TRIM(x, y, z);
          } else if (isHeraldicCross) {
            col = PLATE_BRIGHT(x, y, z);
          } else {
            col = PLATE_STEEL(x, y, z);
          }
          point(x, y, z, col);
        }
        // Raised central iron boss projection
        if (distBoss <= 3.2) {
          point(outerX - 1, y, z, distBoss <= 1.6 ? PARASITE_CORE : PLATE_BRIGHT(outerX - 1, y, z));
        }
      }
    }
  });

  return builder.complete();
}

/* ============================================================================
 * 5. Asset Entry & Lazy Factory Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.45, y: 0, z: -0.24 }),
  max: Object.freeze({ x: 0.45, y: 1.84, z: 0.98 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.34, y: 0, z: -0.24 }),
      max: Object.freeze({ x: 0.34, y: 1.82, z: 0.28 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  weapon_r: Object.freeze({ bone: 'weapon_R', offset: Object.freeze([0, 0, 0]) }),
  shield_l: Object.freeze({ bone: 'shield_L', offset: Object.freeze([0, 0, 0]) }),
  head: Object.freeze({ bone: 'head', offset: Object.freeze([0, 0.14, 0.08]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 120000,
  maxDrawCalls: 24,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c2_mon_colonial_living_plate_armor',
  kind: 'creature_portrait',
  accentHex: 0x38d8f5,
  metalHex: 0x9aa5b4,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'biped',
  sizeTier: 'medium',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
});

function _w8aOrig_buildVisual(ctx = {}) {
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

function _w8aOrig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '群体寄生活动板甲',
    nameEn: 'Colonial Symbiotic Living Plate Armor',
    lore: '迷宫第二层潮湿石廊巡游的空心骑士全身甲，甲片关节内侧密布形似软体贝柱的群体魔物肌束，牵引独立长剑与巨盾协同作战。',
    icon: ICON_RECIPE.recipeId,
    tags: ['monster', 'isekai_ecology', 'living_armor', 'colonial_mollusk', 'biped'],
    rigCategory: 'biped',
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

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.096, 0.144, 0.144]),
      max: Object.freeze([0.016, 0.224, 0.224]),
    }),
    center: Object.freeze([-0.048, 0.176, 0.184]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.016,
    pupilShape: 'GlowingCore',
    irisHex: '#72d6ff',
    eyelidHex: '#48505a',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.016, 0.144, 0.144]),
      max: Object.freeze([0.112, 0.224, 0.224]),
    }),
    center: Object.freeze([0.064, 0.176, 0.184]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.016,
    pupilShape: 'GlowingCore',
    irisHex: '#72d6ff',
    eyelidHex: '#48505a',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '群体寄生活动板甲',
  nameEn: 'Colonial Symbiotic Living Plate Armor',
  lore: '迷宫第二层潮湿石廊巡游的空心骑士全身甲，甲片关节内侧密布形似软体贝柱的群体魔物肌束，牵引独立长剑与巨盾协同作战。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'isekai_ecology',
    'living_armor',
    'colonial_mollusk',
    'stratum_2',
    'biped',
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
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
