/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p5r_sty_carved_box_betrothal_band.js
 * Session 5 Phase 5 - Wave P5F20 (Carved Walnut Box Betrothal Band).
 *
 * Implements the V3.2 Mastercraft story relic prop
 * `c11_sty_carved_box_betrothal_band`
 * (`pack_c11_living_world_story_props_and_clues`):
 * - Finely carved chamfered dark-walnut jewelry box grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1 (`matte_organic`), accented with brass
 *   corner filigree, twin rear hinges, and a front push-button clasp
 *   (`metallic_forged`).
 * - Plush deep-crimson velvet cushion cradling an upright polished gold
 *   betrothal ring band (ring aperture cleanly carved with `g.clear()`) crowned
 *   with a four-prong bezel holding a faceted ruby (`translucent_crystal` +
 *   inner `emissive_glow` jewel fire).
 * - Open hinged walnut lid lined inside with a cream parchment note bearing
 *   a voyaging sailor's handwritten proposal vows in sepia ink.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_sty_carved_box_betrothal_band';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const VOXEL_SIZE = 0.004;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 44;
const GRID_D = 54;
const CX = 27;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '木盒求婚戒',
  nameEn: 'Carved Walnut Box Betrothal Band',
  category: 'relic',
  subCategory: 'story_keepsake_ring_box',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'sailor_betrothal_keepsake' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['ring_box', 'betrothal_ring', 'ruby', 'walnut', 'clue', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.16, 0.16, 0.17]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.16, 0.16, 0.17]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'read_betrothal_vow',
      kind: 'inspect',
      offset: Object.freeze([0, 0.10, 0.16]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the carved chamfered dark-walnut jewelry box lower base grounded
 * strictly flush at gy = 0..14, complete with carved nautical-scroll side
 * panels, brass corner filigree, front clasp, and plush crimson velvet insert.
 */
function buildWalnutBoxBaseAndVelvet(g, pal) {
  const hw = 16;
  const hd = 14;
  const bz = CZ + 3; // Slight forward shift to balance the open tilted lid at the back

  // Lower carved walnut base (gy = 0..14)
  for (let y = 0; y <= 14; y++) {
    // Subtle molded stepped foot at gy = 0..2
    const swell = y <= 2 ? 1 : 0;
    const xLim = hw + swell;
    const zLim = hd + swell;

    for (let dx = -xLim; dx <= xLim; dx++) {
      for (let dz = -zLim; dz <= zLim; dz++) {
        // Chamfered jewelry-box corners
        if (Math.abs(dx) + Math.abs(dz) > xLim + zLim - 3) continue;

        const x = CX + dx;
        const z = bz + dz;
        if (!inBounds(x, y, z)) continue;

        const isOuterWall = Math.abs(dx) >= xLim - 2 || Math.abs(dz) >= zLim - 2;
        const isBottomFloor = y <= 3;

        if (isBottomFloor || isOuterWall) {
          const isCornerFiligree =
            Math.abs(dx) >= xLim - 3 && Math.abs(dz) >= zLim - 3 && (y === 3 || y === 4 || y === 12 || y === 13);
          const isCarvedScroll =
            y >= 6 && y <= 10 && (Math.abs(dx) === xLim || Math.abs(dz) === zLim) &&
            Math.sin((dx + dz) * 0.75 + y * 0.9) > 0.3;

          if (isCornerFiligree) {
            g.set(x, y, z, y % 2 === 0 ? pal.brassBright : pal.brassMid, 'metallic_forged');
          } else {
            let col = pal.walnutMid;
            if (y === 0) col = pal.walnutDark;
            else if (y === 14) col = pal.walnutRim;
            else if (isCarvedScroll) col = pal.walnutCarveLight;
            else if ((x * 5 + y * 3 + z * 7) % 11 === 0) col = pal.walnutDark;
            g.set(x, y, z, col, 'matte_organic');
          }
        } else {
          // Hollow interior cavity cleared cleanly via g.clear() before placing velvet cushion
          g.clear(x, y, z);
        }
      }
    }
  }

  // Front ornate brass push-button latch clasp (z = bz + hd + 1, gy = 9..14)
  for (let dx = -3; dx <= 3; dx++) {
    for (let y = 9; y <= 14; y++) {
      if (Math.abs(dx) === 3 && (y === 9 || y === 14)) continue;
      const x = CX + dx;
      const z = bz + hd + 1;
      if (!inBounds(x, y, z)) continue;
      const isButton = Math.abs(dx) <= 1 && y >= 11 && y <= 12;
      g.set(x, y, z, isButton ? pal.goldBright : pal.brassMid, 'metallic_forged');
      if (isButton && inBounds(x, y, z + 1)) {
        g.set(x, y, z + 1, pal.goldBright, 'metallic_forged');
      }
    }
  }

  // Plush tufted deep-crimson velvet cushion nestled inside the box cavity (gy = 4..13)
  for (let dx = -13; dx <= 13; dx++) {
    for (let dz = -11; dz <= 11; dz++) {
      if (Math.abs(dx) + Math.abs(dz) > 22) continue;
      const x = CX + dx;
      const z = bz + dz;

      // Gentle domed pillow silhouette with a crisp central ring slot along z = bz (dz in [-1..1], dx in [-5..5])
      const dist = Math.hypot(dx / 13.5, dz / 11.5);
      const domeY = Math.round(10.0 + 3.0 * Math.cos(dist * Math.PI * 0.5));
      const inRingSlot = Math.abs(dz) <= 1 && Math.abs(dx) <= 6;

      for (let y = 4; y <= domeY; y++) {
        if (!inBounds(x, y, z)) continue;
        if (inRingSlot && y >= 10) {
          g.clear(x, y, z);
          continue;
        }
        const hash = ((x * 19 + y * 13 + z * 23) >>> 0) % 11;
        let col = pal.velvetMid;
        if (inRingSlot) col = pal.velvetShadow;
        else if (y === domeY && hash <= 3) col = pal.velvetBright;
        else if (hash <= 2) col = pal.velvetDark;
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Twin forged brass rear hinges connecting the base to the open lid (z = bz - hd - 1, gy = 12..16)
  for (const hx of [CX - 9, CX + 9]) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let y = 12; y <= 16; y++) {
        const x = hx + dx;
        const z = bz - hd - 1;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, y === 14 ? pal.brassBright : pal.brassMid, 'metallic_forged');
      }
    }
  }
}

