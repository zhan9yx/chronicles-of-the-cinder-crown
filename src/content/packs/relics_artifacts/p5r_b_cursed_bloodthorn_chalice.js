/**
 * @file src/content/packs/relics_artifacts/p5r_b_cursed_bloodthorn_chalice.js
 * Session 5 Phase 5 - Wave P5F29 Seat 4 (Cursed Bloodthorn Soul-Drinking Chalice).
 *
 * Implements the V3.2 Mastercraft cursed relic prop
 * `c2_relic_b_cursed_bloodthorn_chalice`
 * (`pack_c2_relics_artifacts_curios`):
 * - Octagonal molded obsidian altar plinth grounded strictly flush at y = 0
 *   across both LOD0 and LOD1 (`matte_voxel`), etched with a recessed
 *   crimson-violet warning rune groove (`emissive_glow`) and topped with a
 *   dark-purple velvet containment seal pad (`matte_voxel`).
 * - Tall tarnished dark-silver Gothic chalice (`metallic_forged`) with a
 *   six-lobed foot, fluted stem, faceted rune-inlaid knop, and deeply hollowed
 *   tulip cup carved cleanly via `g.clear()`, encircled by cursed warning rune
 *   inscriptions (`emissive_glow`).
 * - Twin helical black-iron briar coils bristling with sharp stepped thorns
 *   (`metallic_forged`) climbing from the foot around the stem to the cup calyx.
 * - Glossy crimson dewdrop beads (`translucent_crystal`) condensing along the
 *   chalice lip and trickling down the upper grooves.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_b_cursed_bloodthorn_chalice';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 48;
const GRID_H = 74;
const GRID_D = 48;
const CX = 24;
const CZ = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '泣血荆棘噬魂圣爵',
  nameEn: 'Cursed Bloodthorn Soul-Drinking Chalice',
  category: 'relic',
  subCategory: 'cursed_gothic_chalice_relic',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'cursed_bloodthorn_soul_chalice_artifact' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['cursed_relic', 'chalice', 'bloodthorn', 'obsidian', 'dark_silver', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.19, 0.35, 0.19]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.19, 0.35, 0.19]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'read_cursed_chalice_warning_runes',
      kind: 'inspect',
      offset: Object.freeze([0, 0.20, 0.17]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

function setV(g, x, y, z, col, mat) {
  if (!inBounds(x, y, z)) return;
  const hex = typeof col === 'function' ? col(x & ~1, y & ~1, z & ~1) : col;
  if (hex) g.set(x, y, z, hex, mat);
}

/**
 * 1. Builds the octagonal molded obsidian altar plinth grounded strictly flush
 * at gy = 0..8, etched with a glowing crimson-violet warning rune groove, and
 * topped with a dark-purple velvet containment seal pad (`gy = 8..11`).
 */
