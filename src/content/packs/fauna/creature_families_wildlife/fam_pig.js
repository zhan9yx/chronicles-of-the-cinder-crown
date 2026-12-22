/**
 * @file src/content/packs/fauna/creature_families_wildlife/fam_pig.js
 * Session 4 P3+P4 Wildlife Creature Family: `pig` (农舍家猪).
 * Archetype: `quadruped` (`quadruped` rig, 21 bones, continuous axial loft + oral cavity).
 * Looks (2): rank (`adult`) x forms (`base`, `broad_snout`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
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
        -0.144,
        0.054,
        0.144
      ],
      "max": [
        -0.108,
        0.09,
        0.198
      ]
    },
    "center": [
      -0.126,
      0.072,
      0.171
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.018,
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
        0.126,
        0.054,
        0.144
      ],
      "max": [
        0.162,
        0.09,
        0.198
      ]
    },
    "center": [
      0.144,
      0.072,
      0.171
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.018,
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


const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.55,
  trotHz: 2.35,
  headBob: 0.04,
  idle: 'graze',
  breath: 0.005,
  curiosity: 0.16,
  tailLag: 0.35,
});

const AVAILABLE_ACTIONS = Object.freeze([
  'backstep',
  'graze',
  'idle',
  'sleep',
  'walk',
]);

// Continuous plump farm pig barrel loft from rump (z = -24) to shoulder/neck root (z = 20).
const BODY_SECTIONS = axialProfile([
  [-24, 27.5, 5.5, 6.2],
  [-19, 28.0, 11.2, 11.6],
  [-10, 27.5, 13.0, 13.0],
  [2, 27.2, 13.4, 13.5],
  [12, 27.6, 12.6, 13.0],
  [18, 27.8, 10.4, 11.0],
  [20, 27.8, 8.0, 9.0],
]);

const BASE_HEAD_SECTIONS = axialProfile([
  [20, 28.6, 8.4, 9.2],
  [26, 29.2, 9.6, 9.8],
  [31, 28.6, 8.4, 8.6],
  [37, 27.6, 6.4, 6.4],
  [41, 27.2, 5.2, 5.0],
  [43, 27.2, 4.6, 4.5],
]);

const BROAD_HEAD_SECTIONS = axialProfile([
  [20, 28.6, 9.2, 9.8],
  [26, 29.2, 10.6, 10.4],
  [31, 28.6, 9.4, 9.2],
  [37, 27.6, 7.6, 7.2],
  [41, 27.2, 6.6, 6.0],
  [44, 27.2, 6.0, 5.5],
]);

function _w7b_orig_buildVisual(ctx = {}) {
  const look = ctx.look || {};
  const isBroadSnout = look.form === 'broad_snout';

  // Shoulder height ~0.74m (top at y = 41, vs = 0.018), total length ~1.26m.
  const vs = 0.018;
  const headSections = isBroadSnout ? BROAD_HEAD_SECTIONS : BASE_HEAD_SECTIONS;
  const snoutTip = isBroadSnout ? 44 : 43;

  // Natural farm pig palette: warm apricot-pink skin, soft tan dorsal patches, rosy snout disc.
  const skinMain = paint('fur', isBroadSnout ? 0xd8a08c : 0xdfa995);
  const skinBelly = paint('fur', 0xe8bfb0);
  const patchTan = paint('fur', isBroadSnout ? 0xb07c66 : 0xbe8b75);
  const snoutPink = paint('plaster', 0xe49392);
  const earInner = paint('plaster', 0xe5a2a0);
  const hoofDark = paint('scale', 0x3b2b25);
  const nostrilDark = 0x3b2224;

  const bodySkin = (x, y, z, v) => {
    if (v < -0.45) return skinBelly(x, y, z);
    // Soft warm tan shoulder/back patches
    const inBackPatch =
      v > 0.35 &&
      ((z >= 4 && z <= 15 && Math.abs(x) <= 9) ||
        (z >= -18 && z <= -9 && x > -2 && x < 10));
    if (inBackPatch) return patchTan(x, y, z);
    return skinMain(x, y, z);
  };

  const bodySleeve = (x, y, z, v) => (v < -0.4 ? skinBelly(x, y, z) : skinMain(x, y, z));

  const headSkin = (x, y, z, v) => {
    // Rosy flat snout disc at front tip
    if (z >= snoutTip - 2) return snoutPink(x, y, z);
    if (v > 0.55 && z <= 28) return patchTan(x, y, z);
    if (v < -0.5) return skinBelly(x, y, z);
    return skinMain(x, y, z);
  };

  // Real sculpted pig mouth with palate, tongue, throat seal & hinged lower jaw.
  const hinge = [0, 26, 26];
  const mouth = oralSculpt(headSections, {
    hinge,
    lip: (z) => Math.round(27.5 - (z - 26) * 0.04),
    tip: snoutTip,
    baleen: false,
    skin: headSkin,
    gum: 0x2e2420,
    palate: 0x7c4650,
    tongue: 0xcc828c,
  });

  const r = rig(ctx.id || 'c4_wildlife_pig', vs, 'quadruped', ctx, {
    limits: {
      jaw: { rx: [0, 0.5] },
      head: { bend: 0.25 },
      neck: { bend: 0.24 },
    },
    oral: mouth.meta,
    lodStep: 2,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
  });

  const part = sculptor(r);

  // 1. pelvis (plump hindquarters: z = -24..-4)
  part('pelvis', 'root', [0, 27, -13], [-15, 13, -25], [15, 42, -2], ({ loft }) => {
    loft(BODY_SECTIONS, -24, -4, bodySkin);
  });

  // 2. torso (broad barrel ribcage & heavy shoulders: z = -4..20) with rear socket plug.
  const torsoPlug = loftSocketPlug(BODY_SECTIONS, -4, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 27, -4], [-15, 13, torsoPlug.from - 1], [15, 43, 22], ({ loft }) => {
    torsoPlug.draw(loft, bodySleeve);
    loft(BODY_SECTIONS, -4, 20, bodySkin);
  });

  // 3. neck (short thick muscular pig neck bridging torso to head)
  const neckThick = isBroadSnout ? 9.8 : 8.8;
  part('neck', 'torso', [0, 28, 17], [-12, 16, 11], [12, 41, 27], ({ rod }) => {
    rod(
      [
        [0, 28, 14, neckThick + 0.6],
        [0, 28.5, 18, neckThick],
        [0, 29, 23, neckThick - 0.8],
      ],
      skinMain(0, 29, 19)
    );
    // Soft double-chin jowl under neck
    rod(
      [
        [0, 23, 18, 5.2],
        [0, 23.5, 23, 4.8],
      ],
      skinBelly(0, 23, 20)
    );
  });

  // 4. head (z = 20..snoutTip) with oral cavity roof, recessed snout nostrils & Option B warm-amber eyes.
  {
    const hLo = [-12, 18, 17];
    const hHi = [12, 41, snoutTip + 2];
    const hPivot = [0, 29, 22];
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
      // Deep socket into thick neck
      rod([[0, 28.5, 19, 7.6], [0, 29, 22, 7.8]], skinMain(0, 29, 21));

      loft(headSections, 20, snoutTip, (x, y, z, v, u, depth) => {
        // Sculpted twin recessed nostrils on the flat front face of the rooting disc
        if (z >= snoutTip - 1 && y >= 28 && y <= 30 && Math.abs(Math.abs(x) - (isBroadSnout ? 2.5 : 2)) <= 0.7) {
          return z === snoutTip ? null : nostrilDark;
        }
        return mouth.upper(x, y, z, v, u, depth);
      });

      mouth.dentition({ point }, true);

      // Option B recessed warm-amber pig eyes (`eye_cornea` + `eyelid_skin`) beneath brow ridge
      const eyeX = isBroadSnout ? 9 : 8;
      for (const s of [-1, 1]) {
        for (let dy = 0; dy <= 1; dy += 1) {
          for (let dz = 0; dz <= 2; dz += 1) {
            clear(s * (eyeX + 1), 32 + dy, 30 + dz);
            point(s * (eyeX - 2), 32 + dy, 30 + dz, 0x181414);
            const col = (dy === 1 && dz === 2) ? 0xf8fbff : (dy === 0 && dz === 1) ? 0x181414 : 0xdea84c;
            point(s * (eyeX - 1), 32 + dy, 30 + dz, col, 'eye_cornea');
            point(s * eyeX, 32 + dy, 30 + dz, col, 'eye_cornea');
          }
        }
        for (let dz = 0; dz <= 2; dz += 1) {
          point(s * eyeX, 34, 30 + dz, 0x9c6e62, 'eyelid_skin');
          point(s * (eyeX - 1), 34, 30 + dz, 0x9c6e62, 'eyelid_skin');
          point(s * eyeX, 31, 30 + dz, 0x9c6e62, 'eyelid_skin');
        }
      }
    });
  }

  // 5. jaw (hinged lower mandible with oralSculpt lower trough/tongue & compact condyle)
  part('jaw', 'head', hinge, [-11, 18, 23], [11, 31, snoutTip + 1], ({ loft, rod }) => {
    rod([[hinge[0] - 3, hinge[1], hinge[2], 2.2], [hinge[0] + 3, hinge[1], hinge[2], 2.2]], mouth.meta.gum);
    loft(headSections, 26, snoutTip, (x, y, z, v, u, depth) => {
      if (z <= mouth.meta.back && (v < -0.45 || Math.abs(u) > 0.85)) return null;
      return mouth.lower(x, y, z, v, u, depth);
    });
  });

  // 6 & 7. Broad forward-drooping fan-shaped pig ears (`ear_L`, `ear_R`).
  for (const s of [-1, 1]) {
    const earName = s < 0 ? 'ear_L' : 'ear_R';
    const xLo = s < 0 ? -17 : 3;
    const xHi = s < 0 ? -3 : 17;
    part(earName, 'head', [s * 6, 36, 25], [xLo, 28, 21], [xHi, 43, 36], ({ rod, point }) => {
      // Deep root socket into upper cranium
      rod([[s * 5, 35, 25, 2.4], [s * 7, 37, 26, 2.0]], skinMain(s * 6, 36, 25));

      for (let i = 0; i <= 9; i += 1) {
        const t = i / 9;
        const ex = Math.round(s * (6 + t * 6.5));
        const ey = Math.round(37 + Math.sin(t * Math.PI * 0.7) * 2.5 - t * 4.5);
        const ez = Math.round(25 + t * 8.5);
        const halfW = Math.round(2.8 * Math.sin((0.15 + t * 0.85) * Math.PI * 0.92)) + 1;
        for (let dw = -halfW; dw <= halfW; dw += 1) {
          const isRim = Math.abs(dw) === halfW || i === 9;
          point(ex, ey + Math.round(dw * 0.3), ez + dw, isRim ? skinMain(ex, ey, ez) : patchTan(ex, ey, ez));
          point(ex - s, ey + Math.round(dw * 0.3) - 1, ez + dw, earInner(ex, ey, ez));
        }
      }
    });
  }

  // 8. Curly coiled short pig tail (`tail_0`) on rump.
  part('tail_0', 'pelvis', [0, 31, -23], [-5, 25, -31], [5, 38, -20], ({ rod }) => {
    rod(
      [
        [0, 31, -21, 2.2],
        [0, 31.5, -24, 1.5],
        [2, 33.5, -26.5, 1.3],
        [0.5, 35.5, -28.5, 1.2],
        [-2, 34, -27.5, 1.2],
        [-1, 31.5, -26.5, 1.1],
      ],
      skinMain(0, 33, -26)
    );
  });

  // 9..20. Four short sturdy 3-segment legs (`leg_*` -> `leg_*_shin` -> `hoof_*`), cloven hooves strictly at y = 0.
  const legSpecs = [
    { tag: 'FL', s: -1, parent: 'torso', hipZ: 11, kneeZ: 12, fetZ: 11.5, hipY: 20, kneeY: 11, topR: 3.6 },
    { tag: 'FR', s: 1, parent: 'torso', hipZ: 11, kneeZ: 12, fetZ: 11.5, hipY: 20, kneeY: 11, topR: 3.6 },
    { tag: 'BL', s: -1, parent: 'pelvis', hipZ: -14, kneeZ: -16, fetZ: -14.5, hipY: 21, kneeY: 11, topR: 4.1 },
    { tag: 'BR', s: 1, parent: 'pelvis', hipZ: -14, kneeZ: -16, fetZ: -14.5, hipY: 21, kneeY: 11, topR: 4.1 },
  ];

  for (const leg of legSpecs) {
    const xBase = leg.s * 8.2;
    const xLo = leg.s < 0 ? -15 : 1;
    const xHi = leg.s < 0 ? -1 : 15;
    const zMin = Math.min(leg.hipZ, leg.kneeZ, leg.fetZ) - 5;
    const zMax = Math.max(leg.hipZ, leg.kneeZ, leg.fetZ) + 5;

    // Upper leg (`leg_*`)
    part(`leg_${leg.tag}`, leg.parent, [xBase, leg.hipY, leg.hipZ], [xLo, leg.kneeY - 3, zMin], [xHi, leg.hipY + 6, zMax], ({ rod }) => {
      rod(
        [
          [xBase - leg.s * 1.4, leg.hipY + 2.5, leg.hipZ, leg.topR],
          [xBase, leg.hipY, leg.hipZ, leg.topR],
          [xBase, leg.kneeY, leg.kneeZ, 2.7],
        ],
        skinMain(xBase, 16, leg.hipZ)
      );
    });

    // Lower shin (`leg_*_shin`)
    part(`leg_${leg.tag}_shin`, `leg_${leg.tag}`, [xBase, leg.kneeY, leg.kneeZ], [xLo, 3, zMin], [xHi, leg.kneeY + 4, zMax], ({ rod }) => {
      rod(
        [
          [xBase, leg.kneeY + 1.5, leg.kneeZ, 2.7],
          [xBase, leg.kneeY, leg.kneeZ, 2.5],
          [xBase, 5, leg.fetZ, 2.1],
        ],
        skinBelly(xBase, 8, leg.fetZ)
      );
    });

    // Cloven hoof (`hoof_*`) with split front toes + rear dewclaws, strictly grounded at y = 0.
    part(`hoof_${leg.tag}`, `leg_${leg.tag}_shin`, [xBase, 5, leg.fetZ], [xLo, 0, zMin], [xHi, 9, zMax], ({ rod, point }) => {
      // Deep fetlock socket into shin
      rod(
        [
          [xBase, 6.5, leg.fetZ, 2.2],
          [xBase, 4, leg.fetZ, 2.0],
        ],
        skinBelly(xBase, 5, leg.fetZ)
      );

      const hx = Math.round(xBase);
      const hz = Math.round(leg.fetZ);
      // Split cloven hoof toes resting flat at y = 0..2
      for (let y = 0; y <= 2; y += 1) {
        for (const dx of [-2, -1, 1, 2]) {
          for (let dz = -1; dz <= 2; dz += 1) {
            if (Math.abs(dx) === 2 && dz === 2) continue;
            point(hx + dx, y, hz + dz, hoofDark(hx + dx, y, hz + dz));
          }
        }
        // Central cleft filled at y = 2..3 for solid connection, split at front y = 0..1
        point(hx, y, hz - 1, hoofDark(hx, y, hz - 1));
        if (y >= 1) point(hx, y, hz, hoofDark(hx, y, hz));
      }
      // Rear dewclaws at y = 2..3 behind pastern
      point(hx - 1, 2, hz - 2, hoofDark(hx - 1, 2, hz - 2));
      point(hx + 1, 2, hz - 2, hoofDark(hx + 1, 2, hz - 2));
    });
  }

  return r.complete();
}

export const entry = _w7bWrapAssetEntry(Object.freeze({
  id: 'c4_wildlife_pig',
  name: '农舍家猪',
  category: 'fauna',
  creatureFamily: {
    version: 1,
    id: 'pig',
    ranks: ['adult'],
    forms: ['base', 'broad_snout'],
  },
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  buildVisual,
}));

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
