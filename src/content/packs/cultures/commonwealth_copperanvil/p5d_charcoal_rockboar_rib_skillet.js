/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/p5d_charcoal_rockboar_rib_skillet.js
 * Session 5 Phase 5 - Wave P5F02 (Cast-Iron Skillet Charcoal Rockboar Ribs with Roasted Garlic).
 *
 * Implements the V3.2 Mastercraft culinary tableware prop
 * `c3_ca_dish_charcoal_rockboar_rib_skillet`
 * (`pack_c3_culture_commonwealth_copperanvil`):
 * - Heavy chamfered hardwood insulating trivet board with copper corner studs,
 *   grounded strictly flush at y = 0 across both LOD0 and LOD1.
 * - Forged blackened cast-iron double-handled square skillet with copper rivets,
 *   ridged grill floor, glistening dark-beer meat glaze drippings, and glowing
 *   geothermal charcoal embers tucked along the underside heat vents
 *   (`emissive_glow`) for warm nighttime tavern radiance.
 * - Thick-cut curved rack of charcoal-grilled rockboar ribs with caramelized
 *   grill sear marks, exposed ivory rib bone tips, coarse mineral salt flakes,
 *   and fresh rosemary sprigs.
 * - Paired on the trivet with a halved roasted garlic bulb, creamy roasted
 *   garlic puree mound, and a glazed stoneware black-pepper dipping dish.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_ca_dish_charcoal_rockboar_rib_skillet';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_commonwealth_copperanvil';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 68;
