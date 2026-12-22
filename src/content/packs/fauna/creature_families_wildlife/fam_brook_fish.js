/**
 * @file src/content/packs/fauna/creature_families_wildlife/fam_brook_fish.js
 * Session 4 P3+P4 Wildlife Creature Family: `brook_fish` (溪流斑鳟).
 * Archetype: `aquatic` (`serpentine_aquatic` rig, 9 bones, continuous axial loft + oral cavity).
 * Looks (4): ranks (`adult`, `young`) x forms (`base`, `notched_fin`).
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
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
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
      eyelidHex: "#38464c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#ecc03c",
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
        -0.036,
        0.012,
        0.054
      ],
      "max": [
        -0.024,
        0.024,
        0.072
      ]
    },
    "center": [
      -0.03,
      0.018,
      0.063
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": "#ecc03c",
    "eyelidHex": "#38464c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.03,
        0.012,
        0.054
      ],
      "max": [
        0.042,
        0.024,
        0.072
      ]
    },
    "center": [
      0.036,
      0.018,
      0.063
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": "#ecc03c",
    "eyelidHex": "#38464c",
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
  archetype: 'aquatic',
  strideHz: 1.15,
  sway: 0.2,
  tailLag: 0.78,
  idle: 'prowl',
  breath: 0.004,
  curiosity: 0.08,
});

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'hit_flinch',
  'death',
  'dive',
  'swim',
  'sleep',
  'surface',
]);

// Continuous streamlined trout spindle from caudal peduncle (z = -34) to snout tip (z = 34).
const TROUT_SECTIONS = axialProfile([
  [-34, 18.0, 2.2, 3.6],
  [-26, 18.0, 3.6, 5.4],
  [-16, 18.0, 5.6, 8.4],
  [-4, 18.2, 7.8, 11.4],
  [8, 18.6, 8.8, 12.6],
  [18, 19.0, 8.0, 11.2],
  [26, 19.2, 6.4, 8.6],
  [31, 19.1, 4.4, 5.6],
  [34, 19.0, 2.2, 2.8],
]);

function _w7b_orig_buildVisual(ctx = {}) {
  const look = ctx.look || {};
  const isYoung = look.rank === 'young';
  const isNotchedFin = look.form === 'notched_fin';

  // Adult length ~0.48m (80 cells at vs = 0.006); young scaled ~0.72x (~0.345m).
  const vs = isYoung ? 0.00432 : 0.006;

  // Brook trout palette: olive-teal back, iridescent rose-silver lateral band, speckled flank, pearl belly.
  const backOlive = paint('scale', isYoung ? 0x3f6452 : 0x2c4d40);
  const upperTeal = paint('scale', isYoung ? 0x527a68 : 0x3d6759);
  const lateralRose = paint('scale', isYoung ? 0xc8999c : 0xd08892);
  const flankSilver = paint('scale', isYoung ? 0xc4d0cc : 0xb5c6c4);
  const bellyPearl = paint('scale', 0xeceee8);
  const spotDark = 0x1e2b26;
  const spotHalo = 0xc5d8c8;
  const finBase = paint('scale', isYoung ? 0x5c7364 : 0x4b5f52);
  const finEdge = isNotchedFin ? 0x26322b : 0xd47d42;
  const finRay = 0x2f3e36;
  const gillSlit = 0x1a2824;

  const skin = (x, y, z, v, u) => {
    // Pearly white ventral belly
    if (v < -0.42 + 0.05 * Math.sin(z * 0.14)) {
      return v < -0.68 ? bellyPearl(x, y, z) : flankSilver(x, y, z);
    }

    // Iridescent rose-silver lateral stripe along mid-flank
    if (v >= -0.18 && v <= 0.18 && Math.abs(u) > 0.72) {
      // Juvenile parr bars vs adult trout speckles
      if (isYoung && z > -24 && z < 14 && Math.abs(((z + 30) % 9) - 4) <= 1) {
        return upperTeal(x, y, z);
      }
      if (!isYoung && ((Math.abs(x * 7 + z * 13 + y * 5) % 19) === 0)) {
        return spotDark;
      }
      return lateralRose(x, y, z);
    }

    // Speckled olive-teal dorsal flanks
    if (v > 0.58) {
      if ((Math.abs(x * 11 + z * 17) % 17) === 0) return spotDark;
      return backOlive(x, y, z);
    }
    if (v > 0.18) {
      const h = Math.abs(x * 13 + y * 7 + z * 19) % 23;
      if (h === 0) return spotDark;
      if (h === 1 && !isYoung) return spotHalo;
      return upperTeal(x, y, z);
    }
    return flankSilver(x, y, z);
  };

  const sleeve = (x, y, z, v) => (v < -0.3 ? flankSilver(x, y, z) : backOlive(x, y, z));

  // Real sculpted trout mouth with palate, tongue, throat seal & hinged lower jaw.
  const hinge = [0, 16, 18];
  const mouth = oralSculpt(TROUT_SECTIONS, {
    hinge,
    lip: (z) => Math.round(18 + (z - 18) * 0.06),
    tip: 34,
    baleen: false,
    skin,
    gum: 0x2e2420,
    palate: 0x764552,
    tongue: 0xc2808b,
  });

  const r = rig(ctx.id || 'c4_wildlife_brook_fish', vs, 'serpentine_aquatic', ctx, {
    limits: {
      jaw: { rx: [0, 0.54] },
      head: { bend: 0.16 },
    },
    oral: mouth.meta,
    lodStep: 2,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
  });

  const part = sculptor(r);

  // 1. spine_0 (anterior trunk: z = -2..16), with dorsal fin and paired pelvic fins.
  part('spine_0', 'root', [0, 18, 8], [-11, 2, -4], [11, 40, 18], ({ loft, point }) => {
    loft(TROUT_SECTIONS, -2, 16, skin);

    // Sculpted dorsal fin rising from z = -2..9
    for (let z = -2; z <= 9; z += 1) {
      const t = (9 - z) / 11; // 0 at leading edge, 1 at trailing edge
      const [cy, , ry] = TROUT_SECTIONS(z);
      const baseTop = Math.floor(cy + ry) - 1;
      let finH = Math.round(7.5 * Math.sin(Math.pow(t, 0.62) * Math.PI * 0.92) + 2.2);
      if (isNotchedFin && (z === 1 || z === 5)) {
        finH = Math.max(2, finH - 4);
      }
      for (let h = 0; h <= finH; h += 1) {
        const halfW = h <= 2 ? 1 : 0;
        for (let x = -halfW; x <= halfW; x += 1) {
          const isTop = h >= finH - 1;
          const col = isTop ? finEdge : (z % 2 === 0 ? finRay : finBase(x, baseTop + h, z));
          point(x, baseTop + h, z, col);
        }
      }
    }

    // Paired ventral pelvic fins under belly (z = -1..5)
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 5; i += 1) {
        const z = 4 - i;
        const y = 7 - Math.round(i * 0.7);
        const xBase = s * (3 + Math.round(i * 0.55));
        for (let dx = 0; dx <= 1; dx += 1) {
          point(xBase - s * dx, y, z, i >= 4 ? finEdge : finBase(xBase, y, z));
          point(xBase - s * dx, y + 1, z, finBase(xBase, y + 1, z));
        }
      }
    }
  });

  // 2. spine_1 (mid-posterior body: z = -18..-2) with forward socket plug, adipose fin & anal fin.
  const plug1 = loftSocketPlug(TROUT_SECTIONS, -2, 1, 0.26, 2);
  part('spine_1', 'spine_0', [0, 18, -2], [-10, 3, -19], [10, 34, plug1.to + 1], ({ loft, point }) => {
    plug1.draw(loft, sleeve);
    loft(TROUT_SECTIONS, -18, -2, skin);

    // Fleshy adipose fin on upper posterior back (z = -17..-12)
    for (let z = -17; z <= -12; z += 1) {
      const [cy, , ry] = TROUT_SECTIONS(z);
      const baseTop = Math.floor(cy + ry) - 1;
      const hMax = z === -15 || z === -14 ? 3 : 2;
      for (let h = 0; h <= hMax; h += 1) {
        point(0, baseTop + h, z, h === hMax ? finEdge : backOlive(0, baseTop + h, z));
      }
    }

    // Anal fin on underside (z = -17..-9)
    for (let z = -17; z <= -9; z += 1) {
      const t = (-9 - z) / 8;
      const [cy, , ry] = TROUT_SECTIONS(z);
      const baseBot = Math.ceil(cy - ry) + 1;
      let finD = Math.round(5.2 * Math.sin(t * Math.PI * 0.9) + 1.5);
      if (isNotchedFin && z === -13) {
        finD = Math.max(1, finD - 3);
      }
      for (let d = 0; d <= finD; d += 1) {
        const halfW = d <= 1 ? 1 : 0;
        for (let x = -halfW; x <= halfW; x += 1) {
          point(x, baseBot - d, z, d >= finD - 1 ? finEdge : finBase(x, baseBot - d, z));
        }
      }
    }
  });

  // 3. spine_2 (caudal peduncle: z = -34..-18) with forward socket plug.
  const plug2 = loftSocketPlug(TROUT_SECTIONS, -18, 1, 0.26, 2);
  part('spine_2', 'spine_1', [0, 18, -18], [-8, 8, -35], [8, 28, plug2.to + 1], ({ loft }) => {
    plug2.draw(loft, sleeve);
    loft(TROUT_SECTIONS, -34, -18, skin);
  });

  // 4. tail_0 (forked caudal fin: z = -45..-31) with forward socket plug into spine_2.
  const plugTail = loftSocketPlug(TROUT_SECTIONS, -32, 1, 0.26, 2);
  part('tail_0', 'spine_2', [0, 18, -32], [-5, 5, -46], [5, 31, plugTail.to + 1], ({ loft, point }) => {
    plugTail.draw(loft, sleeve);
    loft(TROUT_SECTIONS, -34, -32, skin);

    // Vertical forked caudal fan (z = -33..-45)
    for (let z = -33; z >= -45; z -= 1) {
      const t = (-33 - z) / 12; // 0 at peduncle, 1 at trailing tips
      const maxSpan = Math.round(3.6 + t * 8.4);
      const forkGap = t > 0.35 ? Math.round((t - 0.35) * 8.2) : 0;
      for (let dy = -maxSpan; dy <= maxSpan; dy += 1) {
        const absDy = Math.abs(dy);
        if (absDy < forkGap) continue;
        // Distinct trailing serration notches on `notched_fin` form
        if (isNotchedFin && t > 0.68 && (absDy === 6 || absDy === 9)) continue;

        const isTip = z <= -43 || absDy >= maxSpan - 1;
        const halfW = t < 0.25 ? 1 : 0;
        for (let x = -halfW; x <= halfW; x += 1) {
          const col = isTip ? finEdge : (absDy % 2 === 0 ? finRay : finBase(x, 18 + dy, z));
          point(x, 18 + dy, z, col);
        }
      }
    }
  });

  // 5. head (z = 16..34) with rear socket plug, oral cavity roof, operculum gill slits & Option B golden-ringed eyes.
  const plugHead = loftSocketPlug(TROUT_SECTIONS, 16, -1, 0.16, 2);
  {
    const hLo = [-10, 5, plugHead.from - 1];
    const hHi = [10, 32, 35];
    const hPivot = [0, 19, 16];
    const hDims = hLo.map((n, i) => hHi[i] - n + 1);
    r.bone('head', 'spine_0', hPivot, hDims, hPivot.map((v, i) => v - hLo[i]), (g) => {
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
      plugHead.draw(loft, sleeve);
      loft(TROUT_SECTIONS, 16, 34, (x, y, z, v, u, depth) => {
        // Curved operculum gill slit indentation on both sides near z = 18..20
        const gillCurve = 18.5 + Math.max(0, 1 - Math.abs(v) * 1.4) * 1.6;
        if (Math.abs(u) > 0.86 && Math.abs(z - gillCurve) < 0.7 && v > -0.6 && v < 0.45) {
          return gillSlit;
        }
        return mouth.upper(x, y, z, v, u, depth);
      });

      mouth.dentition({ point }, true);

      // Option B recessed golden-iris fish eyes (`eye_cornea` + `eyelid_skin`)
      for (const s of [-1, 1]) {
        const [cy, rx] = TROUT_SECTIONS(26);
        const ex = Math.round(rx - 0.3);
        const ey = Math.round(cy + 2.0);
        for (let dy = 0; dy <= 1; dy += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            clear(s * (ex + 1), ey + dy, 26 + dz);
            point(s * Math.max(1, ex - 2), ey + dy, 26 + dz, 0x111518);
            const col = (dy === 1 && dz === 1) ? 0xf4f8ff : (dy === 0 && dz === 0) ? 0x111518 : 0xecc03c;
            point(s * (ex - 1), ey + dy, 26 + dz, col, 'eye_cornea');
            point(s * ex, ey + dy, 26 + dz, col, 'eye_cornea');
          }
        }
        for (let dz = -1; dz <= 1; dz += 1) {
          point(s * ex, ey + 2, 26 + dz, 0x38464c, 'eyelid_skin');
          point(s * ex, ey - 1, 26 + dz, 0x38464c, 'eyelid_skin');
        }
      }
    });
  }

  // 6. jaw (hinged lower mandible, z = 16..34) with oralSculpt lower trough/tongue and compact condyle.
  part('jaw', 'head', hinge, [-9, 6, 15], [9, 22, 35], ({ loft, rod }) => {
    // Compact condyle inside head cheek width so jaw rotation never tears through throat.
    rod([[hinge[0] - 3, hinge[1], hinge[2], 2.2], [hinge[0] + 3, hinge[1], hinge[2], 2.2]], mouth.meta.gum);
    loft(TROUT_SECTIONS, 18, 34, (x, y, z, v, u, depth) => {
      if (z <= mouth.meta.back && (v < -0.45 || Math.abs(u) > 0.85)) return null;
      return mouth.lower(x, y, z, v, u, depth);
    });
  });

  // 7 & 8. Paired pectoral fins (`fin_L`, `fin_R`) attached to `spine_0` with deep root sockets.
  for (const s of [-1, 1]) {
    const name = s < 0 ? 'fin_L' : 'fin_R';
    const xLo = s < 0 ? -20 : 5;
    const xHi = s < 0 ? -5 : 20;
    part(name, 'spine_0', [s * 8, 13, 10], [xLo, 5, -2], [xHi, 18, 15], ({ point, rod }) => {
      // Deep root socket inside anterior trunk
      rod([[s * 6, 13, 10, 2.2], [s * 9, 12.5, 9, 1.8]], finBase(s * 7, 13, 10));

      for (let i = 0; i <= 11; i += 1) {
        const t = i / 11;
        const x = s * (7 + i);
        const cy = Math.round(13 - t * 4.5);
        const leadZ = Math.round(12 - t * 6.5);
        const chord = Math.max(2, Math.round(6.5 * Math.sin((0.18 + t * 0.82) * Math.PI * 0.88) + 1.5));
        for (let dz = 0; dz <= chord; dz += 1) {
          const z = leadZ - dz;
          if (isNotchedFin && i >= 8 && dz === Math.floor(chord / 2)) continue;
          const isEdge = i >= 10 || dz >= chord - 1;
          const col = isEdge ? finEdge : (dz % 2 === 0 ? finRay : finBase(x, cy, z));
          point(x, cy, z, col);
          if (i <= 5) point(x, cy + 1, z, finBase(x, cy + 1, z));
        }
      }
    });
  }

  return r.complete();
}

export const entry = _w7bWrapAssetEntry(Object.freeze({
  id: 'c4_wildlife_brook_fish',
  name: '溪流斑鳟',
  category: 'fauna',
  creatureFamily: {
    version: 1,
    id: 'brook_fish',
    ranks: ['adult', 'young'],
    forms: ['base', 'notched_fin'],
  },
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  buildVisual,
}));

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
