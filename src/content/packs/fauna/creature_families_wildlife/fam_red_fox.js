/**
 * @file src/content/packs/fauna/creature_families_wildlife/fam_red_fox.js
 * Session 4 P3+P4 Wildlife Creature Family - red_fox (林缘赤狐, 4 looks: adult/young x base/brush_tail).
 * Articulated V3 quadruped rig with continuous axial lofting, sculpted oral cavity,
 * deep overlapping joint sockets, and exact y = 0 four-paw grounding across LOD0 and LOD1.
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
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4a3a2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#f2b434",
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
        -0.064,
        0.032,
        0.08
      ],
      "max": [
        -0.032,
        0.064,
        0.128
      ]
    },
    "center": [
      -0.048,
      0.048,
      0.104
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.016,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2b434",
    "eyelidHex": "#4a3a2c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.048,
        0.032,
        0.08
      ],
      "max": [
        0.08,
        0.064,
        0.128
      ]
    },
    "center": [
      0.064,
      0.048,
      0.104
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.016,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2b434",
    "eyelidHex": "#4a3a2c",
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
  strideHz: 1.68,
  idle: 'prowl',
  counter: 0.08,
  breath: 0.005,
  curiosity: 0.2,
  tailLag: 0.62,
});

const availableActions = Object.freeze([
  'idle',
  'hit_flinch',
  'death',
  'walk',
  'sleep',
  'prowl',
  'run',
]);

function furHash(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) & 255;
}

function makePalette(isYoung) {
  if (isYoung) {
    return {
      russet: 0xb65424,
      russetMid: 0xc46430,
      deepRusset: 0x8c3a18,
      warmTan: 0xd07a42,
      cream: 0xe8e0d2,
      creamShade: 0xd4cab8,
      sock: 0x262122,
      sockDeep: 0x1a1718,
      earBack: 0x221d1e,
      earInner: 0xe2d6c4,
      nose: 0x181517,
      eyeIris: 0xc98b24,
      eyePupil: 0x141214,
      gum: 0x2e2420,
      palate: 0x763b46,
      tongue: 0xc9737e,
    };
  }
  return {
    russet: 0xd45a1e,
    russetMid: 0xdf6a28,
    deepRusset: 0xa43c14,
    warmTan: 0xe8803a,
    cream: 0xf2ede4,
    creamShade: 0xded6c8,
    sock: 0x221e20,
    sockDeep: 0x171517,
    earBack: 0x1e1a1c,
    earInner: 0xede5d8,
    nose: 0x161416,
    eyeIris: 0xde9e24,
    eyePupil: 0x121012,
    gum: 0x2e2420,
    palate: 0x7a3c48,
    tongue: 0xcf7782,
  };
}

function buildBodyProfile(isYoung) {
  const snoutTip = isYoung ? 35 : 36;
  return axialProfile([
    [-13, 21.5, 2.8, 3.0],
    [-11, 22.0, 5.2, 5.2],
    [-8, 22.4, 6.2, 6.0],
    [-4, 22.2, 5.6, 5.4],
    [0, 21.8, 5.2, 5.0],
    [4, 22.2, 5.8, 6.0],
    [9, 22.8, 6.6, 6.8],
    [13, 23.6, 5.8, 6.2],
    [16, 26.2, 4.9, 5.2],
    [19, 28.4, 5.2, 5.6],
    [22, 29.2, 5.6, 6.0],
    [25, 28.6, 4.8, 5.1],
    [28, 27.8, 3.6, 3.9],
    [31, 27.4, 2.7, 3.1],
    [34, 27.2, 2.0, 2.3],
    [snoutTip, 27.2, 1.4, 1.6],
  ]);
}

function buildTailProfile(isBrush) {
  if (isBrush) {
    return axialProfile([
      [-41, 18.0, 1.6, 1.8],
      [-38, 18.6, 4.4, 4.6],
      [-33, 19.6, 6.2, 6.5],
      [-26, 20.4, 6.4, 6.6],
      [-19, 21.2, 5.4, 5.6],
      [-14, 21.6, 3.8, 4.0],
      [-11, 21.8, 3.0, 3.2],
      [-4, 22.2, 3.0, 3.2],
    ]);
  }
  return axialProfile([
    [-38, 18.4, 1.3, 1.4],
    [-35, 19.0, 3.1, 3.4],
    [-30, 19.8, 4.5, 4.8],
    [-24, 20.4, 4.7, 5.0],
    [-18, 21.2, 4.0, 4.3],
    [-14, 21.6, 3.1, 3.3],
    [-11, 21.8, 2.6, 2.8],
    [-4, 22.2, 2.8, 3.0],
  ]);
}

function sculptEar(part, side, pal, isYoung) {
  const name = side < 0 ? 'ear_L' : 'ear_R';
  const baseX = side * 3;
  const baseY = 33;
  const baseZ = 21;
  const earH = isYoung ? 10 : 8;
  const loX = side < 0 ? -9 : 0;
  const hiX = side < 0 ? 0 : 9;

  part(name, 'head', [baseX, baseY, baseZ], [loX, 29, 18], [hiX, baseY + earH + 1, 24], ({ point, rod }) => {
    // Deep socket plug inside head cranium for zero posed gap at LOD0 and LOD1.
    rod([
      [baseX, baseY - 3, baseZ, 2.1],
      [baseX, baseY, baseZ, 2.0],
    ], pal.russet);

    for (let dy = 0; dy <= earH; dy++) {
      const t = dy / earH;
      const halfW = Math.max(0.6, (1 - t) * 2.4 + 0.5);
      const cx = baseX + side * (t * 2.6);
      const cz = baseZ - t * 0.6;
      const y = baseY + dy;

      for (let ox = -Math.ceil(halfW); ox <= Math.ceil(halfW); ox++) {
        const x = Math.round(cx + ox);
        const edge = Math.abs(ox) / Math.max(0.8, halfW);
        if (edge > 1.05) continue;

        const zBack = Math.round(cz - 1);
        const zFront = Math.round(cz + 1);
        // Back face: signature charcoal-black fox ear backing (russet at very base).
        const backCol = t < 0.22 ? pal.deepRusset : pal.earBack;
        point(x, y, zBack, backCol);
        point(x, y, Math.round(cz), t > 0.65 || edge > 0.65 ? pal.earBack : pal.russet);

        // Front concave pinna: cream inner fur tufts bordered by dark rim.
        if (t < 0.82 && edge < 0.65) {
          point(x, y, zFront, t < 0.45 ? pal.earInner : pal.creamShade);
        } else if (edge >= 0.65) {
          point(x, y, Math.round(cz + 0.4), pal.earBack);
        }
      }
    }
    // Sharp pointed ear tip.
    point(Math.round(baseX + side * 2.8), baseY + earH + 1, Math.round(baseZ - 0.8), pal.earBack);
  });
}

function sculptLeg(part, side, isFront, pal) {
  const tag = (isFront ? 'F' : 'B') + (side < 0 ? 'L' : 'R');
  const xHip = side * 5;
  const xKnee = side * 5;
  const xPaw = side * 5;

  const zHip = isFront ? 9 : -8;
  const zKnee = isFront ? 9 : -10;
  const zAnkle = isFront ? 10 : -9;

  const yHip = 20;
  const yKnee = 11;
  const yAnkle = 3;

  const parentBone = isFront ? 'torso' : 'pelvis';
  const loX = side < 0 ? -9 : 1;
  const hiX = side < 0 ? -1 : 9;

  // Upper leg (shoulder / thigh) with deep 4-voxel plug into torso/pelvis.
  part(
    `leg_${tag}_upper`,
    parentBone,
    [xHip, yHip, zHip],
    [loX, yKnee - 2, Math.min(zHip, zKnee) - 4],
    [hiX, yHip + 5, Math.max(zHip, zKnee) + 4],
    ({ rod, point }) => {
      const topR = isFront ? 2.6 : 3.0;
      const midR = isFront ? 2.1 : 2.5;
      rod([
        [xHip - side * 1, yHip + 3, zHip, topR],
        [xHip, yHip, zHip, topR * 0.95],
        [xKnee, Math.round((yHip + yKnee) * 0.5), Math.round((zHip + zKnee) * 0.5), midR],
        [xKnee, yKnee, zKnee, 1.9],
      ], pal.russet);

      // Subtle dorsal-to-ventral fur shading on upper limb.
      for (let y = yKnee; y <= yHip + 2; y++) {
        const t = (y - yKnee) / (yHip + 2 - yKnee);
        const col = t < 0.25 ? pal.sock : t > 0.7 ? pal.deepRusset : pal.russetMid;
        point(xKnee + side * 1, y, zKnee + (isFront ? 1 : -1), col);
      }
    }
  );

  // Lower leg (forearm / hock-metatarsus) in dark charcoal-black fox sock.
  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    [xKnee, yKnee, zKnee],
    [loX, yAnkle - 1, Math.min(zKnee, zAnkle) - 3],
    [hiX, yKnee + 4, Math.max(zKnee, zAnkle) + 3],
    ({ rod, point }) => {
      // Deep 4-voxel socket plug up into upper leg.
      rod([
        [xKnee, yKnee + 3, zKnee, 2.0],
        [xKnee, yKnee, zKnee, 1.9],
        [xPaw, Math.round((yKnee + yAnkle) * 0.5), Math.round((zKnee + zAnkle) * 0.5), 1.55],
        [xPaw, yAnkle, zAnkle, 1.5],
      ], pal.sock);

      // Russet cuff transition at top of lower leg.
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          point(xKnee + dx, yKnee + 2, zKnee + dz, pal.deepRusset);
        }
      }
    }
  );

  // Slender paw with exact y = 0 sole grounding (lo[1] = 0, solid y = 0 and y = 1 for LOD0 & LOD1).
  part(
    `paw_${tag}`,
    `leg_${tag}_lower`,
    [xPaw, yAnkle, zAnkle],
    [loX, 0, zAnkle - 3],
    [hiX, yAnkle + 4, zAnkle + 4],
    ({ rod, point }) => {
      // Deep 4-voxel plug up into lower leg.
      rod([
        [xPaw, yAnkle + 3, zAnkle, 1.6],
        [xPaw, yAnkle, zAnkle, 1.55],
        [xPaw, 1, zAnkle + 1, 1.5],
      ], pal.sock);

      // Grounded paw pad and forward toes strictly touching y = 0 and y = 1.
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 2; dz++) {
          const isFrontCorner = Math.abs(dx) === 1 && dz === 2;
          if (isFrontCorner) continue;
          const col = dz === 2 ? pal.sockDeep : pal.sock;
          point(xPaw + dx, 0, zAnkle + dz, col);
          point(xPaw + dx, 1, zAnkle + dz, col);
        }
      }
      // Subtle ankle transition on y = 2.
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          point(xPaw + dx, 2, zAnkle + dz, pal.sock);
        }
      }
    }
  );
}

function _w7b_orig_buildVisual(ctx = {}) {
  const look = ctx.look || {};
  const isYoung = look.rank === 'young';
  const isBrush = look.form === 'brush_tail';
  const distant = (ctx.lodLevel ?? 0) >= 1;

  const vs = isYoung ? 0.0115 : 0.016;
  const pal = makePalette(isYoung);
  const bodyProfile = buildBodyProfile(isYoung);
  const tailProfile = buildTailProfile(isBrush);
  const snoutTip = isYoung ? 35 : 36;
  const tailTip = isBrush ? -41 : -38;
  const tailMid = isBrush ? -26 : -25;

  function furShade(x, y, z, v, u) {
    const h = furHash(x, y, z);
    // Nose leather at snout tip.
    if (z >= snoutTip - 1 && v > -0.25 && Math.abs(u) < 0.72) return pal.nose;
    // Upper lip / cheek cream band and chin.
    if (z >= 21 && v < -0.18 + (z > 28 ? 0.12 : 0.0)) return h < 70 ? pal.creamShade : pal.cream;
    // Snow-white throat, chest bib, and belly underside.
    if (z < 21 && z >= -9 && v < -0.32 + (z > 6 ? 0.18 : 0)) {
      return h < 65 ? pal.creamShade : pal.cream;
    }
    // Darker russet dorsal spine ridge.
    if (v > 0.62 && Math.abs(u) < 0.55 && z < 26) {
      return h < 95 ? pal.deepRusset : pal.russet;
    }
    // Subtle dark whisker/tear-stripe along snout sides.
    if (z >= 25 && z <= 31 && v > -0.2 && v < 0.2 && Math.abs(u) > 0.72) {
      return pal.deepRusset;
    }
    // Rich russet coat with subtle fur texture.
    if (distant) return v > 0.25 ? pal.russet : pal.russetMid;
    if (h < 50) return pal.deepRusset;
    if (h > 205) return pal.warmTan;
    return v > 0.15 ? pal.russet : pal.russetMid;
  }

  function sleeveShade(x, y, z, v) {
    return v < -0.3 ? pal.creamShade : pal.russet;
  }

  function tailShade(x, y, z, v, u) {
    const h = furHash(x, y, z);
    const whiteCut = isBrush ? -34 : -32;
    const transition = whiteCut + ((h & 3) - 1);
    if (z <= transition) return h < 60 ? pal.creamShade : pal.cream;
    if (v > 0.55 && Math.abs(u) < 0.6) return pal.deepRusset;
    if (v < -0.55) return pal.warmTan;
    if (h < 55) return pal.deepRusset;
    if (h > 200) return pal.warmTan;
    return pal.russet;
  }

  const hinge = [0, 27, 22];
  const mouth = oralSculpt(bodyProfile, {
    hinge,
    lip: z => Math.round(28.0 - (z - 22) * 0.08),
    tip: snoutTip,
    baleen: false,
    skin: furShade,
    gum: pal.gum,
    palate: pal.palate,
    tongue: pal.tongue,
  });

  const r = rig('c4_wildlife_red_fox', vs, 'quadruped', ctx, {
    limits: {
      jaw: { rx: [0, 0.52] },
      head: { bend: 0.28 },
      neck_0: { bend: 0.25 },
      torso: { bend: 0.22 },
      tail_0: { bend: 0.36 },
      tail_1: { bend: 0.42 },
    },
    oral: mouth.meta,
    motionProfile,
    availableActions,
  });

  const part = sculptor(r);

  // 1. Pelvis (main root-attached axial bone).
  part('pelvis', 'root', [0, 22, -7], [-8, 13, -14], [8, 30, 1], ({ loft }) => {
    loft(bodyProfile, -12, -1, furShade);
  });

  // 2. Torso (deep chest & shoulders) with socket plug extending back into pelvis.
  const torsoPlug = loftSocketPlug(bodyProfile, -1, -1, 0.24);
  part('torso', 'pelvis', [0, 22, -1], [-8, 13, torsoPlug.from], [8, 32, 14], ({ loft }) => {
    torsoPlug.draw(loft, sleeveShade);
    loft(bodyProfile, -1, 13, furShade);
  });

  // 3. Neck with socket plug extending back into torso.
  const neckPlug = loftSocketPlug(bodyProfile, 12, -1, 0.26);
  part('neck_0', 'torso', [0, 24, 12], [-7, 17, neckPlug.from], [7, 34, 20], ({ loft }) => {
    neckPlug.draw(loft, sleeveShade);
    loft(bodyProfile, 12, 19, furShade);
  });

  // 4. Head (cranium, pointed snout, upper jaw palate, canines, Option B amber eyes).
  const headPlug = loftSocketPlug(bodyProfile, 19, -1, 0.28);
  {
    const hLo = [-7, 20, headPlug.from];
    const hHi = [7, 36, snoutTip + 1];
    const hPivot = [0, 28, 19];
    const hDims = hLo.map((n, i) => hHi[i] - n + 1);
    r.bone('head', 'neck_0', hPivot, hDims, hPivot.map((v, i) => v - hLo[i]), (g) => {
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
      loft(bodyProfile, 19, snoutTip, (x, y, z, v, u, depth) => {
        // Recessed orbital eye sockets.
        if (Math.abs(x) >= 4 && (z - 25) ** 2 + (y - 31) ** 2 <= 2) return null;
        return mouth.upper(x, y, z, v, u, depth);
      });
      // Solid throat seal and full cheek envelope enclosing rotated jaw condyle (zero hinge tear).
      for (let z = hinge[2] - 5; z <= mouth.meta.back; z++) {
        for (let x = -5; x <= 5; x++) {
          for (let y = hinge[1] - 4; y <= hinge[1] + 3; y++) {
            if (Math.abs(x) <= 2 && z >= hinge[2]) {
              point(x, y, z, mouth.meta.throat);
            } else if (z <= hinge[2]) {
              point(x, y, z, y < hinge[1] - 1 ? pal.creamShade : pal.russet);
            }
          }
        }
      }
      mouth.dentition({ point }, true);

      // Option B recessed bright amber fox eyes (`eye_cornea` + `eyelid_skin`) legible from front and 3/4.
      for (const s of [-1, 1]) {
        for (let dy = 0; dy <= 1; dy += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            clear(s * 5, 30 + dy, 25 + dz);
            clear(s * 4, 30 + dy, 27);
            point(s * 2, 30 + dy, 25 + dz, pal.eyePupil);
            const col = (dy === 1 && dz === 1) ? 0xf8fbff : (dy === 0 && dz === 0) ? pal.eyePupil : 0xf2b434;
            point(s * 3, 30 + dy, 25 + dz, col, 'eye_cornea');
            point(s * 4, 30 + dy, 25 + dz, col, 'eye_cornea');
          }
        }
        for (let dz = -1; dz <= 1; dz += 1) {
          point(s * 3, 32, 25 + dz, pal.nose, 'eyelid_skin');
          point(s * 4, 32, 25 + dz, pal.nose, 'eyelid_skin');
        }
      }
      // Distinct sculpted black nose button at tip of pointed muzzle.
      point(0, 27, snoutTip, pal.nose);
      point(0, 28, snoutTip, pal.nose);
      point(-1, 27, snoutTip, pal.nose);
      point(1, 27, snoutTip, pal.nose);
    });
  }

  // 5. Lower jaw (hinged mandible with condyle, sculpted tongue ridge, lower canines).
  part('jaw', 'head', hinge, [-6, 20, hinge[2] - 4], [6, 30, snoutTip + 1], ({ loft, rod, point }) => {
    rod([[-2.2, hinge[1], hinge[2], 2.4], [2.2, hinge[1], hinge[2], 2.4]], pal.gum);
    loft(bodyProfile, hinge[2] + 1, snoutTip - 1, (x, y, z, v, u, depth) => {
      if (z <= mouth.meta.back && (v < -0.42 || Math.abs(u) > 0.85)) return null;
      return mouth.lower(x, y, z, v, u, depth);
    });
    // Sculpted central tongue dome rising above lateral floor trough for >= 0.85 oral relief.
    for (let z = mouth.meta.back + 1; z <= snoutTip - 3; z++) {
      const yBase = Math.round(26.4 - (z - 25) * 0.08);
      point(0, yBase + 1, z, pal.tongue);
      point(0, yBase + 2, z, pal.tongue);
    }
    mouth.dentition({ point }, false);
  });

  // 6-7. Large triangular black-backed fox ears.
  sculptEar(part, -1, pal, isYoung);
  sculptEar(part, 1, pal, isYoung);

  // 8. Proximal bushy tail (tail_0) with socket plug extending forward into pelvis.
  const tail0Plug = loftSocketPlug(tailProfile, -12, 1, 0.36);
  part('tail_0', 'pelvis', [0, 22, -12], [-8, 12, tailMid - 1], [8, 29, tail0Plug.to + 1], ({ loft }) => {
    tail0Plug.draw(loft, sleeveShade);
    loft(tailProfile, tailMid, -12, tailShade);
  });

  // 9. Distal bushy tail (tail_1) with snow-white tip and socket plug into tail_0.
  const tail1Plug = loftSocketPlug(tailProfile, tailMid, 1, 0.42);
  part('tail_1', 'tail_0', [0, 20, tailMid], [-8, 11, tailTip - 1], [8, 29, tail1Plug.to + 1], ({ loft, point }) => {
    tail1Plug.draw(loft, tailShade);
    loft(tailProfile, tailTip, tailMid, tailShade);
    // Extra fluffy brush silhouette ridges for brush_tail form.
    if (isBrush) {
      for (let z = tailTip + 3; z <= tailMid - 2; z += 3) {
        const [cy, rx, ry] = tailProfile(z);
        for (const s of [-1, 1]) {
          point(Math.round(s * (rx + 0.5)), Math.round(cy), z, z <= -34 ? pal.cream : pal.warmTan);
        }
        point(0, Math.round(cy + ry + 0.4), z, z <= -34 ? pal.cream : pal.deepRusset);
      }
    }
  });

  // 10-21. Four articulated limbs (upper, lower dark sock, grounded paw at y = 0).
  sculptLeg(part, -1, true, pal);
  sculptLeg(part, 1, true, pal);
  sculptLeg(part, -1, false, pal);
  sculptLeg(part, 1, false, pal);

  return r.complete();
}

export const entry = _w7bWrapAssetEntry(Object.freeze({
  id: 'c4_wildlife_red_fox',
  name: '林缘赤狐',
  category: 'fauna',
  creatureFamily: {
    version: 1,
    id: 'red_fox',
    ranks: ['adult', 'young'],
    forms: ['base', 'brush_tail'],
  },
  motionProfile,
  availableActions,
  buildVisual,
}));

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
