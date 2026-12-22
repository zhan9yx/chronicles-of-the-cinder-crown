/**
 * @file src/content/packs/fauna/creature_families_wildlife/fam_sheep.js
 * Session 4 P3+P4 Wildlife Creature Family - sheep (牧场绵羊, 4 looks: base/curled_fleece x std/deep_fleece).
 * Articulated V3 quadruped rig with layered wool-clump lofting, sculpted oral cavity,
 * deep overlapping joint sockets, and exact y = 0 four-hoof grounding across LOD0 and LOD1.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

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
        -0.095,
        0.038,
        0.076
      ],
      "max": [
        -0.057,
        0.076,
        0.133
      ]
    },
    "center": [
      -0.076,
      0.057,
      0.1045
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.019,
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
        0.076,
        0.038,
        0.076
      ],
      "max": [
        0.114,
        0.076,
        0.133
      ]
    },
    "center": [
      0.095,
      0.057,
      0.1045
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.019,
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


const motionProfile = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.5,
  trotHz: 2.35,
  headBob: 0.04,
  idle: 'graze',
  breath: 0.004,
  curiosity: 0.14,
  tailLag: 0.35,
});

const availableActions = Object.freeze([
  'backstep',
  'graze',
  'idle',
  'sleep',
  'walk',
]);

const creatureFamily = Object.freeze({
  version: 1,
  id: 'sheep',
  ranks: ['adult'],
  forms: ['base', 'curled_fleece'],
  looks: [
    { familyId: 'sheep', rank: 'adult', specialty: null, form: 'base', regional: null },
    { familyId: 'sheep', rank: 'adult', specialty: null, form: 'curled_fleece', regional: null },
    { familyId: 'sheep', rank: 'adult', specialty: null, form: 'base', regional: 'deep_fleece' },
    { familyId: 'sheep', rank: 'adult', specialty: null, form: 'curled_fleece', regional: 'deep_fleece' },
  ],
});

function woolHash(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) & 255;
}

function makePalette(isDeep) {
  if (isDeep) {
    return {
      woolBright: 0xf4f0e8,
      woolMain: 0xe4ddd0,
      woolWarm: 0xd4cab8,
      woolCrevice: 0xbcb09c,
      faceDark: 0x343033,
      faceMid: 0x454043,
      faceNose: 0x221f22,
      earInner: 0x6b5c5e,
      legDark: 0x2d292b,
      legMid: 0x3d383b,
      hoof: 0x19171a,
      hoofEdge: 0x282529,
      eyeIris: 0xc99c3a,
      eyePupil: 0x131114,
      gum: 0x2e2420,
      palate: 0x743e49,
      tongue: 0xc77480,
    };
  }
  return {
    woolBright: 0xf9f6ee,
    woolMain: 0xeee8da,
    woolWarm: 0xe0d7c5,
    woolCrevice: 0xc9beaa,
    faceDark: 0x312e30,
    faceMid: 0x433f42,
    faceNose: 0x1f1d20,
    earInner: 0x6f5e60,
    legDark: 0x2a2729,
    legMid: 0x3b373a,
    hoof: 0x181619,
    hoofEdge: 0x272428,
    eyeIris: 0xd1a33e,
    eyePupil: 0x121013,
    gum: 0x2e2420,
    palate: 0x78404b,
    tongue: 0xcc7884,
  };
}

function buildBodyProfile(isDeep) {
  const bx = isDeep ? 2.2 : 0;
  const by = isDeep ? 1.8 : 0;
  const nx = isDeep ? 1.6 : 0;
  return axialProfile([
    [-21, 31.0, 5.2 + bx * 0.5, 5.4 + by * 0.5],
    [-18, 31.8, 9.2 + bx, 9.6 + by],
    [-12, 32.0, 11.4 + bx, 11.2 + by],
    [-4, 31.6, 11.8 + bx, 11.4 + by],
    [4, 31.8, 11.6 + bx, 11.6 + by],
    [10, 32.6, 10.6 + bx, 10.8 + by],
    [14, 35.8, 7.6 + nx, 7.8 + nx * 0.8],
    [17, 39.2, 5.6 + nx * 0.4, 5.8 + nx * 0.3],
    [20, 40.4, 5.5, 5.8],
    [23, 39.8, 4.7, 5.0],
    [26, 39.0, 3.6, 3.9],
    [28, 38.6, 2.8, 3.1],
    [30, 38.4, 2.1, 2.3],
  ]);
}

function buildTailProfile(isDeep) {
  const s = isDeep ? 0.9 : 0;
  return axialProfile([
    [-29, 25.5, 1.4, 1.5],
    [-26, 27.6, 2.8 + s, 3.0 + s],
    [-23, 29.6, 3.4 + s, 3.6 + s],
    [-19, 31.2, 3.3 + s, 3.5 + s],
    [-13, 31.8, 3.2, 3.4],
  ]);
}

function stampWoolTufts(point, profile, zStart, zEnd, pal, isCurled, isDeep, distant) {
  if (distant) return;
  const zStep = isCurled ? 2 : 3;
  const angleCount = isCurled ? 12 : 10;
  for (let z = zStart; z <= zEnd; z += zStep) {
    const [cy, rx, ry] = profile(z);
    for (let i = 0; i < angleCount; i++) {
      const a = (i / angleCount) * Math.PI * 2 + (z % 4) * 0.24;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      // Skip directly under the narrow leg sockets so wool hangs naturally around them.
      if (sinA < -0.78 && Math.abs(cosA) > 0.25 && Math.abs(cosA) < 0.72) continue;

      const curlWave = isCurled ? 0.85 * Math.sin(z * 0.55 + i * 1.3) : 0;
      const skirtDrop = isDeep && sinA < -0.2 ? 1.5 : 0;
      const radX = rx + 0.55 + (isCurled ? 0.5 : 0.15) + curlWave * 0.45;
      const radY = ry + 0.45 + (isCurled ? 0.5 : 0.15) + skirtDrop + curlWave * 0.4;

      const px = Math.round(cosA * radX);
      const py = Math.round(cy + sinA * radY);
      const h = woolHash(px, py, z);
      const col = sinA < -0.35
        ? (h < 120 ? pal.woolCrevice : pal.woolWarm)
        : (h < 70 ? pal.woolWarm : pal.woolBright);

      point(px, py, z, col);
      if (isCurled || isDeep) {
        point(px, py, z + (h & 1 ? 1 : -1), h < 90 ? pal.woolMain : col);
      }
      if (isDeep && sinA < -0.25 && Math.abs(cosA) > 0.4) {
        point(px, py - 1, z, pal.woolWarm);
      }
    }
  }
}

function sculptDroopingEar(part, side, pal) {
  const name = side < 0 ? 'ear_L' : 'ear_R';
  const baseX = side * 4;
  const baseY = 42;
  const baseZ = 20;
  const loX = side < 0 ? -13 : 1;
  const hiX = side < 0 ? -1 : 13;

  part(name, 'head', [baseX, baseY, baseZ], [loX, 35, 17], [hiX, 46, 23], ({ point, rod }) => {
    // Deep socket plug inside head cranium for zero posed gap at LOD0 and LOD1.
    rod([
      [baseX - side * 2, baseY, baseZ, 2.0],
      [baseX, baseY, baseZ, 1.9],
    ], pal.faceDark);

    // Outward-and-downward drooping sheep ear blade.
    const earLen = 7;
    for (let i = 0; i <= earLen; i++) {
      const t = i / earLen;
      const cx = Math.round(baseX + side * (i * 0.95));
      const cy = Math.round(baseY - t * t * 3.6);
      const cz = Math.round(baseZ + t * 0.6);
      const halfH = t < 0.75 ? 1 : 0;

      for (let dy = -halfH; dy <= halfH; dy++) {
        point(cx, cy + dy, cz - 1, pal.faceDark);
        point(cx, cy + dy, cz, dy < 0 ? pal.faceNose : pal.faceMid);
        if (t > 0.15 && t < 0.85 && dy === 0) {
          point(cx, cy + dy, cz + 1, pal.earInner);
        }
      }
    }
  });
}

function sculptSheepLeg(part, side, isFront, pal, isDeep) {
  const tag = (isFront ? 'F' : 'B') + (side < 0 ? 'L' : 'R');
  const xHip = side * (isDeep ? 6 : 5);
  const xKnee = side * (isDeep ? 6 : 5);
  const xHoof = side * (isDeep ? 6 : 5);

  const zHip = isFront ? 7 : -13;
  const zKnee = isFront ? 7 : -14;
  const zHoof = isFront ? 8 : -13;

  const yHip = 21;
  const yKnee = 11;
  const yHoof = 3;

  const parentBone = isFront ? 'torso' : 'pelvis';
  const loX = side < 0 ? -11 : 1;
  const hiX = side < 0 ? -1 : 11;

  // Upper leg (leg_*) with fluffy wool cuff and deep 5-voxel plug into torso/pelvis.
  part(
    `leg_${tag}`,
    parentBone,
    [xHip, yHip, zHip],
    [loX, yKnee - 2, Math.min(zHip, zKnee) - 4],
    [hiX, yHip + 6, Math.max(zHip, zKnee) + 4],
    ({ rod, point }) => {
      rod([
        [xHip - side * 1, yHip + 4, zHip, 3.0],
        [xHip, yHip + 1, zHip, 2.7],
      ], pal.woolMain);

      rod([
        [xHip, yHip, zHip, 2.2],
        [xKnee, Math.round((yHip + yKnee) * 0.5), Math.round((zHip + zKnee) * 0.5), 1.9],
        [xKnee, yKnee, zKnee, 1.8],
      ], pal.legDark);

      // Textured wool skirt transition at upper leg cuff.
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (dx * dx + dz * dz <= 5) {
            point(xHip + dx, yHip + 1, zHip + dz, (dx + dz) & 1 ? pal.woolWarm : pal.woolMain);
          }
        }
      }
    }
  );

  // Lower shin (shin_*) in dark charcoal-grey with 4-voxel plug into upper leg.
  part(
    `leg_${tag}_lower`,
    `leg_${tag}`,
    [xKnee, yKnee, zKnee],
    [loX, yHoof - 1, Math.min(zKnee, zHoof) - 3],
    [hiX, yKnee + 4, Math.max(zKnee, zHoof) + 3],
    ({ rod, point }) => {
      rod([
        [xKnee, yKnee + 3, zKnee, 1.9],
        [xKnee, yKnee, zKnee, 1.8],
        [xHoof, Math.round((yKnee + yHoof) * 0.5), Math.round((zKnee + zHoof) * 0.5), 1.6],
        [xHoof, yHoof, zHoof, 1.55],
      ], pal.legDark);

      // Subtle lighter charcoal highlight on front shin ridge.
      for (let y = yHoof + 1; y <= yKnee; y++) {
        point(xHoof, y, zHoof + 1, pal.legMid);
      }
    }
  );

  // Cloven hoof (hoof_*) strictly grounded at y = 0 (lo[1] = 0, solid y = 0 and y = 1 for LOD0 & LOD1).
  part(
    `hoof_${tag}`,
    `leg_${tag}_lower`,
    [xHoof, yHoof, zHoof],
    [loX, 0, zHoof - 3],
    [hiX, yHoof + 4, zHoof + 4],
    ({ rod, point }) => {
      // Deep 4-voxel plug up into shin.
      rod([
        [xHoof, yHoof + 3, zHoof, 1.6],
        [xHoof, yHoof, zHoof, 1.55],
        [xHoof, 1, zHoof, 1.5],
      ], pal.legDark);

      // Cloven hoof block touching y = 0 and y = 1 cleanly.
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 2; dz++) {
          // Subtle front cloven notch at dz = 2, dx = 0 on y = 1.
          if (dx === 0 && dz === 2) {
            point(xHoof, 0, zHoof + dz, pal.hoof);
            continue;
          }
          const col = dz === 2 ? pal.hoofEdge : pal.hoof;
          point(xHoof + dx, 0, zHoof + dz, col);
          point(xHoof + dx, 1, zHoof + dz, col);
        }
      }
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          point(xHoof + dx, 2, zHoof + dz, pal.hoofEdge);
        }
      }
    }
  );
}

function _w7b_orig_buildVisual(ctx = {}) {
  const look = ctx.look || {};
  const isCurled = look.form === 'curled_fleece';
  const isDeep = look.regional === 'deep_fleece';
  const distant = (ctx.lodLevel ?? 0) >= 1;

  const vs = 0.019;
  const pal = makePalette(isDeep);
  const bodyProfile = buildBodyProfile(isDeep);
  const tailProfile = buildTailProfile(isDeep);
  const snoutTip = 30;

  function fleeceShade(x, y, z, v, u) {
    const h = woolHash(x, y, z);
    // Dark velvet sheep face ahead of the wool brow (z >= 19).
    if (z >= 19) {
      // Fluffy wool forehead cap curving down over the brow.
      const browZ = isCurled ? 24 : 22;
      if (z <= browZ && v > (isCurled ? 0.25 : 0.42)) {
        return h < 70 ? pal.woolWarm : pal.woolBright;
      }
      // Dark nose leather at muzzle tip.
      if (z >= snoutTip - 1 && v > -0.25 && Math.abs(u) < 0.72) return pal.faceNose;
      if (v < -0.35) return pal.faceNose;
      return h < 90 ? pal.faceDark : pal.faceMid;
    }

    // Layered wool-clump shading on body and neck.
    if (distant) return v < -0.3 ? pal.woolWarm : pal.woolMain;
    const wave = isCurled
      ? Math.sin(z * 0.55 + y * 0.45 + Math.abs(x) * 0.4)
      : Math.sin(z * 0.35 + y * 0.32);

    if (v < -0.45) return wave < 0 ? pal.woolCrevice : pal.woolWarm;
    if (wave < (isCurled ? -0.22 : -0.38)) return pal.woolCrevice;
    if (wave > (isCurled ? 0.35 : 0.48) || h > 205) return pal.woolBright;
    return h < 80 ? pal.woolWarm : pal.woolMain;
  }

  function sleeveShade(x, y, z, v) {
    return v < -0.3 ? pal.woolWarm : pal.woolMain;
  }

  function tailShade(x, y, z, v) {
    const h = woolHash(x, y, z);
    if (v < -0.35) return pal.woolCrevice;
    if (h > 180) return pal.woolBright;
    return h < 85 ? pal.woolWarm : pal.woolMain;
  }

  const hinge = [0, 39, 17];
  const mouth = oralSculpt(bodyProfile, {
    hinge,
    lip: z => Math.round(39.6 - (z - 17) * 0.08),
    tip: snoutTip,
    baleen: false,
    skin: fleeceShade,
    gum: pal.gum,
    palate: pal.palate,
    tongue: pal.tongue,
  });

  const r = rig('c4_wildlife_sheep', vs, 'quadruped', ctx, {
    lodStep: 2,
    limits: {
      jaw: { rx: [0, 0.48] },
      head: { bend: 0.28 },
      neck: { bend: 0.26 },
      torso: { bend: 0.2 },
      tail_0: { bend: 0.32 },
    },
    oral: mouth.meta,
    motionProfile,
    availableActions,
  });

  const part = sculptor(r);
  const bxPad = isDeep ? 16 : 14;
  const byLo = isDeep ? 16 : 18;
  const byHi = isDeep ? 47 : 45;

  // 1. Pelvis (main root-attached axial bone).
  part('pelvis', 'root', [0, 32, -13], [-bxPad, byLo, -22], [bxPad, byHi, -1], ({ loft, point }) => {
    loft(bodyProfile, -20, -3, fleeceShade);
    stampWoolTufts(point, bodyProfile, -19, -4, pal, isCurled, isDeep, distant);
  });

  // 2. Torso (broad woolly barrel chest) with socket plug extending back into pelvis.
  const torsoPlug = loftSocketPlug(bodyProfile, -3, -1, 0.22);
  part('torso', 'pelvis', [0, 32, -3], [-bxPad, byLo, torsoPlug.from], [bxPad, byHi, 14], ({ loft, point }) => {
    torsoPlug.draw(loft, sleeveShade);
    loft(bodyProfile, -3, 12, fleeceShade);
    stampWoolTufts(point, bodyProfile, -2, 11, pal, isCurled, isDeep, distant);
  });

  // 3. Neck (woolly highland collar / thick ruff) with socket plug extending back into torso.
  const neckPlug = loftSocketPlug(bodyProfile, 11, -1, 0.26);
  part('neck', 'torso', [0, 34, 11], [-12, 23, neckPlug.from], [12, 47, 19], ({ loft, point }) => {
    neckPlug.draw(loft, sleeveShade);
    loft(bodyProfile, 11, 18, fleeceShade);
    stampWoolTufts(point, bodyProfile, 12, 17, pal, isCurled, isDeep, distant);
  });

  // 4. Head (dark velvety sheep face, wool brow cap, Option B amber eyes, sculpted upper palate).
  const headPlug = loftSocketPlug(bodyProfile, 17, -1, 0.28);
  {
    const hLo = [-9, 31, headPlug.from];
    const hHi = [9, 50, snoutTip + 2];
    const hPivot = [0, 39, 17];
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
      loft(bodyProfile, 17, snoutTip, (x, y, z, v, u, depth) => {
        // Recessed orbital eye sockets.
        if (Math.abs(x) >= 4 && (z - 22) ** 2 + (y - 42) ** 2 <= 2) return null;
        return mouth.upper(x, y, z, v, u, depth);
      });

      // Solid throat seal and full cheek envelope enclosing rotated jaw condyle.
      for (let z = hinge[2] - 5; z <= mouth.meta.back; z++) {
        for (let x = -5; x <= 5; x++) {
          for (let y = hinge[1] - 4; y <= hinge[1] + 3; y++) {
            if (Math.abs(x) <= 2 && z >= hinge[2]) {
              point(x, y, z, mouth.meta.throat);
            } else if (z <= hinge[2]) {
              point(x, y, z, pal.faceDark);
            }
          }
        }
      }
      mouth.dentition({ point }, true);

      // Forehead wool crown / curled topknot tuft between ears.
      const capH = isCurled ? 3 : 2;
      const capZMax = isCurled ? 25 : 23;
      for (let z = 18; z <= capZMax; z++) {
        const halfW = z > 22 ? 2 : 3;
        for (let x = -halfW; x <= halfW; x++) {
          for (let dy = 0; dy < capH; dy++) {
            if (Math.abs(x) === halfW && dy === capH - 1 && !isCurled) continue;
            const h = woolHash(x, 45 + dy, z);
            point(x, 45 + dy, z, h < 75 ? pal.woolWarm : pal.woolBright);
          }
        }
      }

      // Option B recessed warm-amber sheep eyes (`eye_cornea` + `eyelid_skin`) with horizontal pupil.
      for (const s of [-1, 1]) {
        for (let dy = 0; dy <= 1; dy += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            clear(s * 6, 41 + dy, 22 + dz);
            point(s * 3, 41 + dy, 22 + dz, pal.eyePupil);
            const col = (dy === 1 && dz === 1) ? 0xf8fbff : (dy === 0 && dz === 0) ? pal.eyePupil : 0xdea84c;
            point(s * 4, 41 + dy, 22 + dz, col, 'eye_cornea');
            point(s * 5, 41 + dy, 22 + dz, col, 'eye_cornea');
          }
        }
        for (let dz = -1; dz <= 1; dz += 1) {
          point(s * 4, 43, 22 + dz, pal.faceDark, 'eyelid_skin');
          point(s * 5, 43, 22 + dz, pal.faceDark, 'eyelid_skin');
          point(s * 5, 40, 22 + dz, pal.faceDark, 'eyelid_skin');
        }
      }

      // Sculpted sheep muzzle tip & nostrils.
      point(-1, 39, snoutTip, pal.faceNose);
      point(1, 39, snoutTip, pal.faceNose);
      point(0, 38, snoutTip, pal.faceNose);
    });
  }

  // 5. Lower jaw (hinged mandible with compact condyle, sculpted tongue dome, lower teeth).
  part('jaw', 'head', hinge, [-7, 31, hinge[2] - 4], [7, 43, snoutTip + 1], ({ loft, rod, point }) => {
    rod([[-2.0, hinge[1], hinge[2], 2.2], [2.0, hinge[1], hinge[2], 2.2]], pal.gum);
    loft(bodyProfile, hinge[2] + 1, snoutTip - 1, (x, y, z, v, u, depth) => {
      if (z <= mouth.meta.back && (v < -0.42 || Math.abs(u) > 0.85)) return null;
      return mouth.lower(x, y, z, v, u, depth);
    });
    // Sculpted central tongue dome for clean oral floor relief.
    for (let z = mouth.meta.back + 1; z <= snoutTip - 3; z++) {
      const yBase = Math.round(37.6 - (z - 22) * 0.08);
      point(0, yBase + 1, z, pal.tongue);
      point(0, yBase + 2, z, pal.tongue);
      point(0, yBase + 3, z, pal.tongue);
    }
    mouth.dentition({ point }, false);
  });

  // 6-7. Drooping charcoal velvet ears.
  sculptDroopingEar(part, -1, pal);
  sculptDroopingEar(part, 1, pal);

  // 8. Short fluffy sheep tail (tail_0) with socket plug extending forward into pelvis.
  const tailPlug = loftSocketPlug(tailProfile, -19, 1, 0.34);
  part('tail_0', 'pelvis', [0, 31, -19], [-6, 22, -30], [6, 37, tailPlug.to + 1], ({ loft }) => {
    tailPlug.draw(loft, sleeveShade);
    loft(tailProfile, -29, -19, tailShade);
  });

  // 9-20. Four articulated limbs (leg_* -> shin_* -> hoof_* grounded strictly at y = 0).
  sculptSheepLeg(part, -1, true, pal, isDeep);
  sculptSheepLeg(part, 1, true, pal, isDeep);
  sculptSheepLeg(part, -1, false, pal, isDeep);
  sculptSheepLeg(part, 1, false, pal, isDeep);

  return r.complete();
}

export const entry = _w7bWrapAssetEntry(Object.freeze({
  id: 'c4_wildlife_sheep',
  name: '牧场绵羊',
  category: 'fauna',
  creatureFamily,
  motionProfile,
  availableActions,
  buildVisual,
}));

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
