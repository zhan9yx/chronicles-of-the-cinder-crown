/**
 * @file src/content/packs/subterranean/underdark_crystalline_bridges_and_lifts/sub_cinder_obsidian_chain_drawbridge.js
 * Cinder Obsidian Chain Drawbridge (`volcanic_ashfall` / `cinder_charred_thicket`, `cinder_abyss`).
 *
 * Sculpted at VS = 0.05m (exact 8.60m W x 5.00m H x 4.20m D):
 * - Twin fortified volcanic basalt & obsidian counterweight gate-piers (-X side) joined
 *   by a brutalist stepped arch lintel clear above the 2.00m x 2.50m unobstructed corridor
 * - Projecting forged-iron counterweight trunnion beams suspending iron-banded basalt
 *   counterweight blocks behind the gatehouse piers
 * - Heavy diagonal dark-iron lifting chains with sculpted link collars running from upper
 *   gate-pier chain-ports straight down to brass-bolted shackle lugs on the far bridge leaf
 * - Matching fortified volcanic landing bastion piers (+X side) with stepped approach ramps
 * - Walkable riveted iron-and-basalt bridge deck (`>= 2.00m` clear corridor, z in [cz-20..cz+19])
 *   with ember-rune curb trim and blazing ember-rune brazier crowns (`emissive_rune`, zero magma fluid!)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawEmberBrazier,
  drawLine6,
  finishCrossingHandle,
} from './bridge_helpers.js';

export const entryId = 'sub_cinder_obsidian_chain_drawbridge';
export { VOXEL_SIZE_METERS };
export const SUB_BIOME = 'volcanic_ashfall';
export const BIOME_ID = 'cinder_charred_thicket';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY = 'cinder_abyss';
export const POLITY_ID = 'commonwealth_copperanvil';
export const RARITY_TIER = 4;
export const TRAVERSAL_ROLE = 'fortified_chain_drawbridge';
export const CLEAR_CORRIDOR_WIDTH_M = 2.0;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'forged_metal',
  'iron',
  'brass',
  'soil',
  'emissive_rune',
]);

// Exact LOD1-aligned bounds:
// X: [4..175] -> 172 vox = 8.60m, Y: [0..99] -> 100 vox = 5.00m, Z: [4..87] -> 84 vox = 4.20m
const DIM_X = 180;
const DIM_Y = 104;
const DIM_Z = 92;
const CX = 90;
const CZ = 46;
const X_MIN = 4;
const X_MAX = 175;
const Z_MIN = 4;
const Z_MAX = 87;
const Y_MAX = 99;

const DECK_TOP_Y = 14; // walkable surface top = (14 + 1) * 0.05 = 0.75m
const CORRIDOR_Z0 = CZ - 20; // 26 (exact 40-vox = 2.00m clear corridor: z in [26..65])
const CORRIDOR_Z1 = CZ + 19; // 65
const GATE_X = CX - 48; // 42 (towering counterweight gatehouse piers)
const BAST_X = CX + 56; // 146 (far landing bastion piers)

function deckY(x) {
  if (x >= GATE_X - 10 && x <= BAST_X + 6) return DECK_TOP_Y;
  if (x < GATE_X - 10) {
    const t = clamp((x - X_MIN) / Math.max(1, (GATE_X - 10) - X_MIN), 0, 1);
    return Math.max(1, Math.round(1 + t * (DECK_TOP_Y - 1)));
  }
  const t = clamp((X_MAX - x) / Math.max(1, X_MAX - (BAST_X + 6)), 0, 1);
  return Math.max(1, Math.round(1 + t * (DECK_TOP_Y - 1)));
}

/**
 * Draw a heavy sculpted dark-iron chain with protruding link collars for crisp silhouette.
 */
function drawHeavyChain(g, x0, y0, z0, x1, y1, z1, ironFn, steelFn, brassFn) {
  drawLine6(g, x0, y0, z0, x1, y1, z1, ironFn, 'iron', 1.25);
  const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
  const links = Math.max(5, Math.round(dist / 6.5));
  for (let i = 1; i < links; i += 1) {
    const t = i / links;
    const lx = Math.round(x0 + (x1 - x0) * t);
    const ly = Math.round(y0 + (y1 - y0) * t);
    const lz = Math.round(z0 + (z1 - z0) * t);
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, steelFn, 'forged_metal');
    if (i % 2 === 0) {
      g.set(lx, ly + 2, lz, brassFn(lx, ly + 2, lz), 'brass');
    }
  }
}

function drawGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Volcanic Cinder Abyss palette: charred columnar basalt, obsidian ashlar, dark forged iron, aged bronze, ember runes
  const basaltXY = paint('ashlar', 0x2f2c34, { plane: 'xy', courseH: 6, blockW: 11, mortar: true, variance: 0.13 });
  const basaltZY = paint('ashlar', 0x26242b, { plane: 'zy', courseH: 6, blockW: 11, mortar: true, variance: 0.13 });
  const basaltDeck = paint('ashlar', 0x3b3840, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.11 });
  const slagTile = paint('tile', 0x42302d, { plane: 'xy', courseH: 5, blockW: 7, mortar: true, variance: 0.11 });
  const charredTimber = paint('timber', 0x4a3228, { plane: 'xy', plankW: 4, variance: 0.12 });
  const darkIron = paint('metal', 0x262930, { variance: 0.09 });
  const forgedSteel = paint('metal', 0x6a7280, { variance: 0.10 });
  const cinderBrass = paint('metal', 0xb27a3a, { variance: 0.11 });
  const ashSoil = paint('plaster', 0x2e2624, { plane: 'xz', variance: 0.14 });
  const emberGlow = (x, y) => lerpColorHex(0xc83e10, 0xf0b230, clamp((y % 20) / 20, 0, 1));

  // ---------------------------------------------------------------------------
  // 1. Volcanic Basalt Approach Abutments & Stepped Ramps (exact 8.60m x 4.20m)
  // ---------------------------------------------------------------------------
  for (let x = X_MIN; x <= GATE_X + 10; x += 1) {
    const topH = deckY(x);
    const maxZHalf = x < X_MIN + 14 ? 26 + Math.round(((x - X_MIN) / 14) * 14) : 41.5;
    for (let z = Z_MIN; z <= Z_MAX; z += 1) {
      const dz = Math.abs(z - (CZ - 0.5));
      if (dz > maxZHalf) continue;
      const inLane = z >= CORRIDOR_Z0 && z <= CORRIDOR_Z1;
      for (let y = 0; y <= topH; y += 1) {
        if (y === topH && inLane) {
          g.set(x, y, z, basaltDeck(x, y, z), 'ashlar');
        } else if (y === 0) {
          g.set(x, y, z, ashSoil(x, y, z), 'soil');
        } else {
          g.set(x, y, z, basaltXY(x, y, z), 'stone');
        }
      }
    }
  }
  for (let x = BAST_X - 8; x <= X_MAX; x += 1) {
    const topH = deckY(x);
    const maxZHalf = x > X_MAX - 14 ? 26 + Math.round(((X_MAX - x) / 14) * 14) : 39.5;
    for (let z = Z_MIN; z <= Z_MAX; z += 1) {
      const dz = Math.abs(z - (CZ - 0.5));
      if (dz > maxZHalf) continue;
      const inLane = z >= CORRIDOR_Z0 && z <= CORRIDOR_Z1;
      for (let y = 0; y <= topH; y += 1) {
        if (y === topH && inLane) {
          g.set(x, y, z, basaltDeck(x, y, z), 'ashlar');
        } else if (y === 0) {
          g.set(x, y, z, ashSoil(x, y, z), 'soil');
        } else {
          g.set(x, y, z, basaltXY(x, y, z), 'stone');
        }
      }
    }
  }

  // 2-vox grounded extreme X & Z boundary pads for exact 0.00% LOD1 parity
  g.box(X_MIN, 0, CORRIDOR_Z0, X_MIN + 1, 1, CORRIDOR_Z1, basaltDeck, 'ashlar');
  g.box(X_MAX - 1, 0, CORRIDOR_Z0, X_MAX, 1, CORRIDOR_Z1, basaltDeck, 'ashlar');
  g.box(GATE_X - 10, 0, Z_MIN, GATE_X + 10, 1, Z_MIN + 1, basaltXY, 'stone');
  g.box(GATE_X - 10, 0, Z_MAX - 1, GATE_X + 10, 1, Z_MAX, basaltXY, 'stone');

  // ---------------------------------------------------------------------------
  // 2. Twin Fortified Volcanic Basalt Counterweight Gate-Piers (-X, exact 2.00m wide portal)
  // ---------------------------------------------------------------------------
  for (const sz of [-1, 1]) {
    // Pier inner face sits strictly at CORRIDOR_Z0 - 1 (25) and CORRIDOR_Z1 + 1 (66)
    const pZ0 = sz < 0 ? Z_MIN + 3 : CORRIDOR_Z1 + 1;
    const pZ1 = sz < 0 ? CORRIDOR_Z0 - 1 : Z_MAX - 3;
    const midZ = Math.round((pZ0 + pZ1) * 0.5);

    for (let y = 0; y <= 82; y += 1) {
      // Heavy battered dwarven-brutalist fortress taper
      const batter = Math.floor(y / 18);
      const x0 = GATE_X - 11 + batter;
      const x1 = GATE_X + 11 - batter;
      const z0 = sz < 0 ? pZ0 + batter : pZ0;
      const z1 = sz < 0 ? pZ1 : pZ1 - batter;
      const isIronBand = y === 18 || y === 42 || y === 66 || y === 78;
      const isBrassBand = y === 43 || y === 79;

      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const isCorner = (x <= x0 + 1 || x >= x1 - 1) && (z <= z0 + 1 || z >= z1 - 1);
          if (isBrassBand) {
            g.set(x, y, z, cinderBrass(x, y, z), 'brass');
          } else if (isIronBand || isCorner) {
            g.set(x, y, z, darkIron(x, y, z), 'iron');
          } else if (y >= 72 && (z === z0 || z === z1)) {
            g.set(x, y, z, slagTile(x, y, z), 'tile');
          } else {
            g.set(x, y, z, (x === x0 || x === x1) ? basaltZY(x, y, z) : basaltXY(x, y, z), 'stone');
          }
        }
      }
    }

    // Sloped outer entry kerb wings leading up to gate piers
    const wingZ = sz < 0 ? CORRIDOR_Z0 - 2 : CORRIDOR_Z1 + 2;
    for (let x = X_MIN + 4; x <= GATE_X - 11; x += 1) {
      const ry = deckY(x);
      g.box(x, ry, wingZ - 1, x, ry + 7, wingZ + 1, basaltXY, 'stone');
      g.box(x, ry + 8, wingZ - 1, x, ry + 9, wingZ + 1, darkIron, 'iron');
    }

    // Vertical blazing ember-rune slits carved into front (+X) and outer (Z) pier faces
    const outerZ = sz < 0 ? pZ0 + 1 : pZ1 - 1;
    for (let y = 26; y <= 60; y += 1) {
      g.box(GATE_X - 1, y, outerZ, GATE_X + 1, y, outerZ, emberGlow, 'emissive_rune');
      g.box(GATE_X + 10, y, midZ - 1, GATE_X + 10, y, midZ + 1, emberGlow, 'emissive_rune');
    }

    // Heavy iron gate-pier bastion buttress grounding out to Z_MIN / Z_MAX
    g.box(GATE_X - 6, 0, sz < 0 ? Z_MIN : Z_MAX - 4, GATE_X + 6, 22, sz < 0 ? Z_MIN + 4 : Z_MAX, basaltXY, 'stone');
    g.box(GATE_X - 5, 21, sz < 0 ? Z_MIN : Z_MAX - 4, GATE_X + 5, 23, sz < 0 ? Z_MIN + 4 : Z_MAX, darkIron, 'iron');

    // Heavy projecting iron-and-timber counterweight balance beam + hanging basalt counterweight block
    g.box(GATE_X - 28, 72, midZ - 2, GATE_X + 12, 76, midZ + 2, charredTimber, 'timber');
    g.box(GATE_X - 28, 71, midZ - 3, GATE_X + 12, 72, midZ + 3, darkIron, 'iron');
    g.box(GATE_X - 28, 76, midZ - 3, GATE_X + 12, 77, midZ + 3, darkIron, 'iron');
    g.box(GATE_X - 26, 73, midZ - 3, GATE_X - 23, 75, midZ + 3, cinderBrass, 'brass');
    // Rear hanging iron-banded counterweight stone suspended strictly outside [CORRIDOR_Z0..CORRIDOR_Z1]
    const cwX = GATE_X - 25;
    drawLine6(g, cwX, 72, midZ, cwX, 46, midZ, forgedSteel, 'forged_metal', 1.25);
    g.box(cwX - 5, 32, midZ - 5, cwX + 5, 47, midZ + 5, basaltXY, 'stone');
    g.box(cwX - 6, 33, midZ - 6, cwX + 6, 35, midZ + 6, darkIron, 'iron');
    g.box(cwX - 6, 44, midZ - 6, cwX + 6, 46, midZ + 6, darkIron, 'iron');
    g.box(cwX - 1, 37, midZ + sz * 5, cwX + 1, 42, midZ + sz * 5, cinderBrass, 'brass');

    // Monumental blazing ember-rune brazier crown atop BOTH counterweight gate-piers (exact Y_MAX=99 = 5.00m!)
    drawEmberBrazier(g, GATE_X, 82, midZ, 5, 10, darkIron, cinderBrass, Y_MAX);

    // -------------------------------------------------------------------------
    // 3. Heavy Diagonal Dark-Iron Lifting Chains Spanning Gatehouse to Far Leaf
    // -------------------------------------------------------------------------
    const chainZ = sz < 0 ? CORRIDOR_Z0 - 4 : CORRIDOR_Z1 + 4;
    const lugX = BAST_X - 12;
    // Forged chain exit collar on gate-pier front face
    g.box(GATE_X + 9, 68, chainZ - 2, GATE_X + 13, 74, chainZ + 2, darkIron, 'iron');
    g.box(GATE_X + 12, 69, chainZ - 1, GATE_X + 13, 73, chainZ + 1, cinderBrass, 'brass');
    // Heavy brass-bolted forged shackle lug anchored solidly onto outer deck girder
    g.box(lugX - 3, DECK_TOP_Y - 4, chainZ - 2, lugX + 3, DECK_TOP_Y + 6, chainZ + 2, darkIron, 'iron');
    g.box(lugX - 2, DECK_TOP_Y + 5, chainZ - 2, lugX + 2, DECK_TOP_Y + 8, chainZ + 2, cinderBrass, 'brass');
    // Diagonal dark-iron lifting chain sweeping dramatically across chasm
    drawHeavyChain(g, GATE_X + 11, 71, chainZ, lugX, DECK_TOP_Y + 7, chainZ, darkIron, forgedSteel, cinderBrass);
    // Secondary upper tie-chain anchoring outer pier cheek to mid-leaf deck
    drawHeavyChain(g, GATE_X + 10, 56, chainZ, CX + 10, DECK_TOP_Y + 6, chainZ, darkIron, forgedSteel, cinderBrass);
  }

  // Brutalist overhead volcanic arch lintel joining twin gate-piers (clear >= y=66 -> 2.55m headroom!)
  g.box(GATE_X - 9, 66, CORRIDOR_Z0 - 2, GATE_X + 9, 80, CORRIDOR_Z1 + 2, basaltXY, 'stone');
  g.box(GATE_X - 10, 66, CORRIDOR_Z0 - 2, GATE_X + 10, 68, CORRIDOR_Z1 + 2, darkIron, 'iron');
  g.box(GATE_X - 10, 79, CORRIDOR_Z0 - 2, GATE_X + 10, 82, CORRIDOR_Z1 + 2, slagTile, 'tile');
  // Recessed dark volcanic slate walkway deck atop gate lintel + crisp front/rear crenellated merlons!
  g.box(GATE_X - 7, 81, CORRIDOR_Z0, GATE_X + 7, 82, CORRIDOR_Z1, basaltDeck, 'ashlar');
  for (let z = CORRIDOR_Z0 - 1; z <= CORRIDOR_Z1 + 1; z += 8) {
    for (const dxEdge of [-8, 8]) {
      g.box(GATE_X + dxEdge - 2, 82, z - 2, GATE_X + dxEdge + 2, 87, z + 2, basaltXY, 'stone');
      g.box(GATE_X + dxEdge - 2, 87, z - 2, GATE_X + dxEdge + 2, 88, z + 2, darkIron, 'iron');
      g.set(GATE_X + dxEdge, 88, z, cinderBrass(GATE_X + dxEdge, 88, z), 'brass');
    }
  }
  // Glowing ember crest medallion centered on front (+X) & rear (-X) gatehouse faces
  for (const dir of [-1, 1]) {
    const mx = GATE_X + dir * 10;
    g.box(mx, 70, CZ - 5, mx + dir, 78, CZ + 4, darkIron, 'iron');
    g.box(mx + dir, 71, CZ - 3, mx + dir, 77, CZ + 2, cinderBrass, 'brass');
    g.box(mx + dir, 72, CZ - 2, mx + dir, 76, CZ + 1, emberGlow, 'emissive_rune');
  }
  // Raised iron portcullis spikes tucked cleanly above clear doorway lintel
  for (let z = CORRIDOR_Z0 + 2; z <= CORRIDOR_Z1 - 2; z += 5) {
    g.box(GATE_X + 5, 65, z, GATE_X + 6, 70, z + 1, forgedSteel, 'forged_metal');
  }

  // ---------------------------------------------------------------------------
  // 4. Fortified Landing Bastion Piers (+X) & Sentinel Ember Braziers
  // ---------------------------------------------------------------------------
  for (const sz of [-1, 1]) {
    const pz = sz < 0 ? CORRIDOR_Z0 - 7 : CORRIDOR_Z1 + 7;
    g.box(BAST_X - 6, 0, clamp(pz - 5, Z_MIN, Z_MAX), BAST_X + 6, 36, clamp(pz + 5, Z_MIN, Z_MAX), basaltXY, 'stone');
    g.box(BAST_X - 7, 14, clamp(pz - 6, Z_MIN, Z_MAX), BAST_X + 7, 17, clamp(pz + 6, Z_MIN, Z_MAX), darkIron, 'iron');
    g.box(BAST_X - 7, 34, clamp(pz - 6, Z_MIN, Z_MAX), BAST_X + 7, 36, clamp(pz + 6, Z_MIN, Z_MAX), cinderBrass, 'brass');
    // Glowing ember-rune vertical slits on bastion outer faces
    const outZ = clamp(pz + sz * 5, Z_MIN, Z_MAX);
    for (let y = 19; y <= 31; y += 1) {
      g.box(BAST_X - 1, y, outZ, BAST_X + 1, y, outZ, emberGlow, 'emissive_rune');
    }
    // Outer wing parapet ramp
    const wingZ = sz < 0 ? CORRIDOR_Z0 - 2 : CORRIDOR_Z1 + 2;
    for (let x = BAST_X + 6; x <= X_MAX - 4; x += 1) {
      const ry = deckY(x);
      g.box(x, ry, wingZ - 1, x, ry + 7, wingZ + 1, basaltXY, 'stone');
      g.box(x, ry + 8, wingZ - 1, x, ry + 9, wingZ + 1, darkIron, 'iron');
    }
    // Sentinel ember brazier crowning each landing bastion pier
    drawEmberBrazier(g, BAST_X, 37, pz, 4, 8, darkIron, cinderBrass, Y_MAX);
  }

  // ---------------------------------------------------------------------------
  // 5. Walkable Riveted Iron-and-Basalt Drawbridge Leaf Deck & Under-Deck Truss
  // ---------------------------------------------------------------------------
  for (let x = GATE_X + 8; x <= BAST_X - 6; x += 1) {
    const isCrossPlate = ((x - GATE_X) % 8) === 0;
    const isRivetRow = ((x - GATE_X) % 4) === 0;

    for (let z = CORRIDOR_Z0 - 3; z <= CORRIDOR_Z1 + 3; z += 1) {
      const inLane = z >= CORRIDOR_Z0 && z <= CORRIDOR_Z1;
      // Heavy riveted iron structural backing frame & timber deck sleepers underneath
      g.set(x, DECK_TOP_Y - 3, z, darkIron(x, DECK_TOP_Y - 3, z), 'iron');
      g.set(x, DECK_TOP_Y - 2, z, isCrossPlate ? forgedSteel(x, DECK_TOP_Y - 2, z) : charredTimber(x, DECK_TOP_Y - 2, z), isCrossPlate ? 'forged_metal' : 'timber');
      g.set(x, DECK_TOP_Y - 1, z, basaltXY(x, DECK_TOP_Y - 1, z), 'stone');

      if (inLane) {
        const isEdgeIron = z === CORRIDOR_Z0 || z === CORRIDOR_Z1;
        if (isEdgeIron) {
          g.set(x, DECK_TOP_Y, z, isRivetRow ? cinderBrass(x, DECK_TOP_Y, z) : darkIron(x, DECK_TOP_Y, z), isRivetRow ? 'brass' : 'iron');
        } else if (isCrossPlate) {
          g.set(x, DECK_TOP_Y, z, forgedSteel(x, DECK_TOP_Y, z), 'forged_metal');
        } else {
          g.set(x, DECK_TOP_Y, z, basaltDeck(x, DECK_TOP_Y, z), 'ashlar');
        }
      } else {
        // Curb ledge outside 2.00m corridor with recessed glowing ember-rune seam
        const isEmberSeam = (z === CORRIDOR_Z0 - 1 || z === CORRIDOR_Z1 + 1) && ((x % 3) !== 0);
        g.set(x, DECK_TOP_Y, z, isEmberSeam ? emberGlow(x, DECK_TOP_Y) : darkIron(x, DECK_TOP_Y, z), isEmberSeam ? 'emissive_rune' : 'iron');
      }
    }

    // Outer heavy iron side girder beams + brass rivet studs + low crenellated kerb-guards
    for (const sz of [-1, 1]) {
      const fz = sz < 0 ? CORRIDOR_Z0 - 3 : CORRIDOR_Z1 + 3;
      g.box(x, DECK_TOP_Y - 5, fz - 1, x, DECK_TOP_Y + 4, fz + 1, darkIron, 'iron');
      if (isRivetRow) {
        g.box(x, DECK_TOP_Y - 2, fz + sz, x, DECK_TOP_Y, fz + sz, cinderBrass, 'brass');
      }
      if (((x - GATE_X) % 10) < 6) {
        g.box(x, DECK_TOP_Y + 5, fz - 1, x, DECK_TOP_Y + 8, fz + 1, basaltXY, 'stone');
      }
    }

    // Under-deck muscular haunch braces near both abutments keeping chasm daylight open beneath midspan
    const distGate = x - (GATE_X + 8);
    const distBast = (BAST_X - 6) - x;
    const minEndDist = Math.min(distGate, distBast);
    if (minEndDist <= 22) {
      const archY = Math.round(2 + (minEndDist / 22) * 8);
      for (const sz of [-1, 1]) {
        const az = sz < 0 ? CORRIDOR_Z0 - 2 : CORRIDOR_Z1 + 2;
        g.box(x, archY, az - 1, x, archY + 2, az + 1, darkIron, 'iron');
      }
    }
    if (isCrossPlate) {
      g.box(x - 1, DECK_TOP_Y - 6, CORRIDOR_Z0 - 3, x + 1, DECK_TOP_Y - 4, CORRIDOR_Z1 + 3, darkIron, 'iron');
    }
  }

  return g;
}

