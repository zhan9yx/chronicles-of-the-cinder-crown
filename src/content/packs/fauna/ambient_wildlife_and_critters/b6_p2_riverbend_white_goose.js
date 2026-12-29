/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_riverbend_white_goose.js
 * S5 Phase 2 (Wave P2F22 / Seat neon02) standalone V3.2 ambient fauna module:
 * `c10_amb_riverbend_white_goose` (pack_c10_ambient_wildlife_and_critters).
 *
 * Riverbend white goose V3.2 sculpt:
 * - Mandatory 4-segment folded wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with snow-white layered plumage and subtle cream-grey covert shading.
 * - Broad buoyant waterfowl torso, long graceful S-arched neck (`neck_0`, `neck_1`),
 *   distinctive frontal orange-amber bill knob, and bright orange goose bill with
 *   pale serrated tomia articulated via `oralSculpt` (`oral: mouth.meta`).
 * - Crisp upturned white tail feathers (`tail_0`) and broad webbed orange feet
 *   (`foot_L`, `foot_R`) grounded flat at `y = 0`.
 * - Calibrated `motionFit` (`preset: 'avian'`, L/R webbed foot contacts),
 *   dual LOD (`LOD0` / `LOD1`), and full amphibious wading, swimming, grazing,
 *   honking, and flight animations.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ITEM_ID = 'c10_amb_riverbend_white_goose';
export const ASSET_ID = ITEM_ID;
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE_M = 0.015;

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head' || name === 'jaw') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const part = sculptor({ bone });
  const eyeSet = (x, y, z, color, mat) => {
    if (!eyeG || !eyeLo) return;
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const lx = xi - eyeLo[0];
    const ly = yi - eyeLo[1];
    const lz = zi - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      const c = typeof color === 'function' ? color(xi, yi, zi) : color;
      if (c != null) eyeG.set(lx, ly, lz, c, mat);
    }
  };
  const eyeBox = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const za = Math.min(z0, z1), zb = Math.max(z0, z1);
    for (let z = za; z <= zb; z++) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const c = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          if (c != null) eyeSet(x, y, z, c, mat);
        }
      }
    }
  };
  const eyeClear = (x, y, z) => {
    if (!eyeG || !eyeLo) return;
    const lx = Math.round(x) - eyeLo[0];
    const ly = Math.round(y) - eyeLo[1];
    const lz = Math.round(z) - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      eyeG.clear(lx, ly, lz);
    }
  };
  return { part, eyeSet, eyeBox, eyeClear };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const motionProfile = Object.freeze({
  archetype: 'avian_winged',
  idle: 'preen',
  strideHz: 1.48,
  wingAsymmetry: 0.05,
  glideRatio: 0.42,
  wingLag: 0.54,
  breathHz: 0.42,
  breath: 0.005,
  sway: 0.095,
  counter: 0.072,
  curiosity: 0.28,
  tailLag: 0.30,
  crestLag: 0.14,
  windup: 0.42,
  strike: 0.20,
  recovery: 0.42,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['preen', 'dust_bathe', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
});

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'dive',
  'surface',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'graze',
  'roar',
  'attack',
  'special',
  'backstep',
  'hit_flinch',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Webbed orange foot pivots sit at y = 3 voxels (0.045m); webs rest flat at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const PALETTE = Object.freeze({
  snowWhite: 0xfcfcf9,
  creamWhite: 0xf4f1e8,
  wingCream: 0xe6e2d8,
  wingShadow: 0xd1ccc0,
  bellyShade: 0xdad7ce,
  tailBright: 0xfafaf6,
  billOrange: 0xea741c,
  billHighlight: 0xf7942e,
  billKnob: 0xd95f14,
  billSerration: 0xf2cfa6,
  billNail: 0xb85614,
  eyeBlueDark: 0x1a2636,
  eyeRing: 0xe38a3b,
  footOrange: 0xe46d1e,
  footWeb: 0xf08532,
  footShade: 0xb85214,
  clawPale: 0xd9c8b4,
  gum: 0xd67c6a,
  palate: 0xe39484,
  tongue: 0xeb9e90,
});

function featherHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Broad buoyant riverbend goose torso (-Z upturned rump to +Z proud chest).
const trunkProfile = axialProfile([
  [-18, 17.8, 3.0, 2.8],
  [-14, 17.0, 6.2, 5.4],
  [-7, 16.4, 8.8, 7.6],
  [0, 16.8, 9.4, 8.2],
  [7, 17.8, 8.6, 7.8],
  [12, 19.6, 6.4, 6.0],
  [16, 21.8, 4.4, 4.4],
]);

// Long graceful S-arched goose neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [4, 18.8, 4.6, 4.5],
  [9, 20.6, 4.2, 4.2],
  [13, 24.4, 3.6, 3.6],
  [15, 29.0, 3.3, 3.3],
  [16, 33.6, 3.2, 3.2],
  [17, 37.8, 3.3, 3.3],
]);

