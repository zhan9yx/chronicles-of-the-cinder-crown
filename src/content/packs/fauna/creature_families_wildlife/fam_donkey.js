/**
 * @file src/content/packs/fauna/creature_families_wildlife/fam_donkey.js
 * Session 4 P3+P4 Wildlife Creature Family: `donkey` (村镇毛驴).
 * Archetype: `quadruped` (`quadruped` rig, 22 bones, continuous axial body loft + oral cavity).
 * Looks (2): rank (`adult`) x forms (`base`, `long_ears`).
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
        -0.147,
        0.063,
        0.147
      ],
      "max": [
        -0.105,
        0.105,
        0.21
      ]
    },
    "center": [
      -0.126,
      0.084,
      0.1785
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.021,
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
        0.063,
        0.147
      ],
      "max": [
        0.168,
        0.105,
        0.21
      ]
    },
    "center": [
      0.147,
      0.084,
      0.1785
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.021,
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
  strideHz: 1.5,
  trotHz: 2.35,
  headBob: 0.04,
  idle: 'graze',
  breath: 0.004,
  curiosity: 0.14,
  tailLag: 0.4,
});

const AVAILABLE_ACTIONS = Object.freeze([
  'backstep',
  'graze',
  'idle',
  'sleep',
  'walk',
]);

// Continuous donkey trunk loft from rump (z = -26) to chest (z = 21).
const BODY_SECTIONS = axialProfile([
  [-26, 42.5, 4.0, 4.5],
  [-21, 43.0, 8.8, 9.2],
  [-14, 42.6, 10.6, 10.6],
  [-4, 41.6, 10.2, 10.8],
  [6, 41.4, 10.4, 11.4],
  [14, 42.0, 10.0, 11.2],
  [19, 42.5, 7.6, 8.8],
  [21, 42.8, 4.2, 5.2],
]);

// Continuous donkey head & muzzle loft from occiput (z = 24) to muzzle tip (z = 50).
const HEAD_SECTIONS = axialProfile([
  [24, 57.5, 6.2, 7.2],
  [29, 58.2, 7.6, 8.4],
  [34, 57.6, 7.4, 7.8],
  [40, 56.8, 6.4, 6.8],
  [46, 56.2, 5.4, 5.6],
  [50, 55.8, 3.2, 3.6],
]);

function _w7b_orig_buildVisual(ctx = {}) {
  const look = ctx.look || {};
  const isLongEars = look.form === 'long_ears';

  // Shoulder height ~1.11m (withers at y = 53, vs = 0.021).
  const vs = 0.021;

  // Natural village donkey palette: warm grey-brown coat, cream muzzle/belly, charcoal cross stripe.
  const coatMain = paint('fur', isLongEars ? 0x7b7167 : 0x746b62);
  const coatLight = paint('fur', 0x8f857a);
  const creamBelly = paint('fur', 0xe2d9c9);
  const creamMuzzle = paint('fur', 0xebe3d5);
  const stripeDark = paint('fur', 0x342e2a);
  const maneDark = paint('fur', 0x2a2421);
  const earInner = paint('fur', 0xdcc3bc);
  const hoofDark = paint('scale', 0x262220);

  const bodySkin = (x, y, z, v) => {
    // Pale cream underbelly
    if (v < -0.52) return creamBelly(x, y, z);
    // Iconic donkey dorsal stripe (along spine) + transverse shoulder cross bar
    if (v > 0.84 && Math.abs(x) <= 1) return stripeDark(x, y, z);
    if (z >= 9 && z <= 12 && v > 0.05) return stripeDark(x, y, z);
    if (v < -0.25) return coatLight(x, y, z);
    return coatMain(x, y, z);
  };

  const bodySleeve = (x, y, z, v) => (v < -0.4 ? creamBelly(x, y, z) : coatMain(x, y, z));

  const headSkin = (x, y, z, v, u) => {
    // Pale cream muzzle & chin
    if (z >= 43) return creamMuzzle(x, y, z);
    // Pale eye rings near z = 34..39
    if (Math.abs(u) > 0.78 && z >= 34 && z <= 39 && y >= 58 && y <= 63) {
      return creamBelly(x, y, z);
    }
    if (v < -0.55) return creamBelly(x, y, z);
    return coatMain(x, y, z);
  };

  // Real sculpted donkey mouth with palate, tongue, throat seal & hinged lower jaw.
  const hinge = [0, 54, 33];
  const mouth = oralSculpt(HEAD_SECTIONS, {
    hinge,
    lip: (z) => Math.round(55.5 - (z - 33) * 0.06),
    tip: 50,
    baleen: false,
    skin: headSkin,
    gum: 0x2e2420,
    palate: 0x73444d,
    tongue: 0xc47e88,
  });

  const r = rig(ctx.id || 'c4_wildlife_donkey', vs, 'quadruped', ctx, {
    limits: {
      jaw: { rx: [0, 0.5] },
      head: { bend: 0.28 },
      neck: { bend: 0.3 },
    },
    oral: mouth.meta,
    lodStep: 2,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
  });

  const part = sculptor(r);

  // 1. pelvis (hindquarters: z = -26..-4)
  part('pelvis', 'root', [0, 42, -14], [-13, 28, -27], [13, 56, -2], ({ loft }) => {
    loft(BODY_SECTIONS, -26, -4, bodySkin);
  });

  // 2. torso (ribcage, withers & chest: z = -4..21) with rear socket plug into pelvis.
  const torsoPlug = loftSocketPlug(BODY_SECTIONS, -4, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 42, -4], [-13, 28, torsoPlug.from - 1], [13, 57, 23], ({ loft, rod }) => {
    torsoPlug.draw(loft, bodySleeve);
    loft(BODY_SECTIONS, -4, 21, bodySkin);
    // Subtle withers crest & neck root collar
    rod([[0, 49, 13, 5.2], [0, 48, 18, 5.4]], coatMain(0, 49, 15));
  });

  // 3. neck (rising muscular donkey neck with upright bristled mane)
  part('neck', 'torso', [0, 47, 17], [-9, 38, 10], [9, 65, 34], ({ rod, point }) => {
    // Deep socket plug inside anterior chest & up to occiput
    rod(
      [
        [0, 44, 14, 6.2],
        [0, 47, 17, 6.4],
        [0, 52, 23, 5.8],
        [0, 57, 28, 5.4],
      ],
      coatMain(0, 50, 20)
    );
    // Pale underside of neck
    rod(
      [
        [0, 43, 19, 3.6],
        [0, 49, 25, 3.2],
        [0, 53, 29, 2.8],
      ],
      creamBelly(0, 48, 24)
    );
    // Short upright dark mane along dorsal neck ridge (bushier on `long_ears`)
    const maneH = isLongEars ? 5 : 3;
    for (let i = 0; i <= 12; i += 1) {
      const t = i / 12;
      const mz = Math.round(14 + t * 14);
      const my = Math.round(52 + t * 9);
      for (let h = 0; h <= maneH; h += 1) {
        const w = isLongEars && h <= 2 ? 1 : 0;
        for (let dx = -w; dx <= w; dx += 1) {
          point(dx, my + h, mz, maneDark(dx, my + h, mz));
        }
      }
    }
  });

  // 4. head (z = 24..50) with oral cavity roof, nostrils, Option B warm-amber eyes & forelock tuft.
  {
    const hLo = [-10, 48, 22];
    const hHi = [10, 70, 52];
    const hPivot = [0, 57, 28];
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
      // Deep socket into upper neck
      rod([[0, 55, 25, 5.0], [0, 57, 28, 5.2]], coatMain(0, 56, 26));

      loft(HEAD_SECTIONS, 24, 50, (x, y, z, v, u, depth) => mouth.upper(x, y, z, v, u, depth));
      mouth.dentition({ point }, true);

      // Option B recessed warm-amber donkey eyes (`eye_cornea` + `eyelid_skin`) & nostrils on pale muzzle
      for (const s of [-1, 1]) {
        for (let dy = 0; dy <= 1; dy += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            clear(s * 8, 60 + dy, 36 + dz);
            point(s * 5, 60 + dy, 36 + dz, 0x151212);
            const col = (dy === 1 && dz === 1) ? 0xf8fbff : (dy === 0 && dz === 0) ? 0x151212 : 0xdea84c;
            point(s * 6, 60 + dy, 36 + dz, col, 'eye_cornea');
            point(s * 7, 60 + dy, 36 + dz, col, 'eye_cornea');
          }
        }
        for (let dz = -1; dz <= 1; dz += 1) {
          point(s * 6, 62, 36 + dz, 0x523e2e, 'eyelid_skin');
          point(s * 7, 62, 36 + dz, 0x523e2e, 'eyelid_skin');
          point(s * 7, 59, 36 + dz, 0x523e2e, 'eyelid_skin');
        }
        // Nostril indentation
        point(s * 3, 57, 48, 0x262120);
        point(s * 3, 57, 49, 0x262120);
      }

      // Forelock tuft between ears
      const tuftH = isLongEars ? 3 : 2;
      for (let z = 27; z <= 32; z += 1) {
        for (let h = 0; h <= tuftH; h += 1) {
          point(0, 65 + h, z, maneDark(0, 65 + h, z));
        }
      }
    });
  }

  // 5. jaw (hinged lower mandible with oralSculpt lower trough/tongue & compact condyle)
  part('jaw', 'head', hinge, [-9, 48, 30], [9, 60, 52], ({ loft, rod }) => {
    rod([[hinge[0] - 3, hinge[1], hinge[2], 2.2], [hinge[0] + 3, hinge[1], hinge[2], 2.2]], mouth.meta.gum);
    loft(HEAD_SECTIONS, 33, 50, (x, y, z, v, u, depth) => {
      if (z <= mouth.meta.back && (v < -0.45 || Math.abs(u) > 0.85)) return null;
      return mouth.lower(x, y, z, v, u, depth);
    });
  });

  // 6 & 7. Iconic long upright donkey ears (`ear_L`, `ear_R`) attached to `head`.
  const earLen = isLongEars ? 17 : 12;
  const earSplay = isLongEars ? 7.5 : 4.0;
  for (const s of [-1, 1]) {
    const earName = s < 0 ? 'ear_L' : 'ear_R';
    const xLo = s < 0 ? -18 : 1;
    const xHi = s < 0 ? -1 : 18;
    part(earName, 'head', [s * 4, 64, 28], [xLo, 59, 23], [xHi, 85, 34], ({ rod, point }) => {
      // Deep socket root embedded in cranium
      rod(
        [
          [s * 3.5, 62, 28, 2.4],
          [s * 4.5, 65, 28, 2.1],
        ],
        coatMain(s * 4, 64, 28)
      );
      for (let i = 0; i <= earLen; i += 1) {
        const t = i / earLen;
        const ex = Math.round(s * (4.5 + earSplay * Math.pow(t, 0.9)));
        const ey = Math.round(64 + i * 0.95);
        const ez = Math.round(28 - t * 2.5);
        const halfW = t > 0.78 ? 0 : 1;
        const isTip = i >= earLen - 2;
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          point(ex + dx, ey, ez - 1, isTip ? maneDark(ex, ey, ez) : coatMain(ex, ey, ez));
          point(ex + dx, ey, ez, isTip ? maneDark(ex, ey, ez) : (dx === 0 && i > 1 ? earInner(ex, ey, ez) : coatMain(ex, ey, ez)));
          if (dx !== 0 || isTip) {
            point(ex + dx, ey, ez + 1, isTip ? maneDark(ex, ey, ez) : coatMain(ex, ey, ez));
          }
        }
      }
    });
  }

  // 8 & 9. Tail (`tail_0` -> `tail_1`) with tufted dark switch at bottom (stays well above y = 0).
  part('tail_0', 'pelvis', [0, 44, -24], [-5, 26, -33], [5, 48, -19], ({ rod }) => {
    rod(
      [
        [0, 44, -21, 2.6],
        [0, 43, -25, 2.2],
        [0, 37, -28, 1.8],
        [0, 31, -29, 1.6],
      ],
      coatMain(0, 38, -27)
    );
  });

  part('tail_1', 'tail_0', [0, 31, -29], [-6, 13, -34], [6, 35, -24], ({ rod }) => {
    // Deep socket into tail_0
    rod(
      [
        [0, 33, -29, 1.8],
        [0, 24, -30, 1.5],
      ],
      coatMain(0, 28, -29)
    );
    // Dark tufted tail switch (fuller on `long_ears`)
    const tuftR = isLongEars ? 2.7 : 2.1;
    rod(
      [
        [0, 23, -30, 1.8],
        [0, 19, -30, tuftR],
        [0, 15, -30, 1.5],
      ],
      maneDark(0, 19, -30)
    );
  });

  // 10..21. Four 3-segment legs (`leg_*` -> `shin_*` -> `hoof_*`), all hooves strictly grounded at y = 0.
  const legSpecs = [
    { tag: 'FL', s: -1, parent: 'torso', hipZ: 12, kneeZ: 13, fetZ: 12, hipY: 36, kneeY: 19, topR: 3.6 },
    { tag: 'FR', s: 1, parent: 'torso', hipZ: 12, kneeZ: 13, fetZ: 12, hipY: 36, kneeY: 19, topR: 3.6 },
    { tag: 'BL', s: -1, parent: 'pelvis', hipZ: -15, kneeZ: -19, fetZ: -17, hipY: 37, kneeY: 20, topR: 4.2 },
    { tag: 'BR', s: 1, parent: 'pelvis', hipZ: -15, kneeZ: -19, fetZ: -17, hipY: 37, kneeY: 20, topR: 4.2 },
  ];

  for (const leg of legSpecs) {
    const xBase = leg.s * 7.5;
    const xLo = leg.s < 0 ? -15 : 1;
    const xHi = leg.s < 0 ? -1 : 15;
    const zMin = Math.min(leg.hipZ, leg.kneeZ, leg.fetZ) - 6;
    const zMax = Math.max(leg.hipZ, leg.kneeZ, leg.fetZ) + 6;

    // Upper leg (`leg_*`)
    part(`leg_${leg.tag}`, leg.parent, [xBase, leg.hipY, leg.hipZ], [xLo, leg.kneeY - 4, zMin], [xHi, leg.hipY + 6, zMax], ({ rod }) => {
      rod(
        [
          [xBase - leg.s * 1.2, leg.hipY + 2, leg.hipZ, leg.topR],
          [xBase, leg.hipY, leg.hipZ, leg.topR],
          [xBase, (leg.hipY + leg.kneeY) * 0.5, (leg.hipZ + leg.kneeZ) * 0.5, 2.9],
          [xBase, leg.kneeY, leg.kneeZ, 2.4],
        ],
        coatMain(xBase, 28, leg.hipZ)
      );
    });

    // Lower shin (`shin_*`)
    part(`leg_${leg.tag}_shin`, `leg_${leg.tag}`, [xBase, leg.kneeY, leg.kneeZ], [xLo, 3, zMin], [xHi, leg.kneeY + 5, zMax], ({ rod }) => {
      rod(
        [
          [xBase, leg.kneeY + 1.5, leg.kneeZ, 2.5],
          [xBase, leg.kneeY, leg.kneeZ, 2.3],
          [xBase, 12, (leg.kneeZ + leg.fetZ) * 0.5, 2.0],
          [xBase, 6, leg.fetZ, 1.9],
        ],
        coatLight(xBase, 12, leg.fetZ)
      );
    });

    // Hoof (`hoof_*`): pastern + sturdy dark keratin hoof strictly flat at y = 0.
    part(`hoof_${leg.tag}`, `leg_${leg.tag}_shin`, [xBase, 6, leg.fetZ], [xLo, 0, zMin], [xHi, 10, zMax], ({ rod, point }) => {
      // Deep fetlock socket into shin
      rod(
        [
          [xBase, 7.5, leg.fetZ, 2.1],
          [xBase, 5, leg.fetZ, 1.9],
          [xBase, 3, leg.fetZ + 0.5, 2.1],
        ],
        coatLight(xBase, 5, leg.fetZ)
      );

      // Dark keratin hoof grounded strictly at y = 0..3
      const hx = Math.round(xBase);
      const hz = Math.round(leg.fetZ);
      for (let y = 0; y <= 3; y += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          for (let dz = -2; dz <= 2; dz += 1) {
            if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
            point(hx + dx, y, hz + dz + (y <= 1 ? 1 : 0), hoofDark(hx + dx, y, hz + dz));
          }
        }
      }
    });
  }

  return r.complete();
}

export const entry = _w7bWrapAssetEntry(Object.freeze({
  id: 'c4_wildlife_donkey',
  name: '村镇毛驴',
  category: 'fauna',
  creatureFamily: {
    version: 1,
    id: 'donkey',
    ranks: ['adult'],
    forms: ['base', 'long_ears'],
  },
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  buildVisual,
}));

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