const GRID_H = 34;
const GRID_D = 54;
const CX = 34;
const CZ = 27;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '黑铁方盘炭烤岩猪肋排配蒜泥',
  nameEn: 'Cast-Iron Skillet Charcoal Rockboar Ribs with Roasted Garlic',
  category: 'dish_tableware',
  subCategory: 'culinary_copperanvil_grill',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'sizzling_hot', foodSurfaceY: 0.102 }),
  serving: Object.freeze({ portions: 2, style: 'cast_iron_skillet_trivet' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['ribs', 'skillet', 'cast_iron', 'charcoal', 'garlic', 'dish_tableware']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.14, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.14, 0.25]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the chamfered hardwood insulating trivet board grounded flush at gy = 0..2,
 * with scorched-grain center patina, heat-relief channels, and Copperanvil copper studs.
 */
function buildWoodenTrivet(g, pal) {
  const minX = CX - 26;
  const maxX = CX + 26;
  const minZ = CZ - 18;
  const maxZ = CZ + 18;

  for (let x = minX; x <= maxX; x++) {
    for (let z = minZ; z <= maxZ; z++) {
      const dxEdge = Math.min(x - minX, maxX - x);
      const dzEdge = Math.min(z - minZ, maxZ - z);
      // Chamfered corners
      if (dxEdge + dzEdge < 3) continue;

      const isBorder = dxEdge <= 1 || dzEdge <= 1;
      const inSkilletZone = x >= CX - 22 && x <= CX + 11 && z >= CZ - 14 && z <= CZ + 14;

      for (let y = 0; y <= 2; y++) {
        // Subtle perimeter drip groove on top face
        if (y === 2 && (dxEdge === 2 || dzEdge === 2) && dxEdge >= 2 && dzEdge >= 2) {
          continue;
        }
        let col = pal.woodBase;
        if (y === 0) {
          col = pal.woodDark;
        } else if (isBorder) {
          col = (x + z) % 3 === 0 ? pal.woodRim : pal.woodMid;
        } else if (inSkilletZone && y === 2) {
          col = (x * 3 + z) % 4 === 0 ? pal.woodScorch : pal.woodDark;
        } else {
          col = (z % 4 === 0 || (x + z * 2) % 7 === 0) ? pal.woodGrain : pal.woodBase;
        }
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Four Copperanvil forged copper corner rivets on top of the trivet
  const studs = [
    [minX + 3, minZ + 3],
    [maxX - 3, minZ + 3],
    [minX + 3, maxZ - 3],
    [maxX - 3, maxZ - 3],
  ];
  for (const [sx, sz] of studs) {
    g.set(sx, 2, sz, pal.copperRivet, 'metallic_forged');
    g.set(sx, 3, sz, pal.copperBright, 'metallic_forged');
  }
}

/**
 * 2. Builds the heavy blackened cast-iron double-handled square skillet resting on
 * four corner feet over a glowing geothermal charcoal ember bed (`emissive_glow`),
 * with grill ridges, pooled dark-beer glaze drippings, and copper-riveted side handles.
 */
function buildCastIronSkillet(g, pal) {
  const x0 = CX - 22;
  const x1 = CX + 10;
  const z0 = CZ - 14;
  const z1 = CZ + 14;

  // Four sturdy cast-iron feet at gy = 3
  for (const fx of [x0 + 2, x1 - 2]) {
    for (const fz of [z0 + 2, z1 - 2]) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          g.set(fx + dx, 3, fz + dz, pal.ironDark, 'metallic_forged');
        }
      }
    }
  }

  // Geothermal charcoal bed & glowing ember vents tucked cleanly along the underside (gy = 3)
  for (let x = x0 + 3; x <= x1 - 3; x++) {
    for (let z = z0 + 3; z <= z1 - 3; z++) {
      const edgeDist = Math.min(x - x0, x1 - x, z - z0, z1 - z);
      const hash = ((x * 37 + z * 17) >>> 0) % 11;
      if (edgeDist <= 4) {
        if (hash < 4) {
          g.set(x, 3, z, pal.emberHot, 'emissive_glow');
        } else if (hash < 7) {
          g.set(x, 3, z, pal.emberDeep, 'emissive_glow');
        } else {
          g.set(x, 3, z, pal.charcoalAsh, 'matte_organic');
        }
      } else if (hash % 3 === 0) {
        g.set(x, 3, z, pal.charcoalAsh, 'matte_organic');
      }
    }
  }

  // Skillet base (gy = 4..5), grill ridges (gy = 6), and glistening meat juices
  for (let x = x0; x <= x1; x++) {
    for (let z = z0; z <= z1; z++) {
      const dxE = Math.min(x - x0, x1 - x);
      const dzE = Math.min(z - z0, z1 - z);
      if (dxE + dzE < 2) continue;

      const isWall = dxE <= 1 || dzE <= 1;
      // Base plate
      g.set(x, 4, z, (x + z) % 3 === 0 ? pal.ironDark : pal.ironBody, 'metallic_forged');
      if (!isWall) {
        g.set(x, 5, z, pal.ironSeasoned, 'metallic_forged');
        // Raised cast-iron grill ridges along X every 3 voxels
        if ((x - x0) % 3 === 0 && dxE >= 3 && dzE >= 3) {
          g.set(x, 6, z, pal.ironHighlight, 'metallic_forged');
        } else if (dxE >= 2 && dzE >= 2) {
          // Glistening rendered malt-beer glaze & drippings pooled in the grooves
          const dripHash = ((x * 13 + z * 29) >>> 0) % 5;
          if (dripHash <= 2) {
            g.set(x, 6, z, dripHash === 0 ? pal.glazeBright : pal.glazePool, 'glazed_ceramic');
          }
        }
      }
    }
  }

  // Raised cast-iron walls (gy = 5..9) with slight outward flare at gy = 9..10
  for (let y = 5; y <= 10; y++) {
    const flare = y >= 9 ? 1 : 0;
    const wx0 = x0 - flare;
    const wx1 = x1 + flare;
    const wz0 = z0 - flare;
    const wz1 = z1 + flare;

    for (let x = wx0; x <= wx1; x++) {
      for (let z = wz0; z <= wz1; z++) {
        const dxE = Math.min(x - wx0, wx1 - x);
        const dzE = Math.min(z - wz0, wz1 - z);
        if (dxE + dzE < 2) continue;

        const onOuterRing = dxE === 0 || dzE === 0;
        const onInnerRing = dxE === 1 || dzE === 1;
        if (!onOuterRing && !(y <= 8 && onInnerRing)) continue;

        // Pouring spout notch at front-left corner
        if (y === 10 && x <= wx0 + 2 && z >= wz1 - 2) continue;

        // Subtle heat-vent ember gleam along lower rim seam
        if (y === 5 && onOuterRing && ((x + z) % 7 === 0) && dxE > 3) {
          g.set(x, y, z, pal.emberDeep, 'emissive_glow');
          continue;
        }

        let col = pal.ironBody;
        if (y === 10) col = (x + z) % 2 === 0 ? pal.ironHighlight : pal.ironRim;
        else if (y <= 6) col = pal.ironDark;
        g.set(x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Double forged side loop handles (left & right) with copper rivets
  for (const side of [-1, 1]) {
    const attachX = side < 0 ? x0 - 1 : x1 + 1;
    for (let dz = -5; dz <= 5; dz++) {
      const z = CZ + dz;
      const isStrut = Math.abs(dz) >= 4;
      for (let step = 1; step <= 4; step++) {
        const hx = attachX + side * step;
        if (!inBounds(hx, 8, z)) continue;
        const isBar = step >= 3 && Math.abs(dz) <= 4;
        if (isStrut || isBar) {
          g.set(hx, 8, z, pal.ironBody, 'metallic_forged');
          g.set(hx, 9, z, step === 4 ? pal.ironHighlight : pal.ironRim, 'metallic_forged');
        }
      }
    }
    // Copper rivets where handles join the skillet wall
    for (const rz of [CZ - 4, CZ + 4]) {
      g.set(attachX, 8, rz, pal.copperRivet, 'metallic_forged');
      g.set(attachX, 9, rz, pal.copperBright, 'metallic_forged');
    }
  }
}

/**
 * 3. Sculpts a whole thick-cut rack of 5 charcoal-grilled rockboar ribs arched inside
 * the skillet, complete with smoky mahogany bark, caramelized grill sear stripes,
 * glossy dark-beer glaze sheen, exposed ivory rib bone tips, and flaky mineral salt.
 */
function buildRockboarRibRack(g, pal) {
  const rackCenterX = CX - 6;
  const rackCenterZ = CZ - 1;
  const numRibs = 5;
  const ribSpacing = 4.6;

  // Main curved meaty rib slab spanning 5 ribs along X, arched in Y and Z
  for (let rx = -12; rx <= 12; rx++) {
    for (let rz = -9; rz <= 8; rz++) {
      const x = rackCenterX + rx;
      const z = rackCenterZ + rz;

      // Natural organic taper at the ends of the rack
      const normX = rx / 12.5;
      const normZ = rz / 9.0;
      const footprint = normX * normX * 0.85 + normZ * normZ;
      if (footprint > 1.05) continue;

      // Rib-to-rib undulation (5 plump meat ridges)
      const ribPhase = ((rx + 11.5) / ribSpacing) * Math.PI * 2;
      const ribRidge = 0.5 + 0.5 * Math.cos(ribPhase);

      // Arched rib cage profile: taller along the spine (z ~ -1..2), sloping front & back
      const arch = Math.max(0, 1 - normZ * normZ * 0.92);
      const endTaper = Math.max(0.25, 1 - normX * normX * 0.65);
      const topH = Math.round(7 + (6.8 * arch + 1.8 * ribRidge) * endTaper);
      const botH = 6;

      for (let y = botH; y <= topH; y++) {
        if (!inBounds(x, y, z)) continue;

        const isTop = y >= topH - 1;
        const isCutEnd = Math.abs(rx) >= 10 && y >= 7 && y <= topH - 1;
        const isSideEdge = Math.abs(rz) >= 7;

        // Diagonal charcoal grill sear stripes across the top crust
        const grillBand = Math.abs(((x + z) % 5) - 2) === 0;
        const hash = ((x * 19 + y * 31 + z * 11) >>> 0) % 13;

        if (isCutEnd) {
          // Juicy sliced end showing tender reddish-pink marbled inner rockboar meat
          const isFatMarble = hash === 0 || hash === 6;
          const col = isFatMarble ? pal.meatFat : (y % 2 === 0 ? pal.meatInner : pal.meatInnerDark);
          g.set(x, y, z, col, 'matte_organic');
        } else if (isTop) {
          if (grillBand && ribRidge > 0.35) {
            g.set(x, y, z, pal.ribChar, 'matte_organic');
          } else if (hash === 1 && y === topH && ribRidge > 0.55) {
            // Coarse Goldenland mineral salt crystal flake
            g.set(x, y, z, pal.saltFlake, 'matte_organic');
          } else if (hash >= 7 && y === topH) {
            // Glossy dark-beer caramelized barbecue glaze highlight
            g.set(x, y, z, hash >= 10 ? pal.glazeBright : pal.glazeCoat, 'glazed_ceramic');
          } else {
            g.set(x, y, z, ribRidge > 0.5 ? pal.ribCrustLight : pal.ribCrust, 'matte_organic');
          }
        } else if (isSideEdge) {
          g.set(x, y, z, hash % 3 === 0 ? pal.ribChar : pal.ribBarkDark, 'matte_organic');
        } else {
          g.set(x, y, z, pal.ribBarkDark, 'matte_organic');
        }
      }
    }
  }

  // Five exposed curved ivory rib bone tips protruding cleanly along the front edge (+Z)
  for (let i = 0; i < numRibs; i++) {
    const bx = Math.round(rackCenterX - 9.2 + i * ribSpacing);
    for (let step = 0; step <= 4; step++) {
      const bz = rackCenterZ + 7 + step;
      const by = 8 + Math.round(Math.sin((step / 4) * 1.1) * 1.4);
      for (let dx = -1; dx <= 0; dx++) {
        for (let dy = 0; dy <= 1; dy++) {
          const x = bx + dx;
          const y = by + dy;
          if (!inBounds(x, y, bz)) continue;
          const isTip = step === 4;
          const col = isTip
            ? (dy === 1 ? pal.boneCharTip : pal.boneShade)
            : (dy === 1 ? pal.boneIvory : pal.boneShade);
          g.set(x, y, bz, col, 'matte_organic');
        }
      }
    }
  }

  // Subtle seared ember-hot char sparks on two skillet edge spots for sizzling heat cue
  const sparks = [
    [CX - 18, 7, CZ + 9],
    [CX + 5, 7, CZ - 9],
    [CX - 15, 7, CZ - 10],
  ];
  for (const [sx, sy, sz] of sparks) {
    if (inBounds(sx, sy, sz)) {
      g.set(sx, sy, sz, pal.emberHot, 'emissive_glow');
    }
  }
}

/**
 * 4. Places two fresh rosemary sprigs across the top of the rib rack and back skillet edge.
 */
function buildRosemarySprigs(g, pal) {
  // Primary rosemary sprig draped diagonally over the ribs
  for (let t = 0; t <= 11; t++) {
    const x = CX - 12 + t;
    const z = CZ - 4 + Math.round(t * 0.55);
    const y = 15 + (t >= 3 && t <= 8 ? 1 : 0);
    if (!inBounds(x, y, z)) continue;
    g.set(x, y, z, pal.herbStem, 'matte_organic');

    // Alternating rosemary needles
    if (t % 2 === 0) {
      if (inBounds(x - 1, y + 1, z + 1)) g.set(x - 1, y + 1, z + 1, pal.herbLeafBright, 'matte_organic');
      if (inBounds(x + 1, y, z - 1)) g.set(x + 1, y, z - 1, pal.herbLeaf, 'matte_organic');
    } else {
      if (inBounds(x, y + 1, z - 1)) g.set(x, y + 1, z - 1, pal.herbLeafDark, 'matte_organic');
      if (inBounds(x, y + 1, z + 1)) g.set(x, y + 1, z + 1, pal.herbLeaf, 'matte_organic');
    }
  }

  // Second shorter sprig tucked along the back-right of the skillet
  for (let t = 0; t <= 7; t++) {
    const x = CX + 1 + Math.round(t * 0.7);
    const z = CZ - 10 + Math.round(t * 0.4);
    const y = 9 + (t >= 2 && t <= 5 ? 1 : 0);
    if (!inBounds(x, y, z)) continue;
    g.set(x, y, z, pal.herbStem, 'matte_organic');
    if (inBounds(x, y + 1, z)) g.set(x, y + 1, z, t % 2 === 0 ? pal.herbLeafBright : pal.herbLeaf, 'matte_organic');
    if (inBounds(x + 1, y, z + 1)) g.set(x + 1, y, z + 1, pal.herbLeafDark, 'matte_organic');
  }
}

/**
 * 5. Builds the halved roasted garlic bulb, loose roasted cloves, and creamy roasted
 * garlic puree mound on the right-back corner of the wooden trivet.
 */
function buildRoastedGarlicGarnish(g, pal) {
  const gx = CX + 19;
  const gz = CZ - 7;

  // Halved roasted garlic bulb sitting at gy = 3..9
  for (let dx = -4; dx <= 4; dx++) {
    for (let dz = -4; dz <= 4; dz++) {
      const r2 = dx * dx + dz * dz;
      if (r2 > 18) continue;
      const r = Math.sqrt(r2);
      const maxH = Math.round(3 + 5.2 * Math.cos((r / 4.5) * (Math.PI * 0.5)));
      for (let y = 3; y <= maxH; y++) {
        const x = gx + dx;
        const z = gz + dz;
        if (!inBounds(x, y, z)) continue;

        const isOuterSkin = r >= 3.1 && y <= 6;
        const isTopCutFace = y >= maxH - 1 && r < 3.2;
        if (isOuterSkin) {
          const ribLine = (Math.atan2(dz, dx) * 6) % 2 > 0;
          g.set(x, y, z, ribLine ? pal.garlicSkin : pal.garlicSkinDark, 'matte_organic');
        } else if (isTopCutFace) {
          // Caramelized golden roasted clove cells in a radial rosette
          const angle = Math.atan2(dz, dx);
          const cloveCell = Math.sin(angle * 6) > -0.25 && r > 0.8;
          g.set(x, y, z, cloveCell ? pal.garlicClove : pal.garlicRoastDark, 'matte_organic');
        } else {
          g.set(x, y, z, pal.garlicSkin, 'matte_organic');
        }
      }
    }
  }

  // Swirled dollop of creamy roasted garlic puree beside the bulb
  const px = CX + 18;
  const pz = CZ - 1;
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      const r = Math.hypot(dx, dz);
      if (r > 3.1) continue;
      const h = Math.round(3 + (3.2 - r) * 1.15);
      for (let y = 3; y <= h; y++) {
        const x = px + dx;
        const z = pz + dz;
        if (!inBounds(x, y, z)) continue;
        const col = y === h ? pal.garlicPureeLight : pal.garlicPuree;
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Two loose caramelized roasted garlic cloves near the front of the puree
  const cloves = [
    [CX + 14, CZ - 10],
    [CX + 22, CZ - 2],
  ];
  for (const [cx0, cz0] of cloves) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > 1) continue;
        g.set(cx0 + dx, 3, cz0 + dz, pal.garlicClove, 'matte_organic');
        if (dx === 0 && dz === 0) {
          g.set(cx0, 4, cz0, pal.garlicRoastDark, 'matte_organic');
        }
      }
    }
  }
}

/**
 * 6. Builds a compact glazed stoneware black-pepper and mineral-salt dipping dish
 * on the right-front corner of the wooden trivet.
 */
function buildBlackPepperDish(g, pal) {
  const dx0 = CX + 19;
  const dz0 = CZ + 8;

  for (let y = 3; y <= 8; y++) {
    const outerR = y === 3 ? 4.2 : (y <= 6 ? 5.0 : 5.4);
    const innerR = y <= 4 ? 0 : 3.7;
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        const x = dx0 + dx;
        const z = dz0 + dz;
        if (!inBounds(x, y, z)) continue;

        if (r >= innerR) {
          let col = pal.dishBody;
          if (y === 8) col = pal.dishRim;
          else if (y === 3) col = pal.dishDark;
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y <= 6) {
          // Cracked black pepper mound with coarse mineral salt flecks
          const hash = ((x * 23 + y * 17 + z * 37) >>> 0) % 9;
          if (y === 6 && r > 2.8) continue;
          const col = hash === 0
            ? pal.saltFlake
            : (hash <= 4 ? pal.pepperDark : pal.pepperMid);
          g.set(x, y, z, col, 'matte_organic');
        }
      }
    }
  }
  // Small peak of cracked black pepper in center
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      if (Math.abs(dx) + Math.abs(dz) > 1) continue;
      g.set(dx0 + dx, 7, dz0 + dz, (dx + dz) === 0 ? pal.pepperMid : pal.pepperDark, 'matte_organic');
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
  g.set = (x, y, z, color, ...rest) => rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, ...rest);

  const pal = {
    // Hardwood insulating trivet
    woodBase: paint('timber', 0x6f472c),
    woodMid: paint('timber', 0x5c3921),
    woodDark: paint('timber', 0x3e2415),
    woodGrain: paint('timber', 0x825537),
    woodRim: paint('timber', 0x4b2e1b),
    woodScorch: paint('timber', 0x2b180e),
    // Forged cast-iron skillet & Copperanvil copper rivets
    ironDark: paint('metal', 0x1d1f24),
    ironBody: paint('metal', 0x2a2d33),
    ironSeasoned: paint('metal', 0x33363c),
    ironRim: paint('metal', 0x3f434a),
    ironHighlight: paint('metal', 0x535862),
    copperRivet: paint('metal', 0xb66838),
    copperBright: paint('metal', 0xd6854d),
    // Geothermal charcoal embers (emissive_glow)
    emberHot: paint('glaze', 0xff6e24),
    emberDeep: paint('glaze', 0xd93814),
    charcoalAsh: paint('ashlar', 0x383432),
    // Charcoal-grilled rockboar ribs & glaze
    ribCrust: paint('timber', 0x682a16),
    ribCrustLight: paint('timber', 0x843b1e),
    ribBarkDark: paint('timber', 0x461b0e),
    ribChar: paint('timber', 0x24110b),
    meatInner: paint('plaster', 0xa64638),
    meatInnerDark: paint('plaster', 0x853228),
    meatFat: paint('plaster', 0xdcc5a8),
    boneIvory: paint('ashlar', 0xe4d8c3),
    boneShade: paint('ashlar', 0xc4b399),
    boneCharTip: paint('timber', 0x523929),
    glazeCoat: paint('glaze', 0x8f3e19),
    glazeBright: paint('glaze', 0xb65c24),
    glazePool: paint('glaze', 0x59220e),
    saltFlake: paint('ashlar', 0xece6d8),
    // Fresh rosemary sprigs
    herbStem: paint('timber', 0x5d472c),
    herbLeaf: paint('silk', 0x3f6d35),
    herbLeafBright: paint('silk', 0x5a8c46),
    herbLeafDark: paint('silk', 0x2b4e24),
    // Roasted garlic bulb & puree
    garlicSkin: paint('plaster', 0xdac7a7),
    garlicSkinDark: paint('plaster', 0xb89f7c),
    garlicClove: paint('plaster', 0xc98a42),
    garlicRoastDark: paint('timber', 0x8b4f1d),
    garlicPuree: paint('plaster', 0xe6cf9a),
    garlicPureeLight: paint('plaster', 0xf2dfb2),
    // Glazed stoneware black-pepper dish
    dishBody: paint('glaze', 0x3f3c42),
    dishDark: paint('glaze', 0x2c2a30),
    dishRim: paint('glaze', 0x7b563c),
    pepperDark: paint('ashlar', 0x24201e),
    pepperMid: paint('ashlar', 0x453d37),
  };

  // 1. Chamfered hardwood insulating trivet board grounded strictly at gy = 0..2
  buildWoodenTrivet(g, pal);

  // 2. Forged blackened cast-iron square skillet with embers & copper-riveted handles
  buildCastIronSkillet(g, pal);

  // 3. Whole arched rack of 5 charcoal-grilled rockboar ribs with bone tips & glaze
  buildRockboarRibRack(g, pal);

  // 4. Fresh rosemary sprigs draped across the ribs and skillet edge
  buildRosemarySprigs(g, pal);

  // 5. Halved roasted garlic bulb, cloves, and roasted garlic puree mound
  buildRoastedGarlicGarnish(g, pal);

  // 6. Glazed stoneware black-pepper dipping dish
  buildBlackPepperDish(g, pal);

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
  min: Object.freeze({ x: -0.170, y: 0, z: -0.125 }),
  max: Object.freeze({ x: 0.170, y: 0.130, z: 0.125 }),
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
    tag: 'prop_tableware',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '黑铁方盘炭烤岩猪肋排配蒜泥',
  nameEn: 'Cast-Iron Skillet Charcoal Rockboar Ribs with Roasted Garlic',
  lore: '铜砧炉堡矿工收工必点的黑铁双耳方盘硬菜，以黄金乡矿盐与黑麦啤腌渍整扇厚切岩猪肋排，地热炭火猛烤至焦香流油，佐烤蒜泥球。',
  category: 'dish_tableware',
  domain: 'cultures',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'ribs', 'skillet', 'charcoal', 'copperanvil']),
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
    declaredVertices: 26000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_organic', 'metallic_forged', 'glazed_ceramic', 'emissive_glow']),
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
