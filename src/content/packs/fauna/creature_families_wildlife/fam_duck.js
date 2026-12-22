/**
 * @file src/content/packs/fauna/creature_families_wildlife/fam_duck.js
 * Session 4 P3+P4 Wildlife Creature Family - duck (池畔家鸭, 2 looks: base / broad_bill).
 * Articulated V3 avian rig (19 bones, 4-fold articulated wings with iridescent speculum patch,
 * boat-shaped body, integral sculpted duck bill, and exact y = 0 webbed feet across LOD0 and LOD1).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-16C: parallel-transport tube helper via AnatomyLoft
function __w16cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.24,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}


// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4e3f32",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e8b638",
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
        -0.046,
        0.0345,
        0.0345
      ],
      "max": [
        -0.023,
        0.0575,
        0.0575
      ]
    },
    "center": [
      -0.0345,
      0.046,
      0.046
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0115,
    "pupilShape": "Round",
    "irisHex": "#e8b638",
    "eyelidHex": "#4e3f32",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0345,
        0.0345,
        0.0345
      ],
      "max": [
        0.0575,
        0.0575,
        0.0575
      ]
    },
    "center": [
      0.046,
      0.046,
      0.046
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0115,
    "pupilShape": "Round",
    "irisHex": "#e8b638",
    "eyelidHex": "#4e3f32",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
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


const motionProfile = Object.freeze({
  archetype: 'avian_winged',
  strideHz: 1.95,
  wingAsymmetry: 0.08,
  glideRatio: 0.2,
  idle: 'preen',
  breath: 0.003,
  curiosity: 0.2,
  tailLag: 0.35,
});

const availableActions = Object.freeze([
  'backstep',
  'graze',
  'idle',
  'sleep',
  'swim',
  'walk',
]);

function featherHash(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) & 255;
}

const PAL = Object.freeze({
  headGreen: 0x1e6b4a,
  headGreenHi: 0x2a8860,
  headGreenDeep: 0x134a33,
  neckRing: 0xf4f2ec,
  chestBrown: 0x7c3d24,
  chestDark: 0x5c2b18,
  bodyLight: 0xddd8ce,
  bodyMid: 0xc5bfb3,
  bodyBack: 0x6e665c,
  bodyBackDark: 0x514a42,
  rumpBlack: 0x262426,
  tailWhite: 0xece8df,
  tailCurl: 0x1d2422,
  wingCovert: 0x8a8175,
  wingCovertHi: 0xa69d90,
  speculumBlue: 0x2a4da8,
  speculumViolet: 0x45389a,
  speculumBar: 0xf4f2ed,
  speculumEdge: 0x1d1c20,
  primaryDark: 0x3b3530,
  billOrange: 0xe89c24,
  billBright: 0xf5b438,
  billEdge: 0xc97b14,
  billNail: 0x3a2e22,
  footOrange: 0xe37c1c,
  footWeb: 0xd46a14,
  footToe: 0xeb8d28,
  eyeDark: 0x161416,
  eyeRim: 0xe8e4d8,
});

function buildBodyProfile(isBroad) {
  const cheek = isBroad ? 1.1 : 0;
  return axialProfile([
    [-16, 14.2, 3.6, 3.0],
    [-12, 13.8, 6.4, 5.2],
    [-6, 13.4, 8.2, 6.2],
    [0, 13.6, 8.6, 6.6],
    [6, 14.6, 7.8, 6.4],
    [10, 16.8, 5.6 + cheek * 0.4, 5.4],
    [13, 20.6, 4.0 + cheek * 0.6, 4.4],
    [15, 25.0, 3.8 + cheek * 0.8, 4.2],
    [17, 28.4, 4.4 + cheek, 4.4],
    [20, 28.6, 3.8 + cheek * 0.7, 3.6],
    [22, 27.6, 2.4 + cheek * 0.4, 2.2],
  ]);
}

function buildTailProfile() {
  return axialProfile([
    [-24, 18.8, 1.2, 0.9],
    [-21, 17.6, 2.8, 1.8],
    [-17, 16.0, 4.2, 2.8],
    [-13, 14.6, 4.6, 3.2],
    [-8, 14.0, 4.4, 3.2],
  ]);
}

function sculptFourFoldWing(part, side) {
  const s = side < 0 ? 'L' : 'R';
  const sign = side < 0 ? -1 : 1;
  const xMin = side < 0 ? -14 : 4;
  const xMax = side < 0 ? -4 : 14;

  // 1. wing_*_shoulder (parent: torso) - deep overlap into torso flanks.
  part(
    `wing_${s}_shoulder`,
    'torso',
    [sign * 8, 16, 4],
    [xMin, 11, -3],
    [xMax, 21, 9],
    ({ rod, point }) => {
      __w16cSweep(point, [
        [sign * 5, 16, 4, 2.6],
        [sign * 8, 16, 4, 2.4],
        [sign * 9, 16, 0, 2.2],
      ], PAL.wingCovert);

      for (let z = 0; z <= 7; z++) {
        for (let y = 13; y <= 19; y++) {
          const xOuter = sign * (8 + (z < 5 ? 1 : 0));
          const h = featherHash(xOuter, y, z);
          point(xOuter, y, z, y > 17 ? PAL.bodyBack : h < 110 ? PAL.wingCovert : PAL.wingCovertHi);
        }
      }
    }
  );

  // 2. wing_*_inner (parent: wing_*_shoulder) - layered covert feathers.
  part(
    `wing_${s}_inner`,
    `wing_${s}_shoulder`,
    [sign * 9, 16, 0],
    [xMin, 11, -9],
    [xMax, 21, 5],
    ({ rod, point }) => {
      // 4-voxel socket plug forward into shoulder.
      __w16cSweep(point, [
        [sign * 8, 16, 4, 2.1],
        [sign * 9, 16, 0, 2.1],
        [sign * 9, 15, -6, 2.0],
      ], PAL.wingCovert);

      for (let z = -6; z <= 1; z++) {
        for (let y = 12; y <= 19; y++) {
          const xOuter = sign * 10;
          const stripe = (y + z) % 3 === 0;
          point(xOuter, y, z, y > 17 ? PAL.bodyBackDark : stripe ? PAL.wingCovertHi : PAL.wingCovert);
        }
      }
    }
  );

  // 3. wing_*_wrist (parent: wing_*_inner) - iridescent blue-violet speculum patch with white/black bars.
  part(
    `wing_${s}_wrist`,
    `wing_${s}_inner`,
    [sign * 9, 15, -6],
    [xMin, 10, -14],
    [xMax, 20, -1],
    ({ rod, point }) => {
      // 4-voxel socket plug forward into inner wing.
      __w16cSweep(point, [
        [sign * 9, 15, -2, 2.0],
        [sign * 9, 15, -6, 1.9],
        [sign * 8, 15, -12, 1.7],
      ], PAL.wingCovert);

      for (let z = -12; z <= -5; z++) {
        for (let y = 12; y <= 18; y++) {
          const xOuter = sign * (z < -10 ? 9 : 10);
          let col = PAL.wingCovert;
          if (z >= -10 && z <= -6 && y >= 13 && y <= 16) {
            if (y === 16 || y === 13) col = PAL.speculumBar;
            else if (z === -10 || z === -6) col = PAL.speculumEdge;
            else col = ((y + z) & 1) === 0 ? PAL.speculumBlue : PAL.speculumViolet;
          } else if (y > 16) {
            col = PAL.bodyBack;
          }
          point(xOuter, y, z, col);
        }
      }
    }
  );

  // 4. wing_*_tip (parent: wing_*_wrist) - tapered dark primary flight feathers.
  part(
    `wing_${s}_tip`,
    `wing_${s}_wrist`,
    [sign * 8, 15, -12],
    [xMin, 11, -20],
    [xMax, 19, -7],
    ({ rod, point }) => {
      // 4-voxel socket plug forward into wrist.
      __w16cSweep(point, [
        [sign * 9, 15, -8, 1.8],
        [sign * 8, 15, -12, 1.7],
        [sign * 6, 16, -18, 1.2],
      ], PAL.primaryDark);

      for (let z = -19; z <= -12; z++) {
        const t = (z + 19) / 7;
        const xTip = Math.round(sign * (6 + t * 2.5));
        const yMid = Math.round(16 - t * 0.8);
        point(xTip, yMid, z, PAL.primaryDark);
        point(xTip, yMid + 1, z, PAL.bodyBackDark);
        if (t > 0.3) point(xTip, yMid - 1, z, PAL.speculumEdge);
      }
    }
  );
}

function sculptWebbedLeg(part, side) {
  const s = side < 0 ? 'L' : 'R';
  const sign = side < 0 ? -1 : 1;
  const xLeg = sign * 4;
  const zLeg = -2;
  const xMin = side < 0 ? -9 : 0;
  const xMax = side < 0 ? 0 : 9;

  // Leg (tarsus + feathered upper thigh) overlapping deep into pelvis.
  part(
    `leg_${s}`,
    'pelvis',
    [xLeg, 10, zLeg],
    [xMin, 1, zLeg - 4],
    [xMax, 15, zLeg + 4],
    ({ rod, point }) => {
      // Feathered upper thigh plug inside pelvis.
      __w16cSweep(point, [
        [xLeg - sign * 1, 13, zLeg, 2.3],
        [xLeg, 10, zLeg, 2.0],
      ], PAL.bodyLight);

      // Slender orange duck tarsus down to ankle.
      __w16cSweep(point, [
        [xLeg, 10, zLeg, 1.6],
        [xLeg, 6, zLeg, 1.4],
        [xLeg, 2, zLeg, 1.4],
      ], PAL.footOrange);

      // Subtle darker scale line down front of tarsus.
      for (let y = 3; y <= 9; y++) {
        point(xLeg, y, zLeg + 1, PAL.footToe);
      }
    }
  );

  // Fan-shaped orange webbed foot strictly grounded at y = 0 and y = 1 (LOD0 & LOD1).
  part(
    `foot_${s}`,
    `leg_${s}`,
    [xLeg, 2, zLeg],
    [xMin, 0, zLeg - 4],
    [xMax, 6, zLeg + 7],
    ({ rod, point }) => {
      // Deep 4-voxel plug up into leg.
      __w16cSweep(point, [
        [xLeg, 5, zLeg, 1.5],
        [xLeg, 2, zLeg, 1.5],
        [xLeg, 1, zLeg, 1.4],
      ], PAL.footOrange);

      // Fan-shaped webbed foot pad (3 spreading toes + taut webbing membrane) strictly on y = 0 & y = 1.
      for (let dz = -2; dz <= 5; dz++) {
        if (dz < 0) {
          // Small rear heel / hallux toe.
          point(xLeg, 0, zLeg + dz, PAL.footOrange);
          point(xLeg, 1, zLeg + dz, PAL.footOrange);
          continue;
        }
        const spread = Math.round((dz / 5) * 3.0);
        for (let dx = -spread; dx <= spread; dx++) {
          // 3 distinct toes (center + outer diagonals) with slightly recessed webbing between them.
          const isToe = dx === 0 || Math.abs(dx) === spread;
          // Scalloped front webbing edge at dz = 5.
          if (dz === 5 && !isToe) continue;
          const col = isToe ? PAL.footToe : PAL.footWeb;
          point(xLeg + dx, 0, zLeg + dz, col);
          if (isToe || dz <= 3) {
            point(xLeg + dx, 1, zLeg + dz, col);
          }
        }
      }
    }
  );
}

function _w7b_orig_buildVisual(ctx = {}) {
  const look = ctx.look || {};
  const isBroad = look.form === 'broad_bill';
  const distant = (ctx.lodLevel ?? 0) >= 1;

  const vs = 0.0115;
  const bodyProfile = buildBodyProfile(isBroad);
  const tailProfile = buildTailProfile();

  function bodyShade(x, y, z, v, u) {
    const h = featherHash(x, y, z);
    // Iridescent emerald-green head and upper neck.
    if (z >= 14 && y >= 21) {
      if (distant) return PAL.headGreen;
      if (v > 0.35 && h > 130) return PAL.headGreenHi;
      if (v < -0.3 || h < 65) return PAL.headGreenDeep;
      return PAL.headGreen;
    }
    // Crisp snow-white mallard neck ring at base of green neck.
    if (z >= 11 && z <= 14 && y >= 18 && y <= 21) {
      return PAL.neckRing;
    }
    // Rich chestnut-brown breast.
    if (z >= 5 && z <= 13 && y < 19) {
      return h < 90 || v < -0.35 ? PAL.chestDark : PAL.chestBrown;
    }
    // Dark rump feathers near tail base.
    if (z <= -11 && v > -0.1) {
      return h < 85 ? PAL.rumpBlack : PAL.bodyBackDark;
    }
    // Layered grey-brown dorsal back and pale cream-grey boat flanks/belly.
    if (v > 0.38 && Math.abs(u) < 0.72) {
      return h < 95 ? PAL.bodyBackDark : PAL.bodyBack;
    }
    if (distant) return PAL.bodyLight;
    return h < 85 || v < -0.45 ? PAL.bodyMid : PAL.bodyLight;
  }

  function sleeveShade(x, y, z, v) {
    if (y >= 21) return PAL.headGreen;
    return v > 0.3 ? PAL.bodyBack : PAL.bodyMid;
  }

  function tailShade(x, y, z, v) {
    if (v > 0.45 && z > -21) return PAL.rumpBlack;
    return v < -0.15 ? PAL.tailWhite : PAL.bodyBackDark;
  }

  const r = rig('c4_wildlife_duck', vs, 'avian', ctx, {
    lodStep: 2,
    limits: {
      head: { bend: 0.3 },
      neck: { bend: 0.28 },
      torso: { bend: 0.18 },
      tail_0: { bend: 0.32 },
    },
    motionProfile,
    availableActions,
  });

  const part = sculptor(r);

  // 1. Pelvis (rear boat hull, main root-attached axial bone).
  part('pelvis', 'root', [0, 13, -7], [-10, 6, -17], [10, 22, 1], ({ loft }) => {
    loft(bodyProfile, -15, -1, bodyShade);
  });

  // 2. Torso (plump chestnut breast & back) with socket plug extending back into pelvis.
  const torsoPlug = loftSocketPlug(bodyProfile, -1, -1, 0.2);
  part('torso', 'pelvis', [0, 14, -1], [-12, 6, torsoPlug.from], [12, 23, 12], ({ point, loft }) => {
    torsoPlug.draw(loft, sleeveShade);
    loft(bodyProfile, -1, 11, bodyShade);
    for (const sx of [-1, 1]) {
      __w16cSweep(point, [[sx * 6.8, 15.8, 7.0, 1.9], [sx * 8.4, 14.8, 2.0, 2.3], [sx * 7.8, 14.4, -1.5, 2.0]], PAL.bodyBack);
    }
  });

  // 3. Neck (graceful curved neck with white ring) with socket plug into torso.
  const neckPlug = loftSocketPlug(bodyProfile, 10, -1, 0.28);
  part('neck', 'torso', [0, 17, 10], [-7, 11, neckPlug.from], [7, 28, 17], ({ loft }) => {
    neckPlug.draw(loft, sleeveShade);
    loft(bodyProfile, 10, 16, bodyShade);
  });

  // 4. Head (iridescent green head, eyes, and sculpted integral orange duck bill).
  const headPlug = loftSocketPlug(bodyProfile, 15, -1, 0.3);
  const billEnd = isBroad ? 30 : 28;
  {
    const hLo = [-7, 21, headPlug.from];
    const hHi = [7, 34, billEnd + 1];
    const hPivot = [0, 26, 15];
    const hDims = hLo.map((n, i) => hHi[i] - n + 1);
    r.bone('head', 'neck', hPivot, hDims, hPivot.map((v, i) => v - hLo[i]), (g) => {
      const [a, b, c] = hLo;
      const point = (x, y, z, color, matKey) => g.set(x - a, y - b, z - c, color, matKey);
      const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
      function loft(profile, start, end, shade) {
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (color != null) point(x, y, z, color);
            }
          }
        }
      }
      headPlug.draw(loft, sleeveShade);
      loft(bodyProfile, 15, 21, bodyShade);

      // Sculpted flat orange-yellow duck bill (integral with head; broad_bill has wide spoon-like flare).
      const billStart = 20;
      const baseHalfW = isBroad ? 2.6 : 1.9;
      const tipHalfW = isBroad ? 3.8 : 2.1;
      for (let z = billStart; z <= billEnd; z++) {
        const t = (z - billStart) / (billEnd - billStart);
        const flare = isBroad ? Math.sin(t * Math.PI * 0.85) * 1.15 : 0;
        const halfW = Math.max(1.0, (baseHalfW * (1 - t) + tipHalfW * t + flare) * (t > 0.88 ? 0.72 : 1));
        const yTop = Math.round(28.3 - t * 1.1);
        const yBot = Math.round(26.5 - t * 0.3);

        for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x++) {
          const u = Math.abs(x) / Math.max(0.8, halfW);
          if (u > 1.02) continue;
          for (let y = yBot; y <= yTop; y++) {
            let col = PAL.billOrange;
            if (z >= billEnd - 1 && Math.abs(x) <= 1 && y === yTop) col = PAL.billNail;
            else if (y === yTop && u < 0.65) col = PAL.billBright;
            else if (y === yBot || u > 0.82) col = PAL.billEdge;
            point(x, y, z, col);
          }
        }
        // Nostrils near bill base.
        if (z === billStart + 2) {
          point(-1, yTop, z, PAL.billNail);
          point(1, yTop, z, PAL.billNail);
        }
      }

      // Wave-16C: Subtle smooth mallard crown contour (ZERO boxy protrusion)
      __w16cSweep(point, [
        [0, 31.0, 14.5, 2.2],
        [0, 31.3, 17.2, 2.3],
        [0, 30.8, 19.4, 1.9],
      ], PAL.headGreen);
      // Option B recessed golden-amber duck eyes (`eye_cornea` + `eyelid_skin`).
      const eyeX = isBroad ? 4 : 3;
      for (const s of [-1, 1]) {
        for (let dy = 0; dy <= 1; dy += 1) {
          for (let dz = 0; dz <= 1; dz += 1) {
            clear(s * (eyeX + 1), 29 + dy, 18 + dz);
            point(s * Math.max(1, eyeX - 2), 29 + dy, 18 + dz, PAL.eyeDark);
            const isGlint = (dy === 1 && dz === 0);
            const isPupil = (dy === 0 && dz === 0);
            const col = isGlint ? 0xd0dde8 : isPupil ? PAL.eyeDark : 0x5c3a14;
            point(s * (eyeX - 1), 29 + dy, 18 + dz, PAL.eyeDark, 'eye_cornea');
            point(s * eyeX, 29 + dy, 18 + dz, col, 'eye_cornea');
          }
        }
        point(s * eyeX, 31, 18, PAL.headGreenDeep, 'eyelid_skin');
        point(s * eyeX, 31, 19, PAL.headGreenDeep, 'eyelid_skin');
        point(s * eyeX, 28, 18, PAL.headGreenDeep, 'eyelid_skin');
        point(s * eyeX, 28, 19, PAL.headGreenDeep, 'eyelid_skin');
      }
    });
  }

  // 5. Upturned duck tail with curled drake tail plume (tail_0) and socket plug into pelvis.
  const tailPlug = loftSocketPlug(tailProfile, -14, 1, 0.34);
  part('tail_0', 'pelvis', [0, 15, -14], [-6, 11, -25], [6, 23, tailPlug.to + 1], ({ loft, point }) => {
    tailPlug.draw(loft, sleeveShade);
    loft(tailProfile, -24, -14, tailShade);
    // Signature curled dark drake tail feather arching forward over the rump.
    point(0, 20, -22, PAL.tailCurl);
    point(0, 21, -21, PAL.tailCurl);
    point(0, 21, -20, PAL.tailCurl);
    point(0, 20, -19, PAL.tailCurl);
  });

  // 6-13. Four-fold articulated wings on left and right sides (4 bones per side).
  sculptFourFoldWing(part, -1);
  sculptFourFoldWing(part, 1);

  // 14-17. Articulated legs & orange fan-shaped webbed feet strictly grounded at y = 0.
  sculptWebbedLeg(part, -1);
  sculptWebbedLeg(part, 1);

  return r.complete();
}

export const entry = _w7bWrapAssetEntry(Object.freeze({
  id: 'c4_wildlife_duck',
  name: '池畔家鸭',
  category: 'fauna',
  creatureFamily: {
    version: 1,
    id: 'duck',
    ranks: ['adult'],
    forms: ['base', 'broad_bill'],
  },
  motionProfile,
  availableActions,
  buildVisual,
}));

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
