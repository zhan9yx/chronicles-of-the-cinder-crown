/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_mossback_bear.js
 * S5_PHASE2 | Wave P2F02 | Seat neon04 (Batch 2 P1 / Turn 16 Revision)
 *
 * Asset: `c6_mhe_part_mossback_bear`
 * Pack: `pack_c6_mh_monster_ecology_parts`
 * Name: 苔背岩熊 / Mossback Boulder Bear
 *
 * Batch 2 P1 / Turn 16 Craft & Rig Highlights:
 * - Eliminates the 1-voxel wrist-neck bottleneck completely: all four heavy limbs
 *   (`leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR}`) maintain thick, continuous
 *   cross-sections (radius >= 5.5-7.5 voxels through wrists, ankles, and broad plantigrade
 *   paws) with zero thin bridges, zero daylight gaps, and zero specimen pedestals.
 * - Adult heavy boulder-bear scale at vs = 0.02m (shoulder height ~1.28m, body length ~2.08m),
 *   grounded flush at y = 0 on both LOD0 and LOD1.
 * - `motionFit` declares `preset: 'heavy'` with exact FL/FR/BL/BR sole contacts;
 *   `motionProfile` declares `archetype: 'quadruped'`, `idle: 'guard'`.
 * - Continuous axial loft (`axialProfile` + `loft` + `loftSocketPlug`) across pelvis,
 *   moss-crusted basalt shoulder hump, bull neck, and broad bear skull; deep vaulted oral
 *   cavity sculpted via `oralSculpt` (`oral: mouth.meta`), independent `jaw` and `ear_L`/`ear_R`.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';

export const ASSET_ID = 'c6_mhe_part_mossback_bear';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
const VOXEL_SIZE_M = 0.02;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'bear_trophy_resource',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.95, y: 0, z: 0.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.36, y: 0.96, z: 0.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.95, y: 0, z: 0.1 }) }),
  }),
  Object.freeze({
    id: 'bear_clue_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.55 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.92, z: 1.02 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.55 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bear_trophy_resource',
      kind: 'resource',
      socket: 'bear_trophy_resource',
      at: Object.freeze([0.36, 0.96, 0.1]),
    }),
    Object.freeze({
      id: 'bear_clue_inspect',
      kind: 'clue',
      socket: 'bear_clue_inspect',
      at: Object.freeze([0, 0.92, 1.02]),
    }),
  ]),
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Rich mossback boulder bear palette (never 0)
const PAL = Object.freeze({
  // Heavy grizzly-brown coarse pelt
  furDark: 0x3b2618,
  furMid: 0x543723,
  furWarm: 0x6c482e,
  furBelly: 0x7a5539,
  furMuzzle: 0x8a6648,
  underCore: 0x352216,
  // Dorsal basalt rock armor plates & river-pebble callus
  rockDark: 0x3f4347,
  rockMid: 0x585d63,
  rockLight: 0x767c82,
  rockCrag: 0x2f3338,
  // Lush forest moss & lichen crusting the dorsal rock ridge
  mossDeep: 0x264b24,
  mossMid: 0x3b6e2e,
  mossBright: 0x5d8f3b,
  lichen: 0x86a84c,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x762b38,
  gum: 0xa13f4c,
  tongue: 0xc95f70,
  // Facial features & keratin claws/pads
  nosePad: 0x1e1b1b,
  eyeRim: 0x2a1d14,
  eyeAmber: 0xdba028,
  pawPad: 0x2d2927,
  clawBase: 0x9b9284,
  clawMid: 0xc7bea9,
  clawTip: 0x433d38,
});

function shadeBearCoat(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Mossy basalt dorsal armor shell across upper back, shoulder hump, and upper neck
  const onBackZone = z >= -34 && z <= 32 && y >= 48 && Math.abs(x) <= 18;
  const rockRidgeMask = onBackZone && (v > 0.34 || (y >= 54 && Math.abs(x) <= 14));
  if (rockRidgeMask) {
    const ridgeNoise = hash3(x >> 2, y >> 1, z >> 2);
    if (y >= 56 && ridgeNoise > 0.36) {
      if (n > 0.78) return PAL.lichen;
      if (n > 0.42) return PAL.mossBright;
      return n > 0.16 ? PAL.mossMid : PAL.mossDeep;
    }
    if (ridgeNoise > 0.68 && y >= 50) return PAL.mossMid;
    if (n > 0.72) return PAL.rockLight;
    if (n > 0.34) return PAL.rockMid;
    return n > 0.14 ? PAL.rockDark : PAL.rockCrag;
  }
  // Lighter warm muzzle & belly transition
  if (z >= 44 && y <= 47 && Math.abs(x) <= 7) {
    return n > 0.45 ? PAL.furMuzzle : PAL.furWarm;
  }
  if (v < -0.45) {
    return n > 0.4 ? PAL.furBelly : PAL.furMid;
  }
  if (n > 0.72) return PAL.furWarm;
  if (n > 0.3) return PAL.furMid;
  return PAL.furDark;
}

