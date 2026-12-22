/**
 * @file src/content/packs/relics_artifacts/p5r_a_cursed_weeping_obsidian_mirror.js
 * Session 5 Phase 5 - Wave P5F29 (Weeping Obsidian Shadow-Scrying Mirror).
 *
 * Implements the V3.2 Mastercraft cursed relic
 * `c2_relic_a_cursed_weeping_obsidian_mirror`
 * (`pack_c2_relics_artifacts_curios`):
 * - Stepped carved black-stone pedestal base grounded strictly flush at y = 0
 *   across both LOD0 and LOD1, topped with a tufted dark-crimson velvet
 *   cushion and flanked by twin fluted gothic black-stone pillars with cleanly
 *   carved openwork lancets via `g.clear()` (`matte_voxel`).
 * - Gothic star-etched dark-iron mirror frame (`metallic_forged`) pivoted
 *   between the twin pillars, carved along both flanks with recessed starfall
 *   seal grooves (`g.clear()`) and crowned with a pierced crescent-eye finial.
 * - Glossy volcanic obsidian mirror plate (`glazed_ceramic`) sealed at the
 *   frame corners with vermilion prohibition wax stamps and banishing strips.
 * - Subtle eerie spectral violet and crimson shadow-scrying eye sigil and
 *   weeping tear-runes inlaid inside the mirror face and side seal channels
 *   (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_a_cursed_weeping_obsidian_mirror';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.01;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 66;
const GRID_D = 32;
const CX = 27;
const CY = 34;
const CZ = 16;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '恸哭黑曜窥影古镜',
  nameEn: 'Weeping Obsidian Shadow-Scrying Mirror',
  category: 'relic',
  subCategory: 'cursed_obsidian_mirror',
  voxelSizeMeters: VOXEL_SIZE,
  curse: Object.freeze({
    seal: 'starfall_grooves_and_vermilion_wax',
    effect: 'shadow_scrying_gaze',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['mirror', 'obsidian', 'cursed', 'seal', 'gothic', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.48, 0.64, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.48, 0.64, 0.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'appraise_weeping_mirror',
      kind: 'inspect',
      offset: Object.freeze([0, 0.34, 0.28]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'obsidian_mirror_trunnion',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.06,
    speed: 0.28,
    pivot: Object.freeze([0, 0.31, 0]),
  }),
]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the stepped carved black-stone pedestal base grounded strictly
 * flush at gy = 0..6 across both LOD0 and LOD1, tufted dark-crimson velvet
 * cushion (`matte_voxel`), and twin fluted gothic black-stone pillars with
 * cleanly carved openwork lancets via `g.clear()`.
 */
