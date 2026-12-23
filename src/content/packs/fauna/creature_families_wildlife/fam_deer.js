import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "deer_cervid",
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
      eyelidHex: "#5a4634",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.12,
      eyeGlowHex: "#d9a452",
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
        -0.15,
        0,
        0.125
      ],
      "max": [
        -0.1,
        0.05,
        0.2
      ]
    },
    "center": [
      -0.125,
      0.025,
      0.1625
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "HorizontalRect",
    "irisHex": "#d9a452",
    "eyelidHex": "#5a4634",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.125,
        0,
        0.125
      ],
      "max": [
        0.175,
        0.05,
        0.2
      ]
    },
    "center": [
      0.15,
      0.025,
      0.1625
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "HorizontalRect",
    "irisHex": "#d9a452",
    "eyelidHex": "#5a4634",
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
  strideHz: 1.52,
  idle: 'graze',
  counter: 0.075,
  breath: 0.006,
  curiosity: 0.16,
  tailLag: 0.55,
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

// Deterministic spatial hash for fur mottling and sika fawn/adult spots.
function spotHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function makePalette(isYoung, isStag) {
  if (isYoung) {
    return {
      coatBase: 0xc27e46,
      coatWarm: 0xd18e52,
      coatDark: 0x8f552b,
      dorsal: 0x6c3d1e,
      belly: 0xf0e1c8,
      spot: 0xf7eedd,
      rumpWhite: 0xf6f0e4,
      neckMane: 0xa66738,
      muzzleDark: 0x3b2a22,
      nose: 0x1e1816,
      eye: 0x151110,
      eyeRim: 0x5c3c28,
      earInner: 0xe6bfa8,
      hoof: 0x26211e,
      hoofEdge: 0x3b332d,
      antlerBase: 0x7b634b,
      antlerMid: 0xb09678,
      antlerTip: 0xe2d5be,
      gum: 0x2e2420,
      palate: 0x995358,
      tongue: 0xc97378,
    };
  }
  if (isStag) {
    return {
      coatBase: 0x8c5630,
      coatWarm: 0xa2683d,
      coatDark: 0x62391f,
      dorsal: 0x452614,
      belly: 0xe2d2b8,
      spot: 0xdcc7a4,
      rumpWhite: 0xf2ece0,
      neckMane: 0x4e301d,
      muzzleDark: 0x33241c,
      nose: 0x191514,
      eye: 0x120f0e,
      eyeRim: 0x4a2f20,
      earInner: 0xdab29b,
      hoof: 0x221d1a,
      hoofEdge: 0x38302a,
      antlerBase: 0x6e5339,
      antlerMid: 0xa88b68,
      antlerTip: 0xe8ddc6,
      gum: 0x2e2420,
      palate: 0x944d53,
      tongue: 0xc56e74,
    };
  }
  return {
    coatBase: 0xad6e3b,
    coatWarm: 0xc07e47,
    coatDark: 0x7c4a26,
    dorsal: 0x5a3218,
    belly: 0xecddc3,
    spot: 0xf0e1c4,
    rumpWhite: 0xf4eee2,
    neckMane: 0x8c5730,
    muzzleDark: 0x38271e,
    nose: 0x1b1615,
    eye: 0x13100f,
    eyeRim: 0x543624,
    earInner: 0xe3baa2,
    hoof: 0x241f1c,
    hoofEdge: 0x3a322c,
    antlerBase: 0x775c42,
    antlerMid: 0xad9170,
    antlerTip: 0xe5dac4,
    gum: 0x2e2420,
    palate: 0x965055,
    tongue: 0xc77076,
  };
}

// Trunk profile: smooth croup, tucked lumbar waist, deep chest and prominent withers.
const trunkProfile = axialProfile([
  [-21, 33.2, 2.2, 2.0],
  [-18, 34.4, 5.4, 5.2],
  [-14, 34.8, 7.6, 6.8],
  [-9, 34.2, 7.8, 6.9],
  [-4, 33.4, 6.8, 6.2],
  [2, 33.6, 6.9, 6.7],
  [8, 34.6, 7.8, 7.9],
  [13, 35.8, 8.2, 8.6],
  [17, 36.8, 7.2, 7.8],
  [20, 38.2, 5.0, 5.6],
  [22, 39.6, 3.0, 3.4],
]);

// Neck profile: graceful upward-forward sweep from withers to occiput (extended rear margin for plugs).
const neckProfile = axialProfile([
  [8, 34.6, 5.8, 6.2],
  [13, 36.4, 5.6, 6.0],
  [16, 39.6, 5.0, 5.4],
  [19, 43.8, 4.4, 4.8],
  [22, 48.2, 4.0, 4.4],
  [25, 52.8, 3.8, 4.2],
  [28, 56.2, 4.4, 4.6],
]);

// Head and muzzle profile (+Z toward snout tip), sized for clean oral cavity and condyle enclosure.
const headProfile = axialProfile([
  [18, 53.0, 3.8, 4.0],
  [22, 55.6, 4.6, 4.8],
  [25, 55.8, 6.4, 6.6],
  [28, 55.2, 6.8, 6.8],
  [31, 54.4, 6.4, 6.6],
  [34, 53.6, 5.8, 6.4],
  [38, 52.8, 5.2, 6.0],
  [42, 52.2, 4.6, 5.2],
  [45, 51.8, 3.6, 4.0],
  [47, 51.5, 2.4, 2.5],
]);

// Short deer tail profile (-Z backward, extended forward margin for pelvis socket plug).
const tailProfile = axialProfile([
  [-26, 32.0, 1.4, 1.4],
  [-24, 33.2, 2.4, 2.5],
  [-21, 34.4, 3.0, 3.2],
  [-17, 35.0, 3.2, 3.4],
  [-12, 35.0, 3.2, 3.4],
]);

function isSikaSpot(x, y, z, isYoung, isStag) {
  if (Math.abs(x) < 2 || y < 31 || z < -15 || z > 12) return false;
  const spacingZ = isYoung ? 3 : 4;
  const spacingY = isYoung ? 3 : 4;
  const cellZ = Math.round(z / spacingZ);
  const cellY = Math.round(y / spacingY);
  const jz = cellZ * spacingZ + ((cellY & 1) ? 1 : 0);
  const jy = cellY * spacingY;
  const dz = z - jz;
  const dy = y - jy;
  if (dz * dz + dy * dy > 1.3) return false;
  const h = spotHash(Math.abs(x) > 0 ? 1 : 0, cellY + 19, cellZ + 37);
  if (isYoung) return h > 0.28;
  if (isStag) return h > 0.72 && y > 34;
  return h > 0.56 && y > 33;
}

function shadeBody(pal, isYoung, isStag) {
  return (x, y, z, v, u) => {
    if (z <= -16 && v < 0.45 && Math.abs(u) < 0.78) return pal.rumpWhite;
    if (v < -0.52) return pal.belly;
    if (v < -0.34 && Math.abs(u) < 0.65) return pal.coatWarm;
    if (v > 0.74 && Math.abs(u) < 0.28) return pal.dorsal;
    if (Math.abs(u) > 0.58 && v > -0.15 && v < 0.72 && isSikaSpot(x, y, z, isYoung, isStag)) {
      return pal.spot;
    }
    if (isStag && z >= 12 && v < 0.25) return pal.neckMane;
    const noise = spotHash(x + 7, y + 13, z + 29);
    if (v > 0.32 && noise > 0.62) return pal.coatDark;
    if (noise < 0.34) return pal.coatWarm;
    return pal.coatBase;
  };
}

function shadeNeck(pal, isStag) {
  return (x, y, z, v, u) => {
    if (v < -0.45 && Math.abs(u) < 0.55) return pal.belly;
    if (v > 0.72 && Math.abs(u) < 0.32) return pal.dorsal;
    if (isStag && z < 23 && v < 0.35) return pal.neckMane;
    const noise = spotHash(x + 11, y + 3, z + 5);
    return noise < 0.36 ? pal.coatWarm : noise > 0.76 ? pal.coatDark : pal.coatBase;
  };
}

function shadeHead(pal) {
  return (_x, _y, z, v, u) => {
    if (z >= 45 && v > -0.2) return pal.nose;
    if (z >= 41 && v < 0.25) return pal.muzzleDark;
    if (z >= 27 && z <= 35 && v < -0.25 && Math.abs(u) > 0.6) return pal.belly;
    if (v > 0.72 && Math.abs(u) < 0.35 && z <= 36) return pal.dorsal;
    return v > 0.25 ? pal.coatBase : pal.coatWarm;
  };
}

function sculptAntlerSide(draw, side, pal, isYoung) {
  const s = side;
  if (isYoung) {
    draw.rod([[s * 2.4, 61.0, 26.2, 1.0], [s * 2.8, 63.4, 26.0, 0.8]], pal.antlerBase);
    return;
  }
  draw.rod(
    [
      [s * 2.2, 60.5, 26.5, 1.35],
      [s * 3.6, 64.0, 26.0, 1.15],
      [s * 5.8, 68.2, 24.4, 1.0],
      [s * 7.8, 72.8, 23.4, 0.9],
      [s * 8.4, 77.2, 24.8, 0.7],
    ],
    pal.antlerBase,
  );
  draw.rod(
    [
      [s * 5.8, 68.2, 24.4, 0.95],
      [s * 7.8, 72.8, 23.4, 0.85],
      [s * 8.4, 77.4, 25.0, 0.65],
    ],
    pal.antlerMid,
  );
  draw.rod(
    [
      [s * 8.2, 75.8, 24.4, 0.72],
      [s * 8.0, 79.2, 26.2, 0.55],
    ],
    pal.antlerTip,
  );
  draw.rod(
    [
      [s * 4.0, 65.0, 25.6, 0.9],
      [s * 4.8, 67.2, 28.6, 0.72],
      [s * 4.6, 69.4, 30.8, 0.55],
    ],
    pal.antlerMid,
  );
  draw.rod(
    [
      [s * 4.7, 68.4, 29.8, 0.62],
      [s * 4.5, 70.2, 31.6, 0.5],
    ],
    pal.antlerTip,
  );
  draw.rod(
    [
      [s * 7.2, 71.6, 23.6, 0.82],
      [s * 9.8, 75.0, 21.8, 0.68],
      [s * 10.6, 78.2, 21.2, 0.52],
    ],
    pal.antlerTip,
  );
  draw.rod(
    [
      [s * 6.8, 70.4, 24.0, 0.78],
      [s * 6.0, 74.2, 26.8, 0.62],
      [s * 5.6, 77.0, 28.4, 0.5],
    ],
    pal.antlerTip,
  );
}

function sculptHoof(draw, cx, cz, pal) {
  draw.rod(
    [
      [cx, 8.2, cz, 2.2],
      [cx, 5.2, cz + 0.4, 1.9],
      [cx, 2.6, cz + 1.0, 2.0],
    ],
    pal.coatDark,
  );
  for (let y = 0; y <= 2; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 3; dz++) {
        if (dx === 0 && dz === 3 && y === 0) continue;
        if (Math.abs(dx) === 2 && (dz === -1 || dz === 3)) continue;
        const c = (y === 2 || dz === -1) ? pal.hoofEdge : pal.hoof;
        draw.point(cx + dx, y, cz + dz, c);
      }
    }
  }
  draw.point(cx - 1, 3, cz - 1, pal.hoofEdge);
  draw.point(cx + 1, 3, cz - 1, pal.hoofEdge);
}