function shadeLimbFur(x, y, z) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Mossy stone knuckles on outer upper limbs
  if (y >= 28 && Math.abs(x) >= 18 && n > 0.58) {
    return n > 0.8 ? PAL.mossMid : PAL.rockMid;
  }
  if (y <= 14 && n > 0.65) return PAL.rockDark;
  if (n > 0.68) return PAL.furWarm;
  if (n > 0.28) return PAL.furMid;
  return PAL.furDark;
}

export const EYE_PROFILE = Object.freeze({
  mode: 'optionB_recessed',
  pupilShape: 'Round',
  irisHex: '#dba028',
  eyelidHex: '#3b2618',
  nocturnal: false,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.02, 0.32]),
      max: Object.freeze([-0.10, 0.06, 0.34]),
    }),
    center: Object.freeze([-0.12, 0.04, 0.33]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_M,
    pupilShape: 'Round',
    irisHex: '#dba028',
    eyelidHex: '#3b2618',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.12, 0.02, 0.32]),
      max: Object.freeze([0.16, 0.06, 0.34]),
    }),
    center: Object.freeze([0.14, 0.04, 0.33]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_M,
    pupilShape: 'Round',
    irisHex: '#dba028',
    eyelidHex: '#3b2618',
    nocturnal: false,
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const MOSSBACK_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  anatomicalPreset: 'plantigrade',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  strideHz: 1.38,
  sway: 0.044,
  lateral: 0.036,
  counter: 0.048,
  tailLag: 0.32,
  crestLag: 0.24,
  breathHz: 0.36,
  breath: 0.014,
  curiosity: 0.18,
  windup: 0.42,
  strike: 0.16,
  recovery: 0.48,
});

export const MOSSBACK_AVAILABLE_ACTIONS = Object.freeze([
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_stomp',
  'attack_charge',
  'roar',
  'graze',
  'sleep',
  'death',
]);

// Unified longitudinal cross-section profile [z, centreY, rx, ry] from stubby tail (-44) to snout (+60)
// Total length = 104 voxels * 0.02m = 2.08m; shoulder hump peak y = 65 -> ~1.30m shoulder height.
const BEAR_SECTIONS = axialProfile([
  [-44, 41.0, 4.2, 4.0],
  [-38, 42.0, 9.5, 9.0],
  [-30, 43.0, 15.6, 13.8],
  [-18, 43.5, 17.5, 15.2],
  [-4, 45.0, 18.2, 16.0],
  [12, 48.0, 19.2, 17.6],
  [24, 48.5, 16.2, 14.8],
  [34, 47.0, 12.6, 11.4],
  [42, 45.5, 11.4, 10.2],
  [50, 44.5, 8.6, 7.6],
  [58, 43.5, 5.8, 5.2],
  [60, 43.2, 4.2, 3.8],
]);

// Heavy quadruped motionFit with exact FL/FR/BL/BR sole contacts grounded at y = 0
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const MOSSBACK_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 0.04]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 0.04]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 0.04]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -10 * VOXEL_SIZE_M, 0.04]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.06, 0.48]),
      ...FIT_FRAME,
    }),
  ]),
});
export const motionFit = MOSSBACK_MOTION_FIT;

// Helper to stamp a faceted basalt boulder crag plate onto the dorsal hump
function stampRockPlate(point, cx, cy, cz, rx, ry, rz) {
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const topCap = dy > 0.35;
          const n = hash3(x, y, z);
          const col = topCap
            ? n > 0.65
              ? PAL.mossBright
              : n > 0.25
                ? PAL.mossMid
                : PAL.mossDeep
            : n > 0.6
              ? PAL.rockLight
              : n > 0.25
                ? PAL.rockMid
                : PAL.rockDark;
          point(x, y, z, col);
        }
      }
    }
  }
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