/**
 * 2. Builds the open hinged carved walnut lid tilted back at ~102 degrees from
 * the rear hinges (`gy = 14..39`), lined inside with a cream parchment proposal
 * vow card inscribed in sepia ink and sealed with a tiny red-wax mark.
 */
function buildOpenLidWithProposalVow(g, pal) {
  const bz = CZ + 3;
  const hingeY = 14.5;
  const hingeZ = bz - 14;
  // Tilted slightly past vertical (~12 deg backward) for unobstructed view of the vows
  const backTilt = 0.22;
  const sinT = Math.sin(backTilt);
  const cosT = Math.cos(backTilt);

  const hw = 16;
  const lidLen = 25;

  for (let u = -hw; u <= hw; u++) {
    for (let v = 0; v <= lidLen; v++) {
      // Chamfered lid corners
      if (Math.abs(u) + (lidLen - v) < 3) continue;
      if (Math.abs(u) + v < 3) continue;

      const isRim = Math.abs(u) >= hw - 2 || v <= 2 || v >= lidLen - 2;
      const maxThick = isRim ? 4 : 3;

      for (let w = 0; w < maxThick; w++) {
        const x = CX + u;
        const y = Math.round(hingeY + v * cosT - w * sinT);
        const z = Math.round(hingeZ - v * sinT - w * cosT);
        if (!inBounds(x, y, z)) continue;

        // Inner face of the open lid (w === 0): cream parchment vow note framed in velvet/walnut
        if (w === 0 && !isRim) {
          const inPaper = Math.abs(u) <= 10 && v >= 5 && v <= 20;
          if (inPaper) {
            const isBorder = Math.abs(u) === 10 || v === 5 || v === 20;
            // Handwritten sepia ink script lines of the sailor's proposal vow
            const isScriptLine =
              (v === 17 || v === 14 || v === 11) && Math.abs(u) <= 7 && ((u + v * 2) % 3 !== 0);
            // Tiny crimson wax seal at bottom-right of the vow card
            const isSeal = Math.hypot(u - 6, v - 7.5) <= 1.6;

            if (isSeal) {
              g.set(x, y, z, pal.velvetBright, 'matte_organic');
            } else if (isScriptLine) {
              g.set(x, y, z, pal.inkSepia, 'matte_organic');
            } else {
              g.set(x, y, z, isBorder ? pal.paperEdge : pal.paperCream, 'matte_organic');
            }
          } else {
            g.set(x, y, z, pal.velvetMid, 'matte_organic');
          }
          continue;
        }

        // Exterior carved walnut lid & brass lid-rim inlay
        const isLidCarving = w === maxThick - 1 && Math.abs(u) <= 10 && v >= 7 && v <= 18 &&
          (Math.abs(Math.hypot(u, v - 12.5) - 5.5) < 0.9);
        if (isLidCarving) {
          g.set(x, y, z, pal.brassMid, 'metallic_forged');
        } else {
          const col = isRim && w === 0
            ? pal.walnutRim
            : ((x * 3 + y * 5 + z) % 9 === 0 ? pal.walnutDark : pal.walnutMid);
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }
}

/**
 * 3. Sculpts the upright polished gold betrothal ring nestled in the velvet slot
 * (inner finger aperture cleanly cleared with `g.clear()`), crowned with a
 * four-prong gold bezel holding a faceted ruby (`translucent_crystal` + inner `emissive_glow`).
 */
function buildRubyGoldBetrothalRing(g, pal) {
  const bz = CZ + 3;
  const ringCy = 15.5;
  const outerR = 6.2;
  const innerR = 4.1;

  // Upright gold band standing in the XY plane (z = bz - 1 .. bz + 1)
  for (let dx = -7; dx <= 7; dx++) {
    for (let dy = -6; dy <= 7; dy++) {
      const r = Math.hypot(dx, dy);
      if (r > outerR) continue;
      const x = CX + dx;
      const y = Math.round(ringCy + dy);

      for (let dz = -1; dz <= 1; dz++) {
        const z = bz + dz;
        if (!inBounds(x, y, z)) continue;

        if (r < innerR) {
          // Clear inner finger opening cleanly via g.clear()
          if (y >= 11) g.clear(x, y, z);
          continue;
        }
        // Slightly rounded comfort-fit ring edge
        if (Math.abs(dz) === 1 && r > outerR - 0.55) continue;

        const isBevelHighlight = dy >= 2 || dz === 0;
        const col = isBevelHighlight ? pal.goldBright : pal.goldMid;
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Four-prong gold bezel crown & gallery atop the ring (gy = 21..25)
  const gemY = 23;
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      const r = Math.hypot(dx, dz);
      if (r <= 2.4 && inBounds(CX + dx, 21, bz + dz)) {
        g.set(CX + dx, 21, bz + dz, pal.goldMid, 'metallic_forged');
      }
    }
  }
  // Four delicate gold bezel prongs gripping the ruby corners
  for (const [px, pz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    for (let y = 21; y <= 25; y++) {
      if (inBounds(CX + px, y, bz + pz)) {
        g.set(CX + px, y, bz + pz, y === 25 ? pal.goldBright : pal.goldMid, 'metallic_forged');
      }
    }
  }

  // Faceted pigeon-blood ruby gemstone (`translucent_crystal` outer facets + `emissive_glow` jewel fire)
  for (let dy = -1; dy <= 3; dy++) {
    const rad = dy === -1 ? 1.8 : (dy <= 1 ? 2.6 : (dy === 2 ? 2.0 : 1.2));
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d = (Math.abs(dx) + Math.abs(dz)) * 0.78;
        if (d > rad) continue;
        const x = CX + dx;
        const y = gemY + dy;
        const z = bz + dz;
        if (!inBounds(x, y, z)) continue;

        const isInnerFire = Math.abs(dx) <= 1 && Math.abs(dz) <= 1 && dy >= 0 && dy <= 1;
        if (isInnerFire) {
          g.set(x, y, z, (dx === 0 && dz === 0) ? pal.rubyFireBright : pal.rubyFireGlow, 'emissive_glow');
        } else {
          const col = dy >= 2 ? pal.rubyFacetLight : (dy === -1 ? pal.rubyDeep : pal.rubyCrystal);
          g.set(x, y, z, col, 'translucent_crystal');
        }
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
  const _rawSet = g.set.bind(g);
  g.set = (x, y, z, color, mat) => _rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);

  const pal = {
    // Carved dark walnut jewelry box
    walnutDark: paint('timber', 0x361e12),
    walnutMid: paint('timber', 0x54311e),
    walnutRim: paint('timber', 0x6e432a),
    walnutCarveLight: paint('timber', 0x845436),
    // Plush deep-crimson velvet cushion
    velvetShadow: paint('silk', 0x450b14),
    velvetDark: paint('silk', 0x6b1220),
    velvetMid: paint('silk', 0x941b2c),
    velvetBright: paint('silk', 0xb8283a),
    // Proposal vow parchment & sepia ink
    paperCream: paint('plaster', 0xf2e8d2),
    paperEdge: paint('plaster', 0xd8c8a8),
    inkSepia: paint('timber', 0x422a1c),
    // Brass hardware & 24k gold betrothal ring (metallic_forged)
    brassMid: paint('metal', 0xb88b34),
    brassBright: paint('metal', 0xdcb254),
    goldMid: paint('metal', 0xdca832),
    goldBright: paint('metal', 0xf7d668),
    // Faceted pigeon-blood ruby (`translucent_crystal`) & jewel fire (`emissive_glow`)
    rubyDeep: paint('glaze', 0x7c0c1e),
    rubyCrystal: paint('glaze', 0xc41834),
    rubyFacetLight: paint('glaze', 0xf04862),
    rubyFireGlow: paint('glaze', 0xff2e54),
    rubyFireBright: paint('glaze', 0xff829c),
  };

  // 1. Carved walnut box base, brass filigree/clasp/hinges & tufted crimson velvet cushion
  buildWalnutBoxBaseAndVelvet(g, pal);

  // 2. Open hinged walnut lid lined with handwritten sailor's proposal vow note
  buildOpenLidWithProposalVow(g, pal);

  // 3. Upright 24k gold betrothal ring crowned with a faceted ruby
  buildRubyGoldBetrothalRing(g, pal);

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
  min: Object.freeze({ x: -0.080, y: 0, z: -0.085 }),
  max: Object.freeze({ x: 0.080, y: 0.165, z: 0.085 }),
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
  name: '木盒求婚戒',
  nameEn: 'Carved Walnut Box Betrothal Band',
  lore: '雕花胡桃木小盒红绒内衬托着一枚镶红宝金指环，盒盖内侧写着远航水手羞于启齿的求婚誓言。',
  category: 'relic',
  domain: 'quests_factions',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'ring_box', 'betrothal_ring', 'ruby', 'walnut', 'story_prop']),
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
    sharedMaterialKeys: Object.freeze(['matte_organic', 'metallic_forged', 'translucent_crystal', 'emissive_glow']),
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
