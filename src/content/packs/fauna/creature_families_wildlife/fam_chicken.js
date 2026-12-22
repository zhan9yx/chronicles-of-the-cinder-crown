import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';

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
        0.023,
        0.0345
      ],
      "max": [
        -0.023,
        0.046,
        0.0575
      ]
    },
    "center": [
      -0.0345,
      0.0345,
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
        0.023,
        0.0345
      ],
      "max": [
        0.0575,
        0.046,
        0.0575
      ]
    },
    "center": [
      0.046,
      0.0345,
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


export const motionProfile = Object.freeze({
  archetype: 'avian_winged',
  strideHz: 2.1,
  wingAsymmetry: 0.08,
  glideRatio: 0.12,
  idle: 'preen',
  breath: 0.003,
  curiosity: 0.22,
  tailLag: 0.4,
});

export const availableActions = Object.freeze([
  'backstep',
  'graze',
  'idle',
  'sleep',
  'walk',
]);

function featherHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function makePalette(isFanTail) {
  return {
    breastWarm: isFanTail ? 0xd99e5b : 0xe8d9be,
    breastLight: isFanTail ? 0xf2e2c4 : 0xf6efe2,
    chestnut: isFanTail ? 0x9e3d21 : 0xb34b28,
    chestnutDark: 0x6e2a17,
    hackleGold: isFanTail ? 0xe59c2e : 0xd98a2b,
    hackleRed: 0xc25524,
    wingCovert: isFanTail ? 0xb85226 : 0xc76734,
    wingBar: 0x303b32,
    wingPrimary: 0x262220,
    wingCream: 0xefe3cb,
    tailBlack: 0x1a211f,
    tailSheen: 0x234a3c,
    tailTeal: 0x2a614e,
    combRed: 0xd92626,
    combDark: 0xa61919,
    beakGold: 0xebb52d,
    beakTip: 0xc98b1c,
    legYellow: 0xe3a829,
    legScale: 0xc2851b,
    claw: 0x5c4734,
    eye: 0x141110,
    eyeRing: 0xe8c79b,
  };
}

// Plump farmyard chicken torso profile: rounded breast forward, high croup rearward.
const bodyProfile = axialProfile([
  [-15, 20.8, 3.0, 3.0],
  [-12, 20.2, 5.4, 5.4],
  [-8, 18.8, 7.6, 7.0],
  [-3, 17.6, 8.6, 7.6],
  [2, 17.4, 8.8, 7.8],
  [7, 18.2, 8.2, 7.6],
  [11, 19.6, 6.4, 6.2],
  [14, 21.4, 3.8, 4.0],
]);

// Curved ascending neck with full hackle cape (extended rear margin for plug).
const neckProfile = axialProfile([
  [4, 18.4, 5.4, 5.4],
  [7, 21.2, 5.2, 5.2],
  [10, 24.8, 4.8, 4.8],
  [12, 28.6, 4.2, 4.2],
  [13, 31.8, 3.8, 3.8],
]);

// Rounded chicken head profile (+Z toward beak base, extended rear margin for plug).
const headProfile = axialProfile([
  [7, 29.5, 3.4, 3.4],
  [10, 31.4, 4.0, 4.0],
  [12, 32.6, 4.2, 4.2],
  [15, 32.8, 3.8, 3.8],
  [17, 32.4, 2.8, 2.8],
]);

// Tail root profile (-Z rearward, extended forward margin for torso socket plug).
const tailProfile = axialProfile([
  [-18, 25.0, 2.2, 3.0],
  [-14, 23.0, 3.4, 3.8],
  [-10, 21.4, 4.2, 4.4],
  [-5, 20.2, 4.4, 4.4],
]);

function shadeBody(pal, isFanTail) {
  return (x, y, z, v, u) => {
    // Layered scalloped plumage pattern.
    const band = ((Math.round(z * 0.5) + Math.round(y * 0.6)) & 1) === 0;
    const h = featherHash(x + 3, y + 7, z + 11);
    if (z >= 4 && v > 0.1) {
      return band ? pal.hackleGold : pal.hackleRed;
    }
    if (v < -0.35) {
      return h < 0.45 ? pal.breastLight : pal.breastWarm;
    }
    if (v > 0.52) {
      return h > 0.55 ? pal.chestnutDark : pal.chestnut;
    }
    if (isFanTail && Math.abs(u) > 0.5 && band) {
      return pal.chestnut;
    }
    return band ? pal.breastWarm : h > 0.5 ? pal.chestnut : pal.breastLight;
  };
}

function shadeNeck(pal, isFanTail) {
  return (x, y, z, v) => {
    const streak = ((Math.round(x) + Math.round(z)) & 1) === 0;
    if (v > 0.45) return streak ? pal.hackleGold : pal.hackleRed;
    if (isFanTail && y < 26) return streak ? pal.hackleGold : pal.chestnut;
    return streak ? pal.hackleRed : pal.hackleGold;
  };
}

function buildFourFoldChickenWing(part, s, side, pal, isFanTail) {
  const names = ['shoulder', 'inner', 'wrist', 'tip'];
  const cuts = [7, 11, 15, 19, 22];
  const ridge = (u) => Math.round(21.0 - (u - 7) * 0.18);
  const lead = (u) => Math.round(5.0 - (u - 7) * 0.35);

  for (let i = 0; i < 4; i += 1) {
    const uStart = cuts[i];
    const uEnd = cuts[i + 1];
    const boneName = `wing_${side}_${names[i]}`;
    const parentName = i === 0 ? 'torso' : `wing_${side}_${names[i - 1]}`;
    const pivot = [s * uStart, ridge(uStart), lead(uStart)];
    const overlap = i === 0 ? 3 : 2;
    const xLo = s < 0 ? -(uEnd + 3) : uStart - overlap - 2;
    const xHi = s < 0 ? -(uStart - overlap - 2) : uEnd + 3;

    part(boneName, parentName, pivot, [xLo, 11, -13], [xHi, 25, 9], (draw) => {
      // Deep rounded joint core across pivot for LOD0 and LOD1 continuity under full fold.
      draw.rod(
        [
          [s * (uStart - overlap), ridge(uStart), lead(uStart), 2.5],
          [s * uStart, ridge(uStart), lead(uStart), 2.5],
          [s * uEnd, ridge(uEnd), lead(uEnd), i === 3 ? 1.8 : 2.5],
        ],
        pal.wingCovert,
      );

      // Cambered layered wing coverts and primary flight feathers.
      for (let u = uStart - overlap; u <= uEnd; u += 1) {
        const cu = Math.max(cuts[0], Math.min(cuts[4], u));
        const t = (cu - cuts[0]) / (cuts[4] - cuts[0]);
        const topY = ridge(cu);
        const frontZ = lead(cu);
        const chord = Math.round(10.5 - t * 4.0 + (isFanTail ? 1.0 : 0));
        for (let dz = 0; dz <= chord; dz += 1) {
          const frac = dz / Math.max(1, chord);
          const drop = Math.round(frac * 3.8 + Math.sin(Math.PI * frac) * 1.1);
          const yy = topY - drop;
          let col = pal.wingCovert;
          if (frac > 0.68 || i === 3) {
            col = ((u + dz) & 1) === 0 ? pal.wingPrimary : pal.tailSheen;
          } else if (frac > 0.42 && frac <= 0.68) {
            col = i >= 1 ? pal.wingBar : pal.chestnutDark;
          } else if (((u + dz) & 1) === 0) {
            col = pal.wingCream;
          }
          draw.point(s * u, yy, frontZ - dz, col);
          draw.point(s * u, yy - 1, frontZ - dz, col);
        }
      }
    });
  }
}

function sculptChickenFoot(draw, cx, cz, pal) {
  // Ankle socket plug into lower tarsus.
  draw.rod(
    [
      [cx, 5.6, cz, 1.8],
      [cx, 2.8, cz, 1.7],
      [cx, 1.0, cz + 0.5, 1.8],
    ],
    pal.legYellow,
  );
  // Three splayed forward toes grounded strictly at y = 0 and y = 1.
  const toes = [
    [-2.4, 4.4],
    [0, 5.2],
    [2.4, 4.4],
  ];
  for (const [dx, dz] of toes) {
    for (let step = 0; step <= 6; step += 1) {
      const t = step / 6;
      const x = Math.round(cx + dx * t);
      const z = Math.round(cz + dz * t);
      const col = step === 6 ? pal.claw : (step & 1) === 0 ? pal.legYellow : pal.legScale;
      draw.point(x, 0, z, col);
      draw.point(x, 1, z, col);
    }
  }
  // Rear hallux toe grounded at y = 0 and y = 1.
  for (let step = 1; step <= 3; step += 1) {
    const col = step === 3 ? pal.claw : pal.legScale;
    draw.point(cx, 0, cz - step, col);
    draw.point(cx, 1, cz - step, col);
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const look = ctx.look ?? {};
  const isFanTail = look.form === 'fan_tail';
  const vs = 0.0115;
  const pal = makePalette(isFanTail);

  const model = rig('c4_wildlife_chicken', vs, 'avian', ctx, {
    motionProfile,
    availableActions,
  });
  const part = sculptor(model);

  const bodyShade = shadeBody(pal, isFanTail);
  const neckShade = shadeNeck(pal, isFanTail);

  // 1. Plump Torso (main root child).
  part('torso', 'root', [0, 17, 0], [-10, 8, -16], [10, 27, 15], (draw) => {
    draw.loft(bodyProfile, -14, 13, bodyShade);
    // Feathered drumstick hip bosses for left and right legs.
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.0, 15.0, 0, 3.2],
          [s * 4.0, 12.2, 0, 2.8],
        ],
        pal.breastWarm,
      );
      // Shoulder bosses for wing articulation.
      draw.rod(
        [
          [s * 5.2, 20.5, 4.5, 3.0],
          [s * 7.2, 21.0, 5.0, 2.6],
        ],
        pal.wingCovert,
      );
    }
  });

  // 2. Curved Neck & Layered Hackle Cape (socket-plugged into torso).
  const neckPlug = loftSocketPlug(neckProfile, 8, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 22, 8], [-7, 16, 3], [7, 34, 16], (draw) => {
    draw.loft(neckProfile, 8, 13, neckShade);
    neckPlug.draw(draw.loft, pal.hackleRed);
    // Fuller fanned hackle collar for `fan_tail` form.
    if (isFanTail) {
      draw.rod(
        [
          [-4.2, 22.0, 7.0, 2.2],
          [0, 22.6, 11.2, 2.6],
          [4.2, 22.0, 7.0, 2.2],
        ],
        pal.hackleGold,
      );
    }
  });

  // 3. Head, Serrated Red Comb, Wattles, Option B Golden Eyes & Curved Golden Beak.
  const headPlug = loftSocketPlug(headProfile, 11, -1, 0.45, 2);
  {
    const hLo = [-6, 25, 6];
    const hHi = [6, 40, 22];
    const hPivot = [0, 31, 11];
    const hDims = hLo.map((n, i) => hHi[i] - n + 1);
    model.bone('head', 'neck_0', hPivot, hDims, hPivot.map((v, i) => v - hLo[i]), (g) => {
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
      draw.loft(headProfile, 10, 17, (_x, y, z, v) => {
        if (v > 0.55) return pal.hackleRed;
        if (z >= 14 && y < 32) return pal.chestnut;
        return pal.hackleGold;
      });
      headPlug.draw(draw.loft, pal.hackleGold);

      // Bright crimson serrated 4-lobe rooster comb along crown.
      draw.rod(
        [
          [0, 35.8, 11.2, 1.3],
          [0, 37.8, 12.2, 1.1],
          [0, 38.4, 14.0, 1.0],
          [0, 37.6, 15.8, 0.9],
        ],
        pal.combRed,
      );
      draw.point(0, 39, 12, pal.combRed);
      draw.point(0, 39, 14, pal.combRed);
      draw.point(0, 38, 16, pal.combDark);

      // Curved golden-yellow upper and lower beak.
      draw.rod(
        [
          [0, 32.6, 16.5, 1.6],
          [0, 32.3, 18.6, 1.1],
          [0, 31.6, 20.5, 0.7],
        ],
        pal.beakGold,
      );
      draw.point(0, 31, 21, pal.beakTip);

      // Crimson pendulous wattles beneath chin & Option B golden-amber chicken eyes (`eye_cornea` + `eyelid_skin`).
      for (const s of [-1, 1]) {
        draw.rod(
          [
            [s * 1.1, 30.2, 15.6, 1.1],
            [s * 1.2, 28.0, 16.0, 1.0],
          ],
          pal.combRed,
        );
        for (let dy = 0; dy <= 1; dy += 1) {
          for (let dz = 0; dz <= 1; dz += 1) {
            clear(s * 5, 33 + dy, 14 + dz);
            point(s * 2, 33 + dy, 14 + dz, pal.eye);
            const col = (dy === 1 && dz === 1) ? 0xf8fbff : (dy === 0 && dz === 0) ? pal.eye : 0xe8b638;
            point(s * 3, 33 + dy, 14 + dz, col, 'eye_cornea');
            point(s * 4, 33 + dy, 14 + dz, col, 'eye_cornea');
          }
        }
        point(s * 4, 35, 14, pal.eyeRing, 'eyelid_skin');
        point(s * 4, 35, 15, pal.eyeRing, 'eyelid_skin');
        point(s * 4, 32, 14, pal.eyeRing, 'eyelid_skin');
        point(s * 4, 32, 15, pal.eyeRing, 'eyelid_skin');
      }
    });
  }

  // 4. High Arched Iridescent Tail (`base` sickle plumes vs `fan_tail` broad upright fan).
  const tailPlug = loftSocketPlug(tailProfile, -10, 1, 0.42, 2);
  const tailX = isFanTail ? 11 : 6;
  const tailY = isFanTail ? 40 : 37;
  const tailZ = isFanTail ? -26 : -23;
  part('tail_0', 'torso', [0, 22, -10], [-tailX, 17, tailZ], [tailX, tailY, -4], (draw) => {
    draw.loft(tailProfile, -15, -10, (_x, _y, _z, v) => (v > 0.2 ? pal.chestnutDark : pal.tailBlack));
    tailPlug.draw(draw.loft, pal.chestnutDark);

    if (isFanTail) {
      // Wide upright fan of 7 sweeping iridescent tail plumes.
      const fanAngles = [-3, -2, -1, 0, 1, 2, 3];
      for (const k of fanAngles) {
        const fx = k * 2.5;
        const tipH = 38.2 - Math.abs(k) * 1.2;
        const tipZ = -23.5 + Math.abs(k) * 0.8;
        const col = (k & 1) === 0 ? pal.tailSheen : pal.tailBlack;
        draw.rod(
          [
            [k * 0.6, 22.8, -11.5, 1.8],
            [fx * 0.55, 29.5, -15.5, 1.6],
            [fx, tipH, tipZ, 1.25],
          ],
          col,
        );
        // Teal sheen highlight along plume crest.
        draw.rod(
          [
            [fx * 0.7, 32.5, -17.5, 0.9],
            [fx * 0.95, tipH - 0.5, tipZ + 0.5, 0.85],
          ],
          pal.tailTeal,
        );
      }
      // Golden-chestnut saddle coverts fanning at tail base.
      draw.rod(
        [
          [-4.0, 24.0, -12.5, 1.8],
          [0, 25.4, -14.2, 2.0],
          [4.0, 24.0, -12.5, 1.8],
        ],
        pal.hackleGold,
      );
    } else {
      // Classic arched rooster sickle plumes.
      for (const s of [-1, 0, 1]) {
        const col = s === 0 ? pal.tailSheen : pal.tailBlack;
        draw.rod(
          [
            [s * 1.2, 22.8, -11.5, 1.8],
            [s * 2.0, 29.5, -14.5, 1.5],
            [s * 2.4, 34.8, -17.8, 1.2],
            [s * 2.6, 33.2, -21.2, 0.95],
          ],
          col,
        );
      }
      draw.rod(
        [
          [0, 31.2, -15.5, 1.1],
          [0, 35.4, -18.2, 0.95],
        ],
        pal.tailTeal,
      );
    }
  });

  // 5-12. Four-fold Articulated Wings (Left & Right).
  buildFourFoldChickenWing(part, -1, 'L', pal, isFanTail);
  buildFourFoldChickenWing(part, 1, 'R', pal, isFanTail);

  // 13-16. Legs (Drumstick + Yellow Scaly Tarsus with Spur) & Spread Grounded Feet.
  for (const [sideTag, s] of [['L', -1], ['R', 1]]) {
    const cx = s * 4;
    const cz = 0;
    const legName = `leg_${sideTag}`;
    const footName = `foot_${sideTag}`;

    part(legName, 'torso', [cx, 13, cz], [cx - 3, 2, cz - 4], [cx + 3, 17, cz + 4], (draw) => {
      // Feathered upper drumstick plugged into torso.
      draw.rod(
        [
          [cx, 15.5, cz, 2.5],
          [cx, 11.2, cz - 0.5, 2.2],
        ],
        pal.breastWarm,
      );
      // Yellow scaly tarsus down to ankle pivot.
      draw.rod(
        [
          [cx, 10.5, cz - 0.4, 1.7],
          [cx, 6.2, cz - 0.2, 1.5],
          [cx, 2.8, cz, 1.7],
        ],
        pal.legYellow,
      );
      // Small rear spur on tarsus.
      draw.point(cx, 6, cz - 2, pal.claw);
    });

    part(footName, legName, [cx, 3, cz], [cx - 4, 0, cz - 4], [cx + 4, 7, cz + 6], (draw) => {
      sculptChickenFoot(draw, cx, cz, pal);
    });
  }

  return model.complete();
}

export const entry = _w7bWrapAssetEntry(Object.freeze({
  id: 'c4_wildlife_chicken',
  name: '庭院家鸡',
  category: 'fauna',
  creatureFamily: Object.freeze({
    version: 1,
    id: 'chicken',
    ranks: Object.freeze(['adult']),
    forms: Object.freeze(['base', 'fan_tail']),
  }),
  motionProfile,
  availableActions,
  buildVisual,
}));

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