const ROCK_PAL_SET = new Set([PAL.rockDark, PAL.rockMid, PAL.rockLight, PAL.rockCrag]);
const MOSS_PAL_SET = new Set([PAL.mossDeep, PAL.mossMid, PAL.mossBright, PAL.lichen]);
const CLAW_PAL_SET = new Set([PAL.clawBase, PAL.clawMid, PAL.clawTip]);

function applySemanticBearMaterials(g) {
  if (!g || !Array.isArray(g.materialKeys) || !g.cells) return;
  if (g.materialKeys[0]?.startsWith('matte_')) {
    const oldKey = g.materialKeys[0];
    g.materialKeys[0] = 'fur';
    g._matIndexByKey?.delete(oldKey);
    g._matIndexByKey?.set('fur', 1);
  }
  const resolve = (key) => (typeof g._resolveMatId === 'function' ? g._resolveMatId(key) : 1);
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (!v) continue;
    const matId = (v >>> 24) & 0xff;
    if (matId !== 1) continue;
    const rgb = v & 0xffffff;
    let nextMat = 1;
    if (MOSS_PAL_SET.has(rgb)) nextMat = resolve('foliage');
    else if (ROCK_PAL_SET.has(rgb)) nextMat = resolve('stone');
    else if (CLAW_PAL_SET.has(rgb)) nextMat = resolve('scale');
    else if (rgb === PAL.pawPad || rgb === PAL.nosePad) nextMat = resolve('leather');
    if (nextMat !== matId) {
      cells[i] = (((nextMat & 0xff) << 24) | rgb) >>> 0;
    }
  }
}

