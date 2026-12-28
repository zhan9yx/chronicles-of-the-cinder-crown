/**
 * @file src/content/packs/fauna/magical_spirits_and_elementals/crt_mire_bioluminescent_spore_colossus.js
 * Mire Bioluminescent Spore Colossus (`crt_mire_bioluminescent_spore_colossus`).
 * Biomes: `mistfen_willow_mire`, `underdark_mycelium_cavern` | Polity: `neutral_mistfen_apothecary_coven` (`vs = 0.032m`).
 *
 * Sculptural anatomy:
 * - Hulking giant fungal elemental brute (`biped`, ~2.75m tall) grounded on
 *   pillar-thick splayed bog-root legs (`y = 0..3` exact LOD0 & LOD1 `minY === 0`).
 * - Hollow ribbed mycelium chest cage (`timber` + pale fluted `plaster` ribs)
 *   framing a luminous cyan-teal `emissive_rune` spore-lantern torso core.
 * - Broad tiered indigo-and-teal glowing mushroom-cap shoulders (`foliage` cap
 *   domes, `plaster` fluted gill undersides, blazing `emissive_rune` rim & spots)
 *   plus sprouting dorsal shelf-mushrooms for dramatic back 3/4 readability.
 * - Wide parasol mushroom-cap crown sheltering a shadowed hollow brow pierced
 *   by symmetric even-aligned `2x2x2` glowing cyan-teal eyes.
 * - Massive mossy mycelium club-arms studded with glowing bracket fungi and
 *   luminous spore knuckles.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  SYM_CX,
  buildElementalSpiritEntry,
  buildElementalSpiritRig,
  hash3,
} from './spiritElementalsRigKit.js';

export const ASSET_ID = 'crt_mire_bioluminescent_spore_colossus';
export const BIOME_ID = 'mistfen_willow_mire';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';
const VS = 0.032;

const MATERIAL_KEYS = Object.freeze(['timber', 'foliage', 'plaster', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'elemental_fungal_colossus',
  archetype: 'heavy_biped',
  intelligenceTier: 'Low',
  dignityTier: 'MireGuardianBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: true,
  nightGlow: 0.99,
  moodTint: Object.freeze([0.28, 0.95, 0.88]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.128, 0.064, 0.192]),
      max: Object.freeze([-0.064, 0.128, 0.256]),
    }),
    center: Object.freeze([-0.096, 0.096, 0.224]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#3bf5e8',
    eyelidHex: '#1b2b3e',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.064, 0.064, 0.192]),
      max: Object.freeze([0.128, 0.128, 0.256]),
    }),
    center: Object.freeze([0.096, 0.096, 0.224]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VS,
    pupilShape: 'GlowingCore',
    irisHex: '#3bf5e8',
    eyelidHex: '#1b2b3e',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'attack_stomp',
  'roar',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'biped',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  idle: 'guard',
  strideHz: 0.72,
  sway: 0.04,
  lateral: 0.025,
  counter: 0.06,
  breathHz: 0.36,
  breath: 0.016,
  curiosity: 0.1,
  windup: 0.48,
  strike: 0.2,
  recovery: 0.48,
});

const PALETTES = Object.freeze({
  mire_indigo_teal_spore: Object.freeze({
    barkDeep: 0x232520,
    barkMid: 0x423e33,
    barkMoss: 0x3a6452,
    capDeep: 0x1f1c4b,
    capMid: 0x274072,
    capTeal: 0x1d6870,
    mossBright: 0x438e6d,
    gillCream: 0xcbcab8,
    gillShade: 0x8ea09a,
    glowHot: 0xecffff,
    glowCyan: 0x3bf5e8,
    glowTeal: 0x149bb8,
    glowIndigo: 0x625cff,
    eyeIris: 0x3bf5e8,
    eyeGlint: 0xecffff,
  }),
  underdark_violet_chartreuse: Object.freeze({
    barkDeep: 0x1c1821,
    barkMid: 0x322938,
    barkMoss: 0x324739,
    capDeep: 0x2d1742,
    capMid: 0x4b246e,
    capTeal: 0x2e6e58,
    mossBright: 0x4d8c52,
    gillCream: 0xd0cbd8,
    gillShade: 0x90929f,
    glowHot: 0xf4ffe0,
    glowCyan: 0x7ef79e,
    glowTeal: 0x2da878,
    glowIndigo: 0xa25eff,
    eyeIris: 0x86f7b0,
    eyeGlint: 0xf6ffe6,
  }),
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'mire_indigo_teal_spore',
    look: Object.freeze({
      familyId: 'mire_bioluminescent_spore_colossus',
      form: 'mire_indigo_teal_spore',
      rank: 'boss',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Hulking mossy fungal elemental brute with tiered glowing indigo-teal mushroom-cap shoulders, hollow cyan spore-lantern torso cage, thick mycelium club-arms, and bog-root legs.',
  }),
  Object.freeze({
    key: 'underdark_violet_chartreuse',
    look: Object.freeze({
      familyId: 'mire_bioluminescent_spore_colossus',
      form: 'underdark_violet_chartreuse',
      rank: 'variant',
      regional: 'underdark_mycelium_cavern',
    }),
    structuralSummary:
      'Underdark mycelium cavern variant with dusk-violet mushroom caps and luminous mint-chartreuse spore core.',
  }),
]);

// Bounds verified against live LOD0 rig output (drift <= 0.5%).
const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -1.056, y: 0, z: -0.688 }),
  max: Object.freeze({ x: 1.056, y: 2.688, z: 0.688 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'spore_colossus_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_spore_lantern', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.45, z: 0.25 }) }),
  Object.freeze({ id: 'socket_cap_crown', bone: 'head', offset: Object.freeze({ x: 0, y: 0.56, z: 0 }) }),
  Object.freeze({ id: 'socket_club_l', bone: 'arm_L', offset: Object.freeze({ x: -0.25, y: -0.82, z: 0.2 }) }),
  Object.freeze({ id: 'socket_club_r', bone: 'arm_R', offset: Object.freeze({ x: 0.25, y: -0.82, z: 0.2 }) }),
]);

// Draw calls: torso(4: timber,foliage,plaster,emissive_rune) + head(2: foliage,emissive_rune)
//   + arm_L(2: timber,emissive_rune) + arm_R(2: timber,emissive_rune)
//   + leg_L(2: timber,foliage) + leg_R(2: timber,foliage) = 14 <= 14
export function buildMireBioluminescentSporeColossusVisual(ctx = {}) {
  const form = ctx?.look?.form ?? 'mire_indigo_teal_spore';
  const pal = PALETTES[form] ?? PALETTES.mire_indigo_teal_spore;

  const pBarkDeep = paint('timber', pal.barkDeep, { variance: 0.06, grainAxis: 'y' });
  const pBarkMid = paint('timber', pal.barkMid, { variance: 0.07, grainAxis: 'y' });
  const pBarkMoss = paint('timber', pal.barkMoss, { variance: 0.06 });
  const pCapDeep = paint('plaster', pal.capDeep, { variance: 0.06 });
  const pCapMid = paint('plaster', pal.capMid, { variance: 0.06 });
  const pCapTeal = paint('plaster', pal.capTeal, { variance: 0.06 });
  const pMoss = paint('fur', pal.mossBright, { variance: 0.07 });
  const pGill = paint('plaster', pal.gillCream, { variance: 0.05 });
  const pGillShade = paint('plaster', pal.gillShade, { variance: 0.05 });

  const barkShade = (x, y, z) => {
    const furrow = Math.sin(Math.atan2(z, x - SYM_CX) * 6.0 + y * 0.14);
    if (y <= 6 || furrow < -0.45) return pBarkDeep(x, y, z);
    if (furrow > 0.62 && hash3(x, y, z, 13) > 0.48) return pBarkMoss(x, y, z);
    return pBarkMid(x, y, z);
  };

  const gillShade = (x, y, z) => {
    const spoke = Math.sin(Math.atan2(z, x - SYM_CX) * 10.0);
    return spoke > 0 ? pGill(x, y, z) : pGillShade(x, y, z);
  };

  const sporeCoreShade = (x, y, z) => {
    const d = Math.hypot(x - SYM_CX, y - 42.5, z - 3.0);
    if (d < 3.0) return pal.glowHot;
    if (d < 5.2) return pal.glowCyan;
    return pal.glowTeal;
  };

  const capDomeShade = (cx, cy, cz, radius) => (x, y, z) => {
    const rFrac = Math.hypot(x - cx, z - cz) / Math.max(1, radius);
    const wave = Math.sin(Math.atan2(z - cz, x - cx) * 5.0 + y * 0.25);
    if (rFrac < 0.38) return pCapDeep(x, y, z);
    if (rFrac < 0.72) return wave > 0.25 ? pCapTeal(x, y, z) : pCapMid(x, y, z);
    return pCapTeal(x, y, z);
  };

  const stampMushroomCap = (
    { ellipsoid, point },
    cx,
    cy,
    cz,
    rx,
    ry,
    rz,
    usePlasterGills = true,
  ) => {
    // Upper domed indigo-teal cap (`foliage`).
    const domeShade = capDomeShade(cx, cy, cz, Math.max(rx, rz));
    for (let dy = 0; dy <= Math.ceil(ry); dy += 1) {
      const k = dy / Math.max(1, ry);
      const shrink = Math.sqrt(Math.max(0.05, 1 - k * k * 0.88));
      const layerRx = rx * shrink;
      const layerRz = rz * shrink;
      const y = cy + dy;
      const x0 = Math.floor(cx - layerRx - 1);
      const x1 = Math.ceil(cx + layerRx + 1);
      const z0 = Math.floor(cz - layerRz - 1);
      const z1 = Math.ceil(cz + layerRz + 1);
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const d = Math.hypot((x - cx) / Math.max(0.5, layerRx), (z - cz) / Math.max(0.5, layerRz));
          if (d <= 1.0) {
            if (dy === 0 && d > 0.72) {
              // Luminous glowing outer lip band around every mushroom cap!
              point(x, y, z, d > 0.86 ? pal.glowCyan : pal.glowIndigo, 'emissive_rune');
            } else {
              point(x, y, z, domeShade, 'foliage');
            }
          }
        }
      }
    }
    // Underside fluted gills (`plaster` on torso, bright emissive rim on head).
    if (usePlasterGills) {
      ellipsoid(cx, cy - 1.0, cz, rx * 0.86, 1.5, rz * 0.86, gillShade, 'plaster');
    } else {
      ellipsoid(cx, cy - 0.8, cz, rx * 0.82, 1.1, rz * 0.82, pal.glowTeal, 'emissive_rune');
    }
    // Distinct bioluminescent glowing cap spots (`emissive_rune`, 2x2 clusters for LOD1 survival!).
    const spotAngles = [0.25, 1.55, 2.85, 4.15, 5.45];
    for (let i = 0; i < spotAngles.length; i += 1) {
      const a = spotAngles[i];
      const sr = (i % 2 === 0 ? 0.56 : 0.34);
      const sx = cx + Math.cos(a) * rx * sr;
      const sz = cz + Math.sin(a) * rz * sr;
      const sy = cy + ry * Math.sqrt(Math.max(0.1, 1 - sr * sr * 0.85));
      ellipsoid(sx, sy, sz, 1.45, 1.1, 1.45, i % 2 === 0 ? pal.glowCyan : pal.glowIndigo, 'emissive_rune');
    }
  };

  return buildElementalSpiritRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    limits: {
      torso: { rx: [-0.14, 0.16], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.26 },
      head: { rx: [-0.22, 0.22], ry: [-0.34, 0.34], rz: [-0.14, 0.14], bend: 0.36 },
      arm_L: { rx: [-0.75, 0.45], ry: [-0.25, 0.25], rz: [-0.35, 0.2], bend: 0.78 },
      arm_R: { rx: [-0.75, 0.45], ry: [-0.25, 0.25], rz: [-0.2, 0.35], bend: 0.78 },
      leg_L: { rx: [-0.55, 0.55], ry: [-0.16, 0.16], rz: [-0.12, 0.12], bend: 0.56 },
      leg_R: { rx: [-0.55, 0.55], ry: [-0.16, 0.16], rz: [-0.12, 0.12], bend: 0.56 },
    },
    sculpt(part) {
      // 1. TORSO (4 dc: timber, foliage, plaster, emissive_rune)
      part('torso', 'root', [0, 30, 0], [-36, 22, -24], [35, 76, 20], 'timber', (h) => {
        const { rod, ellipsoid, symEllipsoid, box, clearBox } = h;
        // Massive gnarled hip-basin & hunched dorsal trunk spine pillar.
        symEllipsoid(0, 29.0, -1.5, 13.5, 6.2, 10.5, barkShade, 'timber');
        rod(
          [
            [SYM_CX, 28.0, -3.5, 12.0, 6.0, 9.2],
            [SYM_CX, 40.0, -5.5, 14.5, 7.5, 9.8],
            [SYM_CX, 54.0, -3.0, 17.5, 7.8, 11.2],
            [SYM_CX, 61.0, 0.0, 14.0, 5.2, 9.6],
          ],
          barkShade,
          'timber',
        );

        // Front pale-cream mycelium chest cage curving wide around the hollow glowing spore-lantern!
        clearBox(SYM_CX - 6.5, 36, 2, SYM_CX + 6.5, 50, 14);
        // Thick glowing cyan-teal spore lantern core suspended firmly from spine & pelvic ledge!
        ellipsoid(SYM_CX, 42.5, 3.0, 5.2, 6.5, 4.4, sporeCoreShade, 'emissive_rune');
        box(SYM_CX - 2, 33.0, 0.0, SYM_CX + 2, 37.5, 4.5, barkShade, 'timber');
        // Pale fluted mycelium rib arches flanking the lantern opening.
        for (const s of [-1, 1]) {
          for (const [ry, rz] of [[37.0, 7.5], [43.0, 8.8], [49.0, 8.0]]) {
            rod(
              [
                [SYM_CX + s * 13.5, ry + 1.0, -2.0, 2.2],
                [SYM_CX + s * 10.8, ry, 4.5, 2.0],
                [SYM_CX + s * 5.8, ry - 0.5, rz, 1.85],
              ],
              gillShade,
              'plaster',
            );
          }
          // Thick outer bark pectoral buttress tying shoulder down to hip.
          rod(
            [
              [SYM_CX + s * 14.5, 56.0, 2.0, 4.8],
              [SYM_CX + s * 12.2, 42.0, 3.2, 3.8],
              [SYM_CX + s * 9.8, 30.0, 1.5, 3.6],
            ],
            barkShade,
            'timber',
          );
        }

        // Dramatic moss shoulder drapes & sturdy stem pillars supporting tiered mushroom caps!
        for (const s of [-1, 1]) {
          rod([[SYM_CX + s * 13.0, 55.0, -1.0, 3.8], [SYM_CX + s * 20.5, 62.5, -2.0, 3.0]], pGill, 'plaster');
          stampMushroomCap(h, SYM_CX + s * 20.5, 63.0, -2.0, 12.5, 7.2, 11.8, true);
          // Secondary lower tiered fungal shoulder-shelf mushroom for lush silhouette depth!
          rod([[SYM_CX + s * 14.0, 49.0, -3.5, 2.8], [SYM_CX + s * 24.5, 53.5, -4.5, 2.2]], pGill, 'plaster');
          stampMushroomCap(h, SYM_CX + s * 24.5, 54.0, -4.5, 8.6, 5.2, 8.2, true);
        }

        // Giant dorsal hunchback shelf-mushroom cluster (`back 3/4` showstopper!).
        rod([[SYM_CX, 56.0, -8.5, 4.0], [SYM_CX, 64.5, -13.5, 3.2]], pGill, 'plaster');
        stampMushroomCap(h, SYM_CX, 65.0, -13.5, 11.2, 6.2, 9.0, true);
        // Smaller mid-back glowing spore shelf fungi.
        for (const [sx, sy, sz, rad] of [[-8.5, 47.0, -12.5, 6.2], [8.0, 44.0, -12.5, 5.8]]) {
          rod([[SYM_CX + sx * 0.5, sy - 2.0, -7.5, 2.2], [SYM_CX + sx, sy, sz, 1.8]], pGill, 'plaster');
          stampMushroomCap(h, SYM_CX + sx, sy + 1.0, sz, rad, 3.8, rad, true);
        }

        // Hanging mossy bog-velvet beard tufts beneath chest ribs (`foliage`).
        for (const sx of [-10, -5, 4, 9]) {
          rod([[SYM_CX + sx, 33.5, 4.8, 1.8], [SYM_CX + sx, 26.5, 5.2, 1.1]], pMoss, 'foliage');
        }
      });

      // 2. HEAD (2 dc: foliage, emissive_rune) - Wide glowing parasol mushroom-cap crown & cyan eyes!
      part('head', 'torso', [0, 62, 6], [-18, 55, -8], [17, 86, 24], 'foliage', (h) => {
        const { symEllipsoid, rod, clearBox, box, symEyes } = h;
        // Solid mossy neck stalk seating straight down into torso collar.
        symEllipsoid(0, 62.0, 5.5, 6.8, 6.5, 6.8, pCapDeep, 'foliage');
        // Hulking mossy fungal face brow & cheek mass hunched forward.
        symEllipsoid(0, 65.5, 8.0, 8.0, 5.6, 7.6, (x, y, z) => (y >= 67 ? pCapMid(x, y, z) : pCapDeep(x, y, z)), 'foliage');
        // Organic stepped hanging moss jaw tendrils framing lower brow!
        for (const [mx, my] of [[-3.5, 58.2], [0.0, 57.0], [3.5, 58.2]]) {
          rod([[SYM_CX + mx, 61.0, 12.2, 1.5], [SYM_CX + mx, my, 12.8, 1.05]], pMoss, 'foliage');
        }

        // Wide tiered parasol mushroom-cap crown arching overhead!
        stampMushroomCap(h, SYM_CX, 72.0, 7.2, 15.2, 10.5, 13.8, false);

        // Recessed shadow eye void + symmetric even-aligned 2x2x2 blazing cyan-teal eyes!
        clearBox(SYM_CX - 5.5, 62, 12, SYM_CX + 5.5, 67, 17);
        box(SYM_CX - 5.5, 62, 10, SYM_CX + 5.5, 67, 11, pal.capDeep, 'foliage');
        symEyes(2, 64, 12, pal.eyeIris, pal.eyeGlint, 'eye_luminous', 1);
      });

      // 3. ARM L (2 dc: timber, emissive_rune) - Heavy gnarled mycelium club-arm + glowing bracket fungi!
      part('arm_L', 'torso', [-17, 50, 1], [-34, 12, -10], [-10, 58, 18], 'timber', ({ rod, ellipsoid, spike }) => {
        rod(
          [
            [-14.0, 51.0, 1.0, 5.4],
            [-21.5, 41.0, 2.5, 5.2],
            [-24.8, 29.0, 5.5, 6.4],
            [-25.5, 18.5, 8.2, 7.2, 6.8, 6.8],
          ],
          barkShade,
          'timber',
        );
        // Splayed gnarled club-knuckle bark claws.
        for (const [ox, oz] of [[-28.5, 11.8], [-25.5, 13.2], [-22.5, 11.8]]) {
          spike([ox, 17.5, oz - 3.0], [ox, 14.0, oz], 2.2, 1.3, pBarkDeep, 'timber');
        }
        // Glowing cyan-teal bracket shelf fungi sprouting down outer arm!
        for (const [bx, by, bz, r] of [[-26.2, 41.0, 1.0, 3.2], [-29.0, 29.5, 4.5, 3.8], [-29.2, 21.0, 7.8, 2.6]]) {
          ellipsoid(bx, by, bz, r, 1.6, r * 0.9, (x, y, z) =>
            Math.hypot(x - bx, z - bz) < r * 0.5 ? pal.glowHot : pal.glowCyan, 'emissive_rune');
        }
      });

      // 4. ARM R (2 dc: timber, emissive_rune) - Mirror gnarled mycelium club-arm!
      part('arm_R', 'torso', [16, 50, 1], [9, 12, -10], [33, 58, 18], 'timber', ({ rod, ellipsoid, spike }) => {
        rod(
          [
            [13.0, 51.0, 1.0, 5.4],
            [20.5, 41.0, 2.5, 5.2],
            [23.8, 29.0, 5.5, 6.4],
            [24.5, 18.5, 8.2, 7.2, 6.8, 6.8],
          ],
          barkShade,
          'timber',
        );
        for (const [ox, oz] of [[27.5, 11.8], [24.5, 13.2], [21.5, 11.8]]) {
          spike([ox, 17.5, oz - 3.0], [ox, 14.0, oz], 2.2, 1.3, pBarkDeep, 'timber');
        }
        for (const [bx, by, bz, r] of [[25.2, 41.0, 1.0, 3.2], [28.0, 29.5, 4.5, 3.8], [28.2, 21.0, 7.8, 2.6]]) {
          ellipsoid(bx, by, bz, r, 1.6, r * 0.9, (x, y, z) =>
            Math.hypot(x - bx, z - bz) < r * 0.5 ? pal.glowHot : pal.glowCyan, 'emissive_rune');
        }
      });

      // 5. LEG L (2 dc: timber, foliage) - Pillar-thick bog-root leg grounded at y = 0..3!
      part('leg_L', 'root', [-10, 26, -1], [-22, 0, -14], [-2, 34, 14], 'timber', ({ rod, box, ellipsoid }) => {
        rod(
          [
            [-9.5, 30.0, -1.5, 6.2],
            [-11.2, 18.0, -2.0, 5.8],
            [-11.8, 7.0, -0.5, 6.4],
            [-11.8, 2.2, 0.5, 7.2, 2.8, 7.6],
          ],
          barkShade,
          'timber',
        );
        // Wide splayed 3-toed gnarled root foot flat at y = 0..3 for exact LOD0/LOD1 grounding!
        for (const [tx, tz] of [[-16.5, 7.5], [-11.8, 9.8], [-7.2, 7.5]]) {
          rod([[-11.8, 2.2, 0.5, 3.4, 2.4, 3.4], [tx, 1.6, tz, 2.5, 1.8, 2.8]], barkShade, 'timber');
        }
        // Flush root base pad spanning y = 0..2.
        box(-16, 0, -7, -7, 2, 7, pBarkDeep, 'timber');
        // Lush mossy knee drape & ankle collar (`foliage`).
        ellipsoid(-11.8, 17.5, 1.5, 6.6, 3.2, 6.4, pMoss, 'foliage');
        ellipsoid(-11.8, 7.2, 1.5, 6.8, 2.2, 6.6, pCapTeal, 'foliage');
      });

      // 6. LEG R (2 dc: timber, foliage) - Mirror bog-root leg grounded at y = 0..3!
      part('leg_R', 'root', [9, 26, -1], [1, 0, -14], [21, 34, 14], 'timber', ({ rod, box, ellipsoid }) => {
        rod(
          [
            [8.5, 30.0, -1.5, 6.2],
            [10.2, 18.0, -2.0, 5.8],
            [10.8, 7.0, -0.5, 6.4],
            [10.8, 2.2, 0.5, 7.2, 2.8, 7.6],
          ],
          barkShade,
          'timber',
        );
        for (const [tx, tz] of [[15.5, 7.5], [10.8, 9.8], [6.2, 7.5]]) {
          rod([[10.8, 2.2, 0.5, 3.4, 2.4, 3.4], [tx, 1.6, tz, 2.5, 1.8, 2.8]], barkShade, 'timber');
        }
        box(6, 0, -7, 15, 2, 7, pBarkDeep, 'timber');
        ellipsoid(10.8, 17.5, 1.5, 6.6, 3.2, 6.4, pMoss, 'foliage');
        ellipsoid(10.8, 7.2, 1.5, 6.8, 2.2, 6.6, pCapTeal, 'foliage');
      });
    },
  });
}

export const ASSET_ENTRY = buildElementalSpiritEntry({
  id: ASSET_ID,
  name: '幽沼萤孢巨像',
  nameEn: 'Mire Bioluminescent Spore Colossus',
  lore: '苏醒于雾沼垂柳与幽暗菌窟交界处的远古真菌元素巨煞，宽大靛青莹蓝菌伞覆顶并层叠耸立于双肩，苍白菌丝肋笼环抱胸腹中央空洞发光的青色孢子提灯，粗重菌木巨臂生满发光架菌。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: [BIOME_ID, 'underdark_mycelium_cavern'],
  tier: 4,
  sizeTier: 'huge',
  rigCategory: 'biped',
  voxelSizeMeters: VS,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 118,
  declaredVertices: 5950,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'creature', 'elemental', 'spirit', 'fungal', 'spore', 'colossus', 'bioluminescent', BIOME_ID, 'underdark_mycelium_cavern'],
  combatStats: {
    level: 11,
    maxHp: 215,
    ac: 15,
    speed: 7.0,
    abilities: { STR: 20, DEX: 8, CON: 20, INT: 8, WIS: 13, CHA: 10 },
    actions: ['mycelium_club_slam', 'spore_lantern_nova', 'root_quake_stomp'],
    xpReward: 2250,
  },
  sockets: SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#1f1c4b', eyelidHex: '#274072' },
    mouth: { bone: 'head', lipHex: '#3b7a5e', backingHex: '#1f1c4b' },
    overlays: { eyeGlow01: 0.99, eyeGlowHex: '#3bf5e8' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 30, elevationDeg: 16, primary: 'timber', secondary: 'foliage', fixed: 'emissive_rune' },
  buildVisual: buildMireBioluminescentSporeColossusVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
