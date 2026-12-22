/**
 * @file src/content/packs/fauna/creature_families_wildlife/fam_cattle.js
 * Session 4 P3+P4 Wildlife Creature Family (Batch 2) - Pasture Cattle (`cattle`).
 *
 * Articulated V3 Mastercraft quadruped rig (20 bones including root):
 * - Ranks: `adult` (shoulder height ~1.35m, sturdy bovine build)
 * - Forms: `base` (classic pasture ox) and `broad_muzzle` (wider rounded snout, broader brow & fuller dewlap)
 * - Sculpted features: warm ochre-russet coat with cream belly and pale brow blaze, heavy withers & hanging dewlap,
 *   crescent horns with ivory bases and dark tips, wide lateral ears, moist pink-brown muzzle,
 *   full oral cavity (`oralSculpt` palate, pink tongue, sealed throat, condyle), drooping tufted tail,
 *   and 4 cloven hooves strictly grounded at y = 0.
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
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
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
      eyelidHex: "#523e2e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#dea84c",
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
        -0.2,
        0.05,
        0.125
      ],
      "max": [
        -0.15,
        0.1,
        0.2
      ]
    },
    "center": [
      -0.175,
      0.075,
      0.1625
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#523e2e",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.175,
        0.05,
        0.125
      ],
      "max": [
        0.225,
        0.1,
        0.2
      ]
    },
    "center": [
      0.2,
      0.075,
      0.1625
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#523e2e",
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
  strideHz: 1.35,
  trotHz: 2.1,
  headBob: 0.045,
  idle: 'graze',
  breath: 0.005,
  curiosity: 0.12,
  tailLag: 0.45,
});

export const availableActions = Object.freeze([
  'backstep',
  'graze',
  'idle',
  'sleep',
  'walk',
]);

function makeContour(broadMuzzle) {
  const bm = broadMuzzle ? 1 : 0;
  return axialProfile([
    [-26, 38.5, 4.5, 4.2],
    [-22, 39.2, 10.2, 9.6],
    [-14, 39.5, 12.4, 11.4],
    [-6, 39.2, 12.8, 12.0],
    [2, 39.0, 13.8, 13.0],
    [10, 39.6, 13.6 + bm * 0.5, 13.6 + bm * 0.4],
    [15, 40.0, 11.2 + bm * 0.5, 11.8 + bm * 0.4],
    [21, 40.8, 9.2 + bm * 0.6, 10.2 + bm * 0.4],
    [26, 41.6, 9.8 + bm * 0.8, 9.2 + bm * 0.3],
    [30, 41.8, 9.2 + bm * 1.1, 8.4 + bm * 0.3],
    [35, 40.6, 6.4 + bm * 1.4, 6.8 + bm * 0.4],
    [39, 39.2, 5.4 + bm * 1.5, 5.8 + bm * 0.5],
    [42, 38.2, 3.6 + bm * 1.1, 3.8 + bm * 0.4],
  ]);
}

function makePalette(form) {
  const broad = form === 'broad_muzzle';
  return {
    coatLight: broad ? 0xc78946 : 0xcf9451,
    coatMid: broad ? 0xa8672e : 0xb37438,
    coatDark: broad ? 0x7d451b : 0x8a5123,
    dewlap: broad ? 0x6b3a17 : 0x75421c,
    belly: 0xebdcb8,
    blaze: 0xf0e4c8,
    muzzle: broad ? 0xc98b82 : 0xc48a7e,
    nostril: 0x3b2220,
    hornBase: 0xe6dbc0,
    hornMid: 0xb8a382,
    hornTip: 0x3b3026,
    earInner: 0xd9a896,
    eyeDark: 0x171412,
    eyeGlint: 0xf4f2eb,
    tailTuft: 0x3d2514,
    hoof: 0x2e2620,
    hoofTrim: 0x453930,
    gum: 0x2e2420,
    palate: 0x8f434a,
    tongue: 0xcf6d75,
  };
}

function makeCoatShader(pal, broadMuzzle) {
  return (x, y, z, v, u) => {
    // Broad pale forehead blaze between eyes & upper brow
    if (z >= 29 && z <= 36 && v > 0.32 && Math.abs(u) < (broadMuzzle ? 0.5 : 0.4)) {
      return pal.blaze;
    }
    // Moist pinkish-brown broad bovine muzzle at snout tip
    if (z >= 39 && v > -0.55) {
      return pal.muzzle;
    }
    // Pale cream underbelly along lower torso & groin
    if (v < -0.58 && z >= -18 && z <= 14) {
      return pal.belly;
    }
    // Darker rich russet-brown over withers, neck crest & shoulder flanks
    if (z >= 6 && z <= 25 && (v > 0.42 || v < -0.52)) {
      return pal.coatDark;
    }
    // Subtle natural organic coat mottling across flanks
    const mottle = Math.abs(((Math.round(x) * 37) ^ (Math.round(y) * 19) ^ (Math.round(z) * 53)) % 17);
    if (v > 0.55) return pal.coatLight;
    if (mottle < 3) return pal.coatDark;
    if (mottle > 13 && v > -0.25) return pal.coatLight;
    return pal.coatMid;
  };
}

function paintClovenHoof(rod, point, sx, cz, pal) {
  // Deep fetlock socket sleeve rising cleanly into shin
  rod(
    [
      [sx, 8.2, cz, 2.3],
      [sx, 5.2, cz, 2.4],
      [sx, 2.4, cz + 0.5, 2.6],
    ],
    (x, y) => (y >= 4 ? pal.hoofTrim : pal.hoof)
  );
  // Broad flat cloven hoof block grounded strictly at y = 0..2 with front interdigital cleft
  const cx = Math.round(sx);
  const fz = Math.round(cz);
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 3; dz += 1) {
      if (Math.abs(dx) === 2 && (dz === -2 || dz === 3)) continue;
      // Front cleft notch between the two bovine toes
      if (dx === 0 && dz === 3) continue;
      for (let y = 0; y <= 2; y += 1) {
        point(cx + dx, y, fz + dz, y === 2 ? pal.hoofTrim : pal.hoof);
      }
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const look = ctx.look || {};
  const form = look.form === 'broad_muzzle' ? 'broad_muzzle' : 'base';
  const broadMuzzle = form === 'broad_muzzle';
  const vs = 0.025;

  const contour = makeContour(broadMuzzle);
  const pal = makePalette(form);
  const coat = makeCoatShader(pal, broadMuzzle);
  const sleeve = (x, y, z, v) => (v < -0.4 ? pal.belly : pal.coatDark);

  const hinge = [0, 39, 29];
  const mouth = oralSculpt(contour, {
    hinge,
    lip: (z) => Math.round(39.4 - (z - 29) * 0.14),
    tip: 42,
    baleen: false,
    skin: coat,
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
      torso: { rx: [-0.2, 0.18], ry: [-0.22, 0.22], rz: [-0.14, 0.14], bend: 0.24 },
      neck: { rx: [-0.26, 0.28], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.28 },
      head: { rx: [-0.28, 0.34], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.34 },
      jaw: { rx: [0, 0.5], ry: [0, 0], rz: [0, 0] },
      tail_0: { rx: [-0.3, 0.3], ry: [-0.32, 0.32], rz: [-0.32, 0.32], bend: 0.34 },
      tail_1: { rx: [-0.35, 0.35], ry: [-0.35, 0.35], rz: [-0.35, 0.35], bend: 0.36 },
    },
  });

  const part = sculptor(r);

  // 1. Pelvis (main root child: broad hindquarters & sacrum, z = -26..-6)
  part('pelvis', 'root', [0, 39, -12], [-16, 24, -27], [16, 54, -4], ({ loft }) => {
    loft(contour, -26, -6, coat);
  });

  // 2. Torso (deep barrel ribcage, muscular withers & brisket, z = -6..15 + deep plug)
  const torsoPlug = loftSocketPlug(contour, -6, -1, 0.24, 3);
  part('torso', 'pelvis', [0, 39, -6], [-17, 23, torsoPlug.from - 1], [17, 56, 17], ({ loft, rod }) => {
    torsoPlug.draw(loft, sleeve);
    loft(contour, -6, 15, coat);
    // Broad shoulder withers hump & deep chest brisket
    rod(
      [
        [0, 51.0, 6, 4.2],
        [0, 52.8, 11, 4.5],
        [0, 50.8, 15, 3.6],
      ],
      pal.coatDark
    );
    rod(
      [
        [0, 26.8, 10, 4.2 + (broadMuzzle ? 0.6 : 0)],
        [0, 27.6, 14.5, 3.8 + (broadMuzzle ? 0.7 : 0)],
      ],
      pal.dewlap
    );
  });

  // 3. Neck (thick muscular bovine neck + hanging dewlap fold, z = 14..27 + deep plug)
  const neckPlug = loftSocketPlug(contour, 14, -1, 0.28, 3);
  part('neck', 'torso', [0, 40, 14], [-13, 25, neckPlug.from - 1], [13, 55, 29], ({ loft, rod }) => {
    neckPlug.draw(loft, sleeve);
    loft(contour, 14, 27, coat);
    // Hanging throat dewlap (prominent loose skin fold from brisket up to chin)
    const dewDrop = broadMuzzle ? 1.5 : 0;
    rod(
      [
        [0, 28.2 - dewDrop, 15, 3.2 + (broadMuzzle ? 0.6 : 0)],
        [0, 29.6 - dewDrop, 20, 2.8 + (broadMuzzle ? 0.5 : 0)],
        [0, 32.0 - dewDrop * 0.5, 25, 2.3 + (broadMuzzle ? 0.4 : 0)],
      ],
      pal.dewlap
    );
  });

  // 4. Head (bovine skull, crescent horns, wide lateral ears, moist muzzle, oral roof, Option B eyes)
  const headPlug = loftSocketPlug(contour, 26, -1, 0.34, 3);
  {
    const hLo = [-18, 31, headPlug.from - 1];
    const hHi = [18, 61, 44];
    const hPivot = [0, 41, 26];
    const hDims = hLo.map((n, i) => hHi[i] - n + 1);
    r.bone('head', 'neck', hPivot, hDims, hPivot.map((v, i) => v - hLo[i]), (g) => {
      const [a, b, c] = hLo;
      const point = (x, y, z, color, matKey) => g.set(x - a, y - b, z - c, color, matKey);
      const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
      const rod = (nodes, color) =>
        g.sculptTaperedSpine(nodes.map(([x, y, z, rad]) => ({ x: x - a, y: y - b, z: z - c, r: rad })), { color, stepsPerSeg: 44 });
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
      loft(contour, 26, 42, (x, y, z, v, u, depth) => {
        if (z >= 35 && z <= 37 && Math.abs(x) <= 2) {
          const dome = Math.abs(x) <= 1 ? 42 : 41;
          if (y < dome) return null;
          if (y === dome) return pal.palate;
        }
        return mouth.upper(x, y, z, v, u, depth);
      });

      const bm = broadMuzzle ? 1 : 0;
      for (const s of [-1, 1]) {
        // Crescent bovine horns: ivory base curving outward, forward & upward to dark tips
        rod(
          [
            [s * (5.2 + bm * 0.6), 47.6, 28.5, 2.3],
            [s * (9.5 + bm * 0.8), 49.4, 29.2, 1.9],
            [s * (13.4 + bm * 0.8), 52.6, 31.0, 1.45],
            [s * (14.4 + bm * 0.8), 57.0, 33.4, 0.95],
          ],
          (x, y) => (y >= 54 ? pal.hornTip : y >= 50 ? pal.hornMid : pal.hornBase)
        );

        // Wide lateral bovine ears set below the horn bases
        rod(
          [
            [s * (6.8 + bm * 0.6), 44.8, 27.6, 1.7],
            [s * (11.2 + bm * 0.7), 44.2, 27.0, 1.6],
            [s * (14.2 + bm * 0.7), 43.2, 26.8, 1.15],
          ],
          (x, y, z) => (z >= 27.2 && Math.abs(x) >= 9 ? pal.earInner : pal.coatDark)
        );

        // Option B recessed warm-amber bovine eyes (`eye_cornea` + `eyelid_skin`)
        const ex = 8 + bm;
        for (let dy = 0; dy <= 1; dy += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            clear(s * (ex + 1), 43 + dy, 32 + dz);
            point(s * (ex - 2), 43 + dy, 32 + dz, pal.eyeDark);
            const col = (dy === 1 && dz === 1) ? 0xf8fbff : (dy === 0 && dz === 0) ? pal.eyeDark : 0xdea84c;
            point(s * (ex - 1), 43 + dy, 32 + dz, col, 'eye_cornea');
            point(s * ex, 43 + dy, 32 + dz, col, 'eye_cornea');
          }
        }
        for (let dz = -1; dz <= 1; dz += 1) {
          point(s * ex, 45, 32 + dz, pal.coatDark, 'eyelid_skin');
          point(s * (ex - 1), 45, 32 + dz, pal.coatDark, 'eyelid_skin');
          point(s * ex, 42, 32 + dz, pal.coatDark, 'eyelid_skin');
        }

        // Wide dark nostrils on the moist muzzle pad
        const nx = Math.round(s * (2.2 + bm * 0.8));
        point(nx, 39, 42, pal.nostril);
        point(nx, 39, 41, pal.nostril);
        point(nx + s, 39, 41, pal.nostril);
      }
    });
  }

  // 5. Jaw (lower mandible, pink bovine tongue pad & condyle hinge socket)
  part('jaw', 'head', hinge, [-12, 31, 24], [12, 45, 43], ({ loft, rod, point }) => {
    mouth.condyle({ rod });
    loft(contour, 29, 42, (x, y, z, v, u, depth) => {
      if (z <= mouth.meta.back && (v < -0.58 || Math.abs(u) > 0.88)) return null;
      if (z >= 35 && z <= 37 && Math.abs(x) <= 3 && y >= 35) return null;
      return mouth.lower(x, y, z, v, u, depth);
    });
    // Raised fleshy bovine tongue pad along anterior oral floor
    for (let z = 38; z <= 40; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const peak = Math.abs(x) <= 1 && z <= 39 ? 37 : 36;
        for (let y = 35; y <= peak; y += 1) {
          point(x, y, z, pal.tongue);
        }
      }
    }
  });

  // 6. Tail (2-bone drooping bovine tail with bushy dark-brown switch)
  part('tail_0', 'pelvis', [0, 42, -24], [-4, 27, -29], [4, 46, -19], ({ rod }) => {
    rod(
      [
        [0, 42.2, -20.5, 2.3],
        [0, 42.0, -24.0, 2.1],
        [0, 39.2, -26.5, 1.7],
        [0, 30.0, -27.0, 1.5],
      ],
      pal.coatMid
    );
  });

  part('tail_1', 'tail_0', [0, 30, -27], [-4, 14, -31], [4, 34, -24], ({ rod }) => {
    rod(
      [
        [0, 33.0, -27.0, 1.7],
        [0, 30.0, -27.0, 1.6],
        [0, 22.0, -27.4, 1.4],
        [0, 18.0, -27.6, 2.3],
        [0, 15.6, -27.6, 1.5],
      ],
      (x, y) => (y <= 20 ? pal.tailTuft : pal.coatDark)
    );
  });

  // 7. Four Limbs (12 bones: leg_*, shin_*, hoof_*; cloven hooves strictly grounded at y = 0)
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'L' : 'R';
    const xLo = (a, b) => (s < 0 ? Math.min(-a, -b) : Math.min(a, b));
    const xHi = (a, b) => (s < 0 ? Math.max(-a, -b) : Math.max(a, b));

    // Forelimb: leg_F* -> shin_F* -> hoof_F*
    part(
      `leg_F${tag}_upper`,
      'torso',
      [s * 8, 30, 10],
      [xLo(2, 14), 14, 4],
      [xHi(2, 14), 39, 16],
      ({ rod }) => {
        rod(
          [
            [s * 6.5, 35.5, 10.0, 4.4],
            [s * 8.0, 30.0, 10.0, 4.0],
            [s * 8.0, 22.0, 10.0, 3.2],
            [s * 8.0, 17.0, 10.0, 2.8],
          ],
          (x, y) => (y >= 28 ? pal.coatDark : pal.coatMid)
        );
      }
    );

    part(
      `leg_F${tag}_lower`,
      `leg_F${tag}_upper`,
      [s * 8, 17, 10],
      [xLo(4, 12), 4, 6],
      [xHi(4, 12), 22, 14],
      ({ rod }) => {
        rod(
          [
            [s * 8.0, 20.8, 10.0, 3.0],
            [s * 8.0, 17.0, 10.0, 2.8],
            [s * 8.0, 10.5, 10.0, 2.3],
            [s * 8.0, 5.0, 10.0, 2.2],
          ],
          pal.coatMid
        );
      }
    );

    part(
      `hoof_F${tag}`,
      `leg_F${tag}_lower`,
      [s * 8, 5, 10],
      [xLo(4, 12), 0, 6],
      [xHi(4, 12), 10, 14],
      ({ rod, point }) => {
        paintClovenHoof(rod, point, s * 8, 10, pal);
      }
    );

    // Hindlimb: leg_B* -> shin_B* -> hoof_B*
    part(
      `leg_B${tag}_upper`,
      'pelvis',
      [s * 8, 31, -16],
      [xLo(2, 14), 15, -24],
      [xHi(2, 14), 40, -10],
      ({ rod }) => {
        rod(
          [
            [s * 6.5, 36.2, -15.0, 4.8],
            [s * 8.0, 31.0, -16.0, 4.4],
            [s * 8.0, 24.0, -17.5, 3.5],
            [s * 8.0, 18.0, -19.0, 3.0],
          ],
          (x, y) => (y >= 29 ? pal.coatMid : pal.coatDark)
        );
      }
    );

    part(
      `leg_B${tag}_lower`,
      `leg_B${tag}_upper`,
      [s * 8, 18, -19],
      [xLo(4, 12), 4, -23],
      [xHi(4, 12), 23, -14],
      ({ rod }) => {
        rod(
          [
            [s * 8.0, 21.8, -18.0, 3.1],
            [s * 8.0, 18.0, -19.0, 2.9],
            [s * 8.0, 11.5, -18.5, 2.4],
            [s * 8.0, 5.0, -18.0, 2.2],
          ],
          pal.coatMid
        );
      }
    );

    part(
      `hoof_B${tag}`,
      `leg_B${tag}_lower`,
      [s * 8, 5, -18],
      [xLo(4, 12), 0, -22],
      [xHi(4, 12), 10, -14],
      ({ rod, point }) => {
        paintClovenHoof(rod, point, s * 8, -18, pal);
      }
    );
  }

  return r.complete();
}

export const entry = _w7bWrapAssetEntry(Object.freeze({
  id: 'c4_wildlife_cattle',
  name: '牧场黄牛',
  category: 'fauna',
  creatureFamily: {
    version: 1,
    id: 'cattle',
    ranks: ['adult'],
    forms: ['base', 'broad_muzzle'],
  },
  motionProfile,
  availableActions,
  buildVisual,
}));

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
