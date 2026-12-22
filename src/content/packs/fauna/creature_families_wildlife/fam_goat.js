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
        -0.14,
        0.0175,
        0.0875
      ],
      "max": [
        -0.105,
        0.07,
        0.14
      ]
    },
    "center": [
      -0.1225,
      0.0438,
      0.1138
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0175,
    "pupilShape": "HorizontalRect",
    "irisHex": "#efc240",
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
        0.1225,
        0.0175,
        0.0875
      ],
      "max": [
        0.1575,
        0.07,
        0.14
      ]
    },
    "center": [
      0.14,
      0.0438,
      0.1138
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0175,
    "pupilShape": "HorizontalRect",
    "irisHex": "#efc240",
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
  strideHz: 1.65,
  trotHz: 2.55,
  headBob: 0.04,
  idle: 'graze',
  breath: 0.004,
  curiosity: 0.18,
  tailLag: 0.35,
});

export const availableActions = Object.freeze([
  'backstep',
  'graze',
  'idle',
  'sleep',
  'walk',
]);

function hashCell(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

const PAL = Object.freeze({
  coatLight: 0xe7e1d4,
  coatMid: 0xd9d2c4,
  coatFrost: 0xc9c2b5,
  belly: 0xf0ebe0,
  dorsalDark: 0x494540,
  dorsalEdge: 0x625d56,
  sockDark: 0x46423d,
  sockMid: 0x5d5851,
  beardLight: 0xd6cfc0,
  beardDark: 0x6f685f,
  earInner: 0xc7a39f,
  hornBase: 0x574c40,
  hornRing: 0x383028,
  hornHighlight: 0x6f6253,
  hornTip: 0x241f1a,
  eyeGold: 0xd9a734,
  eyePupil: 0x15120e,
  noseDark: 0x2e2926,
  faceStripe: 0x5a554e,
  hoofDark: 0x262320,
  hoofEdge: 0x3b3631,
  gum: 0x2e2420,
  palate: 0x73424c,
  tongue: 0xc07a84,
});

const PROFILE = axialProfile([
  [-30, 34.5, 4.8, 4.8],
  [-24, 36.2, 9.5, 9.0],
  [-14, 36.4, 10.5, 10.0],
  [-3, 35.8, 11.0, 10.6],
  [7, 36.5, 10.4, 10.4],
  [13, 40.5, 8.2, 8.2],
  [19, 46.5, 7.6, 7.6],
  [23, 50.0, 8.0, 7.8],
  [28, 49.6, 7.8, 7.6],
  [34, 48.2, 6.2, 6.2],
  [39, 47.2, 4.8, 4.8],
  [41, 47.0, 2.8, 2.8],
]);

function furShader(x, y, z, v, u) {
  const n = hashCell(x, y, z);
  // Dark dorsal spine stripe along back and neck
  if (z >= -29 && z <= 22 && v > 0.68 && Math.abs(u) < 0.32) {
    return Math.abs(u) < 0.18 ? PAL.dorsalDark : PAL.dorsalEdge;
  }
  // Subtle facial stripe from eye to muzzle
  if (z >= 27 && z <= 38 && Math.abs(u) > 0.45 && Math.abs(u) < 0.78 && v > 0.05 && v < 0.42) {
    return PAL.faceStripe;
  }
  // Lighter cream belly and chest
  if (v < -0.45) {
    return PAL.belly;
  }
  // Shaggy frost-gray and warm cream fleece variation
  if (v > 0.25) {
    return n < 0.35 ? PAL.coatFrost : n < 0.72 ? PAL.coatMid : PAL.coatLight;
  }
  return n < 0.45 ? PAL.coatLight : PAL.coatMid;
}

function sculptHorn(point, s, swept) {
  const steps = swept ? 42 : 24;
  const r0 = swept ? 2.8 : 2.1;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const rad = Math.max(0.85, r0 * Math.pow(1 - t * 0.78, 0.85));
    // Swept horns arch higher, flare wider, and sweep far back over the neck and shoulders
    const x = s * (2.6 + (swept ? (10.5 * Math.pow(t, 1.18) + 1.8 * Math.sin(t * Math.PI)) : (4.8 * Math.pow(t, 1.15))));
    const y = 55.5 + (swept ? (17.5 * Math.sin(t * Math.PI * 0.78) + 3.0 * t) : (12.0 * Math.sin(t * Math.PI * 0.72) + 2.5 * t));
    const z = 25.5 - (swept ? (27.5 * Math.pow(t, 1.25)) : (13.5 * Math.pow(t, 1.2)));

    // Sculpted transverse horn growth rings (annuli)
    const ringBand = Math.floor(i / (swept ? 3 : 2.5)) % 2 === 0;
    const bulge = ringBand && t > 0.08 && t < 0.86 ? 0.42 : 0;
    const effR = rad + bulge;
    const col = t > 0.86 ? PAL.hornTip : (ringBand ? PAL.hornRing : (t < 0.35 ? PAL.hornBase : PAL.hornHighlight));

    const rCeil = Math.ceil(effR);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dy = -rCeil; dy <= rCeil; dy++) {
        for (let dz = -rCeil; dz <= rCeil; dz++) {
          if (dx * dx + dy * dy + dz * dz <= effR * effR) {
            point(Math.round(x + dx), Math.round(y + dy), Math.round(z + dz), col);
          }
        }
      }
    }
  }
}

