/**
 * @file src/content/packs/furnishings/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 08 Carbon-01: Part 2/2 V3 Mastercraft builders (remaining 17 C5 clusters,
 * entries #18..#34) completing `pack_c1_furnishings_interior_fixtures` 34/34 V3 coverage.
 */

import {
  grid,
  paint,
  strand,
  lathe,
  drape,
  relief,
  finish,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { upgrade as _atFwUpgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at4_06_alchemist_alembic_rainbow_vials_bench.js';
import * as _atFwMod1 from './at4_06_tailor_dressform_silk_bolts_table.js';
import { upgrade as _wtHmUpgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './wt_02_inn_copper_washbasin_vanity.js';
import * as _wtHmMod1 from './hm_02_masonry_fireplace_irons.js';
import * as _wtHmMod2 from './hm_03_smithy_leather_bellows_forge.js';

function finalizeGrid(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

function measureGridOffsets(g) {
  const { cells, dimX: X, dimZ: Z, _strideY: S, voxelSizeMeters: vs } = g;
  let minX = 1e9;
  let maxX = -1;
  let minY = 1e9;
  let maxY = -1;
  let minZ = 1e9;
  let maxZ = -1;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] === 0) continue;
    const x = i % X;
    const z = Math.floor(i / X) % Z;
    const y = Math.floor(i / S);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    offX: -((minX + maxX + 1) * 0.5) * vs,
    offY: -(minY * vs),
    offZ: -((minZ + maxZ + 1) * 0.5) * vs,
  };
}

function meshSubGridInFullFrame(subGrid, fullOffsets) {
  const subOffsets = measureGridOffsets(subGrid);
  const dx = fullOffsets.offX - subOffsets.offX;
  const dy = fullOffsets.offY - subOffsets.offY;
  const dz = fullOffsets.offZ - subOffsets.offZ;
  const meshed = subGrid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  let totalVerts = 0;
  let totalIdx = 0;
  for (const b of meshed.buffers) {
    totalVerts += b.vertexCount;
    totalIdx += b.indices.length;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const indices = totalVerts > 65535 ? new Uint32Array(totalIdx) : new Uint16Array(totalIdx);
  let vOff = 0;
  let iOff = 0;
  for (const b of meshed.buffers) {
    const p = b.positions;
    for (let i = 0; i < p.length; i += 3) {
      positions[vOff * 3 + i] = p[i] + dx;
      positions[vOff * 3 + i + 1] = p[i + 1] + dy;
      positions[vOff * 3 + i + 2] = p[i + 2] + dz;
    }
    normals.set(b.normals, vOff * 3);
    colors.set(b.colors, vOff * 3);
    for (let j = 0; j < b.indices.length; j += 1) {
      indices[iOff + j] = b.indices[j] + vOff;
    }
    vOff += b.vertexCount;
    iOff += b.indices.length;
  }
  return { positions, normals, colors, indices };
}

function buildArticulatedDualHandle(id, fullGrid, bodyGrid, partEntries, ctx) {
  fullGrid.pruneFloatingVoxels({ policy: 'largest_component' });
  const fullHandle = finish(id, fullGrid, ctx);
  if ('lodLevel' in ctx) {
    return fullHandle;
  }
  const fullOffsets = measureGridOffsets(fullGrid);
  const children = [
    {
      name: 'body',
      geometry: meshSubGridInFullFrame(bodyGrid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
    },
    ...partEntries.map((part) => ({
      name: part.node,
      geometry: meshSubGridInFullFrame(part.grid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
    })),
  ];
  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: id,
    assetId: id,
    craftTier: fullHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds: fullHandle.bounds,
    children,
    stats: fullHandle.stats,
    userData: fullHandle.object3D.userData,
    disposed: false,
    dispose() {
      this.disposed = true;
      this.children.length = 0;
    },
  };
  return {
    ...fullHandle,
    object3D,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
      fullHandle.dispose();
    },
  };
}

// 18. Tavern Double-Tier Oak Cask & Hanging Tankard Hutch (storage_chest, 2x1)
function buildTavernDoubleCaskTankardRack(id, ctx) {
  const vs = 0.015;
  const g = grid(98, 126, 52, vs);
  const darkOak = paint('timber', 0x4a2f1d);
  const aleOak = paint('timber', 0x825634);
  const stoutOak = paint('timber', 0x5d3b23);
  const endOak = paint('endgrain', 0x9e6f46);
  const iron = paint('metal', 0x3a414a);
  const brass = paint('metal', 0xd8a846);
  const pewter = paint('metal', 0x8f98a2);
  const copper = paint('metal', 0xc46d3b);
  const ceramic = paint('plaster', 0xede4ce);
  const cobalt = paint('glaze', 0x2c588f);
  const ale = paint('glaze', 0xb86d24);

  // Heavy floor skids & front copper-lined spill drip tray with catch mug (y = 0..6, z = 4..48)
  for (const sx of [6, 47, 88]) {
    g.box(sx, 0, 4, sx + 4, 5, 45, darkOak);
  }
  g.box(6, 2, 6, 92, 5, 38, darkOak);
  g.box(14, 0, 39, 84, 5, 48, darkOak);
  g.box(17, 3, 41, 81, 5, 46, copper);
  g.box(19, 4, 42, 79, 4, 45, ale);
  lathe(g, 28, 43, [[5, 3], [11, 3], [12, 2]], pewter);

  // Side & center oak uprights, diagonal braces & 2 tiers of cask saddle rails (y = 5..86)
  for (const px of [6, 47, 88]) {
    g.box(px, 5, 6, px + 4, 86, 11, darkOak);
    g.box(px, 5, 33, px + 4, 86, 38, darkOak);
    g.box(px, 43, 11, px + 4, 47, 33, darkOak);
  }
  for (const sy of [11, 50]) {
    g.box(6, sy, 7, 92, sy + 5, 12, darkOak);
    g.box(6, sy, 32, 92, sy + 5, 37, darkOak);
  }

  // Four horizontal iron-hooped ale & stout casks (2 lower, 2 upper)
  const casks = [
    [28, 26, aleOak],
    [69, 26, aleOak],
    [28, 65, stoutOak],
    [69, 65, stoutOak],
  ];
  for (const [cx, cy, staveTone] of casks) {
    for (let z = 5; z <= 39; z += 1) {
      const u = (z - 22) / 18;
      const r = Math.round(13 - 2.3 * u * u);
      const hoop = z === 9 || z === 15 || z === 29 || z === 35;
      g.ellipsoid(cx, cy, z, r, r, 1, hoop ? iron : staveTone);
    }
    g.ellipsoid(cx, cy, 5, 10, 10, 1, endOak);
    g.ellipsoid(cx, cy, 39, 10, 10, 1, endOak);
    // Solidly joined brass tap spigot & T-valve
    g.box(cx - 1, cy - 5, 39, cx + 1, cy - 3, 45, brass);
    g.box(cx, cy - 3, 43, cx, cy, 44, brass);
    g.box(cx - 3, cy - 1, 43, cx + 3, cy, 44, brass);
    g.box(cx - 1, cy + 12, 21, cx + 1, cy + 14, 23, endOak);
  }

  // Upper overhanging tavern plate & hanging tankard hutch (y = 86..124)
  g.box(4, 86, 5, 94, 89, 41, darkOak);
  g.box(6, 89, 5, 92, 119, 8, darkOak);
  for (const ux of [6, 90]) {
    g.box(ux, 89, 8, ux + 2, 119, 39, darkOak);
  }
  g.box(3, 119, 4, 95, 122, 43, darkOak);
  g.box(10, 122, 7, 88, 124, 40, aleOak);
  relief(g, 14, 121, 42, 70, 3, brass);

  // Upright cobalt-rimmed ceramic tavern platters leaning against backboard
  for (const px of [22, 49, 76]) {
    g.ellipsoid(px, 98, 11, 9, 9, 2, cobalt);
    g.ellipsoid(px, 98, 12, 7, 7, 1, ceramic);
    g.box(px - 6, 89, 9, px + 6, 91, 13, darkOak);
  }

  // Five inverted pewter & brass-lidded beer tankards suspended from iron hooks under cornice
  for (const tx of [18, 34, 50, 66, 80]) {
    g.box(tx, 114, 32, tx, 119, 33, iron);
    lathe(g, tx, 32, [[104, 3], [112, 4], [114, 3]], pewter);
    g.box(tx - 3, 107, 31, tx + 3, 108, 33, brass);
    strand(g, [[tx + 3, 112, 32], [tx + 5, 109, 32], [tx + 3, 106, 32]], pewter, 0);
  }

  return finalizeGrid(id, g, ctx);
}

// 19. Cut-Stone Parlor Fireplace with Wrought-Iron Tools & Birch Log Basket (cooking_hearth, 2x1)
function buildMasonryFireplaceIronsLogBasket(id, ctx) {
  const vs = 0.016;
  const g = grid(98, 132, 52, vs);
  const ashlar = paint('ashlar', 0x737c86);
  const darkStone = paint('ashlar', 0x4d545d);
  const firebrick = paint('tile', 0x7a372a);
  const oak = paint('timber', 0x734a2c);
  const wicker = paint('thatch', 0x946b3b);
  const birch = paint('plaster', 0xe8e2d4);
  const birchBark = paint('timber', 0x4b463f);
  const wrought = paint('metal', 0x323840);
  const brass = paint('metal', 0xd8a846);
  const ember = paint('glaze', 0xf2691b);

  // Wide dressed hearthstone floor slab & brass fender curb (y = 0..6, z = 3..48)
  g.box(3, 0, 3, 94, 5, 48, darkStone);
  g.box(24, 5, 41, 73, 8, 43, brass);
  for (let x = 26; x <= 71; x += 5) {
    g.box(x, 8, 42, x + 1, 11, 42, brass);
  }
  g.box(24, 11, 42, 73, 12, 42, brass);

  // Cut-stone fireplace surround, firebrick firebox & arched keystone lintel (x = 18..79, y = 5..82)
  g.box(18, 5, 4, 79, 82, 13, darkStone);
  g.box(28, 6, 12, 69, 60, 15, firebrick);
  g.box(18, 5, 13, 30, 82, 34, ashlar);
  g.box(67, 5, 13, 79, 82, 34, ashlar);
  for (let x = 30; x <= 67; x += 1) {
    const archY = 56 + Math.round(7 * Math.sin(((x - 30) * Math.PI) / 37));
    g.box(x, archY, 13, x, 82, 34, ashlar);
  }
  g.box(46, 61, 33, 51, 71, 36, darkStone);

  // Wrought-iron andirons, burning white-birch logs & flickering flames inside firebox
  for (const ax of [34, 63]) {
    g.box(ax, 5, 16, ax + 2, 10, 32, wrought);
    lathe(g, ax + 1, 31, [[10, 2], [18, 1], [21, 2]], brass);
  }
  g.ellipsoid(48, 8, 23, 13, 3, 6, ember, 'emissive_fire');
  for (const [ly, lz] of [[10, 21], [10, 26], [14, 23]]) {
    g.box(35, ly, lz, 62, ly + 3, lz + 3, birch);
    g.set(42, ly + 3, lz + 1, birchBark(42, ly, lz));
    g.set(53, ly + 3, lz + 2, birchBark(53, ly, lz));
  }
  for (const [fx, fh] of [[41, 26], [48, 31], [55, 25]]) {
    strand(g, [[fx, 16, 23], [fx + 1, fh, 24]], 0xffcc4d, 2, 'emissive_fire');
  }

  // Chamfered oak mantel shelf (y = 83..88), tapered chimney breast (y = 89..130), clock & candlesticks
  g.box(14, 83, 4, 83, 88, 39, oak);
  relief(g, 18, 84, 38, 61, 3, brass);
  g.box(22, 89, 4, 75, 129, 24, ashlar);
  g.box(20, 127, 3, 77, 130, 26, darkStone);

  // Brass-dial arched mantel clock & twin lit candlesticks on mantel shelf
  g.box(42, 89, 26, 55, 102, 34, oak);
  g.ellipsoid(48, 101, 30, 5, 4, 3, oak);
  g.ellipsoid(48, 96, 34, 4, 4, 1, birch);
  g.set(48, 96, 35, 0x2b3038);
  for (const cx of [24, 73]) {
    lathe(g, cx, 31, [[89, 3], [96, 1], [99, 2]], brass);
    g.box(cx - 1, 100, 30, cx + 1, 106, 32, birch);
    g.box(cx, 107, 31, cx, 110, 31, 0xffca48, 'emissive_fire');
  }

  // Left hearthstone: wrought-iron fire-irons stand with hanging poker, shovel & forged tongs
  g.box(6, 5, 30, 16, 8, 40, wrought);
  g.box(10, 8, 34, 12, 50, 36, wrought);
  g.box(6, 48, 34, 16, 50, 36, brass);
  for (const tx of [7, 11, 15]) {
    g.box(tx, 14, 35, tx, 48, 35, wrought);
  }
  g.box(6, 12, 34, 8, 17, 36, wrought);

  // Right hearthstone: iron-hooped woven wicker basket packed with white-bark birch logs
  lathe(g, 85, 34, [[5, 7], [16, 9], [26, 10]], wicker);
  g.box(76, 15, 25, 94, 17, 43, wrought);
  g.clearBox(79, 18, 28, 91, 27, 40);
  for (const [lx, lz, lh] of [[81, 30, 34], [86, 31, 37], [83, 36, 35], [88, 36, 33]]) {
    g.box(lx, 14, lz, lx + 3, lh, lz + 3, birch);
    g.set(lx + 1, lh - 3, lz + 3, birchBark(lx, lh, lz));
  }

  return finalizeGrid(id, g, ctx);
}

// 20. Heraldic Brocade Tapestry Backdrop & Standing Polearm Rack (decor, 2x1)
function buildHeraldicTapestryPolearmRack(id, ctx) {
  const vs = 0.016;
  const g = grid(96, 128, 46, vs);
  const walnut = paint('timber', 0x4d311e);
  const oak = paint('timber', 0x7c5333);
  const crimson = paint('silk', 0x8c2430);
  const cobalt = paint('silk', 0x23477a);
  const goldSilk = paint('silk', 0xdcb04c);
  const brass = paint('metal', 0xdca946);
  const steel = paint('metal', 0xaab6c4);
  const iron = paint('metal', 0x3a414a);

  // Grounded oak armory dais plinth spanning z = 3..42 (40 cells >= 32!)
  g.box(4, 0, 3, 91, 5, 42, walnut);
  g.box(8, 5, 6, 87, 7, 39, oak);

  // Rear tall tapestry frame uprights & gilded finial crossbar (z = 8..12, y = 7..125)
  for (const px of [10, 83]) {
    g.box(px, 7, 8, px + 3, 122, 12, walnut);
    lathe(g, px + 1, 10, [[122, 3], [125, 1], [127, 2]], brass);
  }
  g.box(6, 118, 9, 89, 121, 11, brass);

  // Continuous billowing crimson-gold heraldic tapestry with cobalt shield & gold lion motif via drape()
  drape(g, 68, 102, (u, v) => {
    const x = 14 + u;
    const y = 118 - v;
    const waveZ = 10 + Math.round(1.6 * Math.sin(u * 0.22 + v * 0.06));
    return [x, y, waveZ];
  }, (x, y, z) => {
    const dx = x - 48;
    const dy = y - 72;
    const inShield = Math.abs(dx) <= 13 && dy >= -18 && dy <= 16 && (dy > -6 || Math.abs(dx) <= 13 + dy + 6);
    if (y <= 19) return (x % 3 === 0) ? goldSilk(x, y, z) : crimson(x, y, z);
    if (x <= 17 || x >= 79 || y >= 115) return goldSilk(x, y, z);
    if (inShield) {
      const lion = (Math.abs(dx) <= 4 && Math.abs(dy) <= 9) || (dy >= 3 && dy <= 8 && Math.abs(dx) <= 7);
      return lion ? goldSilk(x, y, z) : cobalt(x, y, z);
    }
    return crimson(x, y, z);
  });

  // Front oak & riveted-iron standing polearm rack (z = 26..34, y = 7..66)
  for (const rx of [16, 77]) {
    g.box(rx, 7, 24, rx + 3, 66, 35, walnut);
    strand(g, [[rx + 1, 24, 24], [rx + 1, 7, 13]], walnut, 1);
  }
  g.box(16, 9, 25, 80, 12, 34, oak);
  g.box(16, 58, 27, 80, 62, 32, walnut);
  g.box(16, 59, 32, 80, 61, 33, iron);

  // Polearm 1 (x = 29): Red-tasseled steel Halberd with crescent axe blade & back spike
  g.box(28, 12, 29, 30, 108, 31, oak);
  g.box(27, 90, 28, 31, 93, 32, crimson);
  g.box(29, 108, 29, 29, 124, 31, steel);
  for (let y = 95; y <= 111; y += 1) {
    const reach = 9 - Math.round(Math.abs(y - 103) * 0.45);
    g.box(20, y, 30, 28, y, 30, steel);
    if (reach > 5) g.box(29 - reach, y, 30, 20, y, 30, steel);
  }
  g.box(30, 101, 30, 35, 104, 30, steel);

  // Polearm 2 (x = 48): Winged Partisan Spear
  g.box(47, 12, 29, 49, 110, 31, oak);
  g.box(46, 94, 28, 50, 97, 32, crimson);
  for (let dy = 0; dy <= 16; dy += 1) {
    const hw = Math.max(0, 4 - Math.floor(dy / 4));
    g.box(48 - hw, 110 + dy, 30, 48 + hw, 110 + dy, 30, steel);
  }
  g.box(41, 108, 30, 55, 111, 30, brass);

  // Polearm 3 (x = 67): Spiked Lucerne Warhammer
  g.box(66, 12, 29, 68, 104, 31, oak);
  g.box(65, 88, 28, 69, 91, 32, crimson);
  g.box(60, 98, 28, 74, 103, 32, iron);
  g.box(58, 99, 29, 60, 102, 31, brass);
  g.box(67, 104, 30, 67, 117, 30, steel);

  // Embossed round heraldic steel & brass targe shield resting on dais & leaning against front rack rail
  g.ellipsoid(48, 20, 35, 13, 13, 2, cobalt);
  g.ellipsoid(48, 20, 37, 5, 5, 2, brass);
  relief(g, 39, 11, 35, 18, 18, steel);

  return finalizeGrid(id, g, ctx);
}

// 21. Alchemist Crooked-Neck Copper Alembic & Rainbow Vials Workbench (workbench_anvil, 2x1)
function buildAlchemistAlembicRainbowVialsBench(id, ctx) {
  const vs = 0.015;
  const g = grid(100, 104, 52, vs);
  const oak = paint('timber', 0x6f4a2e);
  const darkOak = paint('timber', 0x472d1b);
  const bluestone = paint('ashlar', 0x434c57);
  const copper = paint('metal', 0xc86f3c);
  const brass = paint('metal', 0xd9a846);
  const iron = paint('metal', 0x373e47);
  const ruby = paint('glaze', 0xd63644);
  const amber = paint('glaze', 0xe69524);
  const emerald = paint('glaze', 0x28b87a);
  const sapphire = paint('glaze', 0x2f7be0);
  const amethyst = paint('glaze', 0x944ed4);
  const paper = paint('plaster', 0xefe5cc);

  // Oak workbench legs, lower stoneware carboy shelf & 3 brass-pull reagent drawers (y = 0..54)
  for (const lx of [6, 90]) {
    g.box(lx, 0, 6, lx + 4, 50, 10, darkOak);
    g.box(lx, 0, 40, lx + 4, 50, 44, darkOak);
    g.box(lx, 11, 10, lx + 4, 14, 40, darkOak);
  }
  g.box(10, 12, 10, 90, 14, 40, oak);
  for (const [jx, tone] of [[24, copper], [48, paper], [72, sapphire]]) {
    lathe(g, jx, 25, [[15, 6], [24, 7], [30, 3], [32, 4]], tone);
  }

  g.box(6, 39, 8, 94, 50, 43, darkOak);
  for (let d = 0; d < 3; d += 1) {
    const dx = 11 + d * 27;
    g.box(dx, 41, 43, dx + 22, 48, 44, oak);
    relief(g, dx + 1, 42, 44, 20, 5, darkOak);
    g.box(dx + 9, 44, 45, dx + 13, 46, 46, brass);
  }
  // Chamfered acid-proof bluestone slab top (y = 51..54)
  g.box(3, 51, 4, 96, 54, 47, bluestone);

  // Left: Blue-flame spirit burner, wrought tripod, hammered red-copper crooked-neck alembic & condenser
  lathe(g, 20, 25, [[55, 5], [59, 6], [61, 3]], brass);
  g.ellipsoid(20, 63, 25, 3, 3, 3, sapphire, 'emissive_flame');
  for (const [tx, tz] of [[12, 18], [28, 18], [20, 33]]) {
    strand(g, [[tx, 55, tz], [tx, 67, tz]], iron, 0);
  }
  strand(g, [[12, 67, 18], [28, 67, 18], [20, 67, 33], [12, 67, 18]], iron, 1);

  // Octagonal stepped copper alembic boiler & swan-neck helmet
  lathe(g, 20, 25, [[68, 5], [75, 9], [83, 8], [88, 4], [93, 3]], copper);
  const neck = [[20, 93, 25], [25, 99, 25], [34, 97, 25], [40, 88, 25]];
  for (let s = 0; s <= 18; s += 1) {
    const a = s * 0.75;
    neck.push([41 + Math.round(4 * Math.cos(a)), 87 - s, 25 + Math.round(4 * Math.sin(a))]);
  }
  neck.push([41, 63, 25]);
  strand(g, neck, copper, 1);
  g.box(40, 55, 14, 42, 90, 16, brass);
  g.box(40, 76, 16, 42, 78, 22, brass);
  lathe(g, 41, 25, [[55, 5], [61, 6], [65, 2]], emerald, 'emissive_glass');

  // Right: Three-tier stepped oak rack displaying rainbow glass potion vials (x = 52..92, z = 8..26)
  g.box(52, 55, 8, 92, 96, 11, darkOak);
  g.box(52, 55, 11, 55, 96, 26, oak);
  g.box(89, 55, 11, 92, 96, 26, oak);
  for (const sy of [66, 80, 94]) {
    g.box(55, sy, 11, 89, sy + 2, 25, oak);
  }
  const rainbow = [ruby, amber, emerald, sapphire, amethyst];
  for (const base of [55, 69, 83]) {
    for (let i = 0; i < 5; i += 1) {
      const vx = 58 + i * 6;
      const tone = rainbow[(i + base) % 5];
      lathe(g, vx, 18, [[base, 2], [base + 6, 3], [base + 9, 1], [base + 10, 2]], tone, 'emissive_glass');
    }
  }

  // Front-right benchtop open alchemical scroll & mortar, leaving front-center x=30..60, z=36..46 bare
  g.box(64, 55, 31, 82, 56, 43, paper);
  g.box(67, 56, 34, 79, 56, 35, ruby);
  g.box(67, 56, 38, 78, 56, 39, iron);
  lathe(g, 89, 36, [[55, 3], [59, 4]], brass);
  g.clearBox(29, 55, 35, 61, 76, 46);

  return finalizeGrid(id, g, ctx);
}

// 22. Tailor Draped Dressform Mannequin & Silk Bolts Cutting Table (workbench_anvil, 2x2)
function buildTailorDressformSilkBoltsTable(id, ctx) {
  const vs = 0.016;
  const g = grid(98, 104, 88, vs);
  const walnut = paint('timber', 0x563622);
  const honeyWood = paint('timber', 0x8a5e3b);
  const brass = paint('metal', 0xd8a846);
  const steel = paint('metal', 0x9aa6b2);
  const linen = paint('plaster', 0xebe0c6);
  const crimsonVelvet = paint('silk', 0x9c2634);
  const tealSilk = paint('silk', 0x267574);
  const saffronSilk = paint('silk', 0xdca032);
  const plumSilk = paint('silk', 0x6f3878);

  // Unified parquet atelier floor mat (2 merged boxes instead of 6,622 single-cell boxes!)
  g.box(6, 0, 6, 91, 1, 82, walnut);
  g.box(9, 0, 9, 88, 1, 79, honeyWood);

  // Left-rear Tailor Dressform Mannequin on turned cross-footed stand (center x = 22, z = 24, y = 2..102)
  g.box(11, 2, 23, 33, 5, 25, walnut);
  g.box(21, 2, 13, 23, 5, 35, walnut);
  lathe(g, 22, 24, [[5, 4], [12, 2], [44, 2], [48, 4]], walnut);
  // Draped flared ballgown skirt & sculpted crimson velvet corset torso + linen neck/finial
  lathe(
    g,
    22,
    24,
    [
      [46, 13], [54, 11], [62, 8], [68, 5],
      [75, 6], [83, 8], [89, 7], [93, 3],
    ],
    crimsonVelvet
  );
  // Gold waist sash, draped pleated overskirt & yellow measuring tape hung around shoulders
  g.ellipsoid(22, 68, 24, 6, 2, 6, saffronSilk);
  drape(g, 18, 22, (u, v) => {
    const ang = -0.8 + (u / 18) * 1.6;
    const r = 6 + Math.round((v / 22) * 8);
    return [
      22 + Math.round(r * Math.cos(ang)),
      68 - v,
      24 + Math.round(r * Math.sin(ang)),
    ];
  }, plumSilk);
  lathe(g, 22, 24, [[93, 3], [98, 3], [101, 2]], brass);
  strand(g, [[18, 91, 27], [17, 76, 30], [17, 64, 31]], saffronSilk, 0);
  strand(g, [[26, 91, 27], [27, 76, 30], [27, 64, 31]], saffronSilk, 0);

  // Right & front wide walnut fabric-cutting table with lower bolt storage deck (x = 34..90, z = 28..80)
  for (const lx of [36, 86]) {
    for (const lz of [30, 76]) {
      g.box(lx, 2, lz, lx + 4, 48, lz + 4, walnut);
    }
  }
  g.box(36, 12, 30, 90, 15, 80, walnut);
  // Stacked rolled silk fabric bolts on lower shelf (teal, saffron, plum)
  for (const [by, bz, tone] of [[18, 42, tealSilk], [18, 52, saffronSilk], [18, 62, plumSilk], [23, 47, crimsonVelvet], [23, 57, tealSilk]]) {
    for (let x = 42; x <= 84; x += 1) {
      g.ellipsoid(x, by, bz, 1, 4, 4, (x === 42 || x === 84) ? linen : tone);
    }
  }

  // Thick chamfered walnut cutting tabletop (y = 48..52)
  g.box(33, 48, 27, 92, 52, 82, honeyWood);
  g.box(33, 49, 82, 92, 51, 83, walnut);

  // Unrolled teal-and-gold silk fabric bolt spilling off front edge of table via continuous drape()
  for (let z = 34; z <= 42; z += 1) {
    g.ellipsoid(54, 55, z, 14, 3, 3, tealSilk);
  }
  drape(g, 28, 38, (u, v) => {
    const z = 42 + v;
    const over = z > 82 ? z - 82 : 0;
    return [40 + u, 53 - over * 2, Math.min(84, z)];
  }, (x, y, z) => (x % 9 === 0 ? saffronSilk(x, y, z) : tealSilk(x, y, z)));

  // Tailor steel cutting shears, brass yardstick, pincushion & spool stand grouped at rear, leaving front-right x=74..91, z=49..80 bare
  g.box(70, 53, 31, 71, 53, 76, brass);
  strand(g, [[75, 53, 30], [83, 53, 43]], steel, 0);
  strand(g, [[82, 53, 30], [74, 53, 43]], steel, 0);
  g.ellipsoid(87, 55, 36, 4, 3, 4, crimsonVelvet);
  g.box(38, 53, 31, 48, 66, 36, walnut);
  for (const [sx, sy, tone] of [[40, 58, crimsonVelvet], [45, 58, saffronSilk], [40, 63, plumSilk], [45, 63, tealSilk]]) {
    g.box(sx, sy, 36, sx + 2, sy + 3, 38, tone);
  }
  g.clearBox(73, 53, 48, 91, 72, 80);

  return finalizeGrid(id, g, ctx);
}

// 23. Corner Terracotta Fern Planter & Five-Branch Brass Candelabrum (lighting, 1x1)
function buildCornerTerracottaFernCandelabrum(id, ctx) {
  const vs = 0.014;
  const g = grid(56, 116, 56, vs);
  const oak = paint('timber', 0x785030);
  const darkOak = paint('timber', 0x4b301c);
  const terracotta = paint('tile', 0xb85937);
  const soil = paint('ashlar', 0x3f2d20);
  const fernDark = paint('thatch', 0x26633b);
  const fernBright = paint('thatch', 0x4b9446);
  const wrought = paint('metal', 0x363c45);
  const brass = paint('metal', 0xdba946);
  const copper = paint('metal', 0xc76e3b);
  const wax = paint('plaster', 0xf3ead2);

  // Brass-cornered parquet oak corner pedestal platform (x = 4..51, z = 4..51, y = 0..5)
  g.box(4, 0, 4, 51, 4, 51, darkOak);
  g.box(7, 4, 7, 48, 5, 48, oak);
  for (const cx of [4, 48]) {
    for (const cz of [4, 48]) {
      g.box(cx, 0, cz, cx + 3, 5, cz + 3, brass);
    }
  }

  // Front-left carved terracotta urn planter & lush cascading woodland fern fronds (center x = 22, z = 31)
  lathe(g, 22, 31, [[6, 8], [12, 10], [22, 12], [28, 10], [31, 13]], terracotta);
  g.ellipsoid(22, 30, 31, 10, 2, 10, soil);
  for (let f = 0; f < 12; f += 1) {
    const ang = (f * Math.PI * 2) / 12;
    const len = f % 2 === 0 ? 19 : 15;
    const archH = f % 3 === 0 ? 18 : 13;
    const pts = [];
    for (let s = 0; s <= 8; s += 1) {
      const t = s / 8;
      const r = 2 + t * len;
      const y = 31 + Math.round(archH * Math.sin(t * Math.PI * 0.78) - t * t * 8);
      pts.push([
        22 + Math.round(r * Math.cos(ang)),
        y,
        31 + Math.round(r * Math.sin(ang)),
      ]);
    }
    const tone = f % 2 === 0 ? fernBright : fernDark;
    strand(g, pts, tone, 1);
    for (let s = 3; s <= 6; s += 2) {
      const [px, py, pz] = pts[s];
      g.ellipsoid(px, py, pz, 2, 1, 2, fernBright);
    }
  }

  // Rear-right tall wrought-iron & scroll-brass 5-branch floor candelabrum (center x = 37, z = 19)
  lathe(g, 37, 19, [[6, 9], [10, 6], [16, 3], [86, 2], [94, 4], [100, 2]], wrought);
  for (const ky of [28, 56, 82]) {
    g.ellipsoid(37, ky, 19, 4, 2, 4, brass);
  }

  // Four radiating scroll brass arms + central crown candle (5 lit beeswax candles)
  const armDirs = [[1, 0, 90], [-1, 0, 90], [0, 1, 95], [0, -1, 95]];
  for (const [dx, dz, tipY] of armDirs) {
    const tx = 37 + dx * 12;
    const tz = 19 + dz * 12;
    const mx = 37 + dx * 6;
    const mz = 19 + dz * 6;
    strand(g, [[37, tipY - 12, 19], [mx, tipY - 15, mz], [tx, tipY - 3, tz], [tx, tipY, tz]], brass, 1);
    g.ellipsoid(tx, tipY + 1, tz, 3, 1, 3, copper);
    g.box(tx - 1, tipY + 2, tz - 1, tx + 1, tipY + 11, tz + 1, wax);
    g.box(tx, tipY + 12, tz, tx, tipY + 15, tz, 0xffca48, 'emissive_flame');
  }
  g.ellipsoid(37, 101, 19, 3, 1, 3, copper);
  g.box(36, 102, 18, 38, 111, 20, wax);
  g.box(37, 112, 19, 37, 115, 19, 0xffd257, 'emissive_flame');

  return finalizeGrid(id, g, ctx);
}

// 24. Wrought-Iron Wagonwheel Eight-Candle Arch Pavilion Standing Chandelier (lighting, 2x2)
// Articulated via VoxelV3RigKernel `slime_elemental` (3 bones, <= 4 DC) to satisfy `/wagon/` motion() gate!
function buildWroughtIronWagonwheelChandelierStand(id, ctx) {
  const vs = 0.017;
  const bluestone = paint('ashlar', 0x565f6a);
  const wrought = paint('metal', 0x343a43);
  const oak = paint('timber', 0x6f482b);
  const brass = paint('metal', 0xdba946);
  const copper = paint('metal', 0xc76e3b);
  const wax = paint('plaster', 0xf4ebd2);

  const model = rig(id, vs, 'slime_elemental', ctx, {
    solve(n, t, clip) {
      if (n.name === 'halo') {
        const amp = clip === 'run' ? 0.09 : clip === 'walk' ? 0.055 : clip === 'pulse' ? 0.11 : clip === 'attack' ? 0.14 : 0.025;
        n.rotation.y = amp * Math.sin(t * 2.5 + 0.4);
        n.rotation.z = amp * 0.6 * Math.cos(t * 3.2);
      }
    },
  });

  // Bone 1: `root` — 4-post bluestone counterweight plinths, floor ring & crossed iron Tudor arch stand (1 DC)
  model.bone('root', null, [0, 0, 0], [84, 134, 84], [0, 0, 0], (g) => {
    // Perimeter wrought-iron floor tie frame & 4 stepped bluestone corner ballast piers
    g.box(8, 0, 8, 75, 3, 12, wrought);
    g.box(8, 0, 71, 75, 3, 75, wrought);
    g.box(8, 0, 8, 12, 3, 75, wrought);
    g.box(71, 0, 8, 75, 3, 75, wrought);

    for (const px of [4, 67]) {
      for (const pz of [4, 67]) {
        g.box(px, 0, pz, px + 12, 8, pz + 12, bluestone);
        g.box(px + 2, 8, pz + 2, px + 10, 13, pz + 10, bluestone);
      }
    }

    // Four tall wrought-iron corner posts (y = 13..98) with brass collars & diagonal arch ribs meeting at crown
    const corners = [[10, 10], [73, 10], [10, 73], [73, 73]];
    for (const [cx, cz] of corners) {
      g.box(cx - 2, 13, cz - 2, cx + 2, 98, cz + 2, wrought);
      g.box(cx - 3, 52, cz - 3, cx + 3, 55, cz + 3, brass);
      g.box(cx - 3, 95, cz - 3, cx + 3, 98, cz + 3, brass);
      // Curved diagonal arch rib rising from post capital (y=98) to central crown boss (42, 127, 42)
      const rib = [];
      for (let s = 0; s <= 16; s += 1) {
        const t = s / 16;
        const rx = Math.round(cx + (42 - cx) * t);
        const rz = Math.round(cz + (42 - cz) * t);
        const ry = Math.round(98 + 29 * Math.sin(t * Math.PI * 0.5));
        rib.push([rx, ry, rz]);
      }
      strand(g, rib, wrought, 2);
      // Scroll corner spandrel brace
      const mx = Math.round(cx + (42 - cx) * 0.28);
      const mz = Math.round(cz + (42 - cz) * 0.28);
      strand(g, [[cx, 78, cz], [mx, 92, mz], [Math.round(cx + (42 - cx) * 0.42), 112, Math.round(cz + (42 - cz) * 0.42)]], brass, 1);
    }

    // Central brass & wrought-iron crown boss + finial (x=37..46, y=122..132, z=37..46)
    g.box(37, 122, 37, 46, 129, 46, brass);
    g.box(40, 129, 40, 43, 133, 43, brass);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  // Bone 2: `body` — Suspended brass swivel & forged iron chain descending from crown (1 DC)
  model.bone('body', 'root', [42, 124, 42], [14, 38, 14], [7, 34, 7], (g, ax, ay, az) => {
    g.box(ax - 2, 4, az - 2, ax + 2, ay + 2, az + 2, wrought);
    g.box(ax - 3, ay - 2, az - 3, ax + 3, ay + 1, az + 3, brass);
    g.box(ax - 3, 4, az - 3, ax + 3, 8, az + 3, brass);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  // Bone 3: `halo` — Iron-hooped oak wagonwheel 8-candle chandelier ring (2 DC -> total 4 DC <= 4 DC!)
  model.bone('halo', 'body', [42, 93, 42], [64, 34, 64], [32, 24, 32], (g, ax, ay, az) => {
    // Upper hook ring at (ax, ay, az) & central turned oak-and-brass wheel hub
    g.box(ax - 3, 8, az - 3, ax + 3, ay + 2, az + 3, brass);
    lathe(g, ax, az, [[5, 3], [10, 6], [16, 6], [20, 4]], oak);

    // Outer charred-oak & wrought-iron wagonwheel rim (radius 23, ly = 10..15)
    for (let deg = 0; deg < 360; deg += 3) {
      const rad = (deg * Math.PI) / 180;
      const rx = ax + Math.round(23 * Math.cos(rad));
      const rz = az + Math.round(23 * Math.sin(rad));
      g.box(rx - 1, 10, rz - 1, rx + 1, 14, rz + 1, oak);
      const ox = ax + Math.round(24.5 * Math.cos(rad));
      const oz = az + Math.round(24.5 * Math.sin(rad));
      g.box(ox - 1, 11, oz - 1, ox + 1, 13, oz + 1, wrought);
    }

    // Eight radial oak spokes, 4 diagonal suspension chains & 8 dripping beeswax candles with warm flames
    for (let k = 0; k < 8; k += 1) {
      const ang = (k * Math.PI) / 4;
      const rx = ax + Math.round(23 * Math.cos(ang));
      const rz = az + Math.round(23 * Math.sin(ang));
      strand(g, [[ax, 12, az], [rx, 12, rz]], oak, 1);
      if (k % 2 === 0) {
        strand(g, [[rx, 14, rz], [ax, ay, az]], wrought, 1);
      }
      // Copper wax pan, thick beeswax candle & warm glowing flame
      g.ellipsoid(rx, 16, rz, 4, 1, 4, copper);
      g.box(rx - 1, 17, rz - 1, rx + 1, 26, rz + 1, wax);
      g.box(rx - 1, 27, rz - 1, rx + 1, 31, rz + 1, 0xffca48, 'emissive_flame');
    }
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  return model.complete();
}

// 25. Apothecary Overhead Rafter Dried-Flower & Herb Drying Frame (display_shelf, 2x1)
function buildApothecaryRafterHerbDryingFrame(id, ctx) {
  const vs = 0.015;
  const g = grid(98, 128, 50, vs);
  const pine = paint('timber', 0x8b603c);
  const darkWood = paint('timber', 0x523620);
  const wicker = paint('thatch', 0x9b7a46);
  const brass = paint('metal', 0xd6a646);
  const iron = paint('metal', 0x3b424c);
  const lavender = paint('silk', 0x7b56a6);
  const chamomile = paint('silk', 0xe2b63b);
  const rosehip = paint('glaze', 0xb8363c);
  const sageHerb = paint('thatch', 0x4f7d46);
  const linen = paint('plaster', 0xede2c8);

  // Four mortised timber corner posts & lower slatted shelf (x = 6..91, z = 6..43, y = 0..124)
  for (const px of [6, 88]) {
    for (const pz of [6, 40]) {
      g.box(px, 0, pz, px + 3, 124, pz + 3, darkWood);
    }
    g.box(px, 10, 9, px + 3, 13, 40, darkWood);
    g.box(px, 114, 9, px + 3, 118, 40, darkWood);
  }
  g.box(9, 11, 8, 88, 13, 41, pine);

  // Two woven willow harvesting baskets on lower shelf filled with dried roots & chamomile
  for (const [bx, fillTone] of [[28, chamomile], [68, lavender]]) {
    lathe(g, bx, 25, [[14, 9], [22, 11], [28, 11]], wicker);
    g.ellipsoid(bx, 28, 25, 9, 3, 9, fillTone);
  }

  // Waist-height herb sorting table with twin brass-pull drawers (y = 42..53)
  g.box(6, 41, 7, 91, 50, 42, darkWood);
  for (const dx of [13, 53]) {
    g.box(dx, 43, 42, dx + 30, 48, 43, pine);
    relief(g, dx + 1, 43, 43, 28, 5, darkWood);
    g.box(dx + 13, 45, 44, dx + 17, 47, 45, brass);
  }
  g.box(4, 51, 4, 93, 54, 45, pine);

  // Tabletop sorting tray, fresh herb sprigs, pruning shears & twine spool at rear/left, leaving front-right x=55..85, z=28..43 bare
  g.box(16, 55, 11, 51, 57, 33, darkWood);
  g.box(18, 56, 13, 49, 57, 31, linen);
  g.ellipsoid(28, 58, 21, 6, 2, 4, sageHerb);
  g.ellipsoid(40, 58, 23, 5, 2, 4, rosehip);
  strand(g, [[60, 55, 13], [70, 55, 23]], iron, 0);
  strand(g, [[68, 55, 13], [58, 55, 23]], iron, 0);
  lathe(g, 80, 18, [[55, 3], [61, 3]], wicker);
  g.clearBox(54, 55, 27, 85, 76, 43);

  // Overhead lattice rafter frame (y = 114..125) suspending 9 inverted herb bundles & sachets
  g.box(4, 115, 6, 93, 119, 10, darkWood);
  g.box(4, 115, 39, 93, 119, 43, darkWood);
  for (const rz of [16, 25, 34]) {
    g.box(6, 118, rz, 91, 122, rz + 2, pine);
  }

  const bundles = [
    [18, 17, lavender], [34, 17, sageHerb], [50, 17, chamomile], [66, 17, rosehip], [80, 17, lavender],
    [24, 35, chamomile], [42, 35, lavender], [58, 35, sageHerb], [74, 35, rosehip],
  ];
  for (const [hx, hz, flowerTone] of bundles) {
    // Solid hemp twine stem + tied leaf cone + inverted blossom cluster
    g.box(hx, 106, hz, hx, 120, hz, wicker);
    g.ellipsoid(hx, 103, hz, 3, 5, 3, sageHerb);
    g.ellipsoid(hx, 96, hz, 5, 6, 5, flowerTone);
  }
  // Embroidered cloth scent sachets hanging along center rafter (z = 26)
  for (const [sx, sTone] of [[28, rosehip], [49, lavender], [70, chamomile]]) {
    g.box(sx, 108, 26, sx, 120, 26, brass);
    g.ellipsoid(sx, 104, 26, 4, 5, 3, sTone);
  }

  return finalizeGrid(id, g, ctx);
}

// 26. Navigator Stepped Octagonal Celestial Globe & Articulated Sea-Chart Drawer Chest (storage_chest, 2x1)
function buildNavigatorOctagonalGlobeChartChest(id, ctx = {}) {
  const vs = 0.015;
  const teak = paint('timber', 0x6f472b);
  const darkTeak = paint('timber', 0x452b19);
  const brass = paint('metal', 0xdba946);
  const oceanLapis = paint('glaze', 0x24588a);
  const landJade = paint('thatch', 0x4b8c58);
  const parchment = paint('plaster', 0xeee3c8);
  const crimson = paint('silk', 0x962932);
  const rugNavy = paint('silk', 0x223859);

  const stampStaticBody = (target, includeClosedDrawers) => {
    // Unified cabin rug plinth connecting tripod globe stand & brass-bound sea-chart chest (y = 0..1)
    target.box(4, 0, 4, 93, 1, 47, brass);
    target.box(8, 0, 7, 89, 1, 44, rugNavy);

    // Left: Carved tripod floor stand & big meridian-ring celestial/terrestrial globe (center x = 23, z = 25)
    lathe(target, 23, 25, [[2, 10], [6, 4], [38, 3], [44, 6]], darkTeak);
    for (const [dx, dz] of [[-10, -8], [10, -8], [0, 12]]) {
      strand(target, [[23, 14, 25], [23 + dx, 2, 25 + dz]], darkTeak, 2);
    }
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      target.box(
        23 + Math.round(17 * Math.cos(rad)),
        65,
        25 + Math.round(17 * Math.sin(rad)),
        23 + Math.round(18 * Math.cos(rad)),
        67,
        25 + Math.round(18 * Math.sin(rad)),
        teak
      );
      target.box(
        23 + Math.round(17 * Math.cos(rad)),
        66 + Math.round(17 * Math.sin(rad)),
        25,
        24 + Math.round(17 * Math.cos(rad)),
        67 + Math.round(17 * Math.sin(rad)),
        26,
        brass
      );
    }
    target.box(22, 44, 24, 24, 86, 26, brass);
    target.ellipsoid(23, 66, 25, 14, 14, 14, (x, y, z) => {
      const cont = Math.sin(x * 0.28 + y * 0.14) + Math.cos(z * 0.31 - y * 0.18);
      return cont > 0.45 ? landJade(x, y, z) : oceanLapis(x, y, z);
    });
    lathe(target, 23, 25, [[83, 2], [88, 1]], brass);

    // Right: Brass-armored teak sea-chart drawer chest & scroll cubby (x = 42..91, z = 8..43, y = 2..55)
    target.box(42, 2, 8, 91, 52, 43, teak);
    for (const cx of [42, 89]) {
      for (const cz of [8, 41]) {
        target.box(cx, 2, cz, cx + 2, 52, cz + 2, brass);
      }
    }
    for (let row = 0; row < 3; row += 1) {
      const dy = 7 + row * 14;
      if (includeClosedDrawers) {
        target.box(45, dy, 43, 69, dy + 10, 44, darkTeak);
        relief(target, 46, dy + 1, 44, 22, 8, teak);
        target.box(55, dy + 4, 45, 59, dy + 6, 46, brass);
      } else {
        target.clearBox(45, dy, 13, 69, dy + 10, 44);
      }
    }

    // Recessed sea-chart pigeonhole cubby on right half (x = 72..88) with horizontal shelves & ribboned map scrolls
    target.clearBox(72, 7, 14, 87, 47, 44);
    target.box(72, 20, 14, 87, 21, 43, darkTeak);
    target.box(72, 32, 14, 87, 33, 43, darkTeak);
    for (const [sx, sy] of [[74, 7], [81, 7], [75, 22], [82, 22], [74, 34], [81, 34]]) {
      target.box(sx, sy, 16, sx + 4, sy + 5, 45, parchment);
      target.box(sx, sy, 41, sx + 4, sy + 5, 42, crimson);
    }

    // Chest top (y = 52..55 -> surfaceTopY = 56 * 0.015 = 0.84m): chart at rear-left leaving front x = 44..71, z = 27..43 bare
    target.box(40, 52, 6, 93, 55, 45, darkTeak);
    target.box(43, 56, 8, 66, 57, 24, parchment);
    strand(target, [[46, 57, 12], [54, 57, 17], [62, 57, 21]], oceanLapis, 0);
    strand(target, [[56, 57, 12], [59, 63, 14], [62, 57, 16]], brass, 0);
    // Open mahogany sextant box + mounted brass astrolabe quadrant stand reaching y = 103
    target.box(75, 56, 22, 89, 62, 36, darkTeak);
    target.box(77, 62, 24, 87, 64, 34, brass);
    lathe(target, 81, 14, [[56, 4], [64, 2], [90, 2], [103, 3]], brass);
    target.ellipsoid(81, 90, 14, 8, 8, 1, brass);
  };

  const fullGrid = grid(98, 106, 52, vs);
  stampStaticBody(fullGrid, true);
  if ('lodLevel' in ctx) {
    return finalizeGrid(id, fullGrid, ctx);
  }

  const bodyGrid = grid(98, 106, 52, vs);
  stampStaticBody(bodyGrid, false);
  bodyGrid.pruneFloatingVoxels({ policy: 'largest_component' });

  const drawerParts = [];
  for (let row = 0; row < 3; row += 1) {
    const node = `chart_drawer_${row}`;
    const dg = grid(98, 106, 52, vs);
    const dy = 7 + row * 14;
    // 3D teak chart-drawer tray + rolled sea-charts inside
    dg.box(45, dy, 14, 69, dy + 1, 42, teak);
    dg.box(45, dy + 2, 14, 45, dy + 8, 42, darkTeak);
    dg.box(69, dy + 2, 14, 69, dy + 8, 42, darkTeak);
    dg.box(46, dy + 2, 14, 68, dy + 8, 15, darkTeak);
    dg.box(47, dy + 2, 18, 66, dy + 3, 40, parchment);
    dg.box(50, dy + 4, 24, 62, dy + 4, 26, row % 2 === 0 ? oceanLapis : crimson);
    // Carved front drawer face & brass pull
    dg.box(45, dy, 43, 69, dy + 10, 44, darkTeak);
    relief(dg, 46, dy + 1, 44, 22, 8, teak);
    dg.box(55, dy + 4, 45, 59, dy + 6, 46, brass);
    drawerParts.push({ node, grid: dg });
  }

  return buildArticulatedDualHandle(id, fullGrid, bodyGrid, drawerParts, ctx);
}

// 27. Kitchen Hanging Red-Copper Skillets & Blue-and-White Porcelain Hutch (counter, 3x1)
function buildKitchenHangingCopperPansHutch(id, ctx) {
  const vs = 0.016;
  const g = grid(136, 122, 48, vs);
  const oak = paint('timber', 0x7b5233);
  const darkOak = paint('timber', 0x4c301d);
  const endOak = paint('endgrain', 0x9e7149);
  const copper = paint('metal', 0xc96e3b);
  const brass = paint('metal', 0xd9a846);
  const iron = paint('metal', 0x383f48);
  const porcelain = paint('plaster', 0xf0f4f8);
  const cobalt = paint('glaze', 0x285696);
  const bread = paint('timber', 0xc98a3e);

  // Three-bay base cupboard with louvered doors, iron hinges & 3 cutlery drawers (y = 0..54)
  g.box(4, 0, 5, 131, 4, 42, darkOak);
  g.box(6, 4, 6, 129, 51, 41, oak);
  for (let bay = 0; bay < 3; bay += 1) {
    const bx = 11 + bay * 39;
    // Louvered cabinet door
    g.box(bx, 8, 41, bx + 33, 36, 42, darkOak);
    for (let ly = 11; ly <= 33; ly += 4) {
      g.box(bx + 3, ly, 42, bx + 30, ly + 1, 43, oak);
    }
    g.box(bx + 29, 20, 42, bx + 31, 24, 44, brass);
    g.box(bx, 12, 42, bx + 1, 16, 43, iron);
    g.box(bx, 29, 42, bx + 1, 33, 43, iron);
    // Upper cutlery drawer
    g.box(bx, 40, 41, bx + 33, 48, 42, darkOak);
    relief(g, bx + 1, 41, 42, 31, 6, oak);
    g.box(bx + 14, 43, 43, bx + 19, 45, 44, brass);
  }

  // Overhanging thick oak prep counter slab (y = 52..55)
  g.box(2, 52, 3, 133, 55, 45, darkOak);
  g.box(4, 55, 5, 131, 55, 43, endOak);

  // Countertop props: thick butcher chopping block with crusty bread & 2 cobalt-and-white ginger jars
  g.box(14, 56, 20, 44, 58, 39, endOak);
  g.ellipsoid(28, 61, 29, 9, 4, 6, bread);
  for (const jx of [96, 116]) {
    lathe(
      g,
      jx,
      28,
      [[56, 5], [63, 7], [70, 5], [73, 4]],
      (x, y, z) => ((y + x) % 4 === 0 ? cobalt(x, y, z) : porcelain(x, y, z))
    );
  }
  g.clearBox(47, 56, 11, 88, 78, 44);

  // Tall upper open hutch frame, mid porcelain shelf & top wrought-iron hanging pan rail (y = 56..120)
  g.box(6, 56, 5, 129, 117, 8, darkOak);
  for (const ux of [6, 126]) {
    g.box(ux, 56, 8, ux + 3, 117, 28, oak);
  }
  g.box(9, 80, 8, 126, 82, 24, oak);
  g.box(4, 117, 4, 131, 120, 31, darkOak);

  // Three blue-and-white porcelain canisters & stacked bowls on mid shelf (y = 83..96)
  for (const px of [24, 48, 72]) {
    lathe(
      g,
      px,
      16,
      [[83, 4], [89, 6], [94, 3], [96, 4]],
      (x, y, z) => ((y + z) % 3 === 0 ? cobalt(x, y, z) : porcelain(x, y, z))
    );
  }
  for (const bx of [96, 112]) {
    lathe(g, bx, 16, [[83, 3], [88, 6], [90, 6]], porcelain);
  }

  // Forged iron pot bar under top cornice suspending hammered red-copper skillets, saucepan & brass ladles
  g.box(9, 112, 26, 126, 114, 28, iron);
  const pans = [
    [24, 10, 94],
    [52, 8, 97],
    [78, 7, 99],
  ];
  for (const [kx, radius, panY] of pans) {
    // Iron S-hook + long forged handle + round hammered red-copper skillet body
    g.box(kx, 106, 26, kx + 1, 113, 27, iron);
    g.box(kx, panY + radius - 2, 26, kx + 1, 107, 27, brass);
    g.ellipsoid(kx, panY, 27, radius, radius, 2, copper);
    g.ellipsoid(kx, panY, 28, radius - 2, radius - 2, 1, brass);
  }
  // Hanging brass soup ladles on right side of rail
  for (const lx of [100, 114]) {
    g.box(lx, 96, 26, lx, 113, 27, brass);
    g.ellipsoid(lx, 94, 27, 3, 3, 2, copper);
  }

  return finalizeGrid(id, g, ctx);
}

// 28. Inn Guestroom Copper Washbasin, Pitcher, Towel-Rail & Mirror Vanity (storage_chest, 2x1)
function buildInnCopperWashbasinMirrorVanity(id, ctx) {
  const vs = 0.015;
  const g = grid(94, 114, 48, vs);
  const walnut = paint('timber', 0x543521);
  const birch = paint('timber', 0x9b7049);
  const marble = paint('plaster', 0xebe6dc);
  const copper = paint('metal', 0xc96f3c);
  const brass = paint('metal', 0xd9a846);
  const mirrorGlass = paint('glaze', 0xa8cde0);
  const towel = paint('silk', 0xe6dec8);
  const blueStripe = paint('silk', 0x2c5a8f);

  const reliefMat = (x, y, z, w, h, color, mat) => {
    for (let i = 0; i < 2; i += 1) {
      strand(
        g,
        [
          [x + i, y + i, z + i],
          [x + w - i, y + i, z + i],
          [x + w - i, y + h - i, z + i],
          [x + i, y + h - i, z + i],
          [x + i, y + i, z + i],
        ],
        color,
        0,
        mat
      );
    }
  };

  // Turned cabriole legs & twin-door walnut-and-birch linen vanity cabinet (x = 12..86, z = 6..41, y = 0..50)
  for (const lx of [13, 82]) {
    for (const lz of [7, 37]) {
      lathe(g, lx + 1, lz + 1, [[0, 2], [5, 1], [10, 3]], walnut, 'timber');
    }
  }
  g.box(12, 10, 6, 86, 48, 41, walnut, 'timber');
  for (const dx of [16, 51]) {
    g.box(dx, 14, 41, dx + 30, 44, 42, birch, 'timber');
    reliefMat(dx + 1, 15, 42, 28, 28, walnut, 'timber');
    g.box(dx + 13, 28, 43, dx + 16, 31, 44, brass, 'brass');
  }

  // Side brass towel bar (x = 4..12) draping a blue-striped linen hand towel via continuous drape()
  g.box(4, 44, 12, 12, 46, 14, brass, 'brass');
  g.box(4, 44, 34, 12, 46, 36, brass, 'brass');
  g.box(4, 44, 13, 6, 46, 35, brass, 'brass');
  drape(g, 18, 28, (u, v) => [
    4 + (v > 14 ? 2 : 0),
    46 - (v <= 14 ? v : 28 - v) - (v > 14 ? 2 : 0),
    15 + u,
  ], (x, y, z) => (y % 7 === 0 ? blueStripe(x, y, z) : towel(x, y, z)), 'fabric');

  // Chamfered cream marble vanity slab (y = 49..52)
  g.box(10, 49, 4, 88, 52, 44, marble, 'ashlar');

  // Hammered dry red-copper washbasin, slender copper ewer pitcher & ceramic soap dish
  lathe(g, 44, 27, [[53, 8], [57, 13], [60, 15]], copper, 'brass');
  g.ellipsoid(44, 58, 27, 11, 2, 11, copper, 'brass');
  g.clearBox(36, 57, 19, 52, 60, 35);
  lathe(g, 72, 26, [[53, 5], [60, 7], [67, 3], [72, 4]], copper, 'brass');
  strand(g, [[76, 70, 26], [81, 66, 26], [78, 58, 26]], brass, 1, 'brass');
  g.box(18, 53, 25, 27, 55, 33, marble, 'glaze');
  g.ellipsoid(22, 56, 29, 3, 2, 2, towel, 'plaster');

  // Carved gilt-and-walnut tilting oval vanity mirror frame on twin scroll uprights (y = 53..112)
  for (const mx of [24, 72]) {
    g.box(mx, 53, 8, mx + 3, 88, 12, walnut, 'timber');
    lathe(g, mx + 1, 10, [[88, 3], [92, 2]], brass, 'brass');
  }
  g.box(24, 82, 9, 74, 84, 11, brass, 'brass');
  g.ellipsoid(49, 84, 11, 20, 26, 2, walnut, 'timber');
  g.ellipsoid(49, 84, 12, 17, 23, 2, brass, 'brass');
  g.ellipsoid(49, 84, 13, 14, 20, 1, mirrorGlass, 'glass');
  // Crown crest finial at top of mirror frame
  g.ellipsoid(49, 110, 11, 5, 3, 2, brass, 'brass');

  return finalizeGrid(id, g, ctx);
}

// 29. Merchant Guild Iron-Grille Abacus & Sealing-Wax Teller Counter (counter, 3x1)
function buildGuildAbacusLedgerTellerCounter(id, ctx) {
  const vs = 0.016;
  const g = grid(136, 108, 50, vs);
  const mahogany = paint('timber', 0x613024);
  const darkWood = paint('timber', 0x3e1e16);
  const walnut = paint('timber', 0x7a4733);
  const wrought = paint('metal', 0x333942);
  const brass = paint('metal', 0xdba948);
  const crimson = paint('glaze', 0xa82630);
  const paper = paint('plaster', 0xeee4ca);

  // Heavy mahogany teller counter base with customer-facing guild brass crest medallion (y = 0..56)
  g.box(2, 0, 4, 133, 4, 45, darkWood);
  g.box(4, 4, 6, 131, 54, 43, mahogany);
  for (const bx of [10, 92]) {
    g.box(bx, 10, 43, bx + 32, 48, 44, walnut);
    relief(g, bx + 1, 11, 44, 30, 36, brass);
  }
  // Central guild bronze-and-gold crest plaque
  g.box(48, 10, 43, 87, 48, 44, darkWood);
  relief(g, 50, 12, 44, 35, 34, brass);
  g.ellipsoid(67, 29, 45, 9, 11, 1, brass);

  // Teller-side (-Z) recessed knee bay & double-shelf ledger cubby
  g.clearBox(46, 5, 6, 90, 48, 30);
  g.box(10, 24, 8, 44, 26, 32, walnut);
  for (let i = 0; i < 4; i += 1) {
    g.box(13 + i * 7, 27, 10, 18 + i * 7, 40, 28, i % 2 === 0 ? crimson : mahogany);
  }

  // Polished mahogany & brass-edged counter deck (y = 55..58)
  g.box(1, 55, 2, 134, 58, 47, darkWood);
  g.box(1, 56, 47, 134, 57, 48, brass);

  // Wrought-iron & brass security grille cage with central arched pass-through deal window (y = 59..106)
  for (const px of [6, 48, 86, 128]) {
    g.box(px, 59, 36, px + 3, 102, 40, wrought);
    lathe(g, px + 1, 38, [[102, 3], [106, 1]], brass);
  }
  g.box(6, 98, 37, 131, 101, 39, wrought);
  g.box(6, 74, 37, 48, 76, 39, brass);
  g.box(89, 74, 37, 128, 76, 39, brass);
  // Vertical iron grille bars flanking central pass-through opening (x = 51..86 left clear y = 59..78)
  for (let x = 12; x <= 45; x += 5) {
    g.box(x, 59, 38, x + 1, 98, 38, wrought);
  }
  for (let x = 92; x <= 125; x += 5) {
    g.box(x, 59, 38, x + 1, 98, 38, wrought);
  }
  for (let x = 51; x <= 85; x += 1) {
    const archY = 78 + Math.round(7 * Math.sin(((x - 51) * Math.PI) / 34));
    g.box(x, archY, 37, x, 80 + Math.round(7 * Math.sin(((x - 51) * Math.PI) / 34)), 39, brass);
    if (x % 5 === 1) g.box(x, archY + 2, 38, x + 1, 98, 38, wrought);
  }

  // Teller desk instruments behind grille: brass abacus, crimson ledger, wax sticks, seal & coin tray
  g.box(16, 59, 14, 38, 61, 30, darkWood);
  for (let r = 19; r <= 35; r += 3) {
    g.box(r, 61, 15, r, 61, 29, brass);
    g.set(r, 62, 18 + (r % 3), 0xf0c254);
  }
  g.box(52, 59, 6, 82, 61, 23, crimson);
  g.box(54, 61, 8, 66, 62, 21, paper);
  g.box(68, 61, 8, 80, 62, 21, paper);
  g.clearBox(52, 59, 25, 84, 77, 46);
  // Sealing-wax sticks, brass stamp & iron-bound gold-coin tray
  g.box(88, 59, 16, 98, 60, 20, crimson);
  lathe(g, 93, 26, [[59, 2], [65, 1], [67, 2]], brass);
  g.box(104, 59, 14, 124, 62, 30, wrought);
  for (const cx of [109, 115, 120]) {
    lathe(g, cx, 22, [[62, 2], [66, 2]], brass);
  }

  return finalizeGrid(id, g, ctx);
}

// 30. Smithy Pleated Oxhide Bellows & Glowing Anthracite Coal Forge (cooking_hearth, 2x2)
function buildSmithyLeatherBellowsCoalForge(id, ctx) {
  const vs = 0.017;
  const g = grid(92, 114, 84, vs);
  const firebrick = paint('tile', 0x7b3a2e);
  const basalt = paint('ashlar', 0x484f58);
  const oak = paint('timber', 0x6f472a);
  const oxhide = paint('silk', 0x593622);
  const wrought = paint('metal', 0x343a42);
  const copper = paint('metal', 0xc86f3c);
  const brass = paint('metal', 0xd8a646);
  const ember = paint('glaze', 0xf56a1c);

  // Unified basalt smithy hearth floor apron (x = 4..87, z = 4..79, y = 0..4)
  g.box(4, 0, 4, 87, 4, 79, basalt);

  // Right-side red-firebrick & basalt anthracite coal forge (x = 42..85, z = 10..72, y = 4..44)
  g.box(42, 4, 10, 85, 40, 72, firebrick);
  g.box(41, 4, 9, 86, 9, 73, basalt);
  g.box(41, 38, 9, 86, 42, 73, basalt);
  // Recessed coal trough with glowing white-orange anthracite & heated iron bar
  g.box(48, 39, 18, 78, 43, 62, wrought);
  g.ellipsoid(63, 44, 40, 12, 3, 18, ember, 'emissive_ember');
  for (let z = 26; z <= 54; z += 5) {
    g.box(61, 46, z, 65, 47, z + 2, 0xffe066, 'emissive_ember');
  }
  strand(g, [[63, 45, 42], [63, 46, 77]], wrought, 1);
  strand(g, [[63, 45, 36], [63, 45, 46]], 0xffb838, 1, 'emissive_ember');

  // Right-side forged iron tool bar hanging fire poker & coal shovel
  g.box(85, 36, 20, 88, 38, 62, wrought);
  g.box(87, 12, 28, 88, 37, 29, wrought);
  g.box(87, 14, 50, 88, 37, 51, wrought);
  g.box(86, 10, 48, 89, 15, 53, wrought);

  // Riveted sheet-iron pyramid smoke hood on 4 corner stanchions rising to y = 112
  for (const sx of [44, 82]) {
    for (const sz of [12, 68]) {
      g.box(sx, 42, sz, sx + 2, 68, sz + 2, wrought);
    }
  }
  for (let step = 0; step < 16; step += 1) {
    const y0 = 68 + step * 2;
    g.box(43 + step, y0, 11 + step, 84 - step, y0 + 1, 70 - step, wrought);
  }
  g.box(57, 100, 26, 70, 112, 54, wrought);
  g.box(55, 110, 24, 72, 112, 56, copper);

  // Left-side timber cradle & triple-pleated oxhide leather bellows + copper tuyere nozzle (x = 8..44)
  for (const lx of [10, 34]) {
    g.box(lx, 4, 22, lx + 3, 28, 26, oak);
    g.box(lx, 4, 54, lx + 3, 28, 58, oak);
  }
  g.box(10, 25, 22, 37, 28, 58, oak);
  // Copper blast nozzle penetrating forge side wall
  g.box(35, 33, 38, 45, 37, 43, copper);

  for (let x = 10; x <= 36; x += 1) {
    const t = (x - 10) / 26;
    const h = Math.round(16 * (1 - t * 0.65));
    const rib = x % 4 === 0 ? 1 : 0;
    g.box(x, 28, 24 + Math.round(t * 8), x, 30, 56 - Math.round(t * 8), oak);
    g.box(x, 31, 25 + Math.round(t * 8) - rib, x, 31 + h, 55 - Math.round(t * 8) + rib, oxhide);
    g.box(x, 32 + h, 24 + Math.round(t * 8), x, 34 + h, 56 - Math.round(t * 8), oak);
    if (x % 6 === 0) g.set(x, 34 + h, 40, brass(x, 34 + h, 40));
  }
  // Long oak & wrought-iron hand pump lever arching forward for smith operation
  g.box(21, 4, 15, 25, 68, 19, oak);
  strand(g, [[23, 65, 17], [23, 60, 40], [23, 52, 72]], oak, 1);
  g.box(22, 46, 39, 24, 60, 41, wrought);

  // Iron coal bucket under bellows stand
  lathe(g, 23, 40, [[4, 6], [14, 8]], wrought);
  g.ellipsoid(23, 14, 40, 6, 2, 6, basalt);

  return finalizeGrid(id, g, ctx);
}

// 31. Carved Four-Poster Emerald-Velvet Draped Double Bed with Foot Chest (bed_rest, 2x3, d >= 1.8m, drapes >= 4, LOD0 <= 92k)
function buildCarvedFourPosterDrapedBed(id, ctx = {}) {
  const vs = 0.018;
  const g = grid(104, 128, 128, vs);
  const rawDarkWalnut = paint('timber', 0x472c1b);
  const rawWalnut = paint('timber', 0x6b4329);
  const rawGold = paint('metal', 0xdca948);
  const rawIron = paint('metal', 0x3d444e);
  const rawEmerald = paint('silk', 0x1f5c47);
  const rawCream = paint('silk', 0xefe4ca);
  const rawBrocade = paint('silk', 0xcfa043);
  const rawMattress = paint('plaster', 0xf4ecda);
  const band = (fn, sx, sy, sz) => (x, y, z) =>
    fn(Math.floor(x / sx) * sx, Math.floor(y / sy) * sy, Math.floor(z / sz) * sz);
  const darkWalnut = band(rawDarkWalnut, 6, 6, 8);
  const walnut = band(rawWalnut, 6, 6, 8);
  const gold = band(rawGold, 6, 4, 6);
  const iron = band(rawIron, 6, 6, 6);
  const emeraldVelvet = band(rawEmerald, 5, 10, 6);
  const creamSilk = band(rawCream, 8, 8, 10);
  const brocadeGold = band(rawBrocade, 6, 8, 8);
  const mattress = band(rawMattress, 8, 6, 10);

  // Carved walnut bedstead rails & Pierced Leaf-Scroll Headboard (x = 8..95, y = 7..22, z = 8..108)
  g.box(8, 7, 8, 95, 21, 108, darkWalnut);
  g.box(7, 21, 7, 96, 23, 109, gold);

  for (let x = 8; x <= 95; x += 1) {
    const arch = Math.round(15 * Math.sin(((x - 8) * Math.PI) / 87));
    g.box(x, 23, 8, x, 48 + arch, 12, rawDarkWalnut);
    if (x > 22 && x < 81 && (x - 51) % 14 === 0) {
      g.clearBox(x, 34, 8, x + 3, 41 + Math.round(arch * 0.35), 12);
    }
    g.box(x, 23, 105, x, 31 + Math.round(arch * 0.2), 108, darkWalnut);
  }
  g.ellipsoid(51, 38, 13, 7, 4, 1, rawGold);

  // Channel-quilted feather mattress, twin embroidered bolster pillows & gold-brocade foot runner
  g.box(10, 24, 13, 93, 34, 104, mattress);
  for (const qz of [40, 58]) {
    g.box(14, 34, qz, 89, 35, qz + 8, creamSilk);
  }
  for (const px of [31, 72]) {
    g.box(px - 15, 34, 17, px + 15, 40, 30, creamSilk);
    g.box(px - 13, 40, 21, px + 13, 41, 28, emeraldVelvet);
  }
  g.box(9, 34, 76, 94, 37, 102, brocadeGold);
  g.box(9, 37, 81, 94, 38, 84, gold);
  g.box(9, 37, 95, 94, 38, 98, gold);

  // Integrated iron-strapped walnut foot blanket chest (z = 108..125 -> exact Z span 3..125 = 123 cells)
  g.box(16, 0, 108, 87, 19, 123, walnut);
  g.box(15, 19, 107, 88, 22, 124, darkWalnut);
  for (const sx of [22, 51, 80]) {
    g.box(sx, 1, 108, sx + 2, 22, 124, iron);
  }
  g.box(49, 14, 124, 54, 19, 125, rawGold);

  // Four lathe-turned walnut corner posts (exact 98x126x123 span)
  for (const px of [8, 95]) {
    for (const pz of [8, 108]) {
      lathe(
        g,
        px,
        pz,
        [[0, 5], [6, 4], [11, 5], [24, 4], [32, 3], [98, 3], [106, 5], [116, 3], [125, 1]],
        darkWalnut
      );
      for (const gy of [7, 25, 99, 110]) {
        g.ellipsoid(px, gy, pz, 5, 2, 5, gold);
      }
    }
  }

  // Coffered canopy tester deck, arched cornice & emerald-velvet valances
  g.box(8, 107, 8, 95, 111, 108, darkWalnut);
  for (const pz of [8, 108]) {
    for (let x = 8; x <= 95; x += 1) {
      const arch = Math.round(6 * Math.sin(((x - 8) * Math.PI) / 87));
      g.box(x, 106, pz - 2, x, 111 + arch, pz + 2, darkWalnut);
      g.box(x, 110 + arch, pz - 3, x, 112 + arch, pz + 3, gold);
      const val = 101 + (Math.floor((x - 8) / 15) % 2 === 0 ? 0 : 2);
      g.box(x, val, pz - 2, x, 106, pz + 2, emeraldVelvet);
    }
  }
  for (const px of [8, 95]) {
    g.box(px - 2, 105, 8, px + 2, 111, 108, darkWalnut);
    g.box(px - 3, 109, 8, px + 3, 111, 108, gold);
  }

  // 4 Emerald-velvet gold-trimmed corner curtains + 1 full-coverage vaulted canopy silk liner (5 drapes >= 4!)
  for (const px of [8, 95]) {
    for (const pz of [8, 108]) {
      const sx = px === 8 ? 1 : -1;
      const sz = pz === 8 ? 1 : -1;
      drape(
        g,
        14,
        78,
        (u, v) => [
          px + sx * (2 + Math.round(u * (0.44 + 0.34 * Math.pow((v - 46) / 46, 2)))),
          105 - v,
          pz + sz * (3 + (u % 6 < 3 ? 0 : 1)),
        ],
        (x, y, z) => (y >= 42 && y <= 45 ? brocadeGold(x, y, z) : emeraldVelvet(x, y, z))
      );
    }
  }
  drape(
    g,
    81,
    94,
    (u, v) => [
      11 + u,
      105 + Math.round(2 * Math.sin((Math.PI * u) / 81)),
      11 + v,
    ],
    creamSilk
  );

  return finalizeGrid(id, g, ctx);
}

// 32. Bakery Four-Tier Slatted Pastry, Pie & Sourdough Cooling Rack (display_shelf, 2x1)
function buildBakeryTieredPastryCoolingRack(id, ctx) {
  const vs = 0.015;
  const g = grid(94, 122, 46, vs);
  const beech = paint('timber', 0xa27448);
  const darkBeech = paint('timber', 0x664428);
  const rattan = paint('thatch', 0xb89256);
  const iron = paint('metal', 0x3b424c);
  const brass = paint('metal', 0xdba948);
  const tin = paint('metal', 0x9aa4ae);
  const crust = paint('timber', 0xc97f2e);
  const honeyCrust = paint('glaze', 0xd9922b);
  const berry = paint('glaze', 0x9e2436);
  const flour = paint('plaster', 0xf3ede0);

  // Woven bakery floor mat & iron-shod caster feet spanning z = 3..42 (40 cells >= 32!)
  g.box(6, 0, 3, 87, 2, 42, darkBeech);
  g.box(10, 2, 28, 83, 3, 41, rattan);

  // Four beechwood uprights with iron corner boots & arched top brass wheat-sheaf bakery plaque
  for (const px of [8, 82]) {
    for (const pz of [6, 32]) {
      g.box(px, 2, pz, px + 3, 7, pz + 3, iron);
      g.box(px, 7, pz, px + 3, 112, pz + 3, beech);
    }
    for (const sy of [12, 42, 72, 102]) {
      g.box(px, sy, 9, px + 3, sy + 3, 32, darkBeech);
    }
  }
  g.box(8, 110, 18, 85, 114, 22, darkBeech);
  for (let x = 26; x <= 67; x += 1) {
    const arch = Math.round(7 * Math.sin(((x - 26) * Math.PI) / 41));
    g.box(x, 113, 19, x, 114 + arch, 22, darkBeech);
  }
  relief(g, 30, 112, 22, 33, 5, brass);

  // Tier 0 (y = 12..36): Bottom deck with 2 tied linen flour sacks & baker's rolling pin
  g.box(11, 13, 7, 82, 15, 34, darkBeech);
  for (const fx of [28, 56]) {
    g.ellipsoid(fx, 23, 21, 10, 8, 8, flour);
    g.ellipsoid(fx, 31, 21, 4, 3, 4, flour);
    g.box(fx - 4, 29, 17, fx + 4, 30, 25, crust);
  }
  g.box(68, 16, 13, 79, 18, 16, beech);

  // Tiers 1..3 (y = 42, 72, 102): Slatted rattan cooling trays loaded with loaves, pies & croissants
  for (const sy of [42, 72, 102]) {
    g.box(11, sy, 7, 82, sy + 2, 34, darkBeech);
    for (let z = 9; z <= 32; z += 3) {
      g.box(12, sy + 2, z, 81, sy + 3, z + 1, rattan);
    }
  }

  // Tier 1 (y = 45..46): Three sourdough boules on left/center slats + smooth solid pastry board on right (x=60..81, z=8..33)
  g.box(60, 42, 8, 81, 45, 33, beech);
  for (const bx of [19, 34, 49]) {
    g.ellipsoid(bx, 48, 21, 6, 5, 8, crust);
    g.box(bx - 3, 52, 20, bx + 3, 53, 22, flour);
  }
  g.clearBox(60, 46, 8, 81, 70, 33);

  // Tier 2 (y = 76): Three raspberry lattice pies in tin pans
  for (const px of [24, 47, 70]) {
    lathe(g, px, 21, [[76, 7], [79, 9]], tin);
    g.ellipsoid(px, 79, 21, 7, 2, 7, berry);
    for (const off of [-3, 0, 3]) {
      g.box(px - 6, 80, 21 + off, px + 6, 81, 21 + off, honeyCrust);
      g.box(px + off, 80, 15, px + off, 81, 27, honeyCrust);
    }
  }

  // Tier 3 (y = 106): Honey-glazed braided loaves & golden crescent croissants
  for (const cx of [25, 47, 69]) {
    g.ellipsoid(cx, 108, 17, 8, 4, 4, honeyCrust);
    strand(g, [[cx - 5, 107, 28], [cx, 108, 25], [cx + 5, 107, 28]], crust, 2);
  }

  return finalizeGrid(id, g, ctx);
}

// 33. Entryway Adventurer Cloak, Storm-Lantern, Coat-Tree & Boot Bench (storage_chest, 2x1)
function buildEntrywayCloakLanternBootBench(id, ctx) {
  const vs = 0.015;
  const g = grid(94, 136, 48, vs);
  const oak = paint('timber', 0x785032);
  const darkOak = paint('timber', 0x4b301d);
  const coirMat = paint('thatch', 0x9c7b48);
  const cloakGreen = paint('silk', 0x29593c);
  const leather = paint('silk', 0x5c3620);
  const darkBoot = paint('silk', 0x362218);
  const brass = paint('metal', 0xd8a846);
  const iron = paint('metal', 0x383f48);
  const lanternGlow = paint('glaze', 0xffc84a);

  // Entryway floor runner & woven coir boot-scraper mat spanning z = 3..44 (42 cells >= 32!)
  g.box(4, 0, 3, 89, 2, 44, darkOak);
  g.box(14, 2, 29, 79, 3, 42, coirMat);

  // High-back hall-tree bench sides, shoe cubby & brass-latched storage seat (y = 2..36, z = 5..28)
  g.box(6, 2, 5, 10, 132, 28, darkOak);
  g.box(83, 2, 5, 87, 132, 28, darkOak);
  g.box(10, 4, 6, 83, 6, 27, oak);
  g.box(46, 6, 6, 48, 32, 27, darkOak);
  g.box(8, 32, 5, 85, 36, 30, oak);
  g.box(44, 33, 30, 49, 35, 31, brass);

  // Two pairs of tall leather riding boots tucked into lower shoe cubbies (y = 7..24)
  for (const bx of [20, 29, 58, 67]) {
    g.box(bx, 7, 13, bx + 5, 22, 19, darkBoot);
    g.box(bx, 7, 19, bx + 5, 11, 25, darkBoot);
    g.box(bx, 20, 13, bx + 5, 22, 20, leather);
  }

  // Double-buckled leather adventurer rucksack resting on right side of bench seat
  g.ellipsoid(68, 46, 19, 10, 10, 7, leather);
  for (const sx of [64, 72]) {
    g.box(sx, 38, 25, sx + 1, 52, 26, darkBoot);
    g.box(sx, 43, 26, sx + 1, 45, 27, brass);
  }

  // Side oak umbrella & walking-staff stand attached on right flank (x = 87..92)
  g.box(87, 2, 12, 92, 42, 24, darkOak);
  g.clearBox(88, 6, 14, 91, 42, 22);
  strand(g, [[89, 6, 17], [90, 56, 18], [92, 58, 18]], oak, 1);

  // Tall tongue-and-groove wainscot backboard, top hat-shelf & crown cornice (y = 36..134)
  for (let x = 10; x <= 82; x += 1) {
    g.box(x, 36, 6, x, 128, 9, x % 7 === 0 ? darkOak : oak);
  }
  g.box(8, 114, 9, 85, 117, 25, darkOak);
  g.box(5, 129, 4, 88, 134, 29, darkOak);
  relief(g, 12, 130, 29, 69, 3, brass);

  // Wide-brimmed leather traveler hat perched on top shelf (x = 32, y = 118..126)
  g.ellipsoid(32, 119, 17, 10, 1, 9, leather);
  lathe(g, 32, 17, [[119, 6], [125, 5]], darkBoot);
  g.ellipsoid(32, 120, 17, 6, 1, 6, brass);

  // Four brass coat hooks (y = 104) hanging a forest-green wool cloak (drape) & glowing storm lantern
  for (const hx of [22, 40, 58, 74]) {
    g.box(hx, 102, 9, hx + 2, 106, 13, brass);
  }
  drape(g, 20, 56, (u, v) => {
    const spread = Math.round((u - 10) * (0.4 + (v / 56) * 0.8));
    return [
      23 + spread,
      104 - v,
      11 + Math.round(3 * Math.sin((u / 20) * Math.PI) + (v / 56) * 4),
    ];
  }, cloakGreen);

  // Hanging brass storm lantern on right hook (x = 75, y = 80..103)
  g.box(74, 96, 12, 76, 103, 14, iron);
  g.box(71, 94, 10, 79, 96, 18, brass);
  g.box(72, 84, 11, 78, 93, 17, lanternGlow, 'emissive_glass');
  g.box(71, 81, 10, 79, 83, 18, brass);

  return finalizeGrid(id, g, ctx);
}

// 34. Cellar Larder Waxed Cheese Wheels, Cured Ham & Spice Basket Rack (storage_chest, 2x1)
function buildLarderWaxedCheeseCuredHamRack(id, ctx) {
  const vs = 0.015;
  const g = grid(94, 124, 48, vs);
  const smokedOak = paint('timber', 0x6e472b);
  const darkOak = paint('timber', 0x452b19);
  const bluestone = paint('ashlar', 0x565f6a);
  const wicker = paint('thatch', 0x9b7945);
  const redWax = paint('glaze', 0xad2630);
  const cheesePaste = paint('plaster', 0xf0c648);
  const agedGouda = paint('glaze', 0xd6962c);
  const curedHam = paint('silk', 0x8a3324);
  const bone = paint('plaster', 0xeae0c8);
  const iron = paint('metal', 0x383f48);
  const stoneware = paint('glaze', 0x6e543e);

  // Damp-proof bluestone plinth blocks & smoked-oak cellar rack frame (z = 4..43 -> 40 cells >= 32!)
  for (const px of [6, 82]) {
    g.box(px, 0, 4, px + 6, 5, 43, bluestone);
    g.box(px + 1, 5, 6, px + 5, 120, 10, darkOak);
    g.box(px + 1, 5, 37, px + 5, 120, 41, darkOak);
    for (const sy of [10, 52, 86, 116]) {
      g.box(px + 1, sy, 10, px + 5, sy + 4, 37, darkOak);
    }
  }
  for (const sy of [11, 53, 87]) {
    g.box(11, sy, 7, 83, sy + 3, 40, smokedOak);
  }
  g.box(5, 117, 5, 89, 121, 42, darkOak);

  // Bottom Shelf (y = 14): Two woven spice/garlic baskets & stoneware pickle crock
  for (const [bx, fillTone] of [[26, bone], [54, redWax]]) {
    lathe(g, bx, 24, [[14, 9], [23, 11], [29, 11]], wicker);
    g.ellipsoid(bx, 29, 24, 9, 3, 9, fillTone);
  }
  lathe(g, 74, 24, [[14, 5], [24, 7], [31, 5], [34, 6]], stoneware);

  // Middle Shelf (y = 56 -> surfaceTopY = 57 * 0.015 = 0.855m): Cheese wheels flanking bare central cutting bay x=40..59
  for (let y = 57; y <= 68; y += 1) {
    for (let z = 13; z <= 35; z += 1) {
      for (let x = 14; x <= 36; x += 1) {
        const dx = x - 25;
        const dz = z - 24;
        if (dx * dx + dz * dz <= 100) {
          const cutWedge = dx > 0 && dz > 0 && dx > dz * 0.4;
          if (cutWedge) continue;
          const innerFace = (dx >= 0 && dz > 0) || (dz >= 0 && dx > 0);
          const c = (innerFace && y < 68 && y > 57) ? cheesePaste(x, y, z) : redWax(x, y, z);
          g.set(x, y, z, c);
        }
      }
    }
  }
  g.box(30, 57, 29, 37, 62, 35, cheesePaste);
  lathe(g, 71, 23, [[57, 10], [66, 10]], agedGouda);
  lathe(g, 71, 23, [[67, 7], [75, 7]], redWax);
  g.clearBox(39, 57, 9, 59, 85, 39);

  // Upper Shelf (y = 90) & Top Rafter Iron Meat Hooks (y = 117): Smoked hams & linked sausage strings
  for (const jx of [22, 72]) {
    lathe(g, jx, 16, [[90, 4], [98, 5], [102, 3]], stoneware);
  }
  // Forged iron meat rail under top crossbeam (y = 114, z = 28)
  g.box(11, 114, 27, 83, 116, 29, iron);
  for (const hx of [34, 52]) {
    g.box(hx, 108, 28, hx + 1, 115, 28, iron);
    g.box(hx, 103, 27, hx + 1, 109, 29, bone);
    g.ellipsoid(hx, 94, 28, 6, 10, 5, curedHam);
  }
  // Linked cured sausage chain draped between hooks (x = 64..76)
  g.box(64, 109, 28, 64, 115, 28, iron);
  g.box(76, 109, 28, 76, 115, 28, iron);
  strand(g, [[64, 109, 28], [67, 100, 28], [70, 96, 28], [73, 100, 28], [76, 109, 28]], curedHam, 2);

  return finalizeGrid(id, g, ctx);
}

export const PART2_FURNISHING_SPECS = Object.freeze({
  c5_furn_tavern_double_cask_tankard_rack: {
    vs: 0.015,
    span: [93, 125, 45],
    build: buildTavernDoubleCaskTankardRack,
  },
  c5_furn_masonry_fireplace_irons_log_basket: {
    vs: 0.016,
    span: [93, 131, 46],
    build: buildMasonryFireplaceIronsLogBasket,
  },
  c5_furn_heraldic_tapestry_polearm_rack: {
    vs: 0.016,
    span: [88, 128, 40],
    build: buildHeraldicTapestryPolearmRack,
  },
  c5_furn_alchemist_alembic_rainbow_vials_bench: {
    vs: 0.015,
    span: [94, 101, 44],
    build: buildAlchemistAlembicRainbowVialsBench,
  },
  c5_furn_tailor_dressform_silk_bolts_table: {
    vs: 0.016,
    span: [87, 102, 78],
    build: buildTailorDressformSilkBoltsTable,
  },
  c5_furn_corner_terracotta_fern_candelabrum: {
    vs: 0.014,
    span: [53, 116, 48],
    build: buildCornerTerracottaFernCandelabrum,
  },
  c5_furn_wrought_iron_wagonwheel_chandelier_stand: {
    vs: 0.017,
    span: [76, 134, 76],
    build: buildWroughtIronWagonwheelChandelierStand,
  },
  c5_furn_apothecary_rafter_herb_drying_frame: {
    vs: 0.015,
    span: [90, 125, 42],
    build: buildApothecaryRafterHerbDryingFrame,
  },
  c5_furn_navigator_octagonal_globe_chart_chest: {
    vs: 0.015,
    span: [90, 104, 44],
    build: buildNavigatorOctagonalGlobeChartChest,
  },
  c5_furn_kitchen_hanging_copper_pans_hutch: {
    vs: 0.016,
    span: [132, 121, 43],
    build: buildKitchenHangingCopperPansHutch,
  },
  c5_furn_inn_copper_washbasin_mirror_vanity: {
    vs: 0.015,
    span: [85, 114, 41],
    build: buildInnCopperWashbasinMirrorVanity,
  },
  c5_furn_guild_abacus_ledger_teller_counter: {
    vs: 0.016,
    span: [134, 107, 47],
    build: buildGuildAbacusLedgerTellerCounter,
  },
  c5_furn_smithy_leather_bellows_coal_forge: {
    vs: 0.017,
    span: [86, 113, 76],
    build: buildSmithyLeatherBellowsCoalForge,
  },
  c5_furn_carved_four_poster_draped_bed: {
    vs: 0.018,
    span: [98, 126, 123],
    build: buildCarvedFourPosterDrapedBed,
  },
  c5_furn_bakery_tiered_pastry_cooling_rack: {
    vs: 0.015,
    span: [82, 122, 40],
    build: buildBakeryTieredPastryCoolingRack,
  },
  c5_furn_entryway_cloak_lantern_boot_bench: {
    vs: 0.015,
    span: [90, 135, 42],
    build: buildEntrywayCloakLanternBootBench,
  },
  c5_furn_larder_waxed_cheese_cured_ham_rack: {
    vs: 0.015,
    span: [85, 122, 40],
    build: buildLarderWaxedCheeseCuredHamRack,
  },
});


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left'))
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
          });
        }
        if (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') {
          return Object.freeze({ ...p, pin: 'top' });
        }
        return p;
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _atFwUpgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c5_furn_alchemist_alembic_rainbow_vials_bench: Object.freeze({ mod: _atFwMod0, vs: 0.02, span: Object.freeze([74, 75, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.74, y: 0, z: -0.32 }), max: Object.freeze({ x: 0.74, y: 1.5, z: 0.32 }) }), oneArg: false }),
  c5_furn_tailor_dressform_silk_bolts_table: Object.freeze({ mod: _atFwMod1, vs: 0.02, span: Object.freeze([77, 80, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.77, y: 0, z: -0.32 }), max: Object.freeze({ x: 0.77, y: 1.6, z: 0.32 }) }), oneArg: false }),
});