export function buildVisual(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const jawHinge = [0, 42, 40];
  const mouth = oralSculpt(BEAR_SECTIONS, {
    hinge: jawHinge,
    lip: () => 43,
    tip: 58,
    baleen: false,
    skin: (x, y, z, v) => shadeBearCoat(x, y, z, v),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    motionFit: ctx.motionFit ?? MOSSBACK_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOSSBACK_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? MOSSBACK_AVAILABLE_ACTIONS,
  });

  const rawBone = rigHandle.bone.bind(rigHandle);
  const semanticBone = (name, parent, origin, dims, anchor, sculpt) => {
    if (!sculpt) return rawBone(name, parent, origin, dims, anchor);
    return rawBone(name, parent, origin, dims, anchor, (g, ax, ay, az) => {
      if (Array.isArray(g.materialKeys) && g.materialKeys[0]?.startsWith('matte_')) {
        const oldKey = g.materialKeys[0];
        g.materialKeys[0] = 'fur';
        g._matIndexByKey?.delete(oldKey);
        g._matIndexByKey?.set('fur', 1);
      }
      sculpt(g, ax, ay, az);
      applySemanticBearMaterials(g);
    });
  };
  rigHandle.bone = semanticBone;

  const part = sculptor(rigHandle);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    rigHandle.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat = 'fur') => {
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
      rawPart(name, parent, pivot, lo, hi, (ops) => fn({ ...ops, setMat, clearMat }));
    });

  // 1. AXIAL SPINE CHAIN: pelvis -> torso -> neck_0 + tail_0 (continuous loft + socket plugs)
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -34, to: -6, pivot: -18, bend: 0.42 },
    { name: 'torso', parent: 'pelvis', from: -6, to: 22, pivot: -6, bend: 0.36 },
    { name: 'neck_0', parent: 'torso', from: 22, to: 34, pivot: 22, bend: 0.48 },
    { name: 'tail_0', parent: 'pelvis', from: -44, to: -34, pivot: -34, bend: 0.5 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(BEAR_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = BEAR_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-24), evenLo(24), zLo],
      [24, 70, zHi],
      ({ point, loft, rod }) => {
        plug?.draw(loft, (x, y, z, v) => (v < -0.35 ? PAL.furBelly : PAL.underCore));
        if (parent !== 'root') {
          const [cy, w, h] = BEAR_SECTIONS(pivot);
          const hubR = Math.max(3.0, Math.min(w, h) - 1.0);
          const dir = isTail ? 1 : -1;
          const [pCy] = BEAR_SECTIONS(pivot + dir * 4);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pivot + dir * 4, hubR * 0.92],
            ],
            PAL.underCore
          );
        }
        loft(BEAR_SECTIONS, from, to, (x, y, z, v) => shadeBearCoat(x, y, z, v));

        // Sculpted mossy basalt boulder plates crowning the torso shoulder hump & lower back
        if (name === 'torso') {
          stampRockPlate(point, 0, 65, 10, 9.5, 4.2, 8.5);
          stampRockPlate(point, -9, 61, 4, 6.2, 3.6, 7.0);
          stampRockPlate(point, 9, 61, 4, 6.2, 3.6, 7.0);
          stampRockPlate(point, 0, 62, -1, 8.0, 3.4, 6.0);
        } else if (name === 'pelvis') {
          stampRockPlate(point, 0, 58, -16, 7.5, 3.2, 7.0);
          stampRockPlate(point, -7, 56, -22, 5.2, 2.8, 5.5);
          stampRockPlate(point, 7, 56, -22, 5.2, 2.8, 5.5);
        }
      }
    );
  }

  // 2. HEAD: Broad heavy bear skull with vaulted oral cavity (`oralSculpt.upper`), canines, amber eyes & nose pad
  const headPlug = loftSocketPlug(BEAR_SECTIONS, 34, -1, 0.52, 2);
  partEye(
    'head',
    'neck_0',
    [0, 47, 34],
    [evenLo(-16), evenLo(32), evenLo(Math.min(30, headPlug.from))],
    [16, 62, 62],
    ({ point, loft, rod, setMat, clearMat }) => {
      headPlug.draw(loft, PAL.underCore);
      // Solid cranial socket core
      rod(
        [
          [0, 47, 34, 9.5],
          [0, 47, 30, 8.8],
        ],
        PAL.underCore
      );

      // Loft skull + upper snout using oralSculpt.upper to carve vaulted palate & sealed throat wall
      loft(BEAR_SECTIONS, 34, 60, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 58) {
          const c = mouth.upper(x, y, z, v, u, depth);
          if ((c === PAL.gum || c === PAL.palate || c === PAL.tongue) && (Math.abs(u) > 0.72 || z >= 56)) {
            return shadeBearCoat(x, y, z, v);
          }
          return c;
        }
        return shadeBearCoat(x, y, z, v);
      });

      // Upper fangs & molars via oralSculpt.dentition
      mouth.dentition({ point }, true);

      // Option B recessed forward-facing bear eyes strictly inside skull contour (zero protruding goggles)
      for (const s of [-1, 1]) {
        // Carve forward-angled orbital pocket strictly inside brow/cheek contour so golden eyes read clearly
        for (let ox = 6; ox <= 7; ox++) {
          for (let oy = 48; oy <= 49; oy++) {
            for (let oz = 51; oz <= 54; oz++) {
              clearMat(s * ox, oy, oz);
            }
          }
        }
        // Dark orbital socket backing behind cornea
        for (let ox = 5; ox <= 7; ox++) {
          for (let oy = 47; oy <= 50; oy++) {
            for (let oz = 48; oz <= 49; oz++) {
              setMat(s * ox, oy, oz, PAL.eyeRim, 'fur');
            }
          }
        }
        // Recessed glowing amber bear eye_cornea + dark pupil at z = 50 (even coords survive LOD1)
        for (let ox = 6; ox <= 7; ox++) {
          for (let oy = 48; oy <= 49; oy++) {
            const isPupil = ox === 6 && oy === 48;
            setMat(s * ox, oy, 50, isPupil ? PAL.nosePad : PAL.eyeAmber, 'eye_cornea');
          }
        }
        // Flush eyelid_skin shutter strictly inside skull contour (upper brow & lower rim at z = 50..51)
        for (let ox = 6; ox <= 7; ox++) {
          for (let oz = 50; oz <= 51; oz++) {
            setMat(s * ox, 50, oz, PAL.furDark, 'eyelid_skin');
            setMat(s * ox, 47, oz, PAL.furDark, 'eyelid_skin');
          }
        }
      }

      // Broad dark wet bear nose pad at snout tip (z = 59..60)
      fillEllipsoid(point, 0, 44.5, 59.2, 3.2, 2.2, 1.6, PAL.nosePad);
      // Small moss tuft on crown brow
      stampRockPlate(point, 0, 56, 39, 4.5, 2.0, 3.8);
    }
  );

  // 3. JAW: Independent hinged mandible sculpted with oralSculpt.lower, tongue, lower fangs & condyle
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-12), evenLo(32), evenLo(36)],
    [12, 48, 60],
    ({ point, loft, rod }) => {
      mouth.condyle({ rod });
      loft(BEAR_SECTIONS, jawHinge[2], 58, (x, y, z, v, u, depth) => {
        const c = mouth.lower(x, y, z, v, u, depth);
        if ((c === PAL.gum || c === PAL.tongue) && (Math.abs(u) > 0.72 || z >= 56)) {
          return shadeBearCoat(x, y, z, v);
        }
        return c;
      });
      mouth.dentition({ point }, false);
    }
  );

  // 4. EAR_L / EAR_R: Independent rounded grizzly bear ears
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 9;
    part(
      `ear_${side}`,
      'head',
      [ex, 55, 38],
      [evenLo(ex - 5), evenLo(52), evenLo(34)],
      [ex + 5, 62, 42],
      ({ point }) => {
        fillEllipsoid(point, ex, 57, 38, 3.0, 3.2, 2.0, (x, y, z) =>
          z >= 39 && Math.abs(x - ex) <= 1 ? PAL.furDark : shadeBearCoat(x, y, z, 0.2)
        );
      }
    );
  }

  // 5. FOUR HEAVY CONTINUOUS LIMBS: leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR}
  // Engineered with thick, overlapping cross-sections (radius >= 5.5-7.5 voxels) all the way
  // through the elbow/knee, forearm/shin, wrist/ankle, and broad plantigrade paw!
  // Zero 1-voxel bottlenecks, zero pedestals, grounded flush at y = 0 on both LOD0 and LOD1.
  const limbs = [
    { id: 'FL', s: -1, parent: 'torso', hipZ: 16, midZ: 16, wristZ: 18, clawDir: 1 },
    { id: 'FR', s: 1, parent: 'torso', hipZ: 16, midZ: 16, wristZ: 18, clawDir: 1 },
    { id: 'BL', s: -1, parent: 'pelvis', hipZ: -24, midZ: -27, wristZ: -24, clawDir: 1 },
    { id: 'BR', s: 1, parent: 'pelvis', hipZ: -24, midZ: -27, wristZ: -24, clawDir: 1 },
  ];

  for (const { id, s, parent, hipZ, midZ, wristZ } of limbs) {
    const hipX = s * 14;
    const midX = s * 15;
    const wristX = s * 15;

    // Upper leg (muscular shoulder/thigh column, radius 7.4 -> 6.6)
    part(
      `leg_${id}_upper`,
      parent,
      [hipX, 42, hipZ],
      [evenLo(hipX - 10), evenLo(20), evenLo(Math.min(hipZ, midZ) - 10)],
      [hipX + 10, 52, Math.max(hipZ, midZ) + 10],
      ({ point, rod }) => {
        rod(
          [
            [hipX, 44, hipZ, 7.6],
            [midX, 34, Math.round((hipZ + midZ) * 0.5), 7.0],
            [midX, 24, midZ, 6.6],
          ],
          shadeLimbFur
        );
        // Deep muscular overlap dome at elbow/knee
        fillEllipsoid(point, midX, 24, midZ, 6.6, 5.2, 6.6, shadeLimbFur);
      }
    );

    // Lower leg (thick forearm/shin column, radius 6.6 -> 6.0, deeply seated into wrist at y = 7..11)
    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [midX, 24, midZ],
      [evenLo(midX - 9), evenLo(6), evenLo(Math.min(midZ, wristZ) - 9)],
      [midX + 9, 30, Math.max(midZ, wristZ) + 9],
      ({ point, rod }) => {
        rod(
          [
            [midX, 25, midZ, 6.6],
            [wristX, 17, Math.round((midZ + wristZ) * 0.5), 6.2],
            [wristX, 9, wristZ, 6.0],
          ],
          shadeLimbFur
        );
        // Thick wrist/ankle collar overlapping into paw socket (radius 6.0 -> ~113 voxels per Y slice)
        fillEllipsoid(point, wristX, 10, wristZ, 6.0, 4.2, 6.0, shadeLimbFur);
      }
    );

    // Broad plantigrade boulder-bear paw (continuous thick wrist cuff y=8..13 -> broad palm y=2..8 -> flat sole y=0..2 + 5 stone claws)
    const pawZLo = evenLo(wristZ - 10);
    const pawZHi = wristZ + 14;
    part(
      `paw_${id}`,
      `leg_${id}_lower`,
      [wristX, 10, wristZ],
      [evenLo(wristX - 10), 0, pawZLo],
      [wristX + 10, 14, pawZHi],
      ({ point, rod }) => {
        // Thick vertical wrist cuff (radius >= 5.8 at every Y slice from y=4..12, eliminating any 1-voxel neck!)
        rod(
          [
            [wristX, 12, wristZ, 5.8],
            [wristX, 8, wristZ + 1, 6.6],
            [wristX, 4, wristZ + 2, 7.4],
          ],
          shadeLimbFur
        );

        // Broad domed metacarpal paw body (y = 2..8)
        fillEllipsoid(point, wristX, 5.2, wristZ + 2.5, 7.6, 4.4, 8.2, shadeLimbFur);

        // Flat callused slate sole sitting flush at y = 0..2 (survives LOD1 step=2 at y = 0)
        for (let z = wristZ - 5; z <= wristZ + 9; z++) {
          for (let x = wristX - 7; x <= wristX + 7; x++) {
            const dx = (x - wristX) / 7.2;
            const dz = (z - (wristZ + 2)) / 7.6;
            if (dx * dx + dz * dz <= 1) {
              point(x, 0, z, PAL.pawPad);
              point(x, 1, z, PAL.pawPad);
              point(x, 2, z, PAL.rockDark);
            }
          }
        }

        // Five heavy curved ivory-stone digging claws protruding forward (+Z)
        const clawOffsets = [-5.2, -2.6, 0, 2.6, 5.2];
        for (const cx of clawOffsets) {
          const zBase = wristZ + (Math.abs(cx) > 3 ? 7.5 : 8.8);
          rod(
            [
              [wristX + cx, 3.0, zBase, 1.5],
              [wristX + cx, 2.4, zBase + 2.6, 1.2],
              [wristX + cx, 1.2, zBase + 4.4, 0.8],
            ],
            (x, y, z) => (z >= zBase + 3.4 ? PAL.clawTip : y >= 2 ? PAL.clawMid : PAL.clawBase)
          );
        }
      }
    );
  }

  const handle = rigHandle.complete();
  if (handle && typeof handle === 'object') {
    handle.interactionSockets = interactionSockets;
    handle.atomicSpec = atomicSpec;
  }
  return handle;
}