// Sculpted goose head with prominent orange bill knob & broad flat serrated bill (+Z).
const headProfile = axialProfile([
  [8, 36.6, 3.4, 3.4],
  [13, 37.8, 3.9, 3.8],
  [17, 38.4, 4.1, 3.9],
  [20, 38.0, 3.3, 3.2],
  [22, 37.4, 2.7, 2.5],
  [25, 36.8, 2.5, 2.1],
  [28, 36.4, 2.2, 1.8],
  [30, 36.2, 1.6, 1.4],
]);

function shadeGooseBody(x, y, z, v, u) {
  const n = featherHash(x + 13, y + 23, z + 37);
  if (v > 0.42 && Math.abs(u) < 0.65) return PALETTE.snowWhite;
  if (v < -0.52) return n > 0.50 ? PALETTE.wingCream : PALETTE.bellyShade;
  if (v < -0.18) return n > 0.50 ? PALETTE.creamWhite : PALETTE.wingCream;
  return n > 0.52 ? PALETTE.snowWhite : PALETTE.creamWhite;
}

function shadeGooseNeck(x, y, z, v) {
  const n = featherHash(x + 5, y + 17, z + 29);
  if (v > 0.35) return PALETTE.snowWhite;
  return n > 0.45 ? PALETTE.creamWhite : PALETTE.wingCream;
}

function shadeGooseHead(x, y, z, v, u) {
  // Bright orange goose bill with pale serrations along tomia and darker nail at tip
  if (z >= 29) return PALETTE.billNail;
  if (z >= 22) {
    // Subtle pale serration edge along lower lip of upper bill
    if (v <= -0.15 && z >= 23 && z <= 28 && z % 2 === 1 && Math.abs(u) > 0.55) {
      return PALETTE.billSerration;
    }
    if (v > 0.35) return PALETTE.billHighlight;
    return PALETTE.billOrange;
  }
  // Frontal knob base transition
  if (z >= 20 && v > 0.15 && Math.abs(u) < 0.60) return PALETTE.billKnob;
  if (v > 0.30) return PALETTE.snowWhite;
  return v < -0.25 ? PALETTE.wingCream : PALETTE.creamWhite;
}