const _WT_HM_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _wtHmR5 = (n) => +n.toFixed(5);

function _wtHmColor(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(/^#/, '0x');
    const parsed = Number.parseInt(cleaned, 16);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function _isWtHmAtomicV1(a) {
  return Boolean(a && typeof a === 'object' && a.version === 1 && ('ports' in a) !== ('item' in a));
}

function _collectWtHmChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectWtHmChildNames(child, out);
  }
  return out;
}

function _finalizeWtHmHandle(handle, cfg) {
  if (!handle) return handle;
  const mod = cfg.mod;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos || scanSeen.has(pos)) continue;
        scanSeen.add(pos);
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (pos && !seenPos.has(pos)) {
            seenPos.add(pos);
            for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          }
          if (buf?.bounds?.min && buf.bounds.max && !seenBounds.has(buf.bounds)) {
            seenBounds.add(buf.bounds);
            buf.bounds.min.y = _wtHmR5(buf.bounds.min.y + deltaY);
            buf.bounds.max.y = _wtHmR5(buf.bounds.max.y + deltaY);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max && !seenBounds.has(handle.object3D.bounds)) {
        seenBounds.add(handle.object3D.bounds);
        handle.object3D.bounds.min.y = _wtHmR5(handle.object3D.bounds.min.y + deltaY);
        handle.object3D.bounds.max.y = _wtHmR5(handle.object3D.bounds.max.y + deltaY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max && !seenBounds.has(bb)) {
            seenBounds.add(bb);
            bb.min.y = _wtHmR5(bb.min.y + deltaY);
            bb.max.y = _wtHmR5(bb.max.y + deltaY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectWtHmChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _WT_HM_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || typeof p.color === 'string' || typeof p.tint === 'string'))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
          });
        }
        return Object.freeze({ ...p, tint });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) =>
        p &&
        ((!Array.isArray(p.position) && Number.isFinite(p.cx)) ||
          (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') ||
          typeof p.color === 'string' ||
          typeof p.tint === 'string')
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return Object.freeze({ ...p, tint, pin });
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? cfg.vs ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic !== undefined) {
    if (cfg.atomicV1 && _isWtHmAtomicV1(rawAtomic)) {
      handle.atomicSpec = rawAtomic;
    } else {
      handle.atomicMetadata = handle.atomicMetadata ?? rawAtomic;
      delete handle.atomicSpec;
    }
  }
  if (cfg.waterLayout) {
    handle.waterLayout = cfg.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildWtHmDelegate(idOrCtx, maybeCtx, cfg) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const origInspect = opts.inspectGrid;
  const mergedCtx = {
    ...opts,
    lodLevel: opts.lodLevel ?? opts.lod ?? 0,
    ...(cfg.clearZeroColorVoxels
      ? {
          inspectGrid(g, tag) {
            if (g?.cells) {
              for (let i = 0; i < g.cells.length; i += 1) {
                if (g.cells[i] === 0x01000000) g.cells[i] = 0;
              }
            }
            return origInspect?.(g, tag);
          },
        }
      : {}),
  };
  return _finalizeWtHmHandle(cfg.mod.build(mergedCtx), cfg);
}

