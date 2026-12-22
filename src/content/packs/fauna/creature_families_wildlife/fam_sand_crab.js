/**
 * @file src/content/packs/fauna/creature_families_wildlife/fam_sand_crab.js
 * Session 4 P3+P4 Wildlife Creature Family (Batch 2) - Tidal Sand Crab (`sand_crab`).
 *
 * Articulated V3 Mastercraft crustacean-arachnid rig (22 bones including root):
 * - Ranks: `adult` (width ~0.32-0.37m) and `young` (~0.72x scale, lighter sandy-yellow shell)
 * - Forms: `base` (coastal sand crab) and `broad_carapace` (wider, thicker armored shell with jagged anterolateral spines)
 * - Sculpted features: domed grooved carapace with sand-ochre to warm-orange dorsal gradient and ivory plastron,
 *   perched twin eyestalks with glossy dark eyes, sculpted front maxillipeds, asymmetric serrated crusher/cutter chelipeds,
 *   and 8 two-segment articulated walking legs strictly grounded at y = 0.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "crustacean_crab",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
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
      eyelidHex: "#5e3c2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e8b43c",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "body",
    "bounds": {
      "min": [
        -0.036,
        0.0432,
        0.0576
      ],
      "max": [
        -0.0216,
        0.0504,
        0.072
      ]
    },
    "center": [
      -0.0288,
      0.0468,
      0.0648
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0072,
    "pupilShape": "Compound",
    "irisHex": "#e8b43c",
    "eyelidHex": "#5e3c2c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "body",
    "bounds": {
      "min": [
        0.0216,
        0.0432,
        0.0576
      ],
      "max": [
        0.036,
        0.0504,
        0.072
      ]
    },
    "center": [
      0.0288,
      0.0468,
      0.0648
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.0072,
    "pupilShape": "Compound",
    "irisHex": "#e8b43c",
    "eyelidHex": "#5e3c2c",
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


export const motionProfile = Object.freeze({
  archetype: 'crustacean_arachnid',
  strideHz: 1.75,
  lateral: 0.035,
  idle: 'forage',
  breath: 0.003,
  curiosity: 0.1,
});

export const availableActions = Object.freeze([
  'idle',
  'hit_flinch',
  'death',
  'walk',
  'sleep',
  'graze',
]);

function makePalette(rank, form) {
  const young = rank === 'young';
  const broad = form === 'broad_carapace';
  return {
    shellLight: young ? 0xdec186 : broad ? 0xc77e45 : 0xd4965b,
    shellMid: young ? 0xc99f62 : broad ? 0xa65c2d : 0xb8763e,
    shellDark: young ? 0x9e7440 : broad ? 0x7a3e1c : 0x8c5126,
    groove: young ? 0x7d582d : broad ? 0x5c2d13 : 0x6b3b1b,
    speckle: young ? 0xead8ae : 0xe3be88,
    rim: young ? 0xe0b572 : broad ? 0xcf7236 : 0xd98743,
    plastron: young ? 0xf4ebd2 : 0xe8dcbe,
    mouth: young ? 0xb58652 : 0x8a5832,
    eyeStalk: young ? 0xd9b375 : 0xc4864b,
    eyeDark: 0x161418,
    eyeGlint: 0xf4f2eb,
    legUpper: young ? 0xd4a96a : broad ? 0xb86a35 : 0xc78146,
    legLower: young ? 0xe3c388 : broad ? 0xcf8248 : 0xdaa062,
    legBand: young ? 0xa17642 : broad ? 0x7d421e : 0x915429,
    legTip: young ? 0x9c7b4c : 0x704a28,
    clawShell: young ? 0xd99e5b : broad ? 0xc7662c : 0xd17938,
    clawHighlight: young ? 0xe8be7d : broad ? 0xdb8244 : 0xe39654,
    clawInner: young ? 0xf2e4c4 : 0xe8d4ae,
    clawTooth: 0xf5eedb,
  };
}

function hashCell(x, y, z) {
  return Math.abs(((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) % 100);
}

function paintCarapace(point, pal, broad) {
  const halfW = broad ? 16.5 : 13.5;
  const frontZ = broad ? 10.5 : 9.5;
  const backZ = broad ? -10.5 : -9.5;
  const xMin = Math.floor(-halfW) - 2;
  const xMax = Math.ceil(halfW) + 2;

  for (let z = Math.floor(backZ) - 1; z <= Math.ceil(frontZ) + 1; z += 1) {
    // Taper rear narrower than broad anterolateral front-shoulders
    const tZ = (z - backZ) / (frontZ - backZ);
    const widthProfile =
      tZ < 0 || tZ > 1
        ? 0
        : 0.64 + 0.36 * Math.sin(Math.pow(tZ, 0.72) * Math.PI * 0.92);
    const localW = halfW * widthProfile;
    if (localW < 2) continue;

    for (let x = xMin; x <= xMax; x += 1) {
      const u = x / localW;
      const u2 = u * u;
      if (u2 > 1.04) continue;

      // Slight frontal orbital indentation around x = +-4..6 at front edge
      const frontFactor = z > frontZ - 2.2 ? (z - (frontZ - 2.2)) / 2.2 : 0;
      const orbitalDip = frontFactor > 0 && Math.abs(Math.abs(x) - 5) <= 2 ? 0.55 * frontFactor : 0;
      const dome = Math.sqrt(Math.max(0, 1.04 - u2)) * Math.sin(Math.max(0.05, Math.min(0.95, tZ)) * Math.PI);

      // H-shaped cervical & branchial grooves etched into dorsal carapace
      const absX = Math.abs(x);
      const hGroove =
        (Math.abs(z + 0.5) <= 1.1 && absX <= localW * 0.42) ||
        (Math.abs(absX - localW * 0.38) <= 1.2 && z >= -4.5 && z <= 4.5);

      const topY = Math.round(9.4 + dome * (broad ? 4.4 : 3.7) - orbitalDip - (hGroove ? 0.65 : 0));
      const botY = Math.round(5.4 - dome * 1.1);

      for (let y = botY; y <= topY; y += 1) {
        let color = pal.shellMid;
        if (y <= botY + 1) {
          color = pal.plastron;
        } else if (y === topY) {
          const h = hashCell(x, y, z);
          if (hGroove) {
            color = pal.groove;
          } else if (u2 > 0.74 || z >= frontZ - 1.5) {
            color = pal.rim;
          } else if (h < 12) {
            color = pal.speckle;
          } else if (h < 34) {
            color = pal.shellDark;
          } else if (dome > 0.62) {
            color = pal.shellLight;
          } else {
            color = pal.shellMid;
          }
        } else if (u2 > 0.78) {
          color = pal.shellDark;
        }
        point(x, y, z, color);
      }
    }
  }

  // Anterolateral marginal spines / teeth (subtle on base, pronounced armored serrations on broad_carapace)
  const spineCount = broad ? 4 : 2;
  for (const s of [-1, 1]) {
    for (let i = 0; i < spineCount; i += 1) {
      const sz = Math.round(7.5 - i * (broad ? 2.6 : 3.2));
      const tZ = (sz - backZ) / (frontZ - backZ);
      const localW = halfW * (0.64 + 0.36 * Math.sin(Math.pow(tZ, 0.72) * Math.PI * 0.92));
      const sx = Math.round(s * (localW + (broad ? 1.4 : 0.6)));
      point(sx, 8, sz, pal.rim);
      point(sx - s, 8, sz, pal.shellDark);
      if (broad) {
        point(sx + s, 8, sz + 1, pal.clawTooth);
        point(sx, 9, sz, pal.rim);
        point(sx, 7, sz, pal.shellDark);
      }
    }
  }

  // Perched twin eyestalks rising from frontal orbital notches
  for (const s of [-1, 1]) {
    const ex = s * 4;
    const ez = Math.round(frontZ - 0.5);
    for (let y = 10; y <= 14; y += 1) {
      point(ex, y, ez, pal.eyeStalk);
      point(ex, y, ez - 1, pal.eyeStalk);
    }
    // Option B luminous golden-amber compound eye cap at top of eyestalk (`eye_cornea` + `eyelid_skin`)
    for (let dx = -1; dx <= 1; dx += 1) {
      point(ex + dx, 13, ez + 1, pal.eyeStalk, 'eyelid_skin');
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 1) continue;
        const topCol = (dx === s && dz === 1) ? pal.eyeGlint : 0xe8b43c;
        const frontCol = (dx === 0) ? pal.eyeDark : 0xe8b43c;
        point(ex + dx, 15, ez + dz, topCol, 'eye_cornea');
        point(ex + dx, 14, ez + 1, frontCol, 'eye_cornea');
      }
    }
    point(ex + s, 15, ez + 1, pal.eyeGlint, 'eye_cornea');
  }

  // Sculpted front maxillipeds / mouthparts & short sensory antennae beneath frontal rim
  const mz = Math.round(frontZ);
  for (let x = -3; x <= 3; x += 1) {
    for (let y = 5; y <= 7; y += 1) {
      const isSeam = x === 0 || y === 6;
      point(x, y, mz, isSeam ? pal.groove : pal.mouth);
      if (Math.abs(x) <= 2 && y === 6) {
        point(x, y, mz + 1, pal.plastron);
      }
    }
  }
  // Delicate short antennules flanking mouth frame
  for (const s of [-1, 1]) {
    point(s * 2, 8, mz + 1, pal.eyeStalk);
    point(s * 3, 8, mz + 2, pal.legTip);
  }
}

function paintLimbRod(rod, pts, baseColor, bandColor) {
  rod(pts, (x, y, z) => {
    const band = ((Math.round(x) + Math.round(z)) & 3) === 0;
    return band ? bandColor : baseColor;
  });
}

function paintClaw(rod, point, side, pal, isCrusher, broad) {
  const s = side;
  const scale = isCrusher ? 1.18 : 0.94;
  const xBase = s * (broad ? 15.5 : 13.0);
  const zBase = broad ? 11.5 : 10.5;
  const wrist = [xBase, 7.2, zBase];
  const palmMid = [xBase - s * (3.4 * scale), 6.8, zBase + 3.8 * scale];
  const palmFront = [xBase - s * (6.2 * scale), 6.2, zBase + 5.6 * scale];

  // Deep wrist socket & stout rounded chela palm (manus)
  rod(
    [
      [xBase + s * 1.8, 7.6, zBase - 2.0, 2.5],
      [wrist[0], wrist[1], wrist[2], 2.7],
      [palmMid[0], palmMid[1], palmMid[2], 3.0 * scale],
      [palmFront[0], palmFront[1], palmFront[2], 2.4 * scale],
    ],
    (x, y, z) => (y >= 8 ? pal.clawHighlight : y <= 5 ? pal.clawInner : pal.clawShell)
  );

  // Fixed lower pincer finger curving inward toward midline (strictly y >= 4)
  const lowerTip = [palmFront[0] - s * (4.4 * scale), 5.2, palmFront[2] + 0.6];
  rod(
    [
      [palmFront[0], 5.6, palmFront[2], 1.7 * scale],
      [(palmFront[0] + lowerTip[0]) * 0.5, 5.2, palmFront[2] + 0.6, 1.35 * scale],
      [lowerTip[0], lowerTip[1], lowerTip[2], 0.95],
    ],
    pal.clawInner
  );

  // Articulated-style upper dactylus arching above lower finger with pinching gap
  const upperMid = [palmFront[0] - s * (2.2 * scale), 8.2, palmFront[2] + 0.4];
  const upperTip = [lowerTip[0] + s * 0.3, 6.7, lowerTip[2] + 0.2];
  rod(
    [
      [palmMid[0], 8.2, palmMid[2] + 0.6, 1.8 * scale],
      [upperMid[0], upperMid[1], upperMid[2], 1.45 * scale],
      [upperTip[0], upperTip[1], upperTip[2], 0.95],
    ],
    pal.clawShell
  );

  // Ivory serrated biting teeth along inner occlusion margin
  for (let i = 0; i < 3; i += 1) {
    const t = 0.25 + i * 0.28;
    const tx = Math.round(palmFront[0] + (lowerTip[0] - palmFront[0]) * t);
    const tz = Math.round(palmFront[2] + 0.4);
    point(tx, 6, tz, pal.clawTooth);
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const look = ctx.look || {};
  const rank = look.rank === 'young' ? 'young' : 'adult';
  const form = look.form === 'broad_carapace' ? 'broad_carapace' : 'base';
  const broad = form === 'broad_carapace';
  const vs = rank === 'young' ? +(0.0072 * 0.72).toFixed(5) : 0.0072;

  const pal = makePalette(rank, form);
  const r = rig(entry.id, vs, 'arachnid', ctx, {
    lodStep: 2,
    motionProfile,
    availableActions,
  });

  const part = sculptor(r);
  const halfW = broad ? 16.5 : 13.5;

  // 1. Body (broad domed grooved carapace, Option B eyestalks, ventral plastron & mouthparts)
  {
    const bLo = [-20, 4, -13];
    const bHi = [20, 17, 14];
    const bPivot = [0, 8, 0];
    const bDims = bLo.map((n, i) => bHi[i] - n + 1);
    r.bone('body', 'root', bPivot, bDims, bPivot.map((v, i) => v - bLo[i]), (g) => {
      const [a, b, c] = bLo;
      const point = (x, y, z, color, matKey) => g.set(x - a, y - b, z - c, color, matKey);
      paintCarapace(point, pal, broad);
    });
  }

  // 2. Eight Walking Legs (4 pairs, 16 bones: leg_L0..3_upper/lower & leg_R0..3_upper/lower)
  // Every leg_*_lower lands strictly at y = 0 with a solid 2x2 tarsal pad so LOD0 and LOD1 stay flush.
  const legSpecs = [
    { idx: 0, hipZ: 5.0, kneeOut: 5.5, kneeZ: 7.5, footOut: 9.0, footZ: 9.5 },
    { idx: 1, hipZ: 1.0, kneeOut: 6.5, kneeZ: 2.0, footOut: 10.5, footZ: 2.5 },
    { idx: 2, hipZ: -3.0, kneeOut: 6.2, kneeZ: -4.2, footOut: 10.0, footZ: -5.8 },
    { idx: 3, hipZ: -6.8, kneeOut: 5.0, kneeZ: -9.0, footOut: 8.2, footZ: -12.0 },
  ];

  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    const xLo = (a, b) => (s < 0 ? Math.min(-a, -b) : Math.min(a, b));
    const xHi = (a, b) => (s < 0 ? Math.max(-a, -b) : Math.max(a, b));

    for (const spec of legSpecs) {
      const tZ = (spec.hipZ + 9.5) / 19.0;
      const localW = halfW * (0.64 + 0.36 * Math.sin(Math.pow(Math.max(0.08, Math.min(0.92, tZ)), 0.72) * Math.PI * 0.92));
      const hipX = Math.round(localW - 1.2);
      const sockX = Math.max(3, hipX - 4);
      const kneeX = Math.round(localW + spec.kneeOut);
      const footX = Math.round(localW + spec.footOut);
      // Ensure footX and footZ are even-aligned so step=2 LOD1 always hits y=0 cleanly
      const fx = Math.round(footX / 2) * 2;
      const fz = Math.round(spec.footZ / 2) * 2;

      const upperName = `leg_${tag}${spec.idx}_upper`;
      const lowerName = `leg_${tag}${spec.idx}_lower`;

      part(
        upperName,
        'body',
        [s * hipX, 7, Math.round(spec.hipZ)],
        [
          xLo(sockX - 3, kneeX + 4),
          3,
          Math.floor(Math.min(spec.hipZ, spec.kneeZ)) - 4,
        ],
        [
          xHi(sockX - 3, kneeX + 4),
          13,
          Math.ceil(Math.max(spec.hipZ, spec.kneeZ)) + 4,
        ],
        ({ rod }) => {
          paintLimbRod(
            rod,
            [
              [s * sockX, 7.4, spec.hipZ, 2.5],
              [s * hipX, 7.2, spec.hipZ, 2.5],
              [s * ((hipX + kneeX) * 0.5), 8.6, (spec.hipZ + spec.kneeZ) * 0.5, 2.3],
              [s * kneeX, 8.2, spec.kneeZ, 2.4],
            ],
            pal.legUpper,
            pal.legBand
          );
        }
      );

      part(
        lowerName,
        upperName,
        [s * kneeX, 8, Math.round(spec.kneeZ)],
        [
          xLo(kneeX - 4, fx + 3),
          0,
          Math.floor(Math.min(spec.kneeZ, fz)) - 4,
        ],
        [
          xHi(kneeX - 4, fx + 3),
          12,
          Math.ceil(Math.max(spec.kneeZ, fz)) + 4,
        ],
        ({ rod, point }) => {
          // Deep >=3-cell overlapping knee socket sleeve extending back along femur axis
          paintLimbRod(
            rod,
            [
              [s * (kneeX - 3.2), 8.5, spec.kneeZ - (spec.kneeZ - spec.hipZ) * 0.35, 2.3],
              [s * kneeX, 8.2, spec.kneeZ, 2.4],
              [s * ((kneeX + fx) * 0.52), 4.6, (spec.kneeZ + fz) * 0.5, 1.9],
              [s * fx, 1.4, fz, 1.35],
            ],
            pal.legLower,
            pal.legBand
          );
          // Grounded tarsal tip pad strictly flush at y = 0 (2x2 footprint for LOD0 & LOD1 stability)
          for (let dx = 0; dx <= 1; dx += 1) {
            for (let dz = 0; dz <= 1; dz += 1) {
              point(s * fx + (s > 0 ? dx : -dx), 0, fz + dz, pal.legTip);
              point(s * fx + (s > 0 ? dx : -dx), 1, fz + dz, pal.legLower);
            }
          }
        }
      );
    }

    // 3. Front Chelipeds / Claws (4 bones: arm_L_upper -> claw_L, arm_R_upper -> claw_R)
    // Right claw is the larger crusher chela, left is the sleeker cutter chela; raised cleanly at y >= 4.
    const shX = Math.round(halfW - 2.5);
    const shZ = broad ? 7.5 : 6.8;
    const wristX = Math.round(broad ? 15.5 : 13.0);
    const wristZ = broad ? 11.5 : 10.5;
    const armName = `arm_${tag}_upper`;
    const clawName = `claw_${tag}`;

    part(
      armName,
      'body',
      [s * shX, 7, Math.round(shZ)],
      [xLo(shX - 5, wristX + 4), 4, Math.floor(shZ) - 4],
      [xHi(shX - 5, wristX + 4), 12, Math.ceil(wristZ) + 4],
      ({ rod }) => {
        paintLimbRod(
          rod,
          [
            [s * (shX - 3.5), 7.4, shZ - 1.5, 2.7],
            [s * shX, 7.4, shZ, 2.7],
            [s * (wristX + 1.0), 7.4, (shZ + wristZ) * 0.5, 2.5],
            [s * wristX, 7.2, wristZ, 2.6],
          ],
          pal.clawShell,
          pal.legBand
        );
      }
    );

    part(
      clawName,
      armName,
      [s * wristX, 7, Math.round(wristZ)],
      [xLo(-2, wristX + 5), 4, Math.floor(wristZ) - 4],
      [xHi(-2, wristX + 5), 13, Math.ceil(wristZ) + 12],
      ({ rod, point }) => {
        paintClaw(rod, point, s, pal, s > 0, broad);
      }
    );
  }

  return r.complete();
}

export const entry = _w7bWrapAssetEntry(Object.freeze({
  id: 'c4_wildlife_sand_crab',
  name: '潮滩沙蟹',
  category: 'fauna',
  creatureFamily: {
    version: 1,
    id: 'sand_crab',
    ranks: ['adult', 'young'],
    forms: ['base', 'broad_carapace'],
  },
  motionProfile,
  availableActions,
  buildVisual,
}));

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