export const CLEAR_CORRIDOR_VOXELS = Object.freeze({
  x0: X_MIN + 2,
  x1: X_MAX - 2,
  y0: DECK_TOP_Y + 1,
  y1: 64, // 50 vox = 2.50m clear headroom through counterweight gate-arch
  z0: CORRIDOR_Z0,
  z1: CORRIDOR_Z1,
});

export function buildSurfaceSpans() {
  const spans = [];
  const segEdges = [-4.3, -2.8, -1.4, 0.0, 1.4, 2.8, 4.3];
  for (let i = 0; i < segEdges.length - 1; i += 1) {
    const x0 = segEdges[i];
    const x1 = segEdges[i + 1];
    const midVoxX = CX + ((x0 + x1) * 0.5) / VOXEL_SIZE_METERS;
    const topY = +(deckY(midVoxX) * VOXEL_SIZE_METERS + VOXEL_SIZE_METERS).toFixed(4);
    spans.push(Object.freeze({
      id: `span_${entryId}_${i}`,
      minX: x0,
      maxX: x1,
      minZ: -1.0,
      maxZ: 1.0,
      topY,
      bottomY: +(Math.max(0, topY - 0.35)).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: (midVoxX > GATE_X + 8 && midVoxX < BAST_X - 6) ? 'forged_metal' : 'ashlar',
    }));
  }
  return Object.freeze(spans);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export const BUILDING_META = Object.freeze({
  stories: 2,
  doorClearWidthM: CLEAR_CORRIDOR_WIDTH_M,
  doorClearHeightM: 2.5,
  floors: SURFACE_SPANS,
  walkableSpans: SURFACE_SPANS,
  zeroFloatingVoxelsVerified: true,
  forbidStaticWater: true,
});

export function buildVisual(ctx = {}) {
  const g = drawGrid();
  return finishCrossingHandle(entryId, g, ctx, {
    subBiome: SUB_BIOME,
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polity: POLITY,
    polityId: POLITY_ID,
    rarityTier: RARITY_TIER,
    traversalRole: TRAVERSAL_ROLE,
    surfaceSpans: SURFACE_SPANS,
    buildingMeta: BUILDING_META,
    aoStrength: 1.05,
    heightGroundShade: 0.14,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '烬渊黑曜铁链吊闸桥',
  nameEn: 'Cinder Obsidian Chain Drawbridge',
  subBiome: SUB_BIOME,
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polity: POLITY,
  polityId: POLITY_ID,
  rarityTier: RARITY_TIER,
  traversalRole: TRAVERSAL_ROLE,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildingMeta: BUILDING_META,
  clearCorridorVoxels: CLEAR_CORRIDOR_VOXELS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
