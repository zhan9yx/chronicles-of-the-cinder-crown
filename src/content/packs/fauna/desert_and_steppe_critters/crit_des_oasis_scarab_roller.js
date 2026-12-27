/**
 * @file src/content/packs/fauna/desert_and_steppe_critters/crit_des_oasis_scarab_roller.js
 * Desert ambient critter: Oasis Scarab Roller (`crit_des_oasis_scarab_roller`).
 * Biome target: `amber_canyon_badlands` (also linked to `red_mesa`).
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Iridescent royal turquoise-emerald metallic-glaze carapace (`glaze`) paired with sculpted
 *   burnished gold (`brass`) pronotum sun-crest, collar filigree, and rim trim.
 * - Paired deeply fluted vaulted elytra (`elytra_l`, `elytra_r`) featuring raised turquoise-aqua
 *   ridges, emerald-teal valleys, gold suture seams, and wrapped lateral margin skirts.
 * - Articulated `head` bearing a signature desert-scarab 6-toothed scalloped shovel clypeus crest,
 *   curved dorsal frontal horn, lamellate clubbed antennae, and glossy obsidian-amber eyes (`eye_cornea`).
 * - 6 sturdy fossorial jointed legs (`leg_fl`, `leg_fr`, `leg_ml`, `leg_mr`, `leg_bl`, `leg_br`)
 *   with broadened serrated front digging tibiae and 2-vox-thick grounded bronze tarsal claws at y = 0..1.
 * - 11 bones (10 solid + `root`), 12 drawCalls (<= 12), zero `matte_voxel` vertices.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'crit_des_oasis_scarab_roller';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_desert_and_steppe_critters';
export const BIOME_ID = 'amber_canyon_badlands';
export const VOXEL_SIZE = 0.0055;
export const VOXEL_SIZE_M = VOXEL_SIZE;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PAL = Object.freeze({
  tealDeep: 0x0b3a47,
  tealDark: 0x0f5663,
  turqMid: 0x188c91,
  turqBright: 0x2abcb5,
  aquaSheen: 0x6ce8dc,
  emeraldMid: 0x187d68,
  emeraldHighlight: 0x3dc496,
  goldDeep: 0x7d5717,
  goldMid: 0xc28f27,
  goldBright: 0xe6b842,
  goldHighlight: 0xf7da77,
  bronzeUnder: 0x241d15,
  bronzeMid: 0x453521,
  bronzeTip: 0x856632,
  eyeDark: 0x121010,
  eyeAmber: 0xebb034,
  eyeGlint: 0xfff8dc,
});

function hash3(x, y, z) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function shadeTurquoise(x, y, z, ny, nx) {
  const sheen = ny * 0.65 + Math.abs(nx) * 0.2 + Math.sin(z * 0.34 - x * 0.25) * 0.18;
  if (sheen > 0.72) return PAL.aquaSheen;
  if (sheen > 0.54) return PAL.turqBright;
  if (sheen > 0.34) return PAL.turqMid;
  if (sheen > 0.16) return PAL.emeraldMid;
  if (ny < -0.35) return PAL.bronzeUnder;
  return hash3(x, y, z) > 0.55 ? PAL.tealDark : PAL.tealDeep;
}

function makeSemanticPart(kernel, defaultMat) {
  kernel.bone('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, drawFn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const anchor = pivot.map((v, i) => v - lo[i]);
    kernel.bone(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;
      const point = (x, y, z, color, mat = defaultMat) => {
        if (color == null) return;
        const ix = Math.round(x) - ox;
        const iy = Math.round(y) - oy;
        const iz = Math.round(z) - oz;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= g.dimX || iy >= g.dimY || iz >= g.dimZ) return;
        const c = typeof color === 'function' ? color(Math.round(x), Math.round(y), Math.round(z)) : color;
        if (c == null) return;
        g.set(ix, iy, iz, c, mat);
      };
      const ellipsoid = (cx, cy, cz, rx, ry, rz, shadeFn, mat = defaultMat) => {
        for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
          for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
            for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
              const nx = (x - cx) / Math.max(0.5, rx);
              const ny = (y - cy) / Math.max(0.5, ry);
              const nz = (z - cz) / Math.max(0.5, rz);
              if (nx * nx + ny * ny + nz * nz > 1.0) continue;
              const res = typeof shadeFn === 'function' ? shadeFn(x, y, z, nx, ny, nz) : shadeFn;
              if (res == null) continue;
              if (typeof res === 'object' && 'color' in res) {
                point(x, y, z, res.color, res.mat || mat);
              } else {
                point(x, y, z, res, mat);
              }
            }
          }
        }
      };
      const rod = (nodes, shadeFn, mat = defaultMat) => {
        for (let i = 0; i < nodes.length - 1; i++) {
          const [x0, y0, z0, r0] = nodes[i];
          const [x1, y1, z1, r1] = nodes[i + 1];
          const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const px = x0 + (x1 - x0) * t;
            const py = y0 + (y1 - y0) * t;
            const pz = z0 + (z1 - z0) * t;
            const r = r0 + (r1 - r0) * t;
            const ir = Math.ceil(r);
            for (let dz = -ir; dz <= ir; dz++) {
              for (let dy = -ir; dy <= ir; dy++) {
                for (let dx = -ir; dx <= ir; dx++) {
                  if (dx * dx + dy * dy + dz * dz <= r * r + 0.15) {
                    const wx = Math.round(px + dx);
                    const wy = Math.round(py + dy);
                    const wz = Math.round(pz + dz);
                    const col = typeof shadeFn === 'function' ? shadeFn(wx, wy, wz, t) : shadeFn;
                    point(wx, wy, wz, col, mat);
                  }
                }
              }
            }
          }
        }
      };
      drawFn({ point, ellipsoid, rod, grid: g });
    });
  };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: 0.45,
  nightGlow: 0.20,
  moodTint: 'solar_gold',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([-0.02755, -0.0055, 0.01095]), max: Object.freeze([-0.01655, 0.0055, 0.02195]) }),
    center: Object.freeze([-0.02205, 0.0, 0.01645]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Compound',
    irisHex: '#ebb034',
    eyelidHex: '#0b3a47',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([0.02195, -0.0055, 0.01095]), max: Object.freeze([0.03295, 0.0055, 0.02195]) }),
    center: Object.freeze([0.02745, 0.0, 0.01645]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Compound',
    irisHex: '#ebb034',
    eyelidHex: '#0b3a47',
    nocturnal: false,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'arachnid_insect',
  archetype: 'arachnid_multileg',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'oasis_scarab_roller',
  speciesClade: 'arachnid_insect',
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#0b3a47', eyelidHex: '#188c91' },
    mouth: { bone: 'head', lipHex: '#c28f27', backingHex: '#241d15' },
    overlays: { eyeGlow01: 0.15, eyeGlowHex: '#ebb034' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'perch',
  strideHz: 2.8,
  breathHz: 0.9,
  breath: 0.012,
  sway: 0.03,
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function buildFlutedElytron(side, point) {
  const s = side === 'l' ? -1 : 1;
  // Sculpted broad rounded desert scarab wing case with deep fluted turquoise/gold longitudinal ribs
  for (let z = -17; z <= 3; z++) {
    const t = (z + 17) / 20;
    const width = Math.max(2.2, Math.sin(Math.pow(t, 0.68) * Math.PI * 0.96) * 8.6 + 1.0);
    const domeTop = 10.6 + Math.sin(t * Math.PI * 0.85) * 4.9;
    for (let ax = 0; ax <= Math.ceil(width); ax++) {
      const u = ax / Math.max(1, width);
      const h = Math.sqrt(Math.max(0, 1 - u * u * 0.94));
      // Physical raised/recessed fluting across the metallic-glaze elytron shell
      const isSuture = ax === 0;
      const isOuterRim = u > 0.85;
      // Sleek carved jewelry fluting: 2-voxel raised turquoise-aqua ribs + 1-voxel recessed teal grooves
      const isGroove = !isSuture && !isOuterRim && (ax % 3 === 0);
      const fluteLift = isGroove ? -0.35 : (isSuture ? 0.3 : 0.45);
      const yTop = Math.round(7.4 + (domeTop - 7.4) * h + fluteLift);
      const x = s * ax;

      let colTop;
      if (isSuture) {
        colTop = t > 0.14 && t < 0.88 ? PAL.goldBright : PAL.goldMid;
      } else if (isOuterRim) {
        colTop = PAL.goldMid;
      } else if (isGroove) {
        colTop = t > 0.38 && t < 0.82 ? PAL.emeraldMid : PAL.tealDeep;
      } else {
        colTop = ax <= 2 ? PAL.aquaSheen : shadeTurquoise(x, yTop, z, h, u);
        if (t > 0.86) colTop = PAL.goldBright;
      }
      point(x, yTop, z, colTop, 'glaze');
      point(x, yTop - 1, z, isOuterRim ? PAL.goldDeep : isGroove ? PAL.tealDeep : PAL.tealDark, 'glaze');

      if (isOuterRim) {
        const yBot = Math.round(6.3 + (1 - t) * 1.1);
        for (let y = yBot; y <= yTop; y++) {
          point(x, y, z, y === yBot ? PAL.bronzeUnder : PAL.goldDeep, 'glaze');
        }
      }
    }
  }
}

function buildScarabLeg(s, zRoot, zFoot, reachX, isFossorialFront, point, rod) {
  const coxaX = s * 5.2;
  const kneeX = s * (reachX - 2.8);
  const kneeY = isFossorialFront ? 7.6 : 8.2;
  const kneeZ = (zRoot + zFoot) * 0.5;
  const footX = s * reachX;

  rod([
    [coxaX, 5.2, zRoot, 1.4],
    [kneeX, kneeY, kneeZ, isFossorialFront ? 1.45 : 1.15],
    [footX, 1.6, zFoot, isFossorialFront ? 1.15 : 0.95],
  ], (x, y) => {
    if (y >= 6.5) return isFossorialFront ? PAL.emeraldMid : PAL.tealDark;
    if (y <= 2.4) return PAL.bronzeTip;
    return PAL.bronzeMid;
  }, 'glaze');

  // Signature broadened serrated fossorial digging teeth on front beetle tibiae!
  if (isFossorialFront) {
    for (let i = 1; i <= 3; i++) {
      const f = i / 4;
      const sx = kneeX + (footX - kneeX) * f + s * 1.7;
      const sy = kneeY + (1.6 - kneeY) * f + 0.3;
      const sz = kneeZ + (zFoot - kneeZ) * f + 0.8;
      point(sx, sy, sz, PAL.goldMid, 'glaze');
      point(sx - s * 0.9, sy, sz, PAL.goldDeep, 'glaze');
    }
  } else {
    // Tibial spur on middle/hind roller legs
    const spurX = Math.round((kneeX + footX) * 0.5 + s * 1.3);
    const spurY = Math.round((kneeY + 1.6) * 0.5);
    const spurZ = Math.round((kneeZ + zFoot) * 0.5);
    point(spurX, spurY, spurZ, PAL.goldMid, 'glaze');
    point(spurX - s, spurY, spurZ, PAL.bronzeMid, 'glaze');
  }

  // 2-vox-thick grounded bronze-gold tarsal claw at y = 0..1 so LOD1 keeps minY === 0.0000
  const fx = Math.round(footX);
  const fz = Math.round(zFoot);
  point(fx, 0, fz, PAL.bronzeTip, 'glaze');
  point(fx, 1, fz, PAL.bronzeMid, 'glaze');
  point(fx + s, 0, fz, PAL.bronzeUnder, 'glaze');
  point(fx + s, 1, fz, PAL.bronzeTip, 'glaze');
  point(fx + s, 0, fz + (zFoot >= 0 ? 1 : -1), PAL.goldDeep, 'glaze');
}

export function buildVisual(ctx = {}) {
  const kernel = rig(ASSET_ID, VOXEL_SIZE, 'arachnid', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    ...(ctx.motionFit ? { motionFit: ctx.motionFit } : {}),
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  const part = makeSemanticPart(kernel, 'glaze');

  // 1. THORAX (turquoise-emerald glazed pronotum dome + sculpted burnished gold crest/collar in `brass`)
  part('thorax', 'root', [0, 8, 0], [-10, 3, -15], [10, 18, 12], ({ ellipsoid, point }) => {
    // Broad arched scarab pronotum shield
    ellipsoid(0, 9.6, 5.8, 7.6, 4.9, 5.6, (x, y, z, nx, ny) => {
      if (Math.abs(x) >= 6.8 && ny >= -0.15 && ny <= 0.32) {
        return { color: PAL.goldBright, mat: 'brass' };
      }
      if (ny > 0.72 && Math.abs(x) <= 1.2) {
        // Raised central gold solar-crest keel running along pronotum crown
        return { color: z >= 5 ? PAL.goldHighlight : PAL.goldBright, mat: 'brass' };
      }
      if (ny > 0.42 && Math.abs(Math.abs(x) - 4.0) < 0.85 && z >= 3 && z <= 8) {
        return { color: PAL.goldMid, mat: 'brass' };
      }
      return shadeTurquoise(x, y, z, ny, nx);
    }, 'glaze');

    // Armored dark-bronze ventral sternites under elytra
    ellipsoid(0, 6.2, -5.0, 6.6, 2.7, 9.4, (x, y, z, nx, ny) => (
      ny < -0.15 ? PAL.bronzeUnder : shadeTurquoise(x, y, z, ny * 0.4, nx)
    ), 'glaze');

    // Ornate burnished-gold scutellum triangle tucked between pronotum & elytra
    for (let z = 0; z <= 3; z++) {
      const half = Math.max(0, Math.round((z + 0.5) * 0.65));
      for (let x = -half; x <= half; x++) {
        point(x, 14, z, z === 3 ? PAL.goldHighlight : PAL.goldBright, 'brass');
        point(x, 13, z, PAL.goldMid, 'brass');
      }
    }
    // Burnished gold anterior pronotum rim collar
    for (let x = -6; x <= 6; x++) {
      const yArc = Math.round(12.2 - (x * x) * 0.08);
      point(x, yArc, 10, Math.abs(x) % 2 === 0 ? PAL.goldHighlight : PAL.goldBright, 'brass');
    }
  });

  // 2-3. ELYTRA_L & ELYTRA_R (paired deeply fluted iridescent turquoise metallic-glaze wing cases)
  part('elytra_l', 'thorax', [-1, 13, 2], [-10, 5, -18], [1, 17, 5], ({ point }) => {
    buildFlutedElytron('l', point);
  });
  part('elytra_r', 'thorax', [1, 13, 2], [-1, 5, -18], [10, 17, 5], ({ point }) => {
    buildFlutedElytron('r', point);
  });

  // 4. HEAD (broad scalloped 6-toothed shovel clypeus crest, curved frontal horn, clubbed antennae & amber eyes)
  part('head', 'thorax', [0, 8, 9], [-9, 3, 7], [9, 20, 22], ({ ellipsoid, rod, point }) => {
    ellipsoid(0, 7.8, 11.4, 4.8, 3.0, 3.6, (x, y, z, nx, ny) => {
      if (ny > 0.65 && Math.abs(x) <= 1.2) return PAL.goldBright;
      return shadeTurquoise(x, y, z, ny, nx);
    }, 'glaze');

    // Signature flared 6-toothed scalloped Egyptian scarab shovel clypeus plate
    for (let z = 13; z <= 18; z++) {
      const t = (z - 13) / 5;
      const hw = 4.6 + t * 1.4 - (t > 0.72 ? (t - 0.72) * 3.0 : 0);
      for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x++) {
        const yDish = Math.round(7.1 + t * 0.6 + (Math.abs(x) / Math.max(1, hw)) * 0.8);
        const col = z >= 17 || Math.abs(x) >= hw - 0.8 ? PAL.goldBright : (z >= 15 ? PAL.turqBright : PAL.turqMid);
        point(x, yDish, z, col, 'glaze');
        point(x, yDish - 1, z, PAL.tealDeep, 'glaze');
      }
    }
    // 6 distinct flared golden clypeal teeth along the shovel front edge
    const teethX = [-4.6, -2.8, -1.0, 1.0, 2.8, 4.6];
    for (const tx of teethX) {
      const zTooth = Math.abs(tx) < 2 ? 19.6 : Math.abs(tx) < 3.5 ? 19.0 : 18.0;
      point(tx, 7.8, zTooth, PAL.goldHighlight, 'glaze');
      point(tx, 7.2, zTooth - 0.6, PAL.goldMid, 'glaze');
    }

    // Swept-back curved sacred scarab frontal horn crest arching gracefully toward pronotum
    rod([
      [0, 9.2, 12.6, 1.65],
      [0, 11.4, 14.0, 1.25],
      [0, 13.8, 13.8, 0.95],
      [0, 15.6, 12.0, 0.72],
    ], (_x, y) => (y >= 14.2 ? PAL.goldHighlight : y >= 11.8 ? PAL.goldBright : PAL.emeraldHighlight), 'glaze');

    // Raised clubbed lamellate golden antennae clearly framing the scalloped shovel clypeus
    for (const s of [-1, 1]) {
      rod([
        [s * 4.2, 8.8, 12.6, 0.65],
        [s * 6.8, 9.8, 14.8, 0.6],
        [s * 8.0, 10.6, 16.4, 0.95],
      ], (_x, _y, z) => (z >= 15.0 ? PAL.goldHighlight : z >= 13.8 ? PAL.goldBright : PAL.bronzeTip), 'glaze');

      for (let y = 7; y <= 8; y++) {
        for (let z = 11; z <= 12; z++) {
          const isGlint = y === 8 && z === 12;
          const col = isGlint ? PAL.eyeGlint : y === 7 && z === 11 ? PAL.eyeDark : PAL.eyeAmber;
          point(s * 4, y, z, col, 'eye_cornea');
          point(s * 5, y, z, isGlint ? PAL.eyeGlint : PAL.eyeAmber, 'eye_cornea');
        }
      }
    }
  });

  // 5-10. Six fossorial jointed scarab legs strictly grounded at y = 0..1 (1 mat per leg -> total 12 DCs exact!)
  part('leg_fl', 'thorax', [-5, 6, 6], [-17, 0, 2], [-3, 10, 16], ({ point, rod }) => {
    buildScarabLeg(-1, 6, 12.0, 13.4, true, point, rod);
  });
  part('leg_fr', 'thorax', [5, 6, 6], [3, 0, 2], [17, 10, 16], ({ point, rod }) => {
    buildScarabLeg(1, 6, 12.0, 13.4, true, point, rod);
  });
  part('leg_ml', 'thorax', [-5, 6, 0], [-18, 0, -5], [-3, 10, 5], ({ point, rod }) => {
    buildScarabLeg(-1, 0, 0.2, 15.0, false, point, rod);
  });
  part('leg_mr', 'thorax', [5, 6, 0], [3, 0, -5], [18, 10, 5], ({ point, rod }) => {
    buildScarabLeg(1, 0, 0.2, 15.0, false, point, rod);
  });
  part('leg_bl', 'thorax', [-5, 6, -6], [-17, 0, -17], [-3, 10, -2], ({ point, rod }) => {
    buildScarabLeg(-1, -6, -13.0, 14.2, false, point, rod);
  });
  part('leg_br', 'thorax', [5, 6, -6], [3, 0, -17], [17, 10, -2], ({ point, rod }) => {
    buildScarabLeg(1, -6, -13.0, 14.2, false, point, rod);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isMove = act === 'walk' || act === 'run' || act === 'scuttle';
    const isFlare = act === 'attack' || act === 'special';
    const freq = act === 'run' ? 11.2 : isMove ? 6.6 : 1.7;

    const head = handle.joints.head;
    if (head) {
      head.rotation.x = isFlare ? -0.34 + 0.14 * Math.sin(t * 7.2) : 0.055 * Math.sin(t * 2.0);
      head.rotation.y = isMove ? 0.06 * Math.sin(t * freq) : 0.04 * Math.cos(t * 1.4);
    }
    const eL = handle.joints.elytra_l;
    const eR = handle.joints.elytra_r;
    const flareAmt = isFlare ? 0.36 + 0.08 * Math.sin(t * 9.0) : 0.025 + 0.018 * Math.sin(t * 1.8);
    if (eL) {
      eL.rotation.z = -flareAmt;
      eL.rotation.y = isFlare ? -0.18 : 0;
    }
    if (eR) {
      eR.rotation.z = flareAmt;
      eR.rotation.y = isFlare ? 0.18 : 0;
    }
    // Alternating insect tripod gait across all 6 legs
    const tripodA = ['leg_fl', 'leg_mr', 'leg_bl'];
    const tripodB = ['leg_fr', 'leg_ml', 'leg_br'];
    for (const k of tripodA) {
      const j = handle.joints[k];
      if (j) j.rotation.y = isMove ? 0.24 * Math.sin(t * freq) : 0.02 * Math.sin(t * 1.5);
    }
    for (const k of tripodB) {
      const j = handle.joints[k];
      if (j) j.rotation.y = isMove ? -0.24 * Math.sin(t * freq) : -0.02 * Math.sin(t * 1.5);
    }
    return res;
  };
  handle.availableActions = AVAILABLE_ACTIONS;
  handle.groundOffsetY = 0;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  const handle = buildVisual(ctx);
  const buffers = [];
  const boneNames = [];
  function collect(node, ox = 0, oy = 0, oz = 0) {
    const px = ox + (node.position?.x ?? node.pivotLocal?.x ?? 0);
    const py = oy + (node.position?.y ?? node.pivotLocal?.y ?? 0);
    const pz = oz + (node.position?.z ?? node.pivotLocal?.z ?? 0);
    if (node.name) boneNames.push(node.name);
    for (const buf of node.buffers || []) {
      const positions = new Float32Array(buf.positions.length);
      for (let i = 0; i < buf.positions.length; i += 3) {
        positions[i] = buf.positions[i] + px;
        positions[i + 1] = buf.positions[i + 1] + py;
        positions[i + 2] = buf.positions[i + 2] + pz;
      }
      buffers.push({
        ...buf,
        boneName: node.name,
        positions,
        normals: new Float32Array(buf.normals),
        colors: new Float32Array(buf.colors),
        indices: buf.indices instanceof Uint32Array ? new Uint32Array(buf.indices) : new Uint16Array(buf.indices),
      });
    }
    for (const child of node.children || []) collect(child, px, py, pz);
  }
  collect(handle.object3D);
  return {
    assetId: ASSET_ID,
    buffers,
    bounds: handle.bounds,
    stats: handle.stats,
    joints: handle.joints,
    boneNames,
  };
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.0908, y: 0.0, z: -0.1045 }),
  max: Object.freeze({ x: 0.0908, y: 0.0935, z: 0.1045 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '绿洲翠金甲虫',
    nameEn: 'Oasis Scarab Roller',
    lore: '活动于沙漠绿洲与赤峡泉畔的釉彩甲虫，松石绿沟槽鞘翅镶着暗金棱纹，前足锯齿宽厚，擅长翻滚沙球。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'tiny_critter', 'desert', 'scarab', 'beetle', 'amber_canyon_badlands', 'ambient_critter']),
    sizeTier: 'tiny_critter',
    bodySizeM: 0.21,
    rigCategory: 'arachnid',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'detritivore',
    enforcePlainNaming: true,
    buildRigFn: () => buildVisual(),
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  i18nKey: `pack.desert_steppe.fauna.${ASSET_ID}.name`,
  i18nLoreKey: `pack.desert_steppe.fauna.${ASSET_ID}.lore`,
  name: '绿洲翠金甲虫',
  nameEn: 'Oasis Scarab Roller',
  lore: '活动于沙漠绿洲与赤峡泉畔的釉彩甲虫，松石绿沟槽鞘翅镶着暗金棱纹，前足锯齿宽厚，擅长翻滚沙球。',
  category: 'fauna',
  subCategory: 'ambient_desert_insect',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'tiny_critter', 'desert', 'scarab', 'beetle', 'amber_canyon_badlands', 'ambient_critter']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS,
  buildVisual,
  build,
  buildAtomicBuffers,
  createInstance,
});

export default ASSET_ENTRY;