function sculptFourFoldGooseWing(part, s) {
  const tag = s < 0 ? 'L' : 'R';
  const shoulder = `wing_${tag}_shoulder`;
  const inner = `wing_${tag}_inner`;
  const wrist = `wing_${tag}_wrist`;
  const tip = `wing_${tag}_tip`;

  // 1. Wing Shoulder (parented to torso, broad snow-white covert arch)
  const shXLo = s < 0 ? -13 : 4;
  const shXHi = s < 0 ? -4 : 13;
  part(shoulder, 'torso', [s * 8, 18, 4], [shXLo, 14, -2], [shXHi, 23, 10], (draw) => {
    for (let z = -1; z <= 9; z++) {
      for (let y = 15; y <= 21; y++) {
        const xOut = s * Math.round(9.0 + (y >= 17 && y <= 19 ? 1.0 : 0.2));
        const col = y >= 20 ? PALETTE.snowWhite : y <= 16 ? PALETTE.wingShadow : PALETTE.creamWhite;
        draw.point(xOut, y, z, col);
        draw.point(xOut - s, y, z, PALETTE.wingCream);
      }
    }
    draw.rod(
      [
        [s * 8.0, 19.0, 6.8, 1.9],
        [s * 9.4, 18.2, 3.2, 2.1],
        [s * 9.2, 17.4, -0.6, 1.8],
      ],
      PALETTE.snowWhite,
    );
  });

  // 2. Wing Inner (layered snow-white coverts with cream-grey lower edge shadows)
  const inXLo = s < 0 ? -13 : 5;
  const inXHi = s < 0 ? -5 : 13;
  part(inner, shoulder, [s * 9, 17, 0], [inXLo, 12, -11], [inXHi, 22, 2], (draw) => {
    for (let z = -10; z <= 1; z++) {
      const yTop = Math.round(20.2 + (z + 4) * 0.10);
      const yBot = Math.round(13.4 - (z + 4) * 0.08);
      for (let y = yBot; y <= yTop; y++) {
        const xOut = s * Math.round(9.4 + (y >= 16 && y <= 19 ? 0.8 : 0));
        const layeredEdge = y === yBot || (z % 3 === 0 && y < 16);
        const col = layeredEdge
          ? PALETTE.wingShadow
          : y >= yTop - 1
            ? PALETTE.snowWhite
            : PALETTE.creamWhite;
        draw.point(xOut, y, z, col);
        draw.point(xOut - s, y, z, PALETTE.wingCream);
      }
    }
  });

  // 3. Wing Wrist (secondary remiges sweeping slightly upward toward upturned rump)
  const wrXLo = s < 0 ? -12 : 4;
  const wrXHi = s < 0 ? -4 : 12;
  part(wrist, inner, [s * 8, 17, -10], [wrXLo, 13, -19], [wrXHi, 22, -8], (draw) => {
    for (let z = -18; z <= -9; z++) {
      const t = (-9 - z) / 9;
      const xOut = s * Math.round(9.0 - t * 2.4);
      const yTop = Math.round(19.6 + t * 0.6);
      const yBot = Math.round(14.2 + t * 1.4);
      for (let y = yBot; y <= yTop; y++) {
        const col = y === yBot ? PALETTE.wingShadow : y >= yTop - 1 ? PALETTE.snowWhite : PALETTE.wingCream;
        draw.point(xOut, y, z, col);
        draw.point(xOut - s, y, z, PALETTE.creamWhite);
      }
    }
  });

  // 4. Wing Tip (crossed snow-white primary tips resting cleanly over tail base)
  const tpXLo = s < 0 ? -8 : 1;
  const tpXHi = s < 0 ? -1 : 8;
  part(tip, wrist, [s * 6, 18, -18], [tpXLo, 15, -26], [tpXHi, 22, -16], (draw) => {
    for (let i = 0; i <= 7; i++) {
      const z = -18 - i;
      const xOut = s * Math.max(2, Math.round(6.0 - i * 0.45));
      const yMid = Math.round(18.0 + i * 0.28);
      draw.point(xOut, yMid, z, i > 4 ? PALETTE.wingShadow : PALETTE.creamWhite);
      draw.point(xOut, yMid + 1, z, PALETTE.snowWhite);
      if (i < 5) draw.point(xOut, yMid - 1, z, PALETTE.wingCream);
    }
  });
}

function sculptUpturnedGooseTail(draw) {
  // Crisp upturned white tail fan characteristic of domestic/riverbend geese
  const featherXs = [-4, -2, -1, 0, 1, 2, 4];
  for (let i = 0; i < featherXs.length; i++) {
    const endX = featherXs[i];
    const outer = Math.abs(endX) >= 3;
    const endZ = outer ? -26 : -28;
    const endY = outer ? 21.0 : 22.2;
    draw.rod(
      [
        [endX * 0.35, 17.8, -16.0, 1.3],
        [endX * 0.72, 19.6, -21.5, 1.1],
        [endX, endY, endZ, 0.90],
      ],
      outer ? PALETTE.wingCream : PALETTE.tailBright,
    );
    if (!outer) {
      draw.point(Math.round(endX), Math.round(endY) - 1, endZ + 1, PALETTE.wingShadow);
    }
  }
}

function sculptWebbedOrangeFoot(draw, cx, footZ) {
  // Orange ankle pad above webbed foot
  for (let x = cx - 1; x <= cx + 1; x++) {
    for (let y = 1; y <= 3; y++) {
      for (let z = footZ - 1; z <= footZ + 1; z++) {
        draw.point(x, y, z, y === 1 ? PALETTE.footShade : PALETTE.footOrange);
      }
    }
  }
  // Full triangular webbed orange paddle resting flat at y = 0
  for (let dz = 1; dz <= 6; dz++) {
    const halfSpan = Math.min(3, Math.round((dz / 6) * 3.2));
    for (let dx = -halfSpan; dx <= halfSpan; dx++) {
      const isToe = dx === 0 || Math.abs(dx) === halfSpan;
      const isClaw = dz === 6 && isToe;
      const col = isClaw ? PALETTE.clawPale : isToe ? PALETTE.footOrange : PALETTE.footWeb;
      draw.point(cx + dx, 0, footZ + dz, col);
      if (isToe && dz <= 3) draw.point(cx + dx, 1, footZ + dz, PALETTE.footOrange);
    }
  }
  // Rear hallux spur resting flat at y = 0
  draw.point(cx, 0, footZ - 2, PALETTE.footShade);
  draw.point(cx, 0, footZ - 3, PALETTE.clawPale);
}