function _upgradeWtHmEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _wtHmUpgrade(base, (idOrCtx, maybeCtx) => _buildWtHmDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const bounds = cfg.bounds;
  const halfW = _wtHmR5((bounds.max.x - bounds.min.x) * 0.5);
  const halfD = _wtHmR5((bounds.max.z - bounds.min.z) * 0.5);
  const heightM = _wtHmR5(bounds.max.y - bounds.min.y);
  let colliders = up.colliders;
  let buildingMeta = up.buildingMeta;
  if (base.buildingMeta) {
    const baseCol = base.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: base.id, floorId: 0, revision: 1, tag: 'structure_solid' };
    colliders = Object.freeze([
      Object.freeze({
        ...baseCol,
        id: `${base.id}_wthm_solid`,
        isTrigger: false,
        bounds,
      }),
    ]);
    buildingMeta = Object.freeze({
      ...base.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 0,
      floors: Object.freeze([
        Object.freeze({
          ...(base.buildingMeta.floors?.[0] || { id: `${base.id}_floor_0`, kind: 'floor', floorId: 0, walkable: true }),
          minX: -halfW,
          maxX: halfW,
          minZ: -halfD,
          maxZ: halfD,
          y: 0,
        }),
      ]),
      colliders,
      portals: Object.freeze(
        (base.buildingMeta.portals || []).map((p, idx) =>
          idx === 0 ? Object.freeze({ ...p, position: Object.freeze({ x: 0, y: 0, z: halfD }) }) : p
        )
      ),
      zeroFloatingVoxelsVerified: true,
    });
  }
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : { heightM }),
      ...(colliders ? { colliders } : {}),
    };
    if (cfg.atomicV1 && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  } else if (base.buildingMeta && mergedFm) {
    mergedFm = Object.freeze({ ...mergedFm, colliders, heightM });
  }
  const modSpec = cfg.mod.spec;
  const modAtomic = cfg.mod.atomicSpec;
  const waterBasin = modSpec?.waterBasin ?? cfg.waterBasin;
  const out = {
    ...up,
    bounds,
    colliders,
    allowSubmergedBelowZero: false,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(modSpec ? { spec: modSpec } : {}),
    ...(cfg.mod.facadePlan ? { facadePlan: cfg.mod.facadePlan } : {}),
    ...(cfg.mod.interiorMeta ? { interiorMeta: cfg.mod.interiorMeta } : {}),
    ...(cfg.mod.facilities ? { facilities: cfg.mod.facilities } : {}),
    ...(cfg.mod.kineticMetadata ? { kineticMetadata: cfg.mod.kineticMetadata } : {}),
    ...(cfg.atomicV1 && _isWtHmAtomicV1(modAtomic) ? { atomicSpec: modAtomic } : {}),
    ...(!cfg.atomicV1 && modAtomic ? { atomicMetadata: modAtomic } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(waterBasin ? { waterBasin } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (!cfg.atomicV1) delete out.atomicSpec;
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _WT_HM_DELEGATES = Object.freeze({
  c5_furn_inn_copper_washbasin_mirror_vanity: Object.freeze({ mod: _wtHmMod0, clearZeroColorVoxels: true, vs: 0.015, span: Object.freeze([88, 112, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.66, y: 0, z: -0.39 }), max: Object.freeze({ x: 0.66, y: 1.68, z: 0.39 }) }), atomicV1: true }),
  c5_furn_masonry_fireplace_irons_log_basket: Object.freeze({ mod: _wtHmMod1, vs: 0.02, span: Object.freeze([104, 133, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -1.04, y: 0, z: -0.48 }), max: Object.freeze({ x: 1.04, y: 2.66, z: 0.48 }) }), atomicV1: true }),
  c5_furn_smithy_leather_bellows_coal_forge: Object.freeze({ mod: _wtHmMod2, vs: 0.02, span: Object.freeze([140, 125, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -1.4, y: 0, z: -0.8 }), max: Object.freeze({ x: 1.4, y: 2.5, z: 0.8 }) }) }),
});

export function upgradeFurnishingPart2Entry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  const spec = PART2_FURNISHING_SPECS[entry.id];
  if (!spec) return entry;
  const heightM = +(spec.span[1] * spec.vs).toFixed(5);
  return upgrade(entry, spec.build, spec.vs, spec.span, {
    createInstance() {
      const inst = entry.createInstance();
      inst.heightM = heightM;
      return inst;
    },
  });
}
