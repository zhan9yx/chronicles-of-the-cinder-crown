/**
 * @file src/content/packs/fauna/b6_p2_meadow_brown_hare.js
 * Session 5 Phase 2 - Wave P2F11 Seat neon03:
 * `c5_fau_meadow_brown_hare` (packId: `pack_c2_fauna_natural_wildlife`)
 * 草甸棕野兔 / Meadow Brown Hare.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Agile, lean meadow brown hare lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` from the high-arched haunches through the
 *   tucked waist, deep narrow chest, alert upright neck, and compact cleft snout.
 * - Distinct warm chestnut-brown and ochre-amber dorsal coat with mottled dark
 *   brown guard-hair ticking, tawny flanks, cream-white throat/chest/belly and
 *   eye-ring, tall upright black-tipped ears (`ear_L`, `ear_R`), and short fluffy
 *   scut tail (`tail`) with black upper surface and snow-white underside.
 * - Delicate gnawing/nibbling lagomorph mouth carved via `oralSculpt` with
 *   articulated `jaw` hinge and front chisel incisors (`oral: mouth.meta`).
 * - Powerful folded-haunch hind legs (`leg_B{L,R}_upper -> lower -> paw_B{L,R}`)
 *   and slender alert forelegs (`leg_F{L,R}_upper -> lower -> paw_F{L,R}`) strictly
 *   grounded at `y = 0` (`groundOffsetY = 0`) with calibrated `motionFit`
 *   (`preset: 'canid'`, `contacts: FL/FR/BL/BR`).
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

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c5_fau_meadow_brown_hare';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VOXEL_SIZE = 0.008; // 8mm per voxel (~0.53m tall at alert ear tips, ~0.51m nose-to-tail)

/* ============================================================================
 * 1. Coherent Meadow Brown Hare Coat & Anatomy Palettes
 * ========================================================================== */

const FUR_CHESTNUT = paint('fur', 0x8c5832);
const FUR_OCHRE = paint('fur', 0xb27a44);
const FUR_GUARD_DARK = paint('fur', 0x422a1a);
const FUR_TAWNY = paint('fur', 0xc7955c);
const FUR_CREAM = paint('fur', 0xf0e7d6);
const FUR_TIP_BLACK = paint('fur', 0x1e1b18);
const EAR_INNER = paint('fur', 0xd8a898);
const PAW_TAWNY = paint('fur', 0xa67446);
const CLAW_DARK = paint('ashlar', 0x26201c);
const NOSE_PINK = 0xd68c8c;
const EYE_AMBER = 0xd89028;
const EYE_PUPIL = 0x18130e;
const INCISOR_WHITE = 0xf5f2e8;

const ORAL_GUM = 0xae5b66;
const ORAL_PALATE = 0xc4707a;
const ORAL_TONGUE = 0xd9808a;