export function buildVisual(ctx = {}) {
  const hinge = [0, 37, 16];
  const mouth = oralSculpt(headProfile, {
    hinge,
    lip: (z) => 37.2 - Math.max(0, z - 21) * 0.05,
    tip: 30,
    baleen: false,
    skin: shadeGooseHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'avian', ctx, {
    oral: { ...mouth.meta, back: 16, tip: 23 },
    lodStep: 2,
    motionProfile,
    motionFit,
    availableActions,
  });


  // I6-W13: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w13OrigBone = model.bone;
  const _w13EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  model.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w13OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = ((n) => (/claw/.test(n) ? 'plaster' : /beak|bill|jaw/.test(n) ? 'plaster' : /foot|leg/.test(n) ? 'scale' : 'feather'))(name);
    return _w13OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val || (val >>> 24) !== 1) continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        const nextKey = ((n, r, g, b, base) => {
      const rgb = (r << 16) | (g << 8) | b;
      if (rgb === PALETTE.billOrange || rgb === PALETTE.billHighlight || rgb === PALETTE.billKnob || rgb === PALETTE.billSerration || rgb === PALETTE.billNail || rgb === PALETTE.clawPale) return 'plaster';
      if (rgb === PALETTE.eyeRing || rgb === PALETTE.gum || rgb === PALETTE.palate || rgb === PALETTE.tongue) return 'skin_living';
      if (rgb === PALETTE.footOrange || rgb === PALETTE.footWeb || rgb === PALETTE.footShade) return 'scale';
      if (rgb === PALETTE.snowWhite || rgb === PALETTE.creamWhite || rgb === PALETTE.wingCream || rgb === PALETTE.wingShadow || rgb === PALETTE.bellyShade || rgb === PALETTE.tailBright) return 'feather';
      return base;
    })(name, r, gr, b, primaryMat);
        if (nextKey !== primaryMat) {
          cells[i] = ((_w13EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const { part, eyeBox, eyeClear } = createEyeSculptor(model);

  // 1. Pelvis / Buoyant Rear Rump (parented to root)
  part('pelvis', 'root', [0, 16, -7], [-11, 8, -19], [11, 25, 5], (draw) => {
    draw.loft(trunkProfile, -18, 1, shadeGooseBody);
    const [cy, rx, ry] = trunkProfile(1);
    const caps = [[ 2, 0.84 ], [ 3, 0.60 ], [ 4, 0.30 ]];
    for (const [cz, sc] of caps) {
      const crx = Math.max(1, rx * sc);
      const cry = Math.max(1, ry * sc);
      for (let x = -Math.floor(crx); x <= Math.floor(crx); x++) {
        const dy = cry * Math.sqrt(Math.max(0, 1 - (x / crx) ** 2));
        for (let y = Math.ceil(cy - dy); y <= Math.floor(cy + dy); y++) {
          const c = shadeGooseBody(x, y, cz, (y - cy) / cry, x / crx);
          if (c != null) draw.point(x, y, cz, c);
        }
      }
    }
  });

  // 2. Broad Waterfowl Torso / Breast (parented to pelvis)
  const torsoPlug = loftSocketPlug(trunkProfile, -3, -1, 0.28, 2);
  part('torso', 'pelvis', [0, 17, -2], [-11, 8, -10], [11, 27, 18], (draw) => {
    draw.loft(trunkProfile, -3, 16, shadeGooseBody);
    torsoPlug.draw(draw.loft, PALETTE.wingShadow);
  });

  // 3. Crisp Upturned White Tail (`tail_0`)
  part('tail_0', 'pelvis', [0, 18, -16], [-7, 14, -30], [7, 25, -13], (draw) => {
    draw.loft(trunkProfile, -18, -14, shadeGooseBody);
    sculptUpturnedGooseTail(draw);
  });

  // 4. Lower Long Arched Neck (`neck_0`) with Socket Plug
  const neck0Plug = loftSocketPlug(neckProfile, 10, -1, 0.34, 2);
  part('neck_0', 'torso', [0, 21, 11], [-6, 16, 4], [6, 33, 19], (draw) => {
    draw.loft(neckProfile, 9, 15, shadeGooseNeck);
    neck0Plug.draw(draw.loft, PALETTE.wingCream);
  });

  // 5. Upper Long Arched Neck (`neck_1`) with Socket Plug
  const neck1Plug = loftSocketPlug(neckProfile, 14, -1, 0.32, 2);
  part('neck_1', 'neck_0', [0, 29, 15], [-5, 25, 9], [5, 40, 21], (draw) => {
    draw.loft(neckProfile, 13, 17, shadeGooseNeck);
    neck1Plug.draw(draw.loft, PALETTE.wingCream);
  });

  // 6. Goose Head (`head`) with Prominent Orange Frontal Knob, Glossy Eyes & Upper Bill
  const headPlug = loftSocketPlug(headProfile, 14, -1, 0.34, 2);
  const lipAt = (z) => 37.2 - Math.max(0, z - 21) * 0.05;
  part('head', 'neck_1', [0, 37, 16], [-6, 32, 8], [6, 44, 32], (draw) => {
    draw.loft(headProfile, 13, 30, (x, y, z, v, u) => {
      if (z >= 22 && y < lipAt(z)) return null;
      return shadeGooseHead(x, y, z, v, u);
    });
    headPlug.draw(draw.loft, PALETTE.wingCream);

    // Signature prominent orange-amber frontal knob (肉瘤) on forehead/bill base
    draw.rod(
      [
        [0, 39.6, 20.5, 1.85],
        [0, 40.4, 21.8, 1.55],
        [0, 39.2, 22.8, 1.25],
      ],
      PALETTE.billKnob,
    );
    draw.point(0, 41, 21, PALETTE.billHighlight);
    draw.point(0, 41, 22, PALETTE.billHighlight);

    // Internal throat bulkhead strictly inside white skull (z=15..16, zero exterior bleed)
    for (let z = 15; z <= 16; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 35; y <= 39; y++) {
          draw.point(x, y, z, z === 16 ? mouth.meta.throat : PALETTE.creamWhite);
        }
      }
      for (const sx of [-3, 3]) {
        for (let y = 35; y <= 39; y++) draw.point(sx, y, z, PALETTE.creamWhite);
      }
    }
    // Vaulted internal palate roof strictly inside white skull behind bill base (z=18..20, x=-2..2)
    for (let z = 18; z <= 20; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = 37 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 32; y < roofY; y++) eyeClear(x, y, z);
        draw.point(x, roofY, z, PALETTE.palate);
      }
    }
    // Clear central lower slot at z=21..23 under upper bill so open-mouth ray (0, 37) is clear
    for (let z = 21; z <= 23; z++) {
      eyeClear(0, 37, z);
    }

    // Option B genuinely recessed goose eyes (`eye_cornea`) with flush feathered white eyelids (`eyelid_skin`, zero protruding goggles)
    // Near LOD0 = Option 2 (warm catchlight + dark pupil + steel-blue iris); Far LOD1 = Option 1
    const isNearLod = (ctx.lodLevel ?? ctx.lod ?? 0) < 1;
    for (const s of [-1, 1]) {
      // Clear compact cheek/brow recess outside the frontal orange knob in +Z
      for (const y of [39, 40]) {
        for (const z of [20, 21]) {
          eyeClear(s * 3, y, z);
        }
      }
      // Cleanly seated glossy goose eye cornea (x = s*3, y = 39..40, z = 20..21) — clear of knob, zero protruding forehead corners
      eyeBox(s * 3, 39, 20, s * 3, 40, 21, (x, y, z) => {
        if (isNearLod) {
          if (y === 40 && z === 21) return 0x121822; // crisp dark pupil visible in +Z and 3/4
          if (y === 39 && z === 21) return 0x38648f; // vivid steel-blue iris
          if (y === 40 && z === 20) return 0xf4eee2; // warm ivory catchlight visible in side view
          return 0x1f3854; // shaded blue iris
        }
        return (y === 40 && z === 21) ? 0x121822 : PALETTE.eyeBlueDark;
      }, 'eye_cornea');
      // Flush feathered white eyelid_skin strictly around socket contour
      eyeBox(s * 3, 41, 20, s * 3, 41, 21, PALETTE.creamWhite, 'eyelid_skin');
      eyeBox(s * 3, 38, 20, s * 3, 38, 21, PALETTE.wingCream, 'eyelid_skin');
      eyeBox(s * 4, 39, 19, s * 4, 40, 20, PALETTE.creamWhite, 'eyelid_skin');
    }
  });

  // 7. Articulated Orange Lower Bill (`jaw`) + recessed internal tongue trough (zero exterior pink bleed)
  part('jaw', 'head', hinge, [-3, 33, 16], [3, 38, 31], (draw) => {
    draw.rod([[-1.2, hinge[1], hinge[2], 0.9], [1.2, hinge[1], hinge[2], 0.9]], PALETTE.creamWhite);
    // Internal tongue trough strictly inside white skull behind bill base (z=18..20, x=-2..2)
    for (let z = 18; z <= 20; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const floorY = 37 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = floorY + 1; y <= 38; y++) eyeClear(x, y, z);
        draw.point(x, floorY, z, PALETTE.tongue);
        for (let y = 33; y < floorY; y++) draw.point(x, y, z, PALETTE.creamWhite);
      }
    }
    // Solid white throat feathers under orange bill base at z=21 (zero pink bleed)
    for (let x = -2; x <= 2; x++) {
      draw.point(x, 34, 21, PALETTE.creamWhite);
      draw.point(x, 35, 21, PALETTE.creamWhite);
      draw.point(x, 36, 21, PALETTE.creamWhite);
    }
    // Clean solid orange lower bill (z=22..29, zero pink voxels)
    draw.loft(headProfile, 22, 29, (x, y, z, v, u) => {
      if (y >= lipAt(z)) return null;
      return z >= 28 ? PALETTE.billNail : PALETTE.billOrange;
    });
  });

  // 8-15. Mandatory 4-Segment Folded Wings on Left and Right Sides
  sculptFourFoldGooseWing(part, -1);
  sculptFourFoldGooseWing(part, 1);

  // 16-21. Feathered Thighs, Sturdy Orange Tarsi & Webbed Feet (grounded at y = 0)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const cx = s * 4;
    const hipZ = -2;
    const kneeZ = -4;
    const footZ = 0;
    const upperName = `leg_${tag}_upper`;
    const lowerName = `leg_${tag}_lower`;
    const footName = `foot_${tag}`;

    // Feathered drumstick with natural backward knee bend
    part(upperName, 'pelvis', [cx, 11, hipZ], [cx - 3, 6, kneeZ - 3], [cx + 3, 15, hipZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 13.0, hipZ, 2.5],
          [cx, 10.4, hipZ - 1.0, 2.0],
          [cx, 8.2, kneeZ, 1.4],
        ],
        PALETTE.creamWhite,
      );
    });

    // Sturdy orange tarsus angling forward above ankle y >= 4
    part(lowerName, upperName, [cx, 8, kneeZ], [cx - 2, 4, kneeZ - 2], [cx + 2, 10, footZ + 2], (draw) => {
      draw.rod(
        [
          [cx, 8.6, kneeZ, 1.2],
          [cx, 6.4, (kneeZ + footZ) * 0.5, 1.1],
          [cx, 4.4, footZ - 0.5, 1.1],
        ],
        PALETTE.footOrange,
      );
    });

    // Broad webbed orange foot resting flat at y = 0
    part(footName, lowerName, [cx, 3, footZ], [cx - 4, 0, footZ - 4], [cx + 4, 4, footZ + 8], (draw) => {
      sculptWebbedOrangeFoot(draw, cx, footZ);
    });
  }

  const handle = model.complete();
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
  return wrapGooseWalkGait(handle);
}

