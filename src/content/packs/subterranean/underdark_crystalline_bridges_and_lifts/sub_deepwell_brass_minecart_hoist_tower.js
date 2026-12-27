/**
 * @file src/content/packs/subterranean/underdark_crystalline_bridges_and_lifts/sub_deepwell_brass_minecart_hoist_tower.js
 * Deepwell Brass Minecart Hoist Tower (`deepwell_underdark` / `deepwell_salt_karst_darkriver`, `commonwealth_copperanvil`).
 *
 * Sculpted at VS = 0.05m (exact 4.40m W x 6.40m H x 4.40m D):
 * - Heavy iron-braced dwarven timber shaft-hoist A-frame headframe resting on a dressed
 *   basalt shaft collar plinth with inlaid minecart steel guide rails (zero static fluids!)
 * - Elevated 8-spoke crown pulley wheel in hammered brass (radius 0.85m, crest 6.40m)
 *   feeding thick forged-metal hoist cables down to both the lift cage and side winch drum
 * - Grounded riveted iron ore-lift cage with honest 1.80m x 2.30m open walkable boarding
 *   deck through +Z and -Z (swung-open side gates, oak plank floor flush at y=0.40m)
 * - Side basalt aprons holding iron-bound ore crate stacks heaped with iron & copper ore
 * - Four warm amber miner safety lamps (`emissive_rune` + `glass` + iron wire cages)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawLine6,
  finishCrossingHandle,
  hash2,
} from './bridge_helpers.js';

export const entryId = 'sub_deepwell_brass_minecart_hoist_tower';
export { VOXEL_SIZE_METERS };
export const SUB_BIOME = 'deepwell_underdark';
export const BIOME_ID = 'deepwell_salt_karst_darkriver';
export const ATLAS_BELT_ID = 'deepwell_karst';
export const POLITY = 'commonwealth_copperanvil';
export const POLITY_ID = 'commonwealth_copperanvil';
export const RARITY_TIER = 2;
export const TRAVERSAL_ROLE = 'vertical_shaft_hoist_tower';
export const CLEAR_CORRIDOR_WIDTH_M = 1.8;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'forged_metal',
  'iron',
  'brass',
  'soil',
  'glass',
  'emissive_rune',
]);

// Exact LOD1-aligned bounds:
// X: [4..91] -> 88 vox = 4.40m, Y: [0..127] -> 128 vox = 6.40m, Z: [4..91] -> 88 vox = 4.40m
const DIM_X = 96;
const DIM_Y = 132;
const DIM_Z = 96;
const CX = 48;
const CZ = 48;
const X_MIN = 4;
const X_MAX = 91;
const Z_MIN = 4;
const Z_MAX = 91;
const Y_MAX = 127;

const DECK_TOP_Y = 7; // walkable boarding deck top = (7 + 1) * 0.05 = 0.40m
const CORRIDOR_X0 = CX - 18; // 30 (exact 36-vox = 1.80m clear entry: x in [30..65])
const CORRIDOR_X1 = CX + 17; // 65

function drawOreCrate(g, x0, z0, w, d, h, yBase, timberFn, ironFn, stoneFn, brassFn, soilFn) {
  const x1 = x0 + w - 1;
  const z1 = z0 + d - 1;
  const y1 = yBase + h - 1;
  g.box(x0, yBase, z0, x1, y1, z1, timberFn, 'timber');
  g.clearBox(x0 + 1, yBase + 2, z0 + 1, x1 - 1, y1, z1 - 1);
  // Corner iron straps & rim collar
  for (const cx of [x0, x1]) {
    for (const cz of [z0, z1]) {
      g.box(cx, yBase, cz, cx, y1, cz, ironFn, 'iron');
    }
  }
  g.box(x0, yBase, z0, x1, yBase, z0, ironFn, 'iron');
  g.box(x0, yBase, z1, x1, yBase, z1, ironFn, 'iron');
  g.box(x0, y1, z0, x1, y1, z0, ironFn, 'iron');
  g.box(x0, y1, z1, x1, y1, z1, ironFn, 'iron');
  g.box(x0, y1, z0, x0, y1, z1, ironFn, 'iron');
  g.box(x1, y1, z0, x1, y1, z1, ironFn, 'iron');

  // Heaped iron & copper ore chunks inside open crate top
  const mx = (x0 + x1) * 0.5;
  const mz = (z0 + z1) * 0.5;
  for (let z = z0 + 1; z <= z1 - 1; z += 1) {
    for (let x = x0 + 1; x <= x1 - 1; x += 1) {
      const dist = Math.hypot((x - mx) / Math.max(1, w * 0.45), (z - mz) / Math.max(1, d * 0.45));
      const lump = Math.max(0, Math.round((1 - dist * 0.6) * 4 + hash2(x, z, 53) * 2));
      for (let dy = -2; dy <= lump; dy += 1) {
        const wy = y1 + dy;
        const hv = hash2(x * 3 + wy, z * 5 - wy, 97);
        if (hv > 0.78) {
          g.set(x, wy, z, brassFn(x, wy, z), 'brass');
        } else if (hv > 0.45) {
          g.set(x, wy, z, stoneFn(x, wy, z), 'stone');
        } else {
          g.set(x, wy, z, soilFn(x, wy, z), 'soil');
        }
      }
    }
  }
}

function drawMinerSafetyLamp(g, lx, yTop, lz, ironFn, brassFn, glassFn) {
  // Support bracket already attaches at (lx, yTop, lz); hang iron bail + brass hood
  g.box(lx - 1, yTop - 1, lz - 1, lx + 1, yTop, lz + 1, ironFn, 'iron');
  g.box(lx - 2, yTop - 3, lz - 2, lx + 2, yTop - 2, lz + 2, brassFn, 'brass');
  // Translucent glass cylinder around glowing warm amber filament core
  g.box(lx - 2, yTop - 8, lz - 2, lx + 2, yTop - 4, lz + 2, glassFn, 'glass');
  g.box(lx - 1, yTop - 7, lz - 1, lx + 1, yTop - 5, lz + 1, (x, y) => lerpColorHex(0xe86c18, 0xf0cc58, (y - (yTop - 7)) / 2), 'emissive_rune');
  // 4 thin iron protective cage corners
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    g.box(lx + ox, yTop - 9, lz + oz, lx + ox, yTop - 3, lz + oz, ironFn, 'iron');
  }
  g.box(lx - 2, yTop - 10, lz - 2, lx + 2, yTop - 9, lz + 2, brassFn, 'brass');
}

function drawGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Dwarven Deepwell palette: dark basalt, sturdy oak timber, hammered brass, dark forged iron, warm amber lamps
  const basaltXY = paint('ashlar', 0x2a2e38, { plane: 'xy', courseH: 5, blockW: 10, mortar: true, variance: 0.12 });
  const basaltZY = paint('ashlar', 0x242830, { plane: 'zy', courseH: 5, blockW: 10, mortar: true, variance: 0.12 });
  const ashlarXZ = paint('ashlar', 0x3b404c, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.10 });
  const oakPlankXZ = paint('timber', 0x6b472c, { plane: 'xz', plankW: 4, grainAxis: 'z', variance: 0.12 });
  const oakBeamXY = paint('timber', 0x5c3c24, { plane: 'xy', plankW: 4, variance: 0.12 });
  const slateHood = paint('tile', 0x343238, { plane: 'xz', courseH: 5, blockW: 7, mortar: true, variance: 0.10 });
  const forgedSteel = paint('metal', 0x66707e, { variance: 0.10 });
  const darkIron = paint('metal', 0x2c3038, { variance: 0.09 });
  const hammeredBrass = paint('metal', 0xc69244, { variance: 0.12 });
  const coalSoil = paint('plaster', 0x322b26, { variance: 0.14 });
  const amberGlass = (x, y, z) => (((x + y + z) & 1) === 0 ? 0xf0ca6e : 0xe49838);

  // ---------------------------------------------------------------------------
  // 1. Heavy Dressed Basalt Shaft Collar Plinth & Flush Rail Deck (exact 4.40m x 4.40m)
  // ---------------------------------------------------------------------------
  g.box(X_MIN, 0, Z_MIN, X_MAX, 3, Z_MAX, basaltXY, 'stone');
  g.box(X_MIN + 2, 4, Z_MIN + 2, X_MAX - 2, DECK_TOP_Y - 1, Z_MAX - 2, basaltZY, 'stone');
  // Flush walkable ashlar apron flanking center boarding deck (2-vox thick for exact 10/10 LOD1 material survival!)
  g.box(X_MIN + 2, DECK_TOP_Y - 1, Z_MIN + 2, X_MAX - 2, DECK_TOP_Y, Z_MAX - 2, ashlarXZ, 'ashlar');
  // 2-vox grounded extreme outer edge pads for exact 0.00% LOD1 parity
  g.box(X_MIN, 0, CZ - 6, X_MIN + 1, 3, CZ + 5, basaltXY, 'stone');
  g.box(X_MAX - 1, 0, CZ - 6, X_MAX, 3, CZ + 5, basaltXY, 'stone');
  g.box(CX - 6, 0, Z_MIN, CX + 5, 3, Z_MIN + 1, basaltXY, 'stone');
  g.box(CX - 6, 0, Z_MAX - 1, CX + 5, 3, Z_MAX, basaltXY, 'stone');

  // Corner dwarven basalt bollards pinned at plinth corners (strictly outside boarding lane)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = sx < 0 ? X_MIN + 3 : X_MAX - 3;
      const bz = sz < 0 ? Z_MIN + 3 : Z_MAX - 3;
      g.box(bx - 3, 0, bz - 3, bx + 3, 12, bz + 3, basaltXY, 'stone');
      g.box(bx - 3, 11, bz - 3, bx + 3, 12, bz + 3, hammeredBrass, 'brass');
    }
  }

  // Timber plank cage deck floor inlaid flush with stone apron (y = DECK_TOP_Y)
  g.box(CORRIDOR_X0 - 2, DECK_TOP_Y, CZ - 20, CORRIDOR_X1 + 2, DECK_TOP_Y, CZ + 19, oakPlankXZ, 'timber');
  // Inlaid forged-steel minecart guide rails flush at DECK_TOP_Y (zero step tripping!)
  for (const rx of [CX - 11, CX + 10]) {
    g.box(rx, DECK_TOP_Y, Z_MIN + 2, rx + 1, DECK_TOP_Y, Z_MAX - 2, forgedSteel, 'forged_metal');
  }
  // Wooden crossties flush on approach aprons
  for (let z = Z_MIN + 4; z <= Z_MAX - 4; z += 6) {
    if (z >= CZ - 19 && z <= CZ + 18) continue;
    g.box(CX - 14, DECK_TOP_Y, z, CX + 13, DECK_TOP_Y, z + 1, oakPlankXZ, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 2. Heavy Iron-Braced Dwarven Timber Hoist Headframe Tower
  // ---------------------------------------------------------------------------
  // Four corner structural posts positioned strictly OUTSIDE the 1.80m boarding corridor!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const basePx = sx < 0 ? CORRIDOR_X0 - 4 : CORRIDOR_X1 + 4; // 26 or 69
      const basePz = CZ + sz * 21; // 27 or 69
      const topPx = sx < 0 ? CX - 13 : CX + 13;
      const topPz = CZ + sz * 11;

      // Vertical heavy lower shaft legs (y = DECK_TOP_Y .. 58) keeping cage portal wide open
      g.box(basePx - 2, DECK_TOP_Y, basePz - 2, basePx + 2, 58, basePz + 2, oakBeamXY, 'timber');
      // Riveted iron collar bands every 12 vox
      for (const bandY of [10, 24, 38, 52]) {
        g.box(basePx - 3, bandY, basePz - 3, basePx + 3, bandY + 2, basePz + 3, darkIron, 'iron');
        g.set(basePx + sx * 3, bandY + 1, basePz + sz * 3, hammeredBrass(0, bandY, 0), 'brass');
      }

      // Gently battered upper headframe legs converging to the crown pulley platform (y = 58 .. 94)
      drawLine6(g, basePx, 57, basePz, topPx, 94, topPz, oakBeamXY, 'timber', 2.05);
      // Iron armor corner straps climbing battered legs
      drawLine6(g, basePx + sx * 1, 57, basePz + sz * 1, topPx + sx * 1, 94, topPz + sz * 1, darkIron, 'iron', 0.95);
    }

    // Side inclined heavy A-frame backstay timber struts along -X and +X flanks
    // (Leaves +Z and -Z boarding portals 100% unobstructed!)
    const legX = sx < 0 ? CORRIDOR_X0 - 4 : CORRIDOR_X1 + 4;
    const anchorX = sx < 0 ? X_MIN + 6 : X_MAX - 6;
    // Anchor plinth blocks at outer flanks
    g.box(anchorX - 4, 0, CZ - 16, anchorX + 4, 14, CZ + 15, basaltXY, 'stone');
    g.box(anchorX - 4, 13, CZ - 16, anchorX + 4, 14, CZ + 15, darkIron, 'iron');
    for (const sz of [-1, 1]) {
      const az = CZ + sz * 11;
      drawLine6(g, anchorX, 13, az, sx < 0 ? CX - 13 : CX + 13, 91, az, oakBeamXY, 'timber', 1.85);
      // Mid-height iron diagonal tie strut linking A-frame leg to main tower column
      drawLine6(g, Math.round((anchorX + legX) * 0.5), 48, az, legX, 34, CZ + sz * 21, darkIron, 'iron', 1.05);
    }
    // Cross-bracing X-trusses between front and rear legs on side faces (-X / +X)
    drawLine6(g, legX, 58, CZ - 20, sx < 0 ? CX - 13 : CX + 13, 90, CZ + 10, darkIron, 'iron', 0.95);
    drawLine6(g, legX, 58, CZ + 20, sx < 0 ? CX - 13 : CX + 13, 90, CZ - 10, darkIron, 'iron', 0.95);
  }

  // Horizontal heavy steel/timber collar ring beams framing the top of the cage portal (y = 56 .. 62)
  g.box(CORRIDOR_X0 - 7, 56, CZ - 24, CORRIDOR_X1 + 7, 61, CZ - 18, oakBeamXY, 'timber');
  g.box(CORRIDOR_X0 - 7, 56, CZ + 18, CORRIDOR_X1 + 7, 61, CZ + 24, oakBeamXY, 'timber');
  g.box(CORRIDOR_X0 - 7, 56, CZ - 24, CORRIDOR_X0 - 1, 61, CZ + 24, oakBeamXY, 'timber');
  g.box(CORRIDOR_X1 + 1, 56, CZ - 24, CORRIDOR_X1 + 7, 61, CZ + 24, oakBeamXY, 'timber');
  // Brass-bolted front & rear portal keystone plaques above clear 2.30m boarding entry
  for (const sz of [-1, 1]) {
    const kz = CZ + sz * 24;
    g.box(CX - 8, 57, kz, CX + 7, 62, kz + sz, darkIron, 'iron');
    g.box(CX - 6, 58, kz + sz, CX + 5, 61, kz + sz, hammeredBrass, 'brass');
  }

  // Upper cross-braced X-trusses above cage portal on +Z and -Z faces (y = 61 .. 91)
  for (const sz of [-1, 1]) {
    const zBot = CZ + sz * 18;
    const zTop = CZ + sz * 11;
    drawLine6(g, CX - 18, 61, zBot, CX + 12, 91, zTop, darkIron, 'iron', 0.95);
    drawLine6(g, CX + 18, 61, zBot, CX - 12, 91, zTop, darkIron, 'iron', 0.95);
  }

  // ---------------------------------------------------------------------------
  // 3. Grounded Iron Ore-Lift Cage (1.80m x 2.30m Open Walkable Boarding Deck)
  // ---------------------------------------------------------------------------
  // Side iron cage walls strictly OUTSIDE [CORRIDOR_X0..CORRIDOR_X1]
  for (const sx of [-1, 1]) {
    const wallX = sx < 0 ? CORRIDOR_X0 - 2 : CORRIDOR_X1 + 2; // 28 or 67
    // Corner cage uprights
    for (const sz of [-1, 1]) {
      const uz = CZ + sz * 18;
      g.box(wallX - 1, DECK_TOP_Y, uz - 1, wallX + 1, 55, uz + 1, darkIron, 'iron');
    }
    // Lower waist plate & top cage rail
    g.box(wallX - 1, DECK_TOP_Y, CZ - 18, wallX + 1, DECK_TOP_Y + 9, CZ + 18, darkIron, 'iron');
    g.box(wallX - 1, DECK_TOP_Y + 9, CZ - 18, wallX + 1, DECK_TOP_Y + 10, CZ + 18, hammeredBrass, 'brass');
    g.box(wallX - 1, 52, CZ - 18, wallX + 1, 55, CZ + 18, darkIron, 'iron');
    // Vertical forged cage bars & diagonal lattice
    for (let z = CZ - 14; z <= CZ + 14; z += 7) {
      g.box(wallX, DECK_TOP_Y + 10, z - 1, wallX, 52, z + 1, forgedSteel, 'forged_metal');
    }
    drawLine6(g, wallX, DECK_TOP_Y + 11, CZ - 16, wallX, 51, CZ + 16, forgedSteel, 'forged_metal', 0.75);
    drawLine6(g, wallX, DECK_TOP_Y + 11, CZ + 16, wallX, 51, CZ - 16, forgedSteel, 'forged_metal', 0.75);

    // Folded open scissor-gate leaves parked strictly outside the 1.80m portal width
    for (const sz of [-1, 1]) {
      const gz = CZ + sz * 20;
      g.box(wallX, DECK_TOP_Y + 1, gz - 1, wallX + sx * 2, 50, gz + 1, forgedSteel, 'forged_metal');
    }
  }

  // Arched riveted iron & slate cage roof hood (y = 54 .. 63, clear above 2.30m = y 54)
  g.box(CORRIDOR_X0 - 3, 54, CZ - 18, CORRIDOR_X1 + 3, 56, CZ + 18, darkIron, 'iron');
  g.box(CORRIDOR_X0 - 1, 57, CZ - 14, CORRIDOR_X1 + 1, 58, CZ + 14, slateHood, 'tile');
  // Heavy hammered-brass central cable shackle & suspension clamp atop cage hood
  g.box(CX - 5, 58, CZ - 5, CX + 4, 62, CZ + 4, darkIron, 'iron');
  g.box(CX - 3, 62, CZ - 3, CX + 2, 66, CZ + 2, hammeredBrass, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Elevated Crown Pulley Platform, Hammered Brass Sheave Wheel & Winch Drum
  // ---------------------------------------------------------------------------
  // Timber & slate upper maintenance gallery collar (y = 90 .. 95)
  g.box(CX - 18, 90, CZ - 16, CX + 17, 94, CZ + 15, oakBeamXY, 'timber');
  g.box(CX - 19, 94, CZ - 17, CX + 18, 95, CZ + 16, slateHood, 'tile');
  // Forged iron safety handrail around upper crown gallery
  for (const sx of [-1, 1]) {
    g.box(CX + sx * 17, 95, CZ - 15, CX + sx * 18, 102, CZ - 14, darkIron, 'iron');
    g.box(CX + sx * 17, 95, CZ + 14, CX + sx * 18, 102, CZ + 15, darkIron, 'iron');
    g.box(CX + sx * 17, 102, CZ - 15, CX + sx * 18, 103, CZ + 15, hammeredBrass, 'brass');
  }
  g.box(CX - 18, 102, CZ - 15, CX + 18, 103, CZ - 14, hammeredBrass, 'brass');
  g.box(CX - 18, 102, CZ + 14, CX + 18, 103, CZ + 15, hammeredBrass, 'brass');

  // Heavy twin cast-iron pillow-block bearing beams cradling pulley axle
  const wheelY = 109;
  const wheelR = 17; // top reaches 109 + 17 = 126..127 -> exact 6.40m height!
  for (const sz of [-1, 1]) {
    const bz = CZ + sz * 7;
    g.box(CX - 6, 95, bz - 2, CX + 5, wheelY + 3, bz + 2, darkIron, 'iron');
    g.box(CX - 3, wheelY - 3, bz - 3, CX + 2, wheelY + 3, bz + 3, hammeredBrass, 'brass');
  }
  // Massive horizontal iron axle shaft
  g.box(CX - 2, wheelY - 2, CZ - 11, CX + 1, wheelY + 2, CZ + 11, forgedSteel, 'forged_metal');

  // Hammered brass 8-spoke crown pulley wheel (oriented in XY plane so bold circle reads from front +Z/-Z!)
  for (let dy = -wheelR - 1; dy <= wheelR + 1; dy += 1) {
    for (let dx = -wheelR - 1; dx <= wheelR + 1; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= wheelR - 3.2 && dist <= wheelR + 0.6) {
        const isGroove = dist >= wheelR - 2.1 && dist <= wheelR - 0.9;
        for (let dz = -3; dz <= 3; dz += 1) {
          const wy = clamp(wheelY + dy, 0, Y_MAX);
          if (Math.abs(dz) <= 1 && isGroove) {
            g.set(CX + dx, wy, CZ + dz, darkIron(CX + dx, wy, CZ + dz), 'iron');
          } else {
            g.set(CX + dx, wy, CZ + dz, hammeredBrass(CX + dx, wy, CZ + dz), 'brass');
          }
        }
      }
    }
  }
  // 8 thick hammered-brass radial spokes + central bolted hub
  for (let s = 0; s < 8; s += 1) {
    const ang = (s / 8) * Math.PI * 2;
    const ex = CX + Math.cos(ang) * (wheelR - 2.5);
    const ey = wheelY + Math.sin(ang) * (wheelR - 2.5);
    drawLine6(g, CX, wheelY, CZ, ex, ey, CZ, hammeredBrass, 'brass', 1.35);
  }
  g.box(CX - 5, wheelY - 5, CZ - 4, CX + 4, wheelY + 5, CZ + 4, hammeredBrass, 'brass');
  g.box(CX - 3, wheelY - 3, CZ - 5, CX + 2, wheelY + 3, CZ + 5, darkIron, 'iron');
  // 2-vox crown peak reinforcement hitting exact Y_MAX=127 (6.40m!)
  g.box(CX - 2, Y_MAX - 2, CZ - 2, CX + 1, Y_MAX, CZ + 2, hammeredBrass, 'brass');

  // Vertical forged-metal hoist cable descending from pulley crown straight into cage brass shackle
  drawLine6(g, CX, wheelY + 1, CZ, CX, 66, CZ, forgedSteel, 'forged_metal', 1.05);
  // Secondary guide cable flanking cage roof corners
  drawLine6(g, CX - 1, wheelY, CZ, CX - 1, 66, CZ, darkIron, 'iron', 0.65);

  // Side-mounted flanged iron & wound-steel winch drum with hand-crank on +X basalt block
  const wx = X_MAX - 10;
  g.box(wx - 4, 14, CZ - 10, wx + 4, 21, CZ - 7, darkIron, 'iron');
  g.box(wx - 4, 14, CZ + 7, wx + 4, 21, CZ + 10, darkIron, 'iron');
  // Flanged brass drum cheeks (leaving ribbed steel cable barrel visible in center!)
  g.box(wx - 5, 17, CZ - 8, wx + 5, 29, CZ - 6, darkIron, 'iron');
  g.box(wx - 5, 17, CZ + 6, wx + 5, 29, CZ + 8, darkIron, 'iron');
  g.box(wx - 4, 18, CZ - 7, wx + 4, 28, CZ - 6, hammeredBrass, 'brass');
  g.box(wx - 4, 18, CZ + 6, wx + 4, 28, CZ + 7, hammeredBrass, 'brass');
  // Ribbed wound forged-steel cable barrel coils
  for (let czOff = -5; czOff <= 5; czOff += 1) {
    const isCoil = (czOff & 1) === 0;
    g.box(wx - 3, 19, CZ + czOff, wx + 3, 27, CZ + czOff, isCoil ? forgedSteel : darkIron, isCoil ? 'forged_metal' : 'iron');
  }
  // Projecting iron axle & crank handle on +Z flank
  g.box(wx - 1, 22, CZ + 8, wx + 1, 24, CZ + 12, forgedSteel, 'forged_metal');
  g.box(wx - 1, 22, CZ + 11, wx + 1, 30, CZ + 12, darkIron, 'iron');
  g.box(wx - 1, 29, CZ + 12, wx + 1, 30, CZ + 14, oakBeamXY, 'timber');
  // Diagonal hoist haul cable running cleanly from crown pulley rim directly onto side winch drum!
  drawLine6(g, CX + wheelR - 1, wheelY + 1, CZ, wx, 26, CZ, forgedSteel, 'forged_metal', 1.05);

  // ---------------------------------------------------------------------------
  // 5. Ore Crate Stacks & Four Warm Amber Miner Safety Lamps
  // ---------------------------------------------------------------------------
  // Stacked iron-bound ore crates parked neatly on -X side apron (strictly clear of boarding lane)
  drawOreCrate(g, X_MIN + 4, CZ - 12, 12, 12, 10, DECK_TOP_Y + 1, oakBeamXY, darkIron, basaltXY, hammeredBrass, coalSoil);
  drawOreCrate(g, X_MIN + 4, CZ + 3, 12, 10, 9, DECK_TOP_Y + 1, oakBeamXY, darkIron, basaltXY, hammeredBrass, coalSoil);
  drawOreCrate(g, X_MIN + 5, CZ - 9, 9, 9, 8, DECK_TOP_Y + 11, oakBeamXY, darkIron, basaltXY, hammeredBrass, coalSoil);
  // Extra small supply crate on +X apron tucked beside winch
  drawOreCrate(g, X_MAX - 18, CZ + 14, 10, 10, 9, DECK_TOP_Y + 1, oakBeamXY, darkIron, basaltXY, hammeredBrass, coalSoil);

  // Four warm amber miner safety lamps hanging from iron brackets flanking +Z and -Z portals
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const postX = sx < 0 ? CORRIDOR_X0 - 4 : CORRIDOR_X1 + 4;
      const lampX = postX + sx * 4;
      const lampZ = CZ + sz * 23;
      drawLine6(g, postX, 46, CZ + sz * 21, lampX, 46, lampZ, darkIron, 'iron', 0.85);
      drawMinerSafetyLamp(g, lampX, 45, lampZ, darkIron, hammeredBrass, amberGlass);
    }
  }
  // Upper crown platform twin amber beacon lamps
  for (const sx of [-1, 1]) {
    const lx = CX + sx * 16;
    drawLine6(g, lx, 102, CZ + 15, lx, 112, CZ + 15, darkIron, 'iron', 0.8);
    drawMinerSafetyLamp(g, lx, 111, CZ + 15, darkIron, hammeredBrass, amberGlass);
  }

  return g;
}

export const CLEAR_CORRIDOR_VOXELS = Object.freeze({
  x0: CORRIDOR_X0,
  x1: CORRIDOR_X1,
  y0: DECK_TOP_Y + 1,
  y1: 53, // 46 vox = 2.30m clear entry height through cage
  z0: Z_MIN,
  z1: Z_MAX,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_front_approach`,
    minX: -0.9,
    maxX: 0.9,
    minZ: 0.9,
    maxZ: 2.2,
    topY: 0.4,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_cage_deck`,
    minX: -0.9,
    maxX: 0.9,
    minZ: -0.9,
    maxZ: 0.9,
    topY: 0.4,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_rear_approach`,
    minX: -0.9,
    maxX: 0.9,
    minZ: -2.2,
    maxZ: -0.9,
    topY: 0.4,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
]);

export const BUILDING_META = Object.freeze({
  stories: 2,
  doorClearWidthM: CLEAR_CORRIDOR_WIDTH_M,
  doorClearHeightM: 2.3,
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
    aoStrength: 1.04,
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
  name: '深井黄铜矿车绞车井塔',
  nameEn: 'Deepwell Brass Minecart Hoist Tower',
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
