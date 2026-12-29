/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_crystalcluster_blinddrake.js
 * Session 5 Phase 2 - Wave P2F42 Seat neon03:
 * `c7_apex_crystalcluster_blinddrake` (packId: `pack_c7_mh_apex_monsters_and_gear`)
 * 晶簇盲眼龙 / Crystalcluster Blind Cavern Drake (Apex Tier S).
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - S-tier subterranean cavern winged drake lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` across pale albino-bone
 *   scales, cavern-slate undersides, and towering symbiotic amethyst resonance
 *   crystal clusters erupting from the dorsal spine and shoulders.
 * - Eyeless bone-plated cranium crowned with sensory amethyst echolocation
 *   crystal arrays, wide-gaping fanged jaws carved via `oralSculpt`
 *   (`oral: mouth.meta`), 4-segment folding wyvern wing chains
 *   (`wing_{L,R}_{shoulder,inner,wrist,tip}`), and a 4-segment crystal-spined
 *   whip tail (`tail_0..tail_3`).
 * - Muscular clawed cavern-drake four limbs (`leg_{FL,FR,BL,BR}_{upper,lower}`
 *   + `foot_{FL,FR,BL,BR}`) strictly grounded at `y = 0` (`groundOffsetY = 0`)
 *   with `motionFit` (`preset: 'heavy'`, FL/FR/BL/BR contacts).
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
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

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
export const EYELESS_REASON = "subterranean_blind_drake";
export const eyelessReason = EYELESS_REASON;

export const EYE_SOCKETS = Object.freeze([]);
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


export const ASSET_ID = 'c7_apex_crystalcluster_blinddrake';
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
const VOXEL_SIZE = 0.026; // 26mm per voxel (~4.55m wingspan, ~1.53m tall, ~4.03m long, Apex drake scale)

/* ============================================================================
 * 1. Coherent Albino-Bone Scale, Cavern-Slate & Amethyst Resonance Palettes
 * ========================================================================== */

const SCALE_ALABASTER = paint('scale', 0xe4e0ec);
const SCALE_PALE = paint('scale', 0xc9c3d6);
const SCALE_LAVENDER = paint('scale', 0x9c94b0);
const SCALE_SLATE = paint('scale', 0x5c5470);
const BELLY_DUSK = paint('fur', 0x7a7291);

const SKULL_BONE = paint('ashlar', 0xebe7f2);
const SKULL_SEAM = paint('ashlar', 0x8a829e);

const CRYSTAL_DEEP = paint('metal', 0x5e289c);
const CRYSTAL_AMETHYST = paint('metal', 0x8c42d9);
const CRYSTAL_BRIGHT = 0xbd75ff;
const CRYSTAL_CORE = 0xe5b8ff;
const CRYSTAL_SONIC = 0x7ce8ff;

const WING_MEMBRANE_DARK = paint('scale', 0x3b324d);
const WING_MEMBRANE_MID = paint('scale', 0x52456b);
const WING_VEIN = 0x9c55e8;

const FANG_PALE = 0xf5f2fa;
const CLAW_OBSIDIAN = paint('ashlar', 0x2b2436);

const ORAL_GUM = 0x733a6b;
const ORAL_PALATE = 0x8c4a82;
const ORAL_TONGUE = 0xa65c9b;

/* ============================================================================
 * 2. Apex Winged Cavern Drake Motion Profile, 4-Foot Fit & Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ eyeless: true });
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([]);
export const INTELLIGENCE_TIER = 'Medium';
export const ATTACK_STYLE = 'canid_lunge_bite';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'guard',
  strideHz: 1.38,
  sway: 0.068,
  lateral: 0.032,
  counter: 0.062,
  tailLag: 0.62,
  crestLag: 0.22,
  breathHz: 0.36,
  breath: 0.013,
  curiosity: 0.26,
  windup: 0.32,
  strike: 0.14,
  recovery: 0.4,
  anatomicalPreset: 'heavy',
  bendSign: 1,
  wingBind: 'spread',
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'attack_tail_sweep',
  'attack_breath',
  'roar',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// Broad clawed drake feet pivot at y = 3 voxels, soles strictly at y = 0 (-3 * 0.026 = -0.078m)
const SOLE_Y_M = Number((-13 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((5 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([
        0,
        Number((-1.5 * VOXEL_SIZE).toFixed(5)),
        Number((17 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'resonance_crown',
      bone: 'torso',
      at: Object.freeze([
        0,
        Number((22 * VOXEL_SIZE).toFixed(5)),
        Number((8 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Albino Cavern Blind-Drake Axial Profile (Tail Base -> Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-28, 25.0, 5.4, 5.4],
  [-18, 26.5, 9.2, 8.6],
  [-6, 28.0, 10.2, 9.4],
  [8, 30.2, 12.2, 11.4],
  [20, 32.5, 10.6, 10.2],
  [29, 36.8, 7.6, 7.4],
  [37, 40.5, 6.8, 6.4],
  [45, 40.0, 7.4, 6.4],
  [53, 38.6, 5.4, 4.8],
  [59, 37.6, 3.6, 3.4],
]);

const MOUTH_LIP = (z) => 37.2 - Math.max(0, (z - 44) * 0.08);

function shadeBlindDrake(x, y, z, v, u) {
  // Eyeless bone-armored skull cap over head (z >= 40)
  if (z >= 40 && v > 0.1) {
    const plateSeam = Math.abs((z + Math.abs(x)) % 6);
    return plateSeam === 0 ? SKULL_SEAM(x, y, z) : SKULL_BONE(x, y, z);
  }
  // Dusky cavern-lavender ribbed underside
  if (v < -0.45) {
    return (z % 4 === 0) ? SCALE_SLATE(x, y, z) : BELLY_DUSK(x, y, z);
  }
  // Symbiotic amethyst crystal crust veins along upper back
  if (v > 0.55 && Math.abs(u) < 0.42 && z > -24 && z < 34) {
    const seam = Math.abs((z + Math.round(Math.abs(x) * 0.6)) % 5);
    if (seam === 0) return CRYSTAL_BRIGHT;
    return CRYSTAL_AMETHYST(x, y, z);
  }
  // Pale albino cavern scales with subtle slate flank striations
  if (Math.abs(u) > 0.52 && (z % 5 === 0)) {
    return SCALE_LAVENDER(x, y, z);
  }
  return v > 0.15 ? SCALE_ALABASTER(x, y, z) : SCALE_PALE(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tapered Tubes, Amethyst Crystal Clusters, Wyvern Wings)
 * ========================================================================== */

function fillTaperedTube(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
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

function addAmethystCrystal(point, x0, y0, z0, dx, dy, dz, rBase, sonicTip = false) {
  fillTaperedTube(point, x0, y0, z0, x0 + dx, y0 + dy, z0 + dz, rBase, 0.65, (x, y, z, t) => {
    if (t > 0.82) return sonicTip ? CRYSTAL_SONIC : CRYSTAL_CORE;
    if (t > 0.5) return CRYSTAL_BRIGHT;
    if (t > 0.22) return CRYSTAL_AMETHYST(x, y, z);
    return CRYSTAL_DEEP(x, y, z);
  });
}

function fillWyvernWingPanel(point, sx, x0, y0, z0, x1, y1, z1, zTrail0, zTrail1, sparR0, sparR1) {
  // Leading muscular pale-bone wing spar
  fillTaperedTube(point, sx * x0, y0, z0, sx * x1, y1, z1, sparR0, sparR1, (x, y, z, t) =>
    t > 0.7 ? SCALE_ALABASTER(x, y, z) : SCALE_PALE(x, y, z),
  );
  // Thin dark violet-slate cavern membrane stretching back to scalloped trailing edge
  const stepsX = Math.max(8, Math.abs(x1 - x0));
  for (let i = 0; i <= stepsX; i += 1) {
    const u = i / stepsX;
    const px = Math.round(sx * (x0 + (x1 - x0) * u));
    const py = Math.round(y0 + (y1 - y0) * u);
    const zLead = z0 + (z1 - z0) * u;
    const scallop = 2.0 * Math.sin(u * Math.PI);
    const zTrail = zTrail0 + (zTrail1 - zTrail0) * u + scallop;
    const zMin = Math.round(Math.min(zLead, zTrail));
    const zMax = Math.round(Math.max(zLead, zTrail));
    for (let pz = zMin; pz <= zMax; pz += 1) {
      const isVein = (Math.abs(px) % 7 === 0) && pz < zMax - 1;
      const col = isVein
        ? WING_VEIN
        : pz === zMin
          ? CRYSTAL_DEEP(px, py, pz)
          : (pz % 3 === 0 ? WING_MEMBRANE_MID(px, py, pz) : WING_MEMBRANE_DARK(px, py, pz));
      point(px, py, pz, col);
      point(px, py - 1, pz, WING_MEMBRANE_DARK(px, py - 1, pz));
    }
  }
}

function fillDrakeFoot(point, footX, footZ, sx) {
  // Broad clawed cavern-gripping drake foot strictly grounded at y = 0..3
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -2; dz <= 4; dz += 1) {
      if (dx * dx + (dz - 1) * (dz - 1) <= 11) {
        for (let y = 0; y <= 3; y += 1) {
          const col = y === 0
            ? SCALE_SLATE(footX + dx, y, footZ + dz)
            : y === 3
              ? SCALE_PALE(footX + dx, y, footZ + dz)
              : SCALE_LAVENDER(footX + dx, y, footZ + dz);
          point(footX + dx, y, footZ + dz, col);
        }
      }
    }
  }
  for (const [tx, tz] of [
    [-3, 5],
    [-1, 6],
    [1, 6],
    [3, 5],
  ]) {
    const px = footX + tx * sx;
    const pz = footZ + tz;
    point(px, 0, pz, CLAW_OBSIDIAN(px, 0, pz));
    point(px, 1, pz - 1, CLAW_OBSIDIAN(px, 1, pz - 1));
  }
}

/* ============================================================================
 * 5. Articulated Crystalcluster Blind Cavern Drake Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 37.0, 44],
    lip: MOUTH_LIP,
    tip: 58,
    skin: shadeBlindDrake,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across pelvis -> torso -> neck -> head
  const pelvisToTorsoPlug = loftSocketPlug(BODY_PROFILE, -4, 1, 0.2, 2);
  const torsoToPelvisPlug = loftSocketPlug(BODY_PROFILE, -4, -1, 0.2, 2);
  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 22, 1, 0.2, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 22, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 39, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 39, -1, 0.2, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'winged_drake', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 44, tip: 56 },
    solve(n, t, clip) {
      const isFlap = clip === 'fly_flap' || clip === 'takeoff' || clip === 'attack_wing_gust' || clip === 'special';
      const isGlide = clip === 'fly_glide';
      const isBite = clip === 'attack' || clip === 'attack_bite' || clip === 'attack_breath' || clip === 'roar';
      const isSweep = clip === 'attack_tail_sweep';

      if (n.name === 'jaw') {
        n.rotation.x += isBite
          ? 0.62 * (0.5 + 0.5 * Math.sin(t * 6.2))
          : 0.06 * (0.5 + 0.5 * Math.sin(t * 1.8));
      } else if (n.name.startsWith('wing_')) {
        const s = n.name.includes('_R_') ? 1 : -1;
        const flapFreq = clip === 'attack_wing_gust' ? 6.8 : 4.2;
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z += s * (isFlap ? 0.44 * Math.sin(t * flapFreq) : isGlide ? 0.08 : -0.22);
          n.rotation.y += s * (isFlap || isGlide ? 0 : -0.25);
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z += s * (isFlap ? 0.36 * Math.sin(t * flapFreq - 0.35) : isGlide ? 0.04 : 0.28);
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z += s * (isFlap ? 0.44 * Math.sin(t * flapFreq - 0.7) : isGlide ? -0.06 : -0.35);
          n.rotation.y += s * (isFlap || isGlide ? 0 : -0.3);
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z += s * (isFlap ? 0.5 * Math.sin(t * flapFreq - 1.05) : isGlide ? -0.08 : -0.2);
        }
      } else if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.slice(5)) || 0;
        const freq = isSweep ? 5.8 : 2.2;
        const amp = (isSweep ? 0.42 : 0.16) * (1 + idx * 0.28);
        n.rotation.y += amp * Math.sin(t * freq - idx * 0.55);
      }
    },
  });


  // I6-W12-R1: Explicit palette-LUT + anatomy PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w12OrigBone = builder.bone;
  const _w12EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  const _w12PalLut = [[0x5e289c, 'glass'], [0x8c42d9, 'glass'], [0x9c55e8, 'scale'], [0xbd75ff, 'emissive_rune'], [0xe5b8ff, 'emissive_rune'], [0x7ce8ff, 'emissive_rune'], [0xebe7f2, 'plaster'], [0x8a829e, 'plaster'], [0xf5f2fa, 'plaster'], [0x2b2436, 'plaster'], [0x733a6b, 'skin_living'], [0x8c4a82, 'skin_living'], [0xa65c9b, 'skin_living'], [0xe4e0ec, 'scale'], [0xc9c3d6, 'scale'], [0x9c94b0, 'scale'], [0x5c5470, 'scale'], [0x7a7291, 'scale'], [0x3b324d, 'scale'], [0x52456b, 'scale']];
  const _w12NearestPal = (r, g, b, fallback) => {
    let bestD = 1e9, bestK = fallback;
    for (let j = 0; j < _w12PalLut.length; j++) {
      const p = _w12PalLut[j];
      const hx = p[0];
      const dr = r - ((hx >>> 16) & 255);
      const dg = g - ((hx >>> 8) & 255);
      const db = b - (hx & 255);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestK = p[1]; }
    }
    return bestK;
  };
  builder.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w12OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const bn = String(name || '');
    const primaryMat = ((n) => 'scale')(bn);
    return _w12OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const curKey = slot > 0 ? g.materialKeys[slot - 1] : undefined;
        if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        let nextKey = _w12NearestPal(r, gr, b, primaryMat);
        if (nextKey === 'skin_living' && !/head|jaw/.test(bn)) nextKey = 'scale';
        if (nextKey === 'plaster' && !/head|jaw|foot|claw|leg/.test(bn)) nextKey = 'scale';
        if (nextKey && nextKey !== curKey) {
          cells[i] = ((_w12EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const add = sculptor(builder);

  // 1. Pelvis: Muscular Cavern Drake Haunches with Dorsal Amethyst Shards
  add('pelvis', 'root', [0, 26, -15], [-13, 16, -30], [13, 46, -1], ({ point, loft }) => {
    loft(BODY_PROFILE, -28, -4, shadeBlindDrake);
    pelvisToTorsoPlug.draw(loft, SCALE_PALE);
    addAmethystCrystal(point, 0, 34, -10, 0, 9, -4, 2.0, false);
    addAmethystCrystal(point, 0, 32, -19, 0, 7, -4, 1.7, false);
  });

  // 2. Torso: Towering Symbiotic Amethyst Resonance Crystal Cluster Peak
  add('torso', 'pelvis', [0, 28, -4], [-18, 17, -8], [18, 62, 26], ({ point, loft }) => {
    loft(BODY_PROFILE, -4, 22, shadeBlindDrake);
    torsoToPelvisPlug.draw(loft, SCALE_PALE);
    torsoToNeckPlug.draw(loft, SCALE_PALE);

    // Towering central resonance crystal spire cluster along dorsal back
    addAmethystCrystal(point, 0, 39, -1, 0, 12, -5, 2.4, true);
    addAmethystCrystal(point, 0, 41, 8, 0, 17, -6, 2.8, true);
    addAmethystCrystal(point, 0, 40, 17, 0, 14, -5, 2.5, true);
    for (const sx of [-1, 1]) {
      addAmethystCrystal(point, sx * 6, 38, 6, sx * 6, 12, -4, 2.0, false);
      addAmethystCrystal(point, sx * 8, 37, 15, sx * 7, 10, -3, 1.9, true);
    }
  });

  // 3. Neck: Sinuous Albino Cavern Neck Studded with Crystal Tuning Spikes
  add('neck', 'torso', [0, 33, 22], [-12, 23, 19], [12, 56, 42], ({ point, loft }) => {
    loft(BODY_PROFILE, 22, 39, shadeBlindDrake);
    neckToTorsoPlug.draw(loft, SCALE_PALE);
    neckToHeadPlug.draw(loft, SCALE_ALABASTER);

    addAmethystCrystal(point, 0, 43, 27, 0, 9, -4, 1.8, false);
    addAmethystCrystal(point, 0, 46, 34, 0, 8, -4, 1.6, true);
  });

  const sculptWithClear = (name, parent, pivot, lo, hi, drawFn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    builder.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, col) => { if (col != null) g.set(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c, col); };
      const clear = (x, y, z) => { g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c); };
      const loft = (profile, from, to, shade) => {
        for (let z = Math.min(from, to); z <= Math.max(from, to); z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const col = typeof shade === 'function' ? shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy)) : shade;
              if (col != null) point(x, y, z, col);
            }
          }
        }
      };
      drawFn({ point, clear, loft });
    });
  };

  // 4. Head: Eyeless Bone-Plated Cranium, Sensory Echolocation Crystals & Upper Fangs
  sculptWithClear('head', 'neck', [0, 40, 39], [-14, 31, 36], [14, 57, 61], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 39, 59, (x, y, z, ny, nx, depth) => {
      const c = mouth.upper(x, y, z, ny, nx, depth);
      if (c == null) return null;
      if ((z >= 55 || Math.abs(x) >= 3) && (c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE)) {
        return SCALE_ALABASTER(x, y, z);
      }
      return c;
    });
    // Internal throat bulkhead (z=42..44) & vaulted palate roof strictly inside drake skull (z=46..53)
    for (let z = 42; z <= 44; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        for (let y = 35; y <= 39; y += 1) {
          point(x, y, z, z === 44 ? mouth.meta.throat : SCALE_SLATE(x, y, z));
        }
      }
    }
    for (let z = 46; z <= 53; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const roofY = 38 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 34; y < roofY; y += 1) clear(x, y, z);
        point(x, roofY, z, ORAL_PALATE);
      }
    }
    for (let z = 54; z <= 56; z += 1) {
      clear(0, 37, z);
    }
    mouth.dentition({ point }, true);
    headToNeckPlug.draw(loft, SCALE_ALABASTER);

    // Eyeless smooth bone-armor visor plate (zero eyes!) flanked by echolocation crystal sensors
    for (const sx of [-1, 1]) {
      // Swept sensory amethyst crystal antennae fanning out from blind brow ridge
      addAmethystCrystal(point, sx * 5, 44, 44, sx * 7, 8, -7, 1.8, true);
      addAmethystCrystal(point, sx * 6, 42, 48, sx * 5, 4, -5, 1.3, false);

      // Needle-sharp pale upper cavern-drake fangs
      for (const tz of [48, 52, 56]) {
        const tx = sx * (tz === 56 ? 2 : tz === 52 ? 4 : 5);
        point(tx, 36, tz, FANG_PALE);
        point(tx, 35, tz, FANG_PALE);
      }
    }
    addAmethystCrystal(point, 0, 46, 42, 0, 8, -6, 1.7, true);
  });

  // 5. Jaw: Wide Articulated Gaping Lower Drake Mandible + internal tongue trough
  sculptWithClear('jaw', 'head', [0, 37, 44], [-7, 31, 43], [7, 39, 59], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 44, 58, (x, y, z, ny, nx, depth) => {
      const c = mouth.lower(x, y, z, ny, nx, depth);
      if (c == null) return null;
      if ((z >= 54 || Math.abs(x) >= 3) && (c === ORAL_GUM || c === ORAL_PALATE || c === ORAL_TONGUE)) {
        return SCALE_SLATE(x, y, z);
      }
      return c;
    });
    // Contoured internal tongue trough strictly inside drake lower jaw (z=46..53, x=-2..2)
    for (let z = 46; z <= 53; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const floorY = 37 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = floorY + 1; y <= 39; y += 1) clear(x, y, z);
        point(x, floorY, z, ORAL_TONGUE);
        for (let y = 32; y < floorY; y += 1) point(x, y, z, SCALE_SLATE(x, y, z));
      }
    }
    mouth.dentition({ point }, false);
    for (const sx of [-1, 1]) {
      for (const tz of [49, 54]) {
        const tx = sx * (tz === 54 ? 2 : 4);
        point(tx, 38, tz, FANG_PALE);
      }
    }
  });

  // 6. Four-Segment Folding Wyvern Wing Chains (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    // 6a. Wing Shoulder (x = 10..26, y = 35..43)
    add(
      `wing_${sideName}_shoulder`,
      'torso',
      [sx * 11, 35, 14],
      [Math.min(sx * 9, sx * 27) - 3, 28, -8],
      [Math.max(sx * 9, sx * 27) + 3, 47, 20],
      ({ point }) => {
        fillWyvernWingPanel(point, sx, 10, 35, 14, 26, 43, 11, -6, -8, 2.8, 2.3);
        addAmethystCrystal(point, sx * 18, 41, 13, sx * 2, 5, -3, 1.3, false);
      },
    );

    // 6b. Wing Inner (x = 26..46, y = 43..48)
    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      [sx * 26, 43, 11],
      [Math.min(sx * 25, sx * 47) - 3, 36, -12],
      [Math.max(sx * 25, sx * 47) + 3, 53, 16],
      ({ point }) => {
        fillWyvernWingPanel(point, sx, 26, 43, 11, 46, 48, 12, -8, -10, 2.3, 1.9);
      },
    );

    // 6c. Wing Wrist (x = 46..66, y = 48..45) with crystal wrist claw spur
    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      [sx * 46, 48, 12],
      [Math.min(sx * 45, sx * 67) - 3, 38, -12],
      [Math.max(sx * 45, sx * 67) + 3, 56, 18],
      ({ point }) => {
        fillWyvernWingPanel(point, sx, 46, 48, 12, 66, 45, 7, -10, -8, 1.9, 1.4);
        addAmethystCrystal(point, sx * 47, 49, 13, sx * 3, 4, 4, 1.4, true);
      },
    );

    // 6d. Wing Tip (x = 66..87, y = 45..39) -> 4.55m full wingspan at 26mm without coarsening
    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      [sx * 66, 45, 7],
      [Math.min(sx * 65, sx * 88) - 3, 35, -10],
      [Math.max(sx * 65, sx * 88) + 3, 49, 10],
      ({ point }) => {
        fillWyvernWingPanel(point, sx, 66, 45, 7, 87, 39, -2, -8, -6, 1.3, 0.7);
      },
    );
  }

  // 7. Four-Segment Crystal-Spined Long Tail (`tail_0..tail_3`)
  add('tail_0', 'pelvis', [0, 25, -28], [-6, 17, -46], [6, 37, -26], ({ point }) => {
    fillTaperedTube(point, 0, 25, -27, 0, 22, -44, 4.4, 3.4, (x, y, z) =>
      SCALE_PALE(x, y, z),
    );
    addAmethystCrystal(point, 0, 27, -36, 0, 7, -3, 1.5, false);
  });

  add('tail_1', 'tail_0', [0, 22, -44], [-5, 14, -62], [5, 34, -42], ({ point }) => {
    fillTaperedTube(point, 0, 22, -43, 0, 19, -60, 3.4, 2.5, (x, y, z) =>
      SCALE_LAVENDER(x, y, z),
    );
    addAmethystCrystal(point, 0, 23, -52, 0, 7, -3, 1.4, false);
  });

  add('tail_2', 'tail_1', [0, 19, -60], [-8, 11, -96], [8, 31, -58], ({ point }) => {
    fillTaperedTube(point, 0, 19, -59, 0, 17, -76, 2.5, 1.8, (x, y, z) =>
      SCALE_SLATE(x, y, z),
    );
    addAmethystCrystal(point, 0, 20, -68, 0, 6, -3, 1.3, true);
    fillTaperedTube(point, 0, 17, -75, 0, 18, -90, 1.8, 1.0, (x, y, z) =>
      SCALE_SLATE(x, y, z),
    );
    // Resonance amethyst crystal trident cluster at tail tip
    addAmethystCrystal(point, 0, 18, -88, 0, 4, -7, 1.7, true);
    for (const sx of [-1, 1]) {
      addAmethystCrystal(point, sx * 1, 18, -85, sx * 6, 3, -5, 1.3, false);
    }
  });

  // 8. Muscular Clawed Cavern Drake Limbs (Grounded strictly at y = 0)
  const legDefs = [
    { key: 'FL', parent: 'torso', sx: -1, hipX: -10, hipY: 25, hipZ: 12, kneeX: -12, kneeY: 13, kneeZ: 14, footX: -12, footZ: 16 },
    { key: 'FR', parent: 'torso', sx: 1, hipX: 10, hipY: 25, hipZ: 12, kneeX: 12, kneeY: 13, kneeZ: 14, footX: 12, footZ: 16 },
    { key: 'BL', parent: 'pelvis', sx: -1, hipX: -9, hipY: 23, hipZ: -17, kneeX: -11, kneeY: 13, kneeZ: -20, footX: -11, footZ: -18 },
    { key: 'BR', parent: 'pelvis', sx: 1, hipX: 9, hipY: 23, hipZ: -17, kneeX: 11, kneeY: 13, kneeZ: -20, footX: 11, footZ: -18 },
  ];

  for (const l of legDefs) {
    // 8a. Upper muscular cavern-drake limb
    add(
      `leg_${l.key}_upper`,
      l.parent,
      [l.hipX, l.hipY, l.hipZ],
      [Math.min(l.hipX, l.kneeX) - 5, l.kneeY - 3, Math.min(l.hipZ, l.kneeZ) - 5],
      [Math.max(l.hipX, l.kneeX) + 5, l.hipY + 5, Math.max(l.hipZ, l.kneeZ) + 5],
      ({ point }) => {
        fillTaperedTube(point, l.hipX, l.hipY, l.hipZ, l.kneeX, l.kneeY, l.kneeZ, 4.4, 3.2, (x, y, z) =>
          y > l.kneeY + 5 ? SCALE_ALABASTER(x, y, z) : SCALE_PALE(x, y, z),
        );
      },
    );

    // 8b. Lower limb with amethyst hock/elbow crystal spur + broad clawed foot grounded strictly at y = 0
    add(
      `leg_${l.key}_lower`,
      `leg_${l.key}_upper`,
      [l.kneeX, l.kneeY, l.kneeZ],
      [Math.min(l.kneeX, l.footX) - 5, 0, Math.min(l.kneeZ, l.footZ) - 6],
      [Math.max(l.kneeX, l.footX) + 5, l.kneeY + 3, Math.max(l.kneeZ, l.footZ) + 7],
      ({ point }) => {
        fillTaperedTube(point, l.kneeX, l.kneeY, l.kneeZ, l.footX, 3, l.footZ, 3.0, 2.5, (x, y, z) =>
          SCALE_LAVENDER(x, y, z),
        );
        addAmethystCrystal(point, l.kneeX, l.kneeY, l.kneeZ - 1, l.sx * 2, -1, -4, 1.2, false);
        fillDrakeFoot(point, l.footX, l.footZ, l.sx);
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 4.85,
  height: 1.88,
  depth: 4.55,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'box',
    size: Object.freeze({ x: 2.2, y: 1.62, z: 3.95 }),
    offset: Object.freeze({ x: 0, y: 0.81, z: -0.45 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 125000,
  maxTriangles: 88000,
  maxDrawCalls: 32,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([2.85, 1.95, 3.05]),
  targetOffset: Object.freeze([0, 0.82, -0.15]),
  fov: 38,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'subterranean_gloom_cavern_apex',
  polityId: 'neutral_gloom_chasm',
  sizeTier: 'large_beast',
  bodySizeM: 4.0,
  rigCategory: 'winged_drake',
  habitatMedium: 'aerial',
  dietType: 'carnivore',
  sculptMode: 'crystalcluster_blinddrake',
});

function _w7b_orig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w7b_orig_createInstance(config = {}) {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    packId: PACK_ID,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    category: ASSET_ENTRY.category,
    subCategory: ASSET_ENTRY.subCategory,
    bounds: DEFAULT_BOUNDS,
    colliders: COLLIDERS,
    config,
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '晶簇盲眼龙',
  nameEn: 'Crystalcluster Blind Cavern Drake',
  lore: '潜行无光深渊晶窟，双目退化靠背脊紫晶簇听声辨位，投掷音爆震乱晶簇波长后重击背峰可敲落盲龙共鸣晶。',
  category: 'creature',
  subCategory: 'apex_blind_drake',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'apex',
    'subterranean_gloom_cavern',
    'crystalcluster_blinddrake',
    'blind_drake',
    'winged_drake',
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
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