function buildObsidianPlinthAndVelvetSeal(g, pal) {
  // Stepped octagonal molded obsidian plinth (gy = 0..8)
  for (let y = 0; y <= 8; y++) {
    let rad = 17.5;
    if (y === 2) rad = 16.2;
    else if (y === 3 || y === 4) rad = 15.2;
    else if (y === 5) rad = 15.6;
    else if (y === 6) rad = 16.4;
    else if (y >= 7) rad = 16.8;

    const rCeil = Math.ceil(rad) + 1;
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.715);
        if (oct > rad) continue;
        const x = CX + dx;
        const z = CZ + dz;

        // Recessed top well at gy = 8 carved via g.clear() before laying the velvet seal pad
        if (y === 8 && oct <= 14.2) {
          g.clear(x, y, z);
          continue;
        }

        const ang = Math.atan2(dz, dx);
        const onOuterEdge = oct >= rad - 1.15;

        // Glowing crimson-violet warning rune groove etched around the waist molding (gy = 4)
        if (y === 4 && onOuterEdge && Math.cos(ang * 8.0) > -0.25) {
          setV(g, x, y, z, Math.cos(ang * 8.0) > 0.55 ? pal.runeCrimsonBright : pal.runeVioletGlow, 'emissive_glow');
          continue;
        }

        // Tarnished silver corner molding pins at gy = 7
        if (y === 7 && onOuterEdge && Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1) {
          setV(g, x, y, z, pal.silverMid, 'metallic_forged');
          continue;
        }

        let col = pal.obsidianMid;
        if (y === 0) col = pal.obsidianDeep;
        else if (y === 7 || y === 8) col = pal.obsidianHighlight;
        else if (((x * 7 + y * 5 + z * 11) >>> 0) % 11 === 0) col = pal.obsidianDeep;
        setV(g, x, y, z, col, 'matte_voxel');
      }
    }
  }

  // Dark-purple velvet containment seal cushion nested atop the obsidian plinth (gy = 8..11)
  for (let y = 8; y <= 11; y++) {
    const rPad = y === 11 ? 12.2 : (y === 10 ? 13.4 : 13.8);
    for (let dx = -14; dx <= 14; dx++) {
      for (let dz = -14; dz <= 14; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rPad) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const ang = Math.atan2(dz, dx);

        // Silver-thread ward ring & four cardinal glowing rune seals on top of the velvet pad
        if (y === 11 && Math.abs(d - 11.2) < 0.75) {
          const isCardinal = Math.abs(Math.cos(ang * 2.0)) > 0.92;
          setV(g, x, y, z, isCardinal ? pal.runeVioletGlow : pal.silverDark, isCardinal ? 'emissive_glow' : 'metallic_forged');
        } else {
          const hash = ((x * 13 + y * 7 + z * 17) >>> 0) % 11;
          let col = pal.velvetMid;
          if (y === 11 && hash <= 3) col = pal.velvetLight;
          else if (hash <= 2 || d >= rPad - 1.2) col = pal.velvetShadow;
          setV(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }
}

/**
 * 2. Sculpts the tall tarnished dark-silver Gothic chalice (`gy = 11..67`,
 * `metallic_forged`) with a six-lobed foot, fluted stem, faceted rune-inlaid
 * knop, deeply hollowed tulip cup (`g.clear()`), and recessed glowing warning
 * inscription grooves (`emissive_glow`).
 */
function buildDarkSilverGothicChalice(g, pal) {
  for (let y = 11; y <= 67; y++) {
    let rBase;
    let lobeAmp = 0;
    let lobeCount = 6;
    let isHollow = false;

    if (y <= 18) {
      // Six-lobed flared Gothic foot (y = 11..18)
      const t = (y - 11) / 7;
      rBase = 10.6 - 6.6 * Math.pow(t, 0.78);
      lobeAmp = 0.9 * (1 - t * 0.65);
    } else if (y <= 27) {
      // Lower slender fluted stem
      rBase = 3.1 - 0.35 * Math.sin(((y - 18) / 9) * Math.PI);
      lobeAmp = 0.3;
    } else if (y <= 34) {
      // Faceted Gothic central knop swelling at y = 30..31
      const t = (y - 27) / 7;
      rBase = 3.0 + 2.8 * Math.sin(t * Math.PI);
      lobeAmp = 0.65;
    } else if (y <= 41) {
      // Upper slender fluted stem
      rBase = 3.1 - 0.3 * Math.sin(((y - 34) / 7) * Math.PI);
      lobeAmp = 0.3;
    } else {
      // Deep tulip-flared Gothic chalice cup (y = 42..67)
      const t = (y - 42) / 25;
      rBase = 4.2 + 8.6 * Math.pow(t, 0.62) + (y >= 65 ? 0.65 : 0);
      lobeAmp = y >= 65 ? 0.55 : 0.35;
      lobeCount = 8;
      isHollow = y >= 46;
    }

    const rScan = Math.ceil(rBase + lobeAmp) + 1;
    for (let dx = -rScan; dx <= rScan; dx++) {
      for (let dz = -rScan; dz <= rScan; dz++) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const rOut = rBase + lobeAmp * Math.cos(ang * lobeCount);
        if (d > rOut) continue;

        const x = CX + dx;
        const z = CZ + dz;

        if (isHollow && d < rOut - 2.05) {
          // Deeply hollow chalice interior carved cleanly via g.clear()
          g.clear(x, y, z);
          continue;
        }

        const isOuterSkin = d >= rOut - 1.15;

        // Engraved glowing crimson-violet warning rune grooves on the central knop (gy = 30..31)
        // and upper cup inscription frieze (gy = 56..58)
        const onKnopRune = (y === 30 || y === 31) && isOuterSkin && Math.cos(ang * 6.0) > 0.25;
        const onCupRuneBand =
          y >= 56 &&
          y <= 58 &&
          isOuterSkin &&
          ((y === 57 && Math.sin(ang * 12.0) > -0.15) ||
            ((y === 56 || y === 58) && Math.cos(ang * 8.0) > 0.68));

        if (onKnopRune || onCupRuneBand) {
          const col = y === 57 || Math.cos(ang * 6.0) > 0.65 ? pal.runeCrimsonBright : pal.runeVioletGlow;
          setV(g, x, y, z, col, 'emissive_glow');
          continue;
        }

        // Tarnished dark-silver shading with vertical Gothic flute ribs & bright rim bevel
        const isRib = Math.cos(ang * lobeCount) > 0.72 && isOuterSkin;
        let col = pal.silverMid;
        if (y === 67 || (isRib && y > 44)) col = pal.silverBright;
        else if (y === 11 || y === 42 || y === 55 || y === 59) col = pal.silverDark;
        else if (!isOuterSkin && isHollow) col = pal.silverTarnish;
        else if (((x * 5 + y * 7 + z * 3) >>> 0) % 11 === 0) col = pal.silverTarnish;
        setV(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Deep crimson crystalline residue resting at the bottom of the hollowed cup (gy = 45..46)
  for (let dx = -5; dx <= 5; dx++) {
    for (let dz = -5; dz <= 5; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > 4.6) continue;
      const col = d <= 2.2 ? pal.bloodCrystalBright : pal.bloodCrystalDeep;
      setV(g, CX + dx, 45, CZ + dz, col, 'translucent_crystal');
      if (d <= 2.6) {
        setV(g, CX + dx, 46, CZ + dz, pal.bloodCrystalBright, 'translucent_crystal');
      }
    }
  }
}

/**
 * 3. Sculpts twin helical black-iron briar vines bristling with sharp stepped
 * thorns (`gy = 15..55`, `metallic_forged`) wrapping tightly around the chalice
 * stem, central knop, and lower cup calyx.
 */
function buildBlackIronThornCoils(g, pal) {
  for (const phaseOffset of [0, Math.PI]) {
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = 15.0 + t * 40.0; // gy = 15..55
      const ang = phaseOffset + t * Math.PI * 5.2;

      // Hugging radius matching the chalice profile along the stem & lower calyx
      let hugR;
      if (y <= 19) hugR = 8.2 - (y - 15) * 0.95;
      else if (y <= 27) hugR = 4.0;
      else if (y <= 34) hugR = 4.0 + 2.6 * Math.sin(((y - 27) / 7) * Math.PI);
      else if (y <= 41) hugR = 4.0;
      else hugR = 4.6 + 6.4 * Math.pow((y - 41) / 14, 0.72);

      const vx = CX + Math.cos(ang) * hugR;
      const vz = CZ + Math.sin(ang) * hugR;

      // Stepped forged black-iron briar coil cross-section
      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -1; oz <= 1; oz++) {
          if (Math.abs(ox) + Math.abs(oz) > 1 && i % 2 === 0) continue;
          const col = ox + oz > 0 ? pal.ironHighlight : pal.ironBlack;
          setV(g, Math.round(vx + ox), Math.round(y), Math.round(vz + oz), col, 'metallic_forged');
        }
      }

      // Sharp stepped outward-pointing black-iron thorns spaced rhythmically along the briar
      if (i % 10 === 4 && i > 4 && i < steps - 4) {
        const dirX = Math.cos(ang);
        const dirZ = Math.sin(ang);
        for (let s = 1; s <= 4; s++) {
          const tx = Math.round(vx + dirX * (s * 0.95));
          const ty = Math.round(y + (s >= 3 ? 1 : 0));
          const tz = Math.round(vz + dirZ * (s * 0.95));
          const col = s === 4 ? pal.ironTipBright : (s === 1 ? pal.ironBlack : pal.ironMid);
          setV(g, tx, ty, tz, col, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * 4. Sculpts glistening crimson blood-dew beads (`translucent_crystal` with
 * subtle `emissive_glow` cursed hearts) condensing along the dark-silver
 * chalice rim (`gy = 61..69`) and beading down upper rim grooves.
 */
function buildCrimsonDewBeads(g, pal) {
  const rimAngles = [0.2, 1.05, 1.9, 2.75, 3.6, 4.45, 5.3, 5.95];
  const rRim = 13.0;

  for (let idx = 0; idx < rimAngles.length; idx++) {
    const ang = rimAngles[idx];
    const bx = Math.round(CX + Math.cos(ang) * rRim);
    const bz = Math.round(CZ + Math.sin(ang) * rRim);
    const isLargeDrop = idx % 2 === 0;
    const dropTopY = 67;
    const dropLen = isLargeDrop ? 5 : 3;

    // Teardrop bead clinging to the scalloped lip
    for (let dy = 0; dy <= dropLen; dy++) {
      const y = dropTopY - dy;
      const rad = dy === dropLen - 1 && isLargeDrop ? 1.55 : (dy === dropLen ? 1.0 : 1.15);
      const rCeil = Math.ceil(rad);
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        for (let dz = -rCeil; dz <= rCeil; dz++) {
          if (Math.hypot(dx, dz) > rad) continue;
          const isGlint = isLargeDrop && dy === dropLen - 1 && dx === 0 && dz === 0;
          if (isGlint) {
            setV(g, bx + dx, y, bz + dz, pal.runeCrimsonBright, 'emissive_glow');
          } else {
            const col = dy === 0 ? pal.bloodCrystalDeep : (dx + dz > 0 ? pal.bloodCrystalBright : pal.bloodCrystalMid);
            setV(g, bx + dx, y, bz + dz, col, 'translucent_crystal');
          }
        }
      }
    }
    // Small glistening dew crest perched right on top of the chalice lip (gy = 68)
    setV(g, bx, 68, bz, pal.bloodCrystalBright, 'translucent_crystal');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });

  const pal = {
    // Molded obsidian plinth (`matte_voxel`)
    obsidianDeep: paint('ashlar', 0x14131a),
    obsidianMid: paint('ashlar', 0x24222e),
    obsidianHighlight: paint('ashlar', 0x3b384a),
    // Dark-purple velvet seal pad (`matte_voxel`)
    velvetShadow: paint('silk', 0x230d2e),
    velvetMid: paint('silk', 0x411856),
    velvetLight: paint('silk', 0x62287e),
    // Tarnished dark-silver Gothic chalice (`metallic_forged`)
    silverTarnish: paint('metal', 0x484d58),
    silverDark: paint('metal', 0x666d7a),
    silverMid: paint('metal', 0x8c94a2),
    silverBright: paint('metal', 0xbcc4d2),
    // Black-iron thorny briar coils (`metallic_forged`)
    ironBlack: paint('metal', 0x16181e),
    ironMid: paint('metal', 0x2b2f38),
    ironHighlight: paint('metal', 0x454b58),
    ironTipBright: paint('metal', 0x6c7382),
    // Glossy crimson blood-dew beads (`translucent_crystal`)
    bloodCrystalDeep: paint('glaze', 0x6e0814),
    bloodCrystalMid: paint('glaze', 0xb41024),
    bloodCrystalBright: paint('glaze', 0xe8243c),
    // Cursed crimson-violet warning rune grooves (`emissive_glow`)
    runeVioletGlow: paint('glaze', 0xa62cf0),
    runeCrimsonBright: paint('glaze', 0xff2854),
  };

  // 1. Molded obsidian altar plinth & dark-purple velvet containment seal pad
  buildObsidianPlinthAndVelvetSeal(g, pal);

  // 2. Tarnished dark-silver tall Gothic chalice with hollowed cup & warning rune grooves
  buildDarkSilverGothicChalice(g, pal);

  // 3. Stepped black-iron thorny briar coils wrapping stem and calyx
  buildBlackIronThornCoils(g, pal);

  // 4. Glossy crimson blood-dew beads condensing along the chalice lip
  buildCrimsonDewBeads(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.095, y: 0, z: -0.095 }),
  max: Object.freeze({ x: 0.095, y: 0.35, z: 0.095 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_relic',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '泣血荆棘噬魂圣爵',
  nameEn: 'Cursed Bloodthorn Soul-Drinking Chalice',
  lore: '供奉于黑曜线脚底座与暗紫天鹅绒封印垫上的暗银高脚圣爵，杯茎缠满阶梯黑铁荆棘并镌刻警示铭文凹槽，杯口凝结绯红露珠，未经解咒盲戴将反噬生命本源。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'cursed_relic', 'chalice', 'bloodthorn', 'obsidian', 'dark_silver']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 60000,
    declaredVertices: 36000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'translucent_crystal', 'emissive_glow']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