function sculptEar(point, s) {
  const baseX = s * 6.0;
  const baseY = 52.5;
  const baseZ = 22.5;

  // Deep ear root plug inside skull for LOD0/LOD1 continuity
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (dx * dx + dy * dy + dz * dz <= 5) {
          point(Math.round(baseX - s * 1.5 + dx), Math.round(baseY + dy), Math.round(baseZ + dz), PAL.coatMid);
        }
      }
    }
  }

  // Oblique drooping pointed caprine ear
  const len = 10;
  for (let i = 0; i <= len; i++) {
    const t = i / len;
    const cx = baseX + s * (i * 0.95);
    const cy = baseY - i * 0.42 - 1.2 * t * t;
    const cz = baseZ - i * 0.25;
    const width = 2.0 * Math.sin(Math.pow(t, 0.7) * Math.PI * 0.9) + 0.6 * (1 - t);
    const wMax = Math.max(1, Math.round(width));

    for (let w = -wMax; w <= wMax; w++) {
      const edge = Math.abs(w) / (wMax + 0.5);
      const px = Math.round(cx);
      const py = Math.round(cy + w * 0.65);
      const pzBack = Math.round(cz - 1);
      const pzFront = Math.round(cz);
      const innerCol = edge < 0.45 && t > 0.15 && t < 0.85 ? PAL.earInner : PAL.coatLight;
      const outerCol = t > 0.78 ? PAL.dorsalEdge : PAL.coatFrost;
      point(px, py, pzBack, outerCol);
      point(px, py, pzFront, innerCol);
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const look = ctx.look ?? {};
  const swept = look.form === 'swept_horns';
  const vs = 0.0175;
  const sleeve = (x, y, z, v) => (v < -0.4 ? PAL.belly : PAL.coatMid);

  const hinge = [0, 48, 24];
  const mouth = oralSculpt(PROFILE, {
    hinge,
    lip: z => Math.round(48.0 + (z - 24) * 0.03),
    tip: 41,
    baleen: false,
    skin: furShader,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const r = rig('c4_wildlife_goat', vs, 'quadruped', ctx, {
    limits: {
      jaw: { rx: [0, 0.5] },
      head: { bend: 0.2 },
      neck: { bend: 0.22 },
      torso: { bend: 0.22 },
    },
    oral: mouth.meta,
    lodStep: 2,
    motionProfile,
    availableActions,
  });

  const part = sculptor(r);

  // Pelvis (muscular hindquarter / croup)
  part('pelvis', 'root', [0, 36, -15], [-13, 24, -31], [13, 49, -4], ({ loft }) => {
    loft(PROFILE, -30, -6, furShader);
  });

  // Torso (deep barrel chest & high withers)
  const torsoPlug = loftSocketPlug(PROFILE, -6, -1, 0.22, 2);
  part('torso', 'pelvis', [0, 36, -6], [-13, 23, torsoPlug.from], [13, 49, 11], ({ loft }) => {
    torsoPlug.draw(loft, sleeve);
    loft(PROFILE, -6, 9, furShader);
  });

  // Sturdy rising neck with shaggy throat ruff
  const neckPlug = loftSocketPlug(PROFILE, 9, -1, 0.22, 2);
  part('neck', 'torso', [0, 37, 9], [-11, 26, neckPlug.from], [11, 58, 24], ({ loft, rod }) => {
    neckPlug.draw(loft, sleeve);
    loft(PROFILE, 9, 22, furShader);
    // Shaggy neck mane along crest
    rod([[0, 46, 9, 2.2], [0, 51, 15, 2.0], [0, 55, 21, 1.8]], PAL.dorsalDark);
  });

  // Sculpted caprine head with horizontal-pupil golden eyes, ridged swept horns, and oral roof
  const headPlug = loftSocketPlug(PROFILE, 22, -1, 0.2, 2);
  {
    const hLo = [-18, 39, -5];
    const hHi = [18, 79, 42];
    const hPivot = [0, 50, 22];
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
      headPlug.draw(loft, sleeve);
      // Solid cheek/throat enclosure behind jaw hinge so condyle never tears throat
      loft(PROFILE, 18, 22, sleeve);
      loft(PROFILE, 22, 41, (x, y, z, v, u, depth) => mouth.upper(x, y, z, v, u, depth));
      mouth.dentition({ point }, true);

      // Complete throat seal across probe aperture behind back plane
      for (let z = hinge[2]; z <= mouth.meta.back; z++) {
        for (let y = hinge[1] - 3; y <= hinge[1] + 3; y++) {
          for (let x = -4; x <= 4; x++) {
            point(x, y, z, mouth.meta.throat);
          }
        }
      }

      // Option B recessed golden caprine eyes (`eye_cornea` + `eyelid_skin`) with horizontal rectangular pupils
      for (const s of [-1, 1]) {
        for (let dy = 51; dy <= 53; dy += 1) {
          for (let dz = 27; dz <= 29; dz += 1) {
            clear(s * 9, dy, dz);
            point(s * 6, dy, dz, PAL.eyePupil);
            const col = (dy === 53 && dz === 29)
              ? 0xf8fbff
              : (dy === 52 && (dz === 28 || dz === 29))
                ? PAL.eyePupil
                : 0xefc240;
            point(s * 7, dy, dz, col, 'eye_cornea');
            point(s * 8, dy, dz, col, 'eye_cornea');
          }
        }
        for (let dz = 27; dz <= 29; dz += 1) {
          point(s * 7, 54, dz, 0x523e2e, 'eyelid_skin');
          point(s * 8, 54, dz, 0x523e2e, 'eyelid_skin');
          point(s * 8, 50, dz, 0x523e2e, 'eyelid_skin');
        }
        // Ridged curving horns
        sculptHorn(point, s, swept);
      }

      // Dark nostrils and upper muzzle pad
      for (const s of [-1, 1]) {
        point(s * 2, 48, 41, PAL.noseDark);
        point(s * 2, 49, 40, PAL.noseDark);
      }
      point(0, 48, 41, PAL.noseDark);
    });
  }

  // Lower jaw with sculpted tongue, condyle, and iconic goatee beard
  part('jaw', 'head', hinge, [-6, 33, 20], [6, 53, 42], ({ loft, rod, point }) => {
    mouth.condyle({ rod });
    loft(PROFILE, hinge[2], 41, (x, y, z, v, u, depth) => {
      if (z <= mouth.meta.back && (v < -0.46 || Math.abs(u) > 0.86)) return null;
      return mouth.lower(x, y, z, v, u, depth);
    });

    // Iconic caprine goatee beard under chin (longer & fuller in swept_horns form)
    const beardLen = swept ? 9 : 5;
    const beardBaseZ = 35;
    for (let i = 0; i <= beardLen; i++) {
      const t = i / beardLen;
      const rad = Math.max(1, Math.round((swept ? 2.4 : 1.7) * (1 - t * 0.65)));
      const y = 43 - i;
      const z = Math.round(beardBaseZ - t * (swept ? 2.4 : 1.2));
      for (let dx = -rad; dx <= rad; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (dx * dx + dz * dz <= rad * rad + 0.5) {
            const col = i > beardLen * 0.55 || Math.abs(dx) >= rad ? PAL.beardDark : PAL.beardLight;
            point(dx, y, z + dz, col);
          }
        }
      }
    }
  });

  // Oblique drooping pointed ears
  for (const s of [-1, 1]) {
    const earName = s < 0 ? 'ear_L' : 'ear_R';
    const xLo = s < 0 ? -18 : 2;
    const xHi = s < 0 ? -2 : 18;
    part(earName, 'head', [s * 6, 52, 22], [xLo, 44, 17], [xHi, 56, 26], ({ point }) => {
      sculptEar(point, s);
    });
  }

  // Short upturned triangular caprine tail
  const tailPlug = loftSocketPlug(PROFILE, -28, 1, 0.25, 2);
  part('tail_0', 'pelvis', [0, 36, -28], [-5, 31, -37], [5, 45, tailPlug.to], ({ loft, rod, point }) => {
    tailPlug.draw(loft, sleeve);
    rod([[0, 36, -28, 2.8], [0, 39, -32, 2.3], [0, 42, -35, 1.4]], PAL.coatLight);
    for (let z = -35; z <= -28; z++) {
      const t = (-28 - z) / 7;
      const yTop = Math.round(38 + t * 5);
      for (let dx = -1; dx <= 1; dx++) {
        point(dx, yTop, z, PAL.dorsalDark);
      }
    }
  });

  // Four 3-segment limbs: leg_*_upper -> leg_*_lower -> hoof_* (all 4 cloven hooves strictly at y = 0)
  for (const s of [-1, 1]) {
    const fTag = s < 0 ? 'FL' : 'FR';
    const bTag = s < 0 ? 'BL' : 'BR';
    const fxLo = s < 0 ? -13 : 2;
    const fxHi = s < 0 ? -2 : 13;
    const bxLo = s < 0 ? -14 : 2;
    const bxHi = s < 0 ? -2 : 14;

    // Front upper leg (shoulder to knee)
    part(`leg_${fTag}_upper`, 'torso', [s * 7, 29, 6], [fxLo, 14, 0], [fxHi, 36, 12], ({ rod }) => {
      rod([
        [s * 6.5, 32.5, 6.2, 3.6],
        [s * 7.2, 28.5, 6.0, 3.2],
        [s * 7.5, 22.0, 5.2, 2.6],
        [s * 7.5, 16.0, 5.0, 2.3],
      ], PAL.coatMid);
    });

    // Front lower leg / shin with dark leg stocking
    part(`leg_${fTag}_lower`, `leg_${fTag}_upper`, [s * 7, 16, 5], [fxLo, 2, 1], [fxHi, 20, 9], ({ rod }) => {
      rod([
        [s * 7.5, 18.8, 5.0, 2.4],
        [s * 7.5, 15.5, 5.0, 2.3],
        [s * 7.5, 10.5, 5.2, 2.1],
      ], PAL.sockMid);
      rod([
        [s * 7.5, 11.5, 5.2, 2.1],
        [s * 7.5, 4.0, 5.6, 2.0],
      ], PAL.sockDark);
    });

    // Front cloven hoof strictly grounded at y = 0
    part(`hoof_${fTag}`, `leg_${fTag}_lower`, [s * 7, 4, 6], [fxLo, 0, 2], [fxHi, 8, 11], ({ rod, point }) => {
      rod([[s * 7.5, 6.8, 5.4, 2.1], [s * 7.5, 3.6, 5.8, 2.0]], PAL.sockDark);
      for (let z = 4; z <= 9; z++) {
        for (let dx = -2; dx <= 2; dx++) {
          // Cloven split cleft at very front tip of hoof
          if (z === 9 && dx === 0) continue;
          const x = Math.round(s * 7.5 + dx);
          point(x, 0, z, PAL.hoofDark);
          point(x, 1, z, z >= 8 ? PAL.hoofDark : PAL.hoofEdge);
          if (z <= 8) point(x, 2, z, PAL.hoofEdge);
          if (z <= 7) point(x, 3, z, PAL.sockDark);
        }
      }
    });

    // Hind upper leg (muscular haunch / thigh)
    part(`leg_${bTag}_upper`, 'pelvis', [s * 8, 31, -21], [bxLo, 14, -29], [bxHi, 39, -12], ({ rod }) => {
      rod([
        [s * 6.8, 34.0, -21.0, 4.5],
        [s * 8.0, 30.0, -20.5, 4.2],
        [s * 8.2, 23.0, -18.5, 3.4],
        [s * 8.2, 17.0, -20.0, 2.6],
      ], PAL.coatFrost);
    });

    // Hind lower leg / shin (hock down to fetlock with dark stocking)
    part(`leg_${bTag}_lower`, `leg_${bTag}_upper`, [s * 8, 17, -20], [bxLo, 2, -26], [bxHi, 21, -16], ({ rod }) => {
      rod([
        [s * 8.2, 19.6, -19.5, 2.7],
        [s * 8.2, 16.5, -20.5, 2.5],
        [s * 8.2, 11.0, -22.2, 2.2],
      ], PAL.sockMid);
      rod([
        [s * 8.2, 12.0, -22.0, 2.2],
        [s * 8.2, 4.0, -20.8, 2.0],
      ], PAL.sockDark);
    });

    // Hind cloven hoof strictly grounded at y = 0
    part(`hoof_${bTag}`, `leg_${bTag}_lower`, [s * 8, 4, -21], [bxLo, 0, -25], [bxHi, 8, -16], ({ rod, point }) => {
      rod([[s * 8.2, 6.8, -21.2, 2.1], [s * 8.2, 3.6, -20.8, 2.0]], PAL.sockDark);
      for (let z = -23; z <= -18; z++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (z === -18 && dx === 0) continue;
          const x = Math.round(s * 8.2 + dx);
          point(x, 0, z, PAL.hoofDark);
          point(x, 1, z, z >= -19 ? PAL.hoofDark : PAL.hoofEdge);
          if (z <= -19) point(x, 2, z, PAL.hoofEdge);
          if (z <= -20) point(x, 3, z, PAL.sockDark);
        }
      }
    });
  }

  return r.complete();
}

export const entry = _w7bWrapAssetEntry(Object.freeze({
  id: 'c4_wildlife_goat',
  name: '岩坡山羊',
  category: 'fauna',
  creatureFamily: {
    version: 1,
    id: 'goat',
    ranks: ['adult'],
    forms: ['base', 'swept_horns'],
  },
  motionProfile,
  availableActions,
  buildVisual,
}));

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