function _w7b_orig_buildVisual(ctx = {}) {
  const look = ctx.look ?? {};
  const isYoung = look.rank === 'young';
  const isForked = look.form === 'forked_antler';
  const isStag = !isYoung && isForked;
  const vs = isYoung ? 0.018 : 0.025;
  const pal = makePalette(isYoung, isStag);

  const headSkin = shadeHead(pal);
  const mouth = oralSculpt(headProfile, {
    hinge: [0, 53, 27],
    lip: (z) => Math.round(54.2 - Math.max(0, z - 27) * 0.14),
    tip: 46,
    skin: headSkin,
    gum: pal.gum,
    palate: pal.palate,
    tongue: pal.tongue,
  });

  const model = rig('c4_wildlife_deer', vs, 'quadruped', ctx, {
    oral: mouth.meta,
    motionProfile,
    availableActions,
  });
  const part = sculptor(model);

  const bodyShade = shadeBody(pal, isYoung, isStag);
  const neckShade = shadeNeck(pal, isStag);

  // 1. Pelvis / Hindquarters (main root child).
  part('pelvis', 'root', [0, 33, -9], [-11, 24, -22], [11, 44, 3], (draw) => {
    draw.loft(trunkProfile, -21, 1, bodyShade);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.5, 33.5, -12.0, 4.2],
          [s * 6.5, 32.5, -12.0, 3.6],
        ],
        pal.coatBase,
      );
    }
  });

  // 2. Torso / Ribcage & Withers (socket-plugged into pelvis).
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 33, -2], [-11, 23, -10], [11, 47, 23], (draw) => {
    draw.loft(trunkProfile, -2, 21, bodyShade);
    torsoPlug.draw(draw.loft, pal.coatDark);
    draw.rod(
      [
        [0, 40.5, 8.0, 3.8],
        [0, 43.2, 13.0, 4.2],
        [0, 41.8, 17.5, 3.6],
      ],
      pal.coatDark,
    );
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.5, 33.5, 12.0, 4.2],
          [s * 6.5, 32.5, 12.0, 3.6],
        ],
        pal.coatBase,
      );
    }
  });

  // 3. Short Tail with white underside (socket-plugged into pelvis).
  const tailPlug = loftSocketPlug(tailProfile, -19, 1, 0.42, 2);
  part('tail_0', 'pelvis', [0, 35, -19], [-5, 29, -27], [5, 40, -12], (draw) => {
    draw.loft(tailProfile, -26, -18, (_x, _y, z, v) => {
      if (v < 0.05 || z <= -24) return pal.rumpWhite;
      return v > 0.55 ? pal.dorsal : pal.coatDark;
    });
    tailPlug.draw(draw.loft, pal.coatDark);
  });

  // 4. Lower Neck (socket-plugged into torso).
  const neck0Plug = loftSocketPlug(neckProfile, 16, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 40, 16], [-7, 29, 8], [7, 54, 25], (draw) => {
    draw.loft(neckProfile, 16, 23, neckShade);
    neck0Plug.draw(draw.loft, isStag ? pal.neckMane : pal.coatDark);
  });

  // 5. Upper Neck (socket-plugged into lower neck).
  const neck1Plug = loftSocketPlug(neckProfile, 22, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 48, 22], [-7, 38, 14], [7, 62, 31], (draw) => {
    draw.loft(neckProfile, 22, 28, neckShade);
    neck1Plug.draw(draw.loft, isStag ? pal.neckMane : pal.coatBase);
  });

  // 6. Head (cranium, eyes, muzzle, oral upper cavity, optional antlers).
  const headPlug = loftSocketPlug(headProfile, 26, -1, 0.45, 2);
  const headHiY = isStag ? 82 : (isYoung && isForked ? 67 : 65);
  const headSpanX = isStag ? 13 : 9;
  {
    const hLo = [-headSpanX, 46, 18];
    const hHi = [headSpanX, headHiY, 48];
    const hPivot = [0, 56, 26];
    const hDims = hLo.map((n, i) => hHi[i] - n + 1);
    model.bone('head', 'neck_1', hPivot, hDims, hPivot.map((v, i) => v - hLo[i]), (g) => {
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
      const draw = { point, clear, rod, loft };
      draw.loft(headProfile, 23, 47, mouth.upper);
      headPlug.draw(draw.loft, pal.coatBase);
      draw.rod([[-6, 53, 26, 4.2], [6, 53, 26, 4.2]], pal.coatBase);

      // Option B recessed warm-amber cervid eyes (`eye_cornea` + `eyelid_skin`)
      for (const s of [-1, 1]) {
        for (let dy = 0; dy <= 1; dy += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            clear(s * 7, 56 + dy, 32 + dz);
            point(s * 4, 56 + dy, 32 + dz, pal.eye);
            const col = (dy === 1 && dz === 1) ? 0xf8fbff : (dy === 0 && dz === 0) ? pal.eye : 0xd9a452;
            point(s * 5, 56 + dy, 32 + dz, col, 'eye_cornea');
            point(s * 6, 56 + dy, 32 + dz, col, 'eye_cornea');
          }
        }
        for (let dz = -1; dz <= 1; dz += 1) {
          point(s * 5, 58, 32 + dz, pal.eyeRim, 'eyelid_skin');
          point(s * 6, 58, 32 + dz, pal.eyeRim, 'eyelid_skin');
          point(s * 5, 55, 32 + dz, pal.eyeRim, 'eyelid_skin');
          point(s * 6, 55, 32 + dz, pal.eyeRim, 'eyelid_skin');
        }
      }

      if (isForked) {
        sculptAntlerSide(draw, -1, pal, isYoung);
        sculptAntlerSide(draw, 1, pal, isYoung);
      }
    });
  }

  // 7. Articulated Lower Jaw with tongue, gums and hinge condyle.
  part('jaw', 'head', [0, 53, 27], [-10, 45, 22], [10, 58, 47], (draw) => {
    draw.loft(headProfile, 26, 46, mouth.lower);
    mouth.condyle(draw);
  });

  // 8 & 9. Alert Leaf-Shaped Deer Ears.
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -13 : 1;
    const xHi = s < 0 ? -1 : 13;
    part(name, 'head', [s * 5, 60, 25], [xLo, 56, 21], [xHi, 72, 29], (draw) => {
      draw.rod(
        [
          [s * 3.0, 59.0, 25.5, 2.4],
          [s * 5.2, 60.8, 25.0, 2.2],
          [s * 7.8, 64.5, 24.4, 2.2],
          [s * 9.8, 68.2, 24.2, 1.5],
          [s * 10.8, 70.0, 24.2, 0.9],
        ],
        pal.coatBase,
      );
      draw.rod(
        [
          [s * 6.0, 62.2, 25.4, 1.2],
          [s * 8.0, 65.2, 25.2, 1.3],
          [s * 9.4, 67.6, 25.0, 0.9],
        ],
        pal.earInner,
      );
      draw.point(s * 10, 69, 24, pal.dorsal);
      draw.point(s * 11, 70, 24, pal.dorsal);
    });
  }

  // 10-15. Forelegs (Upper, Lower Cannon, Cloven Hoof).
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 6;
    const cz = 12;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'torso', [cx, 32, cz], [cx - 4, 17, cz - 5], [cx + 4, 37, cz + 5], (draw) => {
      draw.rod(
        [
          [cx - s * 1.2, 34.5, cz, 3.4],
          [cx, 31.0, cz + 0.3, 3.0],
          [cx, 25.0, cz - 0.5, 2.4],
          [cx, 19.5, cz, 2.2],
        ],
        pal.coatBase,
      );
    });

    part(lowerName, upperName, [cx, 20, cz], [cx - 4, 3, cz - 4], [cx + 4, 24, cz + 4], (draw) => {
      draw.rod(
        [
          [cx, 22.5, cz, 2.4],
          [cx, 18.0, cz, 2.0],
          [cx, 11.5, cz - 0.2, 1.85],
          [cx, 5.0, cz, 2.0],
        ],
        pal.coatWarm,
      );
    });

    part(hoofName, lowerName, [cx, 5, cz], [cx - 4, 0, cz - 4], [cx + 4, 10, cz + 5], (draw) => {
      sculptHoof(draw, cx, cz, pal);
    });
  }

  // 16-21. Hindlegs (Muscular Haunch/Thigh, Hock & Cannon, Cloven Hoof).
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 6;
    const hipZ = -12;
    const hockZ = -15;
    const hoofZ = -13;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'pelvis', [cx, 32, hipZ], [cx - 4, 18, hockZ - 4], [cx + 4, 37, hipZ + 5], (draw) => {
      draw.rod(
        [
          [cx - s * 1.2, 34.5, hipZ, 3.8],
          [cx, 30.5, hipZ + 0.5, 3.4],
          [cx, 25.5, hipZ - 1.2, 2.7],
          [cx, 20.5, hockZ, 2.4],
        ],
        pal.coatBase,
      );
    });

    part(lowerName, upperName, [cx, 21, hockZ], [cx - 4, 3, hockZ - 4], [cx + 4, 25, hoofZ + 4], (draw) => {
      draw.rod(
        [
          [cx, 23.2, hockZ + 0.6, 2.5],
          [cx, 19.5, hockZ - 0.4, 2.2],
          [cx, 12.0, hoofZ - 0.8, 1.9],
          [cx, 5.0, hoofZ, 2.0],
        ],
        pal.coatWarm,
      );
    });

    part(hoofName, lowerName, [cx, 5, hoofZ], [cx - 4, 0, hoofZ - 4], [cx + 4, 10, hoofZ + 5], (draw) => {
      sculptHoof(draw, cx, hoofZ, pal);
    });
  }

  return model.complete();
}

export const entry = _w7bWrapAssetEntry(Object.freeze({
  id: 'c4_wildlife_deer',
  name: '林地无角母鹿',
  category: 'fauna',
  creatureFamily: Object.freeze({
    version: 1,
    id: 'deer',
    ranks: Object.freeze(['adult', 'young']),
    forms: Object.freeze(['base', 'forked_antler']),
  }),
  motionProfile,
  availableActions,
  buildVisual,
}));

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