/* ============================================================================
 * 2. Lagomorph Motion Profile, Contact Fit & Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31, });

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canid',
  idle: 'graze',
  hearing: 'hound',
  strideHz: 2.35,
  sway: 0.036,
  lateral: 0.014,
  counter: 0.068,
  tailLag: 0.34,
  crestLag: 0.28,
  breathHz: 0.85,
  breath: 0.015,
  curiosity: 0.34,
  windup: 0.26,
  strike: 0.14,
  recovery: 0.32,
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'graze',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

// All four paw pivots sit at y = 4 voxels, soles strictly resting at y = 0 (-4 * 0.008 = -0.032m)
const SOLE_Y_M = Number((-4 * VOXEL_SIZE).toFixed(5));
const FRONT_SOLE_Z_M = Number((2 * VOXEL_SIZE).toFixed(5));
const HIND_SOLE_Z_M = Number((7 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, SOLE_Y_M, FRONT_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, SOLE_Y_M, FRONT_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, SOLE_Y_M, HIND_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, SOLE_Y_M, HIND_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-1.5 * VOXEL_SIZE).toFixed(5)), Number((12 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous High-Haunched Hare Axial Profile (Rump -> Alert Neck -> Snout)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-24, 24.0, 4.5, 4.2],
  [-16, 28.0, 9.8, 9.5],
  [-6, 27.5, 9.2, 8.8],
  [4, 25.5, 7.2, 7.6],
  [12, 26.5, 7.5, 8.0],
  [17, 32.0, 5.2, 5.4],
  [21, 37.5, 5.4, 5.5],
  [25, 39.0, 6.2, 5.8],
  [29, 37.5, 4.5, 4.2],
  [33, 35.8, 2.8, 2.6],
]);

const MOUTH_LIP = (z) => 34.4 + (z - 26) * 0.06;

function shadeHareCoat(x, y, z, v, u) {
  // Cream-white ventral belly, chest bib, and chin
  if (v < -0.35) return FUR_CREAM(x, y, z);
  // Subtle cream cheek/throat transition on lower sides
  if (v < -0.05 && Math.abs(u) > 0.55) return FUR_TAWNY(x, y, z);
  // Mottled dark-brown guard hair ticking across warm chestnut & ochre back
  const tick = Math.sin(x * 1.15 + z * 0.72) + Math.cos(x * 0.65 - z * 1.05);
  if (v > 0.22 && z <= 25) {
    if (tick > 0.85) return FUR_GUARD_DARK(x, y, z);
    if (tick < -0.55) return FUR_OCHRE(x, y, z);
    return FUR_CHESTNUT(x, y, z);
  }
  if (z > 25 && v > 0.1) {
    return tick > 0.6 ? FUR_CHESTNUT(x, y, z) : FUR_OCHRE(x, y, z);
  }
  return tick > 0.4 ? FUR_OCHRE(x, y, z) : FUR_TAWNY(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Muscular Legs, Folded Haunches, Tall Ears, Scut Tail)
 * ========================================================================== */

function fillTaperedLimb(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.55));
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

