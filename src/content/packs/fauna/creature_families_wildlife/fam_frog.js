/**
 * @file src/content/packs/fauna/creature_families_wildlife/fam_frog.js
 * Session 4 P3+P4 Wildlife Creature Family (Batch 1) - Reedbank Frog (`frog`).
 *
 * Articulated V3 Mastercraft quadruped rig (17 bones including root):
 * - Ranks: `adult` (body length ~0.28m) and `young` (~0.72x scale, brighter mossy juvenile coat)
 * - Forms: `base` (reedbank frog with modest webbing) and `broad_web` (expanded fan-webbed hind & fore feet)
 * - Sculpted features: perched golden-iris bulging eyes with horizontal pupils, broad flat snout,
 *   full oral cavity (`oralSculpt` palate, pink frog tongue, sealed throat, condyle socket),
 *   rounded vocal sac throat, dorsolateral ridges, folded Z-posture hind legs, and flush y=0 feet.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "amphibian_frog",
  archetype: "digitigrade_predator",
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
      eyelidHex: "#3a4a30",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#e8c438",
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
        -0.068,
        0.034,
        0.034
      ],
      "max": [
        -0.0476,
        0.068,
        0.068
      ]
    },
    "center": [
      -0.0578,
      0.051,
      0.051
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0068,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8c438",
    "eyelidHex": "#3a4a30",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0544,
        0.034,
        0.034
      ],
      "max": [
        0.0748,
        0.068,
        0.068
      ]
    },
    "center": [
      0.0646,
      0.051,
      0.051
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0068,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8c438",
    "eyelidHex": "#3a4a30",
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
  archetype: 'quadruped',
  strideHz: 1.55,
  idle: 'guard',
  counter: 0.04,
  breath: 0.006,
  curiosity: 0.14,
  tailLag: 0.4,
});

export const availableActions = Object.freeze([
  'idle',
  'hit_flinch',
  'death',
  'walk',
  'swim',
  'sleep',
  'graze',
  'dive',
]);

// Shared axial contour from urostyle rear (z=-16) through arched back and broad snout to tip (z=25).
const contour = axialProfile([
  [-16, 8.5, 4.2, 3.2],
  [-12, 10.6, 8.6, 5.4],
  [-6, 12.2, 12.2, 6.8],
  [0, 12.6, 13.6, 7.2],
  [6, 12.8, 12.8, 7.0],
  [10, 12.6, 12.2, 6.6],
  [15, 12.2, 11.4, 6.0],
  [20, 11.8, 9.2, 5.0],
  [23, 11.4, 6.4, 3.9],
  [25, 11.2, 3.2, 2.6],
]);

function makePalette(rank, form) {
  const young = rank === 'young';
  const web = form === 'broad_web';
  return {
    backLight: young ? 0x5fb84e : web ? 0x3b8c4e : 0x459444,
    backMid: young ? 0x4aa03e : web ? 0x2d7442 : 0x357c38,
    backDark: young ? 0x35782d : web ? 0x1e5332 : 0x245c2a,
    spot: young ? 0x265422 : web ? 0x173b24 : 0x1d4220,
    ridge: young ? 0x8fd15e : web ? 0x6cb86a : 0x7ac258,
    flank: young ? 0x7bc264 : web ? 0x58a164 : 0x66ab5a,
    belly: young ? 0xf2efd0 : 0xe9e4be,
    throat: young ? 0xf5ecc0 : 0xdfd8ab,
    limb: young ? 0x4da342 : web ? 0x317a46 : 0x3a823c,
    limbBand: young ? 0x2d6428 : web ? 0x1b462b : 0x224c25,
    footPad: young ? 0x9ad16d : web ? 0x74b878 : 0x82b862,
    webMembrane: web ? (young ? 0x8fd696 : 0x6ec284) : 0x559c5b,
    eyeLid: young ? 0x3e8c35 : 0x29632c,
    iris: young ? 0xf4c83c : 0xe6ae24,
    irisRim: 0xb87814,
    pupil: 0x131712,
    glint: 0xf7faf2,
    gum: 0x344226,
    palate: 0x9e5360,
    tongue: 0xe37c8b,
    nostril: 0x1a381d,
  };
}

function makeSkinShader(pal) {
  return (x, y, z, v, u) => {
    // Pale cream belly & subtle vocal sac throat underside
    if (v < -0.32 + 0.08 * Math.cos(u * 2.4)) {
      if (z >= 4 && z <= 16 && v < -0.52) return pal.throat;
      return pal.belly;
    }
    // Dorsolateral pale-olive ridges running along back shoulders toward hips
    const absU = Math.abs(u);
    if (v > 0.42 && v < 0.72 && absU > 0.46 && absU < 0.66 && z >= -11 && z <= 13) {
      return pal.ridge;
    }
    // Dorsal organic leopard-like moss spots (quantized cell clusters)
    if (v > 0.12) {
      const sp = Math.sin(x * 0.55 + z * 0.35) * Math.cos(z * 0.48 - x * 0.25);
      if (sp > 0.62 && v > 0.28) return pal.spot;
      if (v > 0.72) return pal.backDark;
      return v > 0.36 ? pal.backMid : pal.backLight;
    }
    return pal.flank;
  };
}

function drawLimbBanded(rod, nodes, pal) {
  const shade = (x, y, z) => {
    const band = Math.floor((x + y * 0.6 + z * 0.7) / 3) % 3 === 0;
    return band ? pal.limbBand : pal.limb;
  };
  rod(nodes, shade);
}

function drawFootPad(point, pal, { side, heelX, heelZ, toes, webSpan, broadWeb }) {
  // Base sole pad flush at y = 0..1
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (dx * dx + dz * dz <= 5) {
        point(heelX + dx, 0, heelZ + dz, pal.footPad);
        point(heelX + dx, 1, heelZ + dz, pal.limb);
      }
    }
  }
  // Sculpt each toe ray along y = 0..1 with slightly expanded sticky toe-tip pad
  const toePoints = [];
  for (const [tx, tz, len] of toes) {
    const ray = [];
    for (let i = 0; i <= len; i += 1) {
      const t = i / Math.max(1, len);
      const px = Math.round(heelX + side * tx * t);
      const pz = Math.round(heelZ + tz * t);
      ray.push([px, pz]);
      point(px, 0, pz, i >= len - 1 ? pal.footPad : pal.limb);
      if (i <= len - 1) point(px, 1, pz, pal.limb);
      if (i === len) {
        point(px + side, 0, pz, pal.footPad);
        point(px, 0, pz + Math.sign(tz || 1), pal.footPad);
      }
    }
    toePoints.push(ray);
  }
  // Interdigital webbing membrane at y = 0 (dramatically broader & fuller for `broad_web`)
  const fillFrac = broadWeb ? webSpan : Math.min(0.45, webSpan * 0.52);
  for (let ti = 0; ti < toePoints.length - 1; ti += 1) {
    const rA = toePoints[ti];
    const rB = toePoints[ti + 1];
    const steps = Math.max(2, Math.floor(Math.min(rA.length, rB.length) * fillFrac));
    for (let i = 1; i < steps; i += 1) {
      const [ax, az] = rA[Math.min(i, rA.length - 1)];
      const [bx, bz] = rB[Math.min(i, rB.length - 1)];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az)));
      for (let k = 0; k <= n; k += 1) {
        const mx = Math.round(ax + ((bx - ax) * k) / n);
        const mz = Math.round(az + ((bz - az) * k) / n);
        point(mx, 0, mz, pal.webMembrane);
        if (broadWeb && i < steps - 1) {
          point(mx, 1, mz, pal.webMembrane);
        }
      }
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const look = ctx.look || {};
  const rank = look.rank === 'young' ? 'young' : 'adult';
  const form = look.form === 'broad_web' ? 'broad_web' : 'base';
  const broadWeb = form === 'broad_web';
  const vs = rank === 'young' ? +(0.0068 * 0.72).toFixed(5) : 0.0068;

  const pal = makePalette(rank, form);
  const skin = makeSkinShader(pal);
  const sleeve = (x, y, z, v) => (v < -0.3 ? pal.belly : pal.backDark);

  const hinge = [0, 11, 10];
  const mouth = oralSculpt(contour, {
    hinge,
    lip: (z) => Math.round(11.4 + (z - 10) * 0.03),
    tip: 25,
    baleen: false,
    skin,
    gum: pal.gum,
    palate: pal.palate,
    tongue: pal.tongue,
  });

  const r = rig(entry.id, vs, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    motionProfile,
    availableActions,
    limits: {
      body: { rx: [-0.22, 0.2], ry: [-0.22, 0.22], rz: [-0.16, 0.16], bend: 0.24 },
      head: { rx: [-0.28, 0.34], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.36 },
      jaw: { rx: [0, 0.56], ry: [0, 0], rz: [0, 0] },
      vocal_sac: { rx: [-0.22, 0.28], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.28 },
      tongue: { rx: [-0.25, 0.25], ry: [-0.18, 0.18], rz: [-0.1, 0.1], bend: 0.3 },
    },
  });

  const part = sculptor(r);

  // 1. Pelvis (main root child): hind trunk, urostyle hump & hip sockets (z = -16..3)
  part('pelvis', 'root', [0, 10, -2], [-16, 4, -17], [16, 21, 5], ({ loft, rod }) => {
    loft(contour, -16, 3, skin);
    // Subtle dorsal urostyle ridge peak at z = -9..-5
    rod(
      [
        [0, 17.6, -11, 2.2],
        [0, 19.2, -6, 2.5],
        [0, 18.8, 0, 2.2],
      ],
      pal.backDark
    );
  });

  // 2. Body (chest, shoulders & spine socket into pelvis: z = 2..10 + deep socket plug)
  const bodyPlug = loftSocketPlug(contour, 2, -1, 0.24, 2);
  part('body', 'pelvis', [0, 11, 2], [-16, 4, bodyPlug.from - 1], [16, 22, 12], ({ loft }) => {
    bodyPlug.draw(loft, sleeve);
    loft(contour, 2, 10, skin);
  });

  // 3. Head (broad flat snout, perched golden-iris bulging eyes, upper palate & throat seal)
  const headPlug = loftSocketPlug(contour, 9, -1, 0.36, 2);
  {
    const hLo = [-15, 4, headPlug.from - 1];
    const hHi = [15, 24, 26];
    const hPivot = [0, 12, 9];
    const hDims = hLo.map((n, i) => hHi[i] - n + 1);
    r.bone('head', 'body', hPivot, hDims, hPivot.map((v, i) => v - hLo[i]), (g) => {
      const [a, b, c] = hLo;
      const point = (x, y, z, color, matKey) => g.set(x - a, y - b, z - c, color, matKey);
      const rod = (nodes, color, matKey) =>
        g.sculptTaperedSpine(nodes.map(([x, y, z, rad]) => ({ x: x - a, y: y - b, z: z - c, r: rad })), { color, matKey, stepsPerSeg: 44 });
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
      headPlug.draw(loft, sleeve);
      loft(contour, 9, 25, (x, y, z, v, u, depth) => mouth.upper(x, y, z, v, u, depth));

      // Perched bulging frog eyes with Option B golden iris (`eye_cornea`), horizontal black pupil & specular glint
      for (const s of [-1, 1]) {
        const ex = s * 6.5;
        const ey = 18.8;
        const ez = 15.5;
        // Green fleshy eye turret / eyelid socket rising above head crown
        rod(
          [
            [ex * 0.88, 16.0, ez - 0.5, 3.2],
            [ex, ey, ez, 3.1],
          ],
          pal.eyeLid
        );
        point(Math.round(ex + s * 2), Math.round(ey + 2), Math.round(ez), pal.eyeLid, 'eyelid_skin');
        point(Math.round(ex + s * 2), Math.round(ey - 2), Math.round(ez), pal.eyeLid, 'eyelid_skin');
        // Prominent lateral golden-iris globe (`eye_cornea`)
        for (let dy = -2; dy <= 2; dy += 1) {
          for (let dz = -2; dz <= 2; dz += 1) {
            const d2 = dy * dy + dz * dz;
            if (d2 > 5) continue;
            const ox = Math.round(ex + s * (d2 <= 1 ? 3 : 2));
            const oy = Math.round(ey + dy);
            const oz = Math.round(ez + dz);
            if (dy === 0 && Math.abs(dz) <= 1) {
              point(ox, oy, oz, pal.pupil, 'eye_cornea');
            } else if (dy === 1 && dz === 1) {
              point(ox, oy, oz, pal.glint, 'eye_cornea');
            } else if (d2 >= 4) {
              point(ox, oy, oz, pal.irisRim, 'eye_cornea');
            } else {
              point(ox, oy, oz, pal.iris, 'eye_cornea');
            }
          }
        }
        // Subtle tympanum (ear drum) ring behind eye
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            if (Math.abs(dy) + Math.abs(dz) <= 2) {
              point(s * 11, 14 + dy, 12 + dz, dy === 0 && dz === 0 ? pal.backDark : pal.ridge);
            }
          }
        }
        // Snout nostrils near tip
        point(s * 3, 14, 22, pal.nostril);
      }
    });
  }

  // 4. Jaw (broad frog mandible, dark crimson oral trough, condyle hinge socket)
  part('jaw', 'head', hinge, [-14, 4, 8], [14, 15, 26], ({ loft, rod, point }) => {
    mouth.condyle({ rod });
    loft(contour, 10, 25, (x, y, z, v, u, depth) => {
      if (z <= mouth.meta.back && (v < -0.58 || Math.abs(u) > 0.88)) return null;
      if (z >= 16 && z <= 18 && Math.abs(x) <= 3 && y >= 9) return null;
      return mouth.lower(x, y, z, v, u, depth);
    });
    // Dark crimson oral cavity floor recessed behind closed lip
    for (let z = 19; z <= 21; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        point(x, 9, z, pal.palate);
      }
    }
  });

  // 4b. Articulated Vocal Sac tucked beneath chin (pivot at upper-rear under chin for clean inflation)
  part('vocal_sac', 'jaw', [0, 8, 12], [-7, 4, 8], [7, 10, 20], ({ point }) => {
    for (let z = 9; z <= 18; z += 1) {
      for (let y = 5; y <= 9; y += 1) {
        for (let x = -5; x <= 5; x += 1) {
          const nx = x / 5.0;
          const ny = (y - 7.0) / 2.2;
          const nz = (z - 13.5) / 4.5;
          if (nx * nx + ny * ny + nz * nz <= 1.0) {
            point(x, y, z, y <= 6 ? pal.belly : pal.throat);
          }
        }
      }
    }
  });

  // 4c. Elastic Voxel Tongue parented to head (strictly inside closed mouth along +Z, retracted at rest)
  part('tongue', 'head', [0, 10, 14], [-3, 9, 14], [3, 12, 22], ({ point }) => {
    for (let z = 14; z <= 21; z += 1) {
      const isTip = z >= 20;
      const halfW = z === 20 ? 2 : 1;
      for (let y = 10; y <= 11; y += 1) {
        for (let x = -halfW; x <= halfW; x += 1) {
          const col = isTip ? 0xff829c : ((x + z) & 1) === 0 ? 0xd94b6a : 0xe85f7e;
          point(x, y, z, col);
        }
      }
    }
  });

  // 5. Forelimbs & Hindlimbs (12 bones total; deep >=3-cell overlapping sockets; flush y=0 feet)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    const xLo = (a, b) => (s < 0 ? Math.min(-a, -b) : Math.min(a, b));
    const xHi = (a, b) => (s < 0 ? Math.max(-a, -b) : Math.max(a, b));

    // Forelimb upper (shoulder [s*10, 10, 6] -> elbow [s*13, 6, 7], socketed deep into body)
    part(
      `leg_F${tag}_upper`,
      'body',
      [s * 10, 10, 6],
      [xLo(5, 17), 3, 2],
      [xHi(5, 17), 14, 11],
      ({ rod }) => {
        drawLimbBanded(
          rod,
          [
            [s * 7, 10.5, 5.5, 2.8],
            [s * 10, 10, 6, 2.7],
            [s * 13, 6.2, 7.2, 2.4],
          ],
          pal
        );
      }
    );

    // Forelimb lower (elbow [s*13, 6, 7] -> wrist [s*10, 2, 11], overlapping elbow socket)
    part(
      `leg_F${tag}_lower`,
      `leg_F${tag}_upper`,
      [s * 13, 6, 7],
      [xLo(7, 17), 1, 4],
      [xHi(7, 17), 10, 15],
      ({ rod }) => {
        drawLimbBanded(
          rod,
          [
            [s * 12.2, 7.4, 6.6, 2.4],
            [s * 13, 6, 7, 2.3],
            [s * 11.4, 4.0, 9.2, 2.1],
            [s * 10, 2.2, 11.2, 1.9],
          ],
          pal
        );
      }
    );

    // Forefoot (wrist [s*10, 2, 11], flush y = 0..2 with 4 toes + webbing)
    const foreToes = broadWeb
      ? [
          [-2.8, 5.2, 6],
          [0.2, 6.4, 6],
          [3.2, 5.4, 6],
          [5.4, 3.0, 5],
        ]
      : [
          [-2.0, 4.4, 5],
          [0.2, 5.2, 5],
          [2.4, 4.4, 5],
          [4.0, 2.4, 4],
        ];
    part(
      `foot_F${tag}`,
      `leg_F${tag}_lower`,
      [s * 10, 2, 11],
      [xLo(5, 19), 0, 8],
      [xHi(5, 19), 5, 20],
      ({ rod, point }) => {
        // Wrist collar overlapping lower forelimb
        rod(
          [
            [s * 10.6, 3.4, 10.2, 2.0],
            [s * 10, 1.8, 11.2, 1.9],
          ],
          pal.limb
        );
        drawFootPad(point, pal, {
          side: s,
          heelX: s * 10,
          heelZ: 11,
          toes: foreToes,
          webSpan: 0.78,
          broadWeb,
        });
      }
    );

    // Hindlimb upper (muscular folded thigh: hip [s*9, 10, -8] -> knee [s*14, 10, 1])
    part(
      `leg_B${tag}_upper`,
      'pelvis',
      [s * 9, 10, -8],
      [xLo(4, 19), 5, -13],
      [xHi(4, 19), 15, 5],
      ({ rod }) => {
        drawLimbBanded(
          rod,
          [
            [s * 6, 10.2, -8.5, 3.3],
            [s * 9, 10.0, -8.0, 3.4],
            [s * 12.2, 10.4, -3.5, 3.3],
            [s * 14.2, 10.0, 1.0, 2.8],
          ],
          pal
        );
      }
    );

    // Hindlimb lower (folded crus: knee [s*14, 10, 1] -> ankle [s*12, 3, -10])
    part(
      `leg_B${tag}_lower`,
      `leg_B${tag}_upper`,
      [s * 14, 10, 1],
      [xLo(8, 19), 1, -13],
      [xHi(8, 19), 14, 5],
      ({ rod }) => {
        drawLimbBanded(
          rod,
          [
            [s * 13.5, 10.2, -0.5, 2.8],
            [s * 14.2, 10.0, 1.0, 2.7],
            [s * 13.8, 6.4, -4.6, 2.5],
            [s * 12.0, 3.0, -10.0, 2.2],
          ],
          pal
        );
      }
    );

    // Hindfoot (ankle [s*12, 3, -10], flush y = 0..3, expansive fan webbing for `broad_web`)
    const hindToes = broadWeb
      ? [
          [-2.2, 8.2, 9],
          [1.6, 10.4, 10],
          [5.6, 9.2, 10],
          [8.6, 5.6, 9],
        ]
      : [
          [-1.5, 6.8, 7],
          [1.0, 8.6, 8],
          [3.6, 7.6, 8],
          [5.8, 4.6, 7],
        ];
    part(
      `foot_B${tag}`,
      `leg_B${tag}_lower`,
      [s * 12, 3, -10],
      [xLo(7, 24), 0, -14],
      [xHi(7, 24), 6, 4],
      ({ rod, point }) => {
        // Ankle socket collar overlapping lower hindlimb
        rod(
          [
            [s * 12.6, 4.2, -8.8, 2.2],
            [s * 12.0, 2.4, -10.0, 2.1],
            [s * 12.2, 1.2, -8.6, 1.8],
          ],
          pal.limb
        );
        drawFootPad(point, pal, {
          side: s,
          heelX: s * 12,
          heelZ: -10,
          toes: hindToes,
          webSpan: 0.9,
          broadWeb,
        });
      }
    );
  }

  const handle = r.complete();
  if (handle.joints?.tongue) {
    handle.joints.tongue.scale = { x: 0.001, y: 0.001, z: 0.001 };
    if (handle.joints.tongue.object3D?.scale?.set) {
      handle.joints.tongue.object3D.scale.set(0.001, 0.001, 0.001);
    }
  }
  return handle;
}

export const entry = _w7bWrapAssetEntry(Object.freeze({
  id: 'c4_wildlife_frog',
  name: '芦岸青蛙',
  category: 'fauna',
  creatureFamily: Object.freeze({
    version: 1,
    id: 'frog',
    ranks: Object.freeze(['adult', 'young']),
    forms: Object.freeze(['base', 'broad_web']),
  }),
  motionProfile,
  availableActions,
  buildVisual,
}));

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
