import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "rodent_lagomorph",
  archetype: "digitigrade_predator",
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
      eyelidHex: "#4a3c32",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#dca656",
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
        -0.076,
        0.019,
        0.057
      ],
      "max": [
        -0.057,
        0.038,
        0.0855
      ]
    },
    "center": [
      -0.0665,
      0.0285,
      0.0713
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0095,
    "pupilShape": "Round",
    "irisHex": "#dca656",
    "eyelidHex": "#4a3c32",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0665,
        0.019,
        0.057
      ],
      "max": [
        0.0855,
        0.038,
        0.0855
      ]
    },
    "center": [
      0.076,
      0.0285,
      0.0713
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0095,
    "pupilShape": "Round",
    "irisHex": "#dca656",
    "eyelidHex": "#4a3c32",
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
  strideHz: 1.95,
  idle: 'graze',
  counter: 0.05,
  breath: 0.005,
  curiosity: 0.22,
  crestLag: 0.22,
  tailLag: 0.45,
});

export const availableActions = Object.freeze([
  'idle',
  'hit_flinch',
  'death',
  'walk',
  'sleep',
  'graze',
  'run',
]);

function hashCell(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function createPalette(young) {
  return {
    backDark: young ? 0x625545 : 0x4f4335,
    backMid: young ? 0x897963 : 0x7a6a55,
    backLight: young ? 0x9c8b73 : 0x8e7c64,
    flank: young ? 0xaa987e : 0x9c896e,
    flankWarm: young ? 0xb4a286 : 0xa69173,
    belly: 0xece5d6,
    bellyEdge: 0xd9cfbc,
    eyeRing: 0xe2d8c5,
    earInner: 0xc99fa1,
    earInnerDeep: 0xb48a8e,
    earTip: 0x1f1c19,
    nose: 0xa67375,
    eyeDark: 0x16110e,
    eyeIris: 0xdca656,
    eyeGlint: 0xf4f0e8,
    tailTop: 0x433930,
    tailFluff: 0xf3ede2,
    pawPad: 0x8d7c68,
    gum: 0x2e2420,
    palate: 0x76434f,
    tongue: 0xc27b86,
  };
}

function makeProfile(young) {
  const w = young ? 1.06 : 1.0;
  const h = young ? 1.05 : 1.0;
  return axialProfile([
    [-27, 21.5, 4.4 * w, 4.4 * h],
    [-22, 24.0, 9.2 * w, 8.8 * h],
    [-14, 26.8, 11.4 * w, 10.8 * h],
    [-5, 25.8, 10.6 * w, 10.0 * h],
    [3, 23.8, 9.2 * w, 8.8 * h],
    [9, 24.0, 7.8 * w, 7.6 * h],
    [14, 25.8, 8.2 * w, 8.0 * h],
    [19, 26.2, 8.2 * w, 7.8 * h],
    [25, 25.2, 6.8 * w, 6.6 * h],
    [30, 24.4, 5.2 * w, 5.0 * h],
    [32, 24.4, 2.8 * w, 2.8 * h],
  ]);
}

function makeFurShader(pal) {
  return (x, y, z, v, u) => {
    const n = hashCell(x, y, z);
    if (v < -0.34 + 0.06 * Math.sin(z * 0.18)) {
      return v < -0.56 ? pal.belly : pal.bellyEdge;
    }
    if (z >= 17 && z <= 24 && Math.abs(u) > 0.66 && v > 0.08 && v < 0.58) {
      return pal.eyeRing;
    }
    if (v > 0.52) {
      if (Math.abs(u) < 0.34 && n < 0.55) return pal.backDark;
      return n < 0.4 ? pal.backMid : pal.backLight;
    }
    if (v > 0.05) {
      return n < 0.35 ? pal.backMid : n < 0.72 ? pal.backLight : pal.flank;
    }
    return n < 0.5 ? pal.flank : pal.flankWarm;
  };
}

function sculptEar(point, s, longEar, young, pal) {
  const len = longEar ? (young ? 23 : 27) : (young ? 15 : 18);
  const baseX = s * 4.0;
  const baseY = 30.5;
  const baseZ = 16.0;

  // Deep ear root plug inside skull for LOD0/LOD1 continuity.
  for (let dy = -4; dy <= 1; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (dx * dx + dz * dz <= 5) {
          point(Math.round(baseX + dx), Math.round(baseY + dy), Math.round(baseZ + dz), pal.backMid);
        }
      }
    }
  }

  for (let i = 0; i <= len; i++) {
    const t = i / len;
    const spread = longEar ? (1.2 + 5.8 * t) : (1.4 + 4.2 * t);
    const backSweep = longEar ? (-0.6 - 4.2 * t - 1.5 * t * t) : (-1.5 - 8.2 * t - 2.2 * t * t);
    const lift = longEar ? (i * 1.06) : (i * 0.88);
    const cx = baseX + s * spread;
    const cy = baseY + lift;
    const cz = baseZ + backSweep;
    const width = (longEar ? 3.0 : 2.5) * Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92) + 1.0 * (1 - t);
    const wMax = Math.max(1, Math.round(width));

    for (let w = -wMax; w <= wMax; w++) {
      const edge = Math.abs(w) / (wMax + 0.5);
      const isTip = t > 0.82;
      const cup = edge < 0.58 && t > 0.12 && t < 0.86 ? 1 : 0;
      const px = Math.round(cx + s * w * 0.78);
      const py = Math.round(cy);
      const pzBack = Math.round(cz - 1);
      const pzFront = Math.round(cz);

      const outerCol = isTip ? pal.earTip : (t > 0.72 && edge > 0.55 ? pal.earTip : pal.backMid);
      const innerCol = isTip ? pal.earTip : (cup ? (edge < 0.28 ? pal.earInner : pal.earInnerDeep) : pal.backLight);

      point(px, py, pzBack, outerCol);
      point(px, py, pzFront, innerCol);
      if (t < 0.28) {
        point(px, py, pzFront + 1, pal.backMid);
      }
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const look = ctx.look ?? {};
  const young = look.rank === 'young';
  const longEar = look.form === 'long_ear';
  const vs = young ? 0.0068 : 0.0095;
  const pal = createPalette(young);
  const profile = makeProfile(young);
  const fur = makeFurShader(pal);
  const sleeve = (x, y, z, v) => (v < -0.35 ? pal.bellyEdge : pal.backMid);

  const hinge = [0, 24, 15];
  const mouth = oralSculpt(profile, {
    hinge,
    lip: z => Math.round(24.4 + (z - 15) * 0.03),
    tip: 32,
    baleen: false,
    skin: fur,
    gum: pal.gum,
    palate: pal.palate,
    tongue: pal.tongue,
  });

  const r = rig('c4_wildlife_hare', vs, 'quadruped', ctx, {
    limits: {
      jaw: { rx: [0, 0.5] },
      head: { bend: 0.2 },
      neck_0: { bend: 0.22 },
      torso: { bend: 0.22 },
    },
    oral: mouth.meta,
    lodStep: 2,
    motionProfile,
    availableActions,
  });

  const part = sculptor(r);

  // Pelvis (arched hindquarter / lumbar mass)
  part('pelvis', 'root', [0, 24, -14], [-14, 12, -28], [14, 39, -3], ({ loft }) => {
    loft(profile, -27, -5, fur);
  });

  // Torso (ribcage & shoulders)
  const torsoPlug = loftSocketPlug(profile, -5, -1, 0.22, 2);
  part('torso', 'pelvis', [0, 25, -5], [-14, 12, torsoPlug.from], [14, 39, 10], ({ loft }) => {
    torsoPlug.draw(loft, sleeve);
    loft(profile, -5, 8, fur);
  });

  // Short muscular neck
  const neckPlug = loftSocketPlug(profile, 8, -1, 0.22, 2);
  part('neck_0', 'torso', [0, 24, 8], [-11, 13, neckPlug.from], [11, 36, 16], ({ loft }) => {
    neckPlug.draw(loft, sleeve);
    loft(profile, 8, 14, fur);
  });

  // Sculpted lagomorph head with cleft lip, prominent eyes, and oral roof
  const headPlug = loftSocketPlug(profile, 14, -1, 0.2, 2);
  {
    const hLo = [-11, 14, Math.min(headPlug.from, 9)];
    const hHi = [11, 38, 33];
    const hPivot = [0, 26, 14];
    const hDims = hLo.map((n, i) => hHi[i] - n + 1);
    r.bone('head', 'neck_0', hPivot, hDims, hPivot.map((v, i) => v - hLo[i]), (g) => {
      const [a, b, c] = hLo;
      const point = (x, y, z, color, matKey) => g.set(x - a, y - b, z - c, color, matKey);
      const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
      const rod = (nodes, color) =>
        g.sculptTaperedSpine(nodes.map(([x, y, z, rad]) => ({ x: x - a, y: y - b, z: z - c, r: rad })), { color, stepsPerSeg: 44 });
      function loft(prof, start, end, shade) {
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = prof(z);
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
      // Solid rear-cheek/throat enclosure around jaw condyle so opening jaw never tears throat
      loft(profile, 10, 14, sleeve);
      loft(profile, 14, 32, (x, y, z, v, u, depth) => mouth.upper(x, y, z, v, u, depth));
      mouth.dentition({ point }, true);

      // Ensure complete throat seal across probe aperture behind back plane
      for (let z = hinge[2]; z <= mouth.meta.back; z++) {
        for (let y = hinge[1] - 3; y <= hinge[1] + 3; y++) {
          for (let x = -4; x <= 4; x++) {
            point(x, y, z, mouth.meta.throat);
          }
        }
      }

      // Cheek fullness and Option B recessed warm-amber hare eyes (`eye_cornea` + `eyelid_skin`)
      for (const s of [-1, 1]) {
        rod([[s * 5.2, 26.2, 18.0, 2.8], [s * 5.6, 25.2, 24.0, 2.1]], pal.flank);
        for (let dy = 0; dy <= 1; dy += 1) {
          for (let dz = 0; dz <= 2; dz += 1) {
            clear(s * 9, 28 + dy, 20 + dz);
            point(s * 6, 28 + dy, 20 + dz, pal.eyeDark);
            const col = (dy === 1 && dz === 2) ? pal.eyeGlint : (dy === 0 && dz === 1) ? pal.eyeDark : 0xdca656;
            point(s * 7, 28 + dy, 20 + dz, col, 'eye_cornea');
            point(s * 8, 28 + dy, 20 + dz, col, 'eye_cornea');
          }
        }
        for (let dz = 0; dz <= 2; dz += 1) {
          point(s * 7, 30, 20 + dz, pal.flank, 'eyelid_skin');
          point(s * 8, 30, 20 + dz, pal.flank, 'eyelid_skin');
          point(s * 8, 27, 20 + dz, pal.flank, 'eyelid_skin');
        }
      }

      // Pinkish nose tip and cleft upper lip detail
      for (let x = -1; x <= 1; x++) {
        point(x, 25, 32, pal.nose);
        point(x, 26, 32, pal.nose);
      }
      point(0, 24, 32, pal.backDark);
    });
  }

  // Lower jaw with sculpted tongue, gum, incisors, and condyle
  part('jaw', 'head', hinge, [-7, 15, 11], [7, 29, 33], ({ loft, rod, point }) => {
    mouth.condyle({ rod });
    loft(profile, hinge[2], 32, (x, y, z, v, u, depth) => {
      if (z <= mouth.meta.back && (v < -0.46 || Math.abs(u) > 0.86)) return null;
      return mouth.lower(x, y, z, v, u, depth);
    });
    // Prominent lower lagomorph incisors at the front of the jaw
    for (const s of [-1, 1]) {
      point(s, 23, 30, mouth.meta.teeth);
      point(s, 24, 30, mouth.meta.teeth);
    }
  });

  // Ears (base vs long_ear)
  for (const s of [-1, 1]) {
    const earName = s < 0 ? 'ear_L' : 'ear_R';
    const xLo = s < 0 ? -18 : 0;
    const xHi = s < 0 ? 0 : 18;
    part(earName, 'head', [s * 4, 30, 16], [xLo, 25, -4], [xHi, 62, 21], ({ point }) => {
      sculptEar(point, s, longEar, young, pal);
    });
  }

  // Fluffy upturned cotton-ball tail
  const tailPlug = loftSocketPlug(profile, -25, 1, 0.25, 2);
  part('tail_0', 'pelvis', [0, 23, -25], [-6, 17, -34], [6, 33, tailPlug.to], ({ loft, rod, point }) => {
    tailPlug.draw(loft, sleeve);
    rod([[0, 23, -25, 3.2], [0, 25, -28, 3.6], [0, 28, -31, 2.8]], pal.tailFluff);
    for (let z = -33; z <= -25; z++) {
      for (let x = -3; x <= 3; x++) {
        for (let y = 25; y <= 31; y++) {
          const dx = x / 3.2;
          const dy = (y - 27.5) / 3.2;
          const dz = (z + 29.0) / 3.5;
          if (dx * dx + dy * dy + dz * dz <= 1.0) {
            point(x, y, z, y >= 28 && z > -31 ? pal.tailTop : pal.tailFluff);
          }
        }
      }
    }
  });

  // Limbs: powerful long hind legs + slender agile forelegs; all 4 paws strictly at y = 0
  for (const s of [-1, 1]) {
    const fTag = s < 0 ? 'FL' : 'FR';
    const bTag = s < 0 ? 'BL' : 'BR';
    const fxLo = s < 0 ? -13 : 2;
    const fxHi = s < 0 ? -2 : 13;
    const bxLo = s < 0 ? -16 : 3;
    const bxHi = s < 0 ? -3 : 16;

    // Foreleg upper (shoulder to elbow)
    part(`leg_${fTag}_upper`, 'torso', [s * 7, 18, 3], [fxLo, 8, -3], [fxHi, 25, 10], ({ rod }) => {
      rod([
        [s * 6.2, 21.5, 3.5, 3.5],
        [s * 7.2, 18.0, 3.2, 3.0],
        [s * 7.4, 14.0, 2.2, 2.6],
        [s * 7.4, 10.5, 1.4, 2.4],
      ], pal.flank);
    });

    // Foreleg lower (elbow to wrist)
    part(`leg_${fTag}_lower`, `leg_${fTag}_upper`, [s * 7, 11, 1], [fxLo, 1, -2], [fxHi, 15, 8], ({ rod }) => {
      rod([
        [s * 7.4, 13.5, 1.8, 2.6],
        [s * 7.4, 11.0, 1.4, 2.4],
        [s * 7.4, 6.8, 2.6, 2.2],
        [s * 7.4, 2.8, 3.6, 2.1],
      ], pal.flankWarm);
    });

    // Compact front paw, flat sole strictly at y = 0
    part(`paw_${fTag}`, `leg_${fTag}_lower`, [s * 7, 3, 4], [fxLo, 0, 0], [fxHi, 7, 11], ({ rod, point }) => {
      rod([[s * 7.4, 5.4, 3.0, 2.2], [s * 7.4, 2.6, 3.8, 2.1]], pal.flankWarm);
      for (let z = 2; z <= 9; z++) {
        const halfW = z >= 8 ? 1 : 2;
        for (let dx = -halfW; dx <= halfW; dx++) {
          const x = Math.round(s * 7.4 + dx);
          point(x, 0, z, pal.pawPad);
          point(x, 1, z, z >= 7 ? pal.bellyEdge : pal.flankWarm);
          if (z <= 7) point(x, 2, z, pal.flankWarm);
        }
      }
    });

    // Powerful muscular hind thigh / haunch
    part(`leg_${bTag}_upper`, 'pelvis', [s * 9, 22, -17], [bxLo, 9, -25], [bxHi, 30, -5], ({ rod }) => {
      rod([
        [s * 7.0, 24.5, -17.5, 5.4],
        [s * 8.8, 22.0, -17.0, 5.2],
        [s * 9.6, 17.0, -13.5, 4.4],
        [s * 9.6, 12.2, -10.0, 3.4],
      ], pal.backLight);
    });

    // Long strong hind lower leg (knee down-back to hock)
    part(`leg_${bTag}_lower`, `leg_${bTag}_upper`, [s * 10, 12, -10], [bxLo, 1, -22], [bxHi, 17, -6], ({ rod }) => {
      rod([
        [s * 9.6, 14.8, -11.5, 3.5],
        [s * 9.6, 12.2, -10.0, 3.2],
        [s * 9.6, 7.6, -14.5, 2.7],
        [s * 9.6, 3.2, -18.0, 2.4],
      ], pal.flank);
    });

    // Elongated grounded hare hind foot, flat sole strictly at y = 0
    part(`paw_${bTag}`, `leg_${bTag}_lower`, [s * 10, 3, -18], [bxLo, 0, -22], [bxHi, 8, -5], ({ rod, point }) => {
      rod([[s * 9.6, 6.2, -16.2, 2.6], [s * 9.6, 3.2, -18.0, 2.4]], pal.flank);
      for (let z = -20; z <= -7; z++) {
        const halfW = z >= -9 || z <= -19 ? 1 : 2;
        for (let dx = -halfW; dx <= halfW; dx++) {
          const x = Math.round(s * 9.6 + dx);
          point(x, 0, z, pal.pawPad);
          point(x, 1, z, z >= -10 ? pal.bellyEdge : pal.flankWarm);
          if (z <= -10) point(x, 2, z, pal.flankWarm);
        }
      }
    });
  }

  return r.complete();
}

export const entry = _w7bWrapAssetEntry(Object.freeze({
  id: 'c4_wildlife_hare',
  name: '草坡野兔',
  category: 'fauna',
  creatureFamily: {
    version: 1,
    id: 'hare',
    ranks: ['adult', 'young'],
    forms: ['base', 'long_ear'],
  },
  motionProfile,
  availableActions,
  buildVisual,
}));

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