function toJointMap(src) {
  if (!Array.isArray(src)) return src;
  const map = Object.create(null);
  for (const j of src) map[j.name] = j;
  return map;
}

function applyGooseWalkGait(joints, t, clip) {
  const key = typeof clip === 'string' ? clip : 'idle';
  const touched = [];
  const touch = (name) => {
    const j = joints[name];
    if (j) touched.push(j);
    return j;
  };
  if (key === 'swim') {
    const phi = t * Math.PI * 2 * 1.15;
    const s = Math.sin(phi);
    const bob = Math.sin(phi * 2 + 0.4);
    const pelvis = touch('pelvis');
    if (pelvis) {
      pelvis.rotation.x = 0.04 + 0.03 * bob;
      pelvis.rotation.z = 0.08 * s;
      pelvis.rotation.y = 0.06 * s;
      pelvis.position.y = pelvis.pivotLocal.y + 0.022 + 0.010 * (0.5 + 0.5 * bob);
    }
    const torso = touch('torso');
    if (torso) torso.rotation.z = -0.05 * s;
    const neck0 = touch('neck_0');
    if (neck0) {
      neck0.rotation.x = -0.10 + 0.14 * bob;
      neck0.rotation.z = 0.08 * s;
    }
    const neck1 = touch('neck_1');
    if (neck1) {
      neck1.rotation.x = 0.08 - 0.12 * bob;
      neck1.rotation.z = 0.06 * s;
    }
    const head = touch('head');
    if (head) head.rotation.x = -0.06 + 0.08 * bob;
    const tail = touch('tail_0');
    if (tail) {
      tail.rotation.x = -0.18 + 0.08 * bob;
      tail.rotation.y = 0.24 * s;
    }
    for (const [side, dir] of [['L', 1], ['R', -1]]) {
      const kick = 0.5 + 0.5 * Math.sin(phi * 2 + (dir > 0 ? 0 : Math.PI));
      const up = touch(`leg_${side}_upper`);
      const lo = touch(`leg_${side}_lower`);
      const ft = touch(`foot_${side}`);
      if (up) up.rotation.x = 0.42 + 0.28 * kick;
      if (lo) lo.rotation.x = 0.55 - 0.22 * kick;
      if (ft) ft.rotation.x = -0.25 + 0.35 * kick;
      const ws = touch(`wing_${side}_shoulder`);
      if (ws) ws.rotation.z += (side === 'L' ? -1 : 1) * 0.08 * (0.5 + 0.5 * bob);
    }
    for (const j of touched) commitJoint(j);
    return;
  }
  if (key === 'dive') {
    const phi = t * Math.PI * 2 * 1.35;
    const s = Math.sin(phi);
    const bob = Math.sin(phi * 2);
    const plunge = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 0.7 - 0.6);
    const pelvis = touch('pelvis');
    if (pelvis) {
      pelvis.rotation.x = 0.46 + 0.20 * plunge + 0.04 * bob;
      pelvis.rotation.z = 0.07 * s;
      pelvis.rotation.y = 0.05 * s;
      pelvis.position.y = pelvis.pivotLocal.y + 0.036 + 0.018 * plunge;
    }
    const torso = touch('torso');
    if (torso) torso.rotation.x = 0.14 + 0.08 * plunge;
    const neck0 = touch('neck_0');
    if (neck0) {
      neck0.rotation.x = 0.30 + 0.14 * plunge;
      neck0.rotation.z = 0.06 * s;
    }
    const neck1 = touch('neck_1');
    if (neck1) {
      neck1.rotation.x = 0.22 + 0.08 * plunge;
    }
    const head = touch('head');
    if (head) head.rotation.x = 0.16;
    const tail = touch('tail_0');
    if (tail) {
      tail.rotation.x = -0.54 - 0.14 * plunge;
      tail.rotation.y = 0.22 * s;
    }
    for (const [side, dir] of [['L', 1], ['R', -1]]) {
      const kick = 0.5 + 0.5 * Math.sin(phi * 2 + (dir > 0 ? 0 : Math.PI));
      const up = touch(`leg_${side}_upper`);
      const lo = touch(`leg_${side}_lower`);
      const ft = touch(`foot_${side}`);
      if (up) up.rotation.x = 0.58 + 0.30 * kick;
      if (lo) lo.rotation.x = 0.65 - 0.20 * kick;
      if (ft) ft.rotation.x = 0.20 * kick;
      const ws = touch(`wing_${side}_shoulder`);
      if (ws) ws.rotation.z += (side === 'L' ? -1 : 1) * 0.20 * plunge;
    }
    for (const j of touched) commitJoint(j);
    return;
  }
  if (key !== 'walk' && key !== 'run' && key !== 'prowl' && key !== 'backstep') return;
  const speed = key === 'run' ? 1.55 : key === 'prowl' ? 0.68 : key === 'backstep' ? -0.75 : 1.0;
  const amp = key === 'prowl' ? 0.65 : key === 'run' ? 1.2 : 1.0;
  const phi = t * Math.PI * 2 * motionProfile.strideHz * speed + 4.65;
  const s = Math.sin(phi);
  const bob = Math.abs(Math.sin(phi));
  const nod = Math.sin(phi * 2 + 0.35);
  const pelvis = touch('pelvis');
  if (pelvis) {
    pelvis.rotation.x = (0.04 + 0.05 * bob) * amp;
    pelvis.rotation.z = -0.18 * s * amp;
    pelvis.rotation.y = -0.12 * s * amp;
    pelvis.position.y = pelvis.pivotLocal.y + (0.022 + 0.036 * bob) * amp;
  }
  const torso = touch('torso');
  if (torso) torso.rotation.z = -0.12 * s * amp;
  const neck0 = touch('neck_0');
  if (neck0) {
    neck0.rotation.x = (0.08 + 0.22 * nod) * amp;
    neck0.rotation.z = 0.14 * s * amp;
  }
  const neck1 = touch('neck_1');
  if (neck1) {
    neck1.rotation.x = (-0.06 - 0.20 * nod) * amp;
    neck1.rotation.z = 0.10 * s * amp;
  }
  const head = touch('head');
  if (head) head.rotation.x = 0.14 * nod * amp;
  const tail = touch('tail_0');
  if (tail) {
    tail.rotation.x = -0.18 * nod * amp;
    tail.rotation.y = 0.30 * s * amp;
  }
  const mainRx = pelvis ? pelvis.rotation.x : 0;
  for (const [side, dir] of [['L', 1], ['R', -1]]) {
    const swing = s * dir;
    const lift = Math.max(0, swing);
    const back = Math.max(0, -swing);
    const up = touch(`leg_${side}_upper`);
    const lo = touch(`leg_${side}_lower`);
    const ft = touch(`foot_${side}`);
    if (up) up.rotation.x = (-0.68 * lift + 0.34 * back) * amp;
    if (lo) lo.rotation.x = 0.86 * lift * amp;
    if (ft) ft.rotation.x = -(mainRx + (up ? up.rotation.x : 0) + (lo ? lo.rotation.x : 0) * 0.85);
    const ws = touch(`wing_${side}_shoulder`);
    if (ws) ws.rotation.z += (side === 'L' ? -1 : 1) * 0.16 * bob * amp;
  }
  for (const j of touched) commitJoint(j);
}