function buildBlackStonePedestalAndPillars(g, pal) {
  // Three stepped carved black-stone dais tiers (gy = 0..6)
  const tiers = [
    { y0: 0, y1: 2, rx: 23, rz: 10 },
    { y0: 3, y1: 4, rx: 20, rz: 8 },
    { y0: 5, y1: 6, rx: 18, rz: 6 },
  ];
  for (const tier of tiers) {
    for (let y = tier.y0; y <= tier.y1; y++) {
      for (let dx = -tier.rx; dx <= tier.rx; dx++) {
        for (let dz = -tier.rz; dz <= tier.rz; dz++) {
          // Chamfered architectural corners
          if (Math.abs(dx) + Math.abs(dz) > tier.rx + tier.rz - 2) continue;
          const x = CX + dx;
          const z = CZ + dz;
          if (!inBounds(x, y, z)) continue;

          const isEdge = Math.abs(dx) === tier.rx || Math.abs(dz) === tier.rz;
          const isCarvedNotch =
            y === tier.y1 && isEdge && ((Math.abs(dx) + Math.abs(dz)) % 4 === 0);
          const hash = ((x * 19 + y * 13 + z * 29) >>> 0) % 17;

          let col = pal.stoneMid;
          if (y === 0 || isCarvedNotch) col = pal.stoneDark;
          else if (isEdge && y === tier.y1) col = pal.stoneEdge;
          else col = hash <= 4 ? pal.stoneDark : (hash >= 14 ? pal.stoneEdge : pal.stoneMid);
          g.set(x, y, z, col, 'stone_obsidian');
        }
      }
    }
  }

  // Tufted dark-crimson velvet cushion resting atop the upper dais (dx in [-13..13], dz in [-5..5], gy = 7..9)
  for (let dx = -13; dx <= 13; dx++) {
    for (let dz = -5; dz <= 5; dz++) {
      const d = Math.hypot(dx / 13.5, dz / 5.5);
      if (d > 1.0) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const topY = d < 0.72 ? 9 : 8;
      for (let y = 7; y <= topY; y++) {
        if (!inBounds(x, y, z)) continue;
        // Subtle diamond quilting seam lines on the crimson velvet cushion
        const isQuiltSeam = y === topY && ((Math.abs(dx + dz) % 5 === 0) || (Math.abs(dx - dz) % 5 === 0));
        const col = isQuiltSeam
          ? pal.velvetShadow
          : (y === 9 ? pal.velvetPlush : pal.velvetCrimson);
        g.set(x, y, z, col, 'cloth_velvet');
      }
    }
  }

  // Twin fluted gothic black-stone pillars flanking the mirror (dx = -18 and +18, gy = 7..49)
  for (const side of [-1, 1]) {
    const px = CX + side * 18;
    for (let y = 7; y <= 49; y++) {
      const isBaseOrCap = y <= 9 || (y >= 42 && y <= 44);
      const isSpire = y >= 45;
      const rad = isSpire ? Math.max(0, 3 - Math.floor((y - 44) * 0.65)) : (isBaseOrCap ? 3 : 2);

      for (let ox = -rad; ox <= rad; ox++) {
        for (let oz = -rad; oz <= rad; oz++) {
          if (Math.abs(ox) + Math.abs(oz) > rad + 1) continue;
          const x = px + ox;
          const z = CZ + oz;
          if (!inBounds(x, y, z)) continue;

          // Cleanly carve gothic openwork lancet slots through the pillar shaft via g.clear()
          const inLancet =
            ((y >= 15 && y <= 23) || (y >= 31 && y <= 38)) &&
            ox === 0 &&
            Math.abs(oz) <= 1;
          if (inLancet) {
            g.clear(x, y, z);
            continue;
          }

          if (y === 49) {
            g.set(x, y, z, pal.ironHighlight, 'metallic_forged');
          } else {
            const isFlute = !isBaseOrCap && !isSpire && (Math.abs(ox) === 2 || Math.abs(oz) === 2);
            const col = isBaseOrCap
              ? pal.stoneEdge
              : (isFlute ? pal.stoneMid : pal.stoneDark);
            g.set(x, y, z, col, 'stone_obsidian');
          }
        }
      }
    }

    // Forged dark-iron pivot trunnion bar linking each pillar to the mirror frame at gy = 31..33
    for (let step = 13; step <= 17; step++) {
      const x = CX + side * step;
      for (let y = 31; y <= 33; y++) {
        for (let oz = -1; oz <= 1; oz++) {
          if (Math.abs(y - 32) + Math.abs(oz) > 1) continue;
          if (!inBounds(x, y, CZ + oz)) continue;
          g.set(x, y, CZ + oz, y === 33 ? pal.ironHighlight : pal.ironMid, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Evaluates normalized distance inside the gothic pointed-arch mirror silhouette.
 */
function mirrorArchDist(dx, y) {
  const dy = y - CY;
  // Slightly pointed gothic arch above CY, rounded elliptical base below CY
  const rx = dy > 0 ? Math.max(2.5, 13.5 * (1.0 - Math.pow(dy / 25.0, 1.55) * 0.72)) : 13.5;
  const ry = dy > 0 ? 24.5 : 22.0;
  return Math.hypot(dx / rx, dy / ry);
}

/**
 * 2. Builds the star-etched dark-iron gothic mirror frame (`metallic_forged`),
 * recessed side starfall seal grooves carved with `g.clear()` and inlaid with
 * spectral runes (`emissive_glow`), pierced weeping-crescent crown finial, and
 * vermilion prohibition wax seals with banishing strips (`glazed_ceramic`).
 */
function buildDarkIronMirrorFrame(g, pal) {
  // Gothic pointed-arch dark-iron mirror frame (y = 11..59, dx = -14..+14, dz = -2..+2)
  for (let y = 11; y <= 59; y++) {
    for (let dx = -14; dx <= 14; dx++) {
      const d = mirrorArchDist(dx, y);
      if (d > 1.0) continue;

      const isOuterFrame = d >= 0.78;
      const x = CX + dx;

      // Solid dark-iron backplate behind the obsidian mirror (dz = -2)
      if (!isOuterFrame && inBounds(x, y, CZ - 2)) {
        const isBackRune = ((Math.abs(dx) + y) % 7 === 0) && d < 0.68;
        g.set(x, y, CZ - 2, isBackRune ? pal.ironHighlight : pal.ironDark, 'metallic_forged');
        continue;
      }

      if (!isOuterFrame) continue;

      // Thick sculpted dark-iron bezel (dz = -2..+2)
      for (let dz = -2; dz <= 2; dz++) {
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        // Recessed starfall seal grooves along both left and right flanks (y = 20..44)
        const inSealGroove =
          y >= 20 &&
          y <= 44 &&
          Math.abs(dx) >= 11 &&
          d >= 0.84 &&
          d <= 0.94 &&
          dz >= 1;

        if (inSealGroove) {
          if (dz === 2) {
            // Carve open recessed groove channel on the front bezel face via g.clear()
            g.clear(x, y, z);
          } else {
            // Inlaid luminous starfall seal runes glowing from inside the groove
            const isRuneNode = (y % 3 === 0);
            g.set(x, y, z, isRuneNode ? pal.runePale : pal.runeViolet, 'emissive_glow');
          }
          continue;
        }

        const isBevelEdge = d > 0.94 || d < 0.82;
        const isStarStud = dz === 2 && isBevelEdge && ((y + Math.abs(dx)) % 5 === 0);
        let col = pal.ironMid;
        if (isStarStud) col = pal.ironSilverTrim;
        else if (dz === 2) col = pal.ironHighlight;
        else if (dz <= -1) col = pal.ironDark;
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Pierced weeping-crescent gothic finial crowning the top apex (y = 58..64)
  for (let y = 58; y <= 64; y++) {
    for (let dx = -5; dx <= 5; dx++) {
      const r = Math.hypot(dx, y - 61);
      if (r > 3.6) continue;
      const x = CX + dx;
      for (let dz = -1; dz <= 1; dz++) {
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;
        // Carve hollow crescent eye via g.clear()
        if (Math.hypot(dx, y - 62) < 1.8) {
          g.clear(x, y, z);
          continue;
        }
        g.set(x, y, z, y >= 62 ? pal.ironSilverTrim : pal.ironHighlight, 'metallic_forged');
      }
    }
  }

  // Vermilion prohibition wax seals & diagonal banishing talisman strips (`朱红禁制火漆符`)
  const seals = [
    { x: CX - 10, y: 45, stripDx: 1, stripDy: -1 },
    { x: CX + 10, y: 23, stripDx: -1, stripDy: 1 },
    { x: CX, y: 55, stripDx: 0, stripDy: -1 },
  ];
  for (const s of seals) {
    // Raised crimson sealing-wax medallion stamp at z = CZ + 2..+3
    for (let ox = -2; ox <= 2; ox++) {
      for (let oy = -2; oy <= 2; oy++) {
        const r = Math.hypot(ox, oy);
        if (r > 2.35) continue;
        const x = s.x + ox;
        const y = s.y + oy;
        for (let z = CZ + 2; z <= CZ + 3; z++) {
          if (z === CZ + 3 && r > 1.55) continue;
          if (!inBounds(x, y, z)) continue;
          const col = z === CZ + 3
            ? pal.waxRedBright
            : (r > 1.7 ? pal.waxRedDark : pal.waxRedMid);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }

    // Banishing talisman paper strip trailing from the wax seal across the frame corner
    for (let step = 2; step <= 7; step++) {
      const tx = s.x + s.stripDx * step;
      const ty = s.y + s.stripDy * step;
      for (let w = -1; w <= 1; w++) {
        const x = tx + (s.stripDx === 0 ? w : 0);
        const y = ty + (s.stripDx !== 0 ? w : 0);
        if (!inBounds(x, y, CZ + 2)) continue;
        const isInkRune = w === 0 && (step % 2 === 1);
        g.set(
          x,
          y,
          CZ + 2,
          isInkRune ? pal.waxRedBright : pal.talismanPaper,
          isInkRune ? 'glazed_ceramic' : 'parchment_aged',
        );
      }
    }
  }
}

/**
 * 3. Builds the glossy volcanic obsidian mirror plate (`glazed_ceramic`)
 * recessed inside the iron frame, revealing a subtle eerie spectral weeping
 * shadow-eye curse sigil (`emissive_glow`) beneath its glassy surface.
 */
function buildObsidianMirrorFace(g, pal) {
  for (let y = 13; y <= 55; y++) {
    for (let dx = -12; dx <= 12; dx++) {
      const d = mirrorArchDist(dx, y);
      if (d >= 0.78) continue;

      const x = CX + dx;
      // Obsidian mirror thickness across dz = -1..+1
      for (let dz = -1; dz <= 1; dz++) {
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        if (dz === 1) {
          // Spectral weeping shadow-eye curse sigil on the front obsidian plane
          const eyeY = y - 38;
          const eyeCurve = Math.abs(eyeY) - (3.4 - Math.abs(dx) * 0.48);
          const onEyeOutline = Math.abs(dx) <= 6 && Math.abs(eyeCurve) < 0.72;
          const isPupil = Math.abs(dx) <= 1 && Math.abs(eyeY) <= 1;
          // Two slender weeping tear-trails falling vertically beneath the shadow eye
          const isTearTrail =
            (dx === -3 && y >= 21 && y <= 35 && (y % 2 === 0 || y <= 24)) ||
            (dx === 3 && y >= 24 && y <= 35 && (y % 2 === 1 || y <= 26));

          if (isPupil) {
            g.set(x, y, z, pal.curseCrimson, 'emissive_glow');
            continue;
          }
          if (onEyeOutline || isTearTrail) {
            g.set(x, y, z, isTearTrail ? pal.runeViolet : pal.runePale, 'emissive_glow');
            continue;
          }
        }

        // Glossy volcanic obsidian with subtle diagonal conchoidal reflection bands
        const diag = (dx * 0.7 + (y - CY) * 0.45);
        const sheen = Math.sin(diag * 0.35);
        let col = pal.obsidianDeep;
        if (dz === 1 && sheen > 0.78) col = pal.obsidianHighlight;
        else if (dz === 1 && sheen > 0.25) col = pal.obsidianPlumSheen;
        else if (dz >= 0) col = pal.obsidianGloss;
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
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
  const rawSet = g.set.bind(g);
  g.set = (x, y, z, color, mat) =>
    rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);

  const pal = {
    // Carved black-stone stepped pedestal & gothic twin pillars (matte_voxel)
    stoneDark: paint('ashlar', 0x1a1c22),
    stoneMid: paint('ashlar', 0x2c303a),
    stoneEdge: paint('ashlar', 0x454b58),
    // Tufted dark-crimson velvet cushion & talisman backing (matte_voxel)
    velvetShadow: paint('silk', 0x3b0d18),
    velvetCrimson: paint('silk', 0x691628),
    velvetPlush: paint('silk', 0x8f2238),
    talismanPaper: paint('plaster', 0xd8c69e),
    // Star-etched dark-iron gothic frame & trunnion pivots (metallic_forged)
    ironDark: paint('metal', 0x20232a),
    ironMid: paint('metal', 0x393f4c),
    ironHighlight: paint('metal', 0x5c6578),
    ironSilverTrim: paint('metal', 0x9aa6ba),
    // Glossy volcanic obsidian mirror plate & vermilion wax seals (glazed_ceramic)
    obsidianDeep: paint('glaze', 0x0b0b12),
    obsidianGloss: paint('glaze', 0x181726),
    obsidianPlumSheen: paint('glaze', 0x2e2544),
    obsidianHighlight: paint('glaze', 0x4c4268),
    waxRedDark: paint('glaze', 0x6e1018),
    waxRedMid: paint('glaze', 0xa81b24),
    waxRedBright: paint('glaze', 0xde2e36),
    // Spectral violet & crimson shadow-scrying runes & weeping eye (emissive_glow)
    runeViolet: paint('glaze', 0x8c44ff),
    runePale: paint('glaze', 0xd8b8ff),
    curseCrimson: paint('glaze', 0xff3b5c),
  };

  // 1. Stepped carved black-stone pedestal, velvet cushion & twin gothic pillars
  buildBlackStonePedestalAndPillars(g, pal);

  // 2. Star-etched dark-iron frame, recessed seal grooves & vermilion wax seals
  buildDarkIronMirrorFrame(g, pal);

  // 3. Glossy volcanic obsidian mirror plate & spectral weeping eye sigil
  buildObsidianMirrorFace(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.24, y: 0, z: -0.11 }),
  max: Object.freeze({ x: 0.24, y: 0.65, z: 0.11 }),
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
  name: '恸哭黑曜窥影古镜',
  nameEn: 'Weeping Obsidian Shadow-Scrying Mirror',
  lore: '立于双柱雕花黑石阶梯座与暗绛天鹅绒衬垫上的黑曜岩古镜，镜框两侧凿有星陨封印凹槽并贴有朱红禁制火漆符，唯有开启鉴定真眼方能看穿镜中窥影恶咒。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'mirror', 'obsidian', 'cursed', 'seal', 'gothic']),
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
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['stone_obsidian', 'metallic_forged', 'glazed_ceramic', 'parchment_aged', 'cloth_velvet', 'emissive_glow']),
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