function fillHarePaw(point, cx, zBack, zFront, halfW, heightY, isHind) {
  for (let y = 0; y <= heightY; y += 1) {
    for (let z = zBack; z <= zFront; z += 1) {
      const zt = (z - zBack) / Math.max(1, zFront - zBack);
      const w = halfW * (isHind ? 0.78 + 0.28 * Math.sin(zt * Math.PI) : 0.85 + 0.15 * Math.sin(zt * Math.PI));
      const topLimit = heightY * (1 - 0.35 * Math.pow(zt, 1.5));
      if (y > topLimit) continue;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx += 1) {
        const nx = dx / Math.max(0.5, w);
        const ny = y / Math.max(1, topLimit);
        if (nx * nx + ny * ny * 0.65 > 1.15) continue;
        const px = cx + dx;
        let col = PAW_TAWNY(px, y, z);
        if (y === 0) col = FUR_CREAM(px, y, z);
        else if (z >= zFront - 1 && y <= 1 && Math.abs(dx) <= Math.floor(w)) {
          col = CLAW_DARK(px, y, z);
        } else if (y >= 2) {
          col = FUR_OCHRE(px, y, z);
        }
        point(px, y, z, col);
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Meadow Brown Hare Rig Builder (Lazy)
 * ========================================================================== */

export function build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 34.5, 26],
    lip: MOUTH_LIP,
    tip: 32,
    skin: shadeHareCoat,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 15, 1, 0.28, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 15, -1, 0.28, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 21, 1, 0.28, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 21, -1, 0.28, 2);
  const tailToTorsoPlug = loftSocketPlug(BODY_PROFILE, -22, 1, 0.28, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 27, tip: 33 },
    limits: {
      leg_FL_lower: { rx: [-1.1, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      leg_FR_lower: { rx: [-1.1, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      leg_BL_lower: { rx: [0, 1.25], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      leg_BR_lower: { rx: [0, 1.25], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
    },
    solve(n, t, clip) {
      const isHop = clip === 'hop' || clip === 'run' || clip === 'special' || clip === 'attack_pounce';
      const isAlert = clip === 'alert';
      const isGraze = clip === 'graze';

      if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name === 'ear_R' ? 1 : -1;
        if (isHop) {
          // Stream ears back during fast bounding hops
          n.rotation.x -= 0.42 + 0.08 * Math.sin(t * 9.0);
          n.rotation.z += s * 0.14;
        } else if (isAlert) {
          // Tall radar-like ear swivels
          n.rotation.x += 0.12;
          n.rotation.y += s * (0.28 * Math.sin(t * 2.6 + (s > 0 ? 0 : 1.1)));
        } else {
          // Natural independent twitching
          n.rotation.y += s * 0.14 * Math.sin(t * 2.1 + (s > 0 ? 0 : 1.5));
          n.rotation.x += 0.05 * Math.cos(t * 1.7);
        }
      } else if (n.name === 'torso') {
        if (isAlert) {
          n.rotation.x -= 0.22;
        } else if (isHop) {
          n.rotation.x += 0.18 * Math.sin(t * 9.0);
          n.position.y += Math.max(0, Math.sin(t * 9.0)) * 0.045;
        }
      } else if (n.name === 'neck') {
        if (isGraze) {
          n.rotation.x += 0.48 + 0.06 * Math.sin(t * 3.8);
        } else if (isAlert) {
          n.rotation.x -= 0.16;
          n.rotation.y += 0.22 * Math.sin(t * 1.8);
        }
      } else if (n.name === 'jaw' && isGraze) {
        n.rotation.x += 0.14 * (0.5 + 0.5 * Math.sin(t * 8.5));
      } else if (n.name === 'tail') {
        n.rotation.x += (isHop ? 0.24 : 0.08) * Math.sin(t * (isHop ? 9.0 : 3.0));
      }
    },
  });

  const _pbrOrigBone = builder.bone.bind(builder);
const _pbrClassify = (name, r, g, b) => {
  const rgb = ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
  if (name.includes('head') || name.includes('jaw')) {
    if (rgb === NOSE_PINK || rgb === ORAL_GUM || rgb === ORAL_PALATE || rgb === ORAL_TONGUE) return 'skin_living';
    if (rgb === INCISOR_WHITE) return 'plaster'; // incisors
  }
  if (name.includes('ear') && rgb === 0xd8a898) return 'skin_living'; // EAR_INNER
  if (name.includes('paw') || name.includes('foot') || name.includes('claw')) {
    return rgb === 0x26201c ? 'plaster' : 'fur'; // CLAW_DARK plaster, paw fur remains fur
  }
  return 'fur';
};
const _pbrBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = 'fur';
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        if ((_v >>> 24) !== 1) continue;
        const _r = (_v >>> 16) & 255;
        const _g = (_v >>> 8) & 255;
        const _b = _v & 255;
        const _maxC = _r > _g ? (_r > _b ? _r : _b) : (_g > _b ? _g : _b);
        const _minC = _r < _g ? (_r < _b ? _r : _b) : (_g < _b ? _g : _b);
        const _lum = (_r * 299 + _g * 587 + _b * 114) / 1000;
        const _key = _pbrClassify(_nm, _r, _g, _b, _maxC, _minC, _lum);
        if (_key !== _prim) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | (_v & 0x00ffffff);
        }
      }
    }
    return _out;
  });
};
builder.bone = _pbrBone;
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
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  // 1. Torso: High-Arched Haunches -> Tucked Waist -> Deep Narrow Chest
  add('torso', 'root', [0, 26, -4], [-14, 14, -26], [14, 39, 20], ({ point, loft }) => {
    loft(BODY_PROFILE, -23, 15, shadeHareCoat);
    for (const sx of [-1, 1]) {
      __w17cSweep(point, [
        [sx * 5.5, 31.0, 10.0, 2.1],
        [sx * 7.8, 28.5, -2.0, 2.5],
        [sx * 6.8, 26.5, -14.0, 2.2],
      ], FUR_CHESTNUT);
    }
    torsoToNeckPlug.draw(loft, FUR_CHESTNUT);
  });

  // 2. Neck: Alert Upright Hare Neck with Cream Throat Bib
  add('neck', 'torso', [0, 29, 15], [-9, 20, 10], [9, 44, 26], ({ loft }) => {
    loft(BODY_PROFILE, 15, 21, shadeHareCoat);
    neckToTorsoPlug.draw(loft, FUR_CHESTNUT);
    neckToHeadPlug.draw(loft, FUR_OCHRE);
  });

  // 3. Head: Compact Alert Hare Skull, Golden Amber Eyes, Cleft Snout & Upper Oral Cavity
  addEye('head', 'neck', [0, 38, 21], [-10, 30, 16], [10, 47, 35], ({ point, loft }, setMat) => {
    loft(BODY_PROFILE, 21, 33, (x, y, z, v, u, depth) => {
      if (z >= 29 && z <= 30 && Math.abs(x) <= 2) {
        const yRoof = Math.abs(x) <= 1 ? 37 : 35;
        if (y < yRoof) return null;
      }
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === ORAL_PALATE || col === ORAL_GUM) {
        return shadeHareCoat(x, y, z, v, u, depth);
      }
      return col;
    });
    // Wave-25E2 P0 fix: clean tapered closed hare muzzle without dark cheek/jaw gap or boxy white overhang
    for (let z = 26; z <= 31; z++) {
      const hw = z >= 31 ? 1 : z >= 29 ? 2 : 3;
      const yMin = z >= 30 ? 34 : 33;
      const yMax = z >= 30 ? 36 : 37;
      for (let x = -hw; x <= hw; x++) {
        for (let y = yMin; y <= yMax; y++) {
          const col = y <= 33 && Math.abs(x) <= 1 ? FUR_TAWNY(x, y, z) : FUR_OCHRE(x, y, z);
          point(x, y, z, col);
        }
      }
    }
    headToNeckPlug.draw(loft, FUR_OCHRE);

    // Flush Option B lateral amber-hazel hare eyes (2x2x2 LOD1-safe: y=40..41, z=26..27, x=±4..±5)
    for (const sx of [-1, 1]) {
      const xEye = sx * 5;
      for (let y = 39; y <= 42; y++) {
        for (let z = 25; z <= 28; z++) {
          const isCore = y >= 40 && y <= 41 && z >= 26 && z <= 27;
          if (isCore) {
            const isPupil = y === 40 && z === 26;
            const col = isPupil ? EYE_PUPIL : EYE_AMBER;
            setMat(xEye, y, z, col, 'eye_cornea');
            setMat(sx * 4, y, z, col, 'eye_cornea');
          } else {
            setMat(xEye, y, z, y >= 42 ? FUR_GUARD_DARK : FUR_CREAM, 'eyelid_skin');
          }
        }
      }
    }

    // Refined pink cleft hare nose recessed softly at snout tip
    point(0, 36, 32, NOSE_PINK);
    point(-1, 36, 32, NOSE_PINK);
    point(1, 36, 32, NOSE_PINK);
    point(0, 35, 32, NOSE_PINK);
    point(-1, 35, 31, FUR_OCHRE);
    point(1, 35, 31, FUR_OCHRE);
  });

  // 4. Jaw: Clean Natural Closed Hare Lower Jaw (zero protruding white buck teeth or dark gap)
  add('jaw', 'head', [0, 34, 26], [-6, 32, 25], [6, 36, 33], ({ point, loft }) => {
    loft(BODY_PROFILE, 26, 31, (x, y, z, v, u, depth) => {
      if (y < 33 && z >= 29) return null;
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === ORAL_TONGUE || col === ORAL_GUM) {
        return Math.abs(x) <= 1 ? FUR_TAWNY(x, y, z) : FUR_OCHRE(x, y, z);
      }
      return y <= 33 && Math.abs(x) >= 2 ? FUR_TAWNY(x, y, z) : col;
    });
    for (let z = 26; z <= 31; z++) {
      const hw = z >= 31 ? 1 : z >= 29 ? 1 : 2;
      const yMin = z >= 30 ? 34 : 33;
      for (let x = -hw; x <= hw; x++) {
        for (let y = yMin; y <= 34; y++) {
          const col = x === 0 && z <= 30 ? FUR_CREAM(x, y, z) : FUR_TAWNY(x, y, z);
          point(x, y, z, col);
        }
      }
    }
    point(0, 35, 31, FUR_OCHRE(0, 35, 31));
  });

  // 5. Tall Upright Black-Tipped Hare Ears (`ear_L`, `ear_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const bx = sx * 3;
    add(
      `ear_${sideName}`,
      'head',
      [bx, 43, 24],
      [bx - 6, 42, 14],
      [bx + 6, 68, 28],
      ({ point }) => {
        const steps = 24;
        for (let i = 0; i <= steps; i += 1) {
          const t = i / steps;
          const cy = 43 + t * 23;
          const cx = bx + sx * (t * 2.6);
          const cz = 24 - t * 5.8;
          const halfW = 1.1 + 1.45 * Math.sin(t * Math.PI * 0.92);
          const depthZ = 0.8 + 0.9 * Math.sin(t * Math.PI * 0.88);
          const isBlackTip = t >= 0.76;

          for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
            for (let dz = -Math.ceil(depthZ); dz <= Math.ceil(depthZ); dz += 1) {
              const nx = dx / Math.max(0.5, halfW);
              const nz = dz / Math.max(0.5, depthZ);
              if (nx * nx + nz * nz > 1.05) continue;
              const px = Math.round(cx + dx);
              const py = Math.round(cy);
              const pz = Math.round(cz + dz);
              // Cupped front face shows dusty-rose inner ear; rear/outer shows chestnut-ochre; tip is jet-black
              let col;
              if (isBlackTip) {
                col = FUR_TIP_BLACK(px, py, pz);
              } else if (dz > 0 && Math.abs(nx) < 0.65 && t > 0.12 && t < 0.74) {
                col = EAR_INNER(px, py, pz);
              } else if (Math.abs(nx) > 0.75) {
                col = FUR_CREAM(px, py, pz);
              } else {
                col = FUR_CHESTNUT(px, py, pz);
              }
              point(px, py, pz, col);
            }
          }
        }
      },
    );
  }

  // 6. Fluffy Short Scut Tail (`tail`: black upper surface, snow-white underside)
  add('tail', 'torso', [0, 24, -22], [-6, 20, -33], [6, 33, -16], ({ point, loft }) => {
    tailToTorsoPlug.draw(loft, FUR_CHESTNUT);
    fillTaperedLimb(point, 0, 24, -22, 0, 29, -30, 3.0, 2.2, (x, y, z, t) => {
      // Signature European/meadow brown hare tail: black dorsal top, bright white fluffy bottom
      const midY = 24 + t * 5;
      if (y >= midY + 0.6) return FUR_TIP_BLACK(x, y, z);
      return FUR_CREAM(x, y, z);
    });
  });

  // 7. Slender Alert Forelegs (`leg_FL/FR_upper -> lower -> paw_FL/FR`)
  for (const [sideName, sx] of [
    ['FL', -1],
    ['FR', 1],
  ]) {
    const lx = sx * 7;
    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, 23, 11],
      [lx - 4, 11, 5],
      [lx + 4, 27, 15],
      ({ point }) => {
        fillTaperedLimb(point, lx, 24, 11, lx, 13, 8, 2.9, 2.1, (x, y, z, t) =>
          t < 0.45 ? FUR_CHESTNUT(x, y, z) : FUR_OCHRE(x, y, z),
        );
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 13, 8],
      [lx - 3, 2, 6],
      [lx + 3, 15, 13],
      ({ point }) => {
        fillTaperedLimb(point, lx, 13, 8, lx, 4, 10, 2.0, 1.5, (x, y, z) =>
          PAW_TAWNY(x, y, z),
        );
      },
    );

    add(
      `paw_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 4, 10],
      [lx - 3, 0, 8],
      [lx + 3, 5, 16],
      ({ point }) => {
        fillHarePaw(point, lx, 9, 15, 2.0, 4, false);
      },
    );
  }

  // 8. Powerful Folded-Haunch Hindlegs (`leg_BL/BR_upper -> lower -> paw_BL/BR`)
  for (const [sideName, sx] of [
    ['BL', -1],
    ['BR', 1],
  ]) {
    const lx = sx * 9;
    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, 25, -13],
      [lx - 5, 12, -20],
      [lx + 5, 31, -2],
      ({ point }) => {
        // Broad muscular hare thigh sweeping forward-down to knee
        fillTaperedLimb(point, lx, 26, -14, lx, 15, -6, 4.6, 2.8, (x, y, z, t) => {
          if (x * sx < lx * sx - 1) return FUR_CREAM(x, y, z);
          return t < 0.5 ? FUR_CHESTNUT(x, y, z) : FUR_OCHRE(x, y, z);
        });
      },
    );

    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 15, -6],
      [lx - 4, 2, -22],
      [lx + 4, 17, -4],
      ({ point }) => {
        // Long angled tibia sweeping sharply backward-down to hock/ankle
        fillTaperedLimb(point, lx, 15, -6, lx, 4, -19, 2.6, 1.7, (x, y, z) =>
          FUR_TAWNY(x, y, z),
        );
      },
    );

    add(
      `paw_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 4, -19],
      [lx - 4, 0, -21],
      [lx + 4, 6, -4],
      ({ point }) => {
        // Long powerful snowshoe-like hare hind foot flat on y = 0
        fillHarePaw(point, lx, -20, -5, 2.4, 4, true);
      },
    );
  }

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy Pack Entry & Standard Polymorphic Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.11, y: 0, z: -0.26 }),
  max: Object.freeze({ x: 0.11, y: 0.54, z: 0.28 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.1, y: 0, z: -0.22 }),
      max: Object.freeze({ x: 0.1, y: 0.42, z: 0.25 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-1.5 * VOXEL_SIZE).toFixed(5)), Number((12 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail', offset: Object.freeze([0, 0.04, -0.064]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 90000,
  maxDrawCalls: 22,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c5_fau_meadow_brown_hare',
  kind: 'creature_portrait',
  coatHex: 0x8c5832,
  eyeHex: 0xd89028,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'quadruped',
  sizeTier: 'small_critter',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
});