function wrapGooseWalkGait(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateGoose(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyGooseWalkGait(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindGooseMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updateGoose(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyGooseWalkGait(jmap, t, clip);
      return res;
    };
    return driver;
  };
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.expressionSpec = EXPRESSION_SPEC;
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.18, y: 0, z: -0.46 }),
  max: Object.freeze({ x: 0.18, y: 0.66, z: 0.48 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.22,
  height: 0.66,
  center: Object.freeze({ x: 0, y: 0.33, z: 0 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '河湾大白鹅',
    nameEn: 'Riverbend Orange-Billed White Goose',
    lore: '昂首阔步巡游在村口河湾草滩与木桥浅岸的大白鹅，雪白层羽微带乳灰翼影，修长弯颈顶着橙黄肉瘤与锯齿橙喙，迈着橙色大蹼掌警戒四周，遇陌生旅人便伸颈高声鸣叫。',
    icon: `icon_${ITEM_ID}`,
    tags: [
      'fauna',
      'small_fauna',
      'amphibious',
      'c10_ambient_wildlife',
      'plaza_coast_wetland',
      'white_goose',
    ],
    rigCategory: 'avian',
    sizeTier: 'small_fauna',
    bodySizeM: 0.78,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'amphibious',
    dietType: 'herbivore',
    enforcePlainNaming: true,
  });
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'poultry_waterfowl_songbird',
  archetype: 'avian_percher_and_raptor',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.015,
  speciesRigTarget: 'avian_face',
  speciesClade: 'poultry_waterfowl_songbird',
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
      eyelidHex: '#f2efe6',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#f2efe6' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#f2efe6' },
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
      eyeGlowHex: '#38648f',
    },
  },
});
export const speciesTaxonomy = SPECIES_TAXONOMY;
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.06, 0.015, 0.03]),
      max: Object.freeze([-0.03, 0.045, 0.06]),
    }),
    center: Object.freeze([-0.045, 0.03, 0.045]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.015,
    pupilShape: 'Round',
    irisHex: '#38648f',
    eyelidHex: '#f2efe6',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.03, 0.015, 0.03]),
      max: Object.freeze([0.06, 0.045, 0.06]),
    }),
    center: Object.freeze([0.045, 0.03, 0.045]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.015,
    pupilShape: 'Round',
    irisHex: '#38648f',
    eyelidHex: '#f2efe6',
    nocturnal: false,
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.ambient.${ITEM_ID}.name`,
  i18nLoreKey: `pack.ambient.${ITEM_ID}.lore`,
  name: '河湾大白鹅',
  nameEn: 'Riverbend Orange-Billed White Goose',
  lore: '昂首阔步巡游在村口河湾草滩与木桥浅岸的大白鹅，雪白层羽微带乳灰翼影，修长弯颈顶着橙黄肉瘤与锯齿橙喙，迈着橙色大蹼掌警戒四周，遇陌生旅人便伸颈高声鸣叫。',
  category: 'fauna',
  subCategory: 'ambient_waterfowl',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'small_fauna',
    'amphibious',
    'c10_ambient_wildlife',
    'plaza_coast_wetland',
    'white_goose',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  motionProfile,
  motionFit,
  availableActions,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'small_fauna',
    bodySizeM: 0.78,
    withersHeightM: 0.36,
    shoulderHeightM: 0.36,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    speciesTaxonomy: SPECIES_TAXONOMY,
    expressionSpec: EXPRESSION_SPEC,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