export function build(idOrCtx = {}, maybeCtx) {
  return buildVisual(idOrCtx, maybeCtx);
}

export function createInstance() {
  const inst = new IsekaiMonsterEcologyArchetypeBase({
    id: ASSET_ID,
    name: '苔背岩熊',
    nameEn: 'Mossback Boulder Bear',
    lore: '栖息于湿润峡谷与古林断崖的重型岩甲巨熊，宽厚肩峰覆满层叠玄武岩块与青苔，四掌角质厚实如砧，扑击与重踏足以震裂林地溪石。',
    tags: ['monster', 'mh_ecology', 'mossback_bear', 'heavy_quadruped', 'boulder_bear'],
    icon: `icon_${ASSET_ID}`,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_M,
    combatStats: {
      level: 7,
      maxHp: 96,
      ac: 18,
      speed: 7.0,
      abilities: { STR: 20, DEX: 10, CON: 19, INT: 6, WIS: 13, CHA: 7 },
      actions: ['attack_bite', 'attack_claw_l', 'attack_claw_r', 'attack_stomp', 'attack_charge', 'roar'],
      xpReward: 420,
    },
    primaryStratumIndex: 1,
    habitatStrata: ['mossy_ravine_forest', 'boulder_stream_ridge'],
    dietCategory: 'omnivore',
    trophicTier: 4,
    preyIds: ['river_trout', 'wild_boar'],
    predatorIds: [],
    circadianHabit: 'diurnal_crepuscular',
    magicStoneTier: 'B',
    ecologicalWeaknesses: [
      {
        id: 'wk_mossback_fire_dry_moss',
        mechanismType: 'fire_scorch_dorsal_moss',
        triggerTags: ['fire', 'ember', 'torch'],
        requiredToolOrElement: 'fire_brand',
        checkSkill: '自然',
        checkDc: 14,
        damageMultiplier: 1.5,
      },
    ],
  });
  inst.sizeTier = 'large';
  return inst;
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  entryId,
  packId: PACK_ID,
  name: '苔背岩熊',
  nameEn: 'Mossback Boulder Bear',
  category: 'monster',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'large',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['monster', 'mh_ecology', 'mossback_bear', 'heavy_quadruped', 'boulder_bear']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOSSBACK_MOTION_PROFILE,
  availableActions: MOSSBACK_AVAILABLE_ACTIONS,
  interactionSockets,
  atomicSpec,
  createInstance,
  build(idOrCtx = {}, maybeCtx) {
    return ASSET_ENTRY.buildVisual(idOrCtx, maybeCtx);
  },
  buildVisual(idOrCtx = {}, maybeCtx) {
    const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
    const handle = buildVisual(idOrCtx, maybeCtx);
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
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