export function buildVisual(ctx = {}) {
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

export function createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '草甸棕野兔',
    nameEn: 'Meadow Brown Hare',
    lore: '敏捷修长的原野棕兔，暖栗棕与赭琥珀背毛缀深褐护毛斑驳，奶油白胸腹配修长黑尖直立大耳与折叠蓄力长后腿，遇险可瞬间弹跳疾驰。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'natural_wildlife', 'hare', 'lagomorph', 'meadow', 'quadruped'],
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

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'rodent_lagomorph',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
  speciesRigTarget: 'quadruped_lateral_head',
  speciesClade: 'rodent_lagomorph',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#221d1a',
      eyelidHex: '#7a6654',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#5c3c34',
      backingHex: '#241414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.15,
      eyeGlowHex: '#e8b24c',
    },
  },
});

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.04,
        0.016,
        0.04
      ],
      "max": [
        -0.032,
        0.032,
        0.056
      ]
    },
    "center": [
      -0.036,
      0.024,
      0.048
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#d89028",
    "eyelidHex": "#9c8264",
    "nocturnal": false
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.04,
        0.016,
        0.04
      ],
      "max": [
        0.048,
        0.032,
        0.056
      ]
    },
    "center": [
      0.044,
      0.024,
      0.048
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#d89028",
    "eyelidHex": "#9c8264",
    "nocturnal": false
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '草甸棕野兔',
  nameEn: 'Meadow Brown Hare',
  lore: '敏捷修长的原野棕兔，暖栗棕与赭琥珀背毛缀深褐护毛斑驳，奶油白胸腹配修长黑尖直立大耳与折叠蓄力长后腿，遇险可瞬间弹跳疾驰。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'natural_wildlife',
    'hare',
    'lagomorph',
    'meadow',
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
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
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
