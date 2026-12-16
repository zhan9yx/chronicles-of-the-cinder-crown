/**
 * @file src/content/packs/furnishings/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 07 Carbon-01: Part 1/2 V3 Mastercraft builders (first 17 furnishings)
 * for `pack_c1_furnishings_interior_fixtures`.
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
import { upgrade as _atFwUpgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at4_04_clockwork_alchemical_workbench.js';
import { upgrade as _wtHmUpgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './hm_01_dwarven_bellows_forge.js';
import * as _wtHmMod1 from './hm_01_copperpot_cooking_hearth.js';
import * as _wtHmMod2 from './hm_01_roasting_spit_hearth.js';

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
  const articulatedParts = Object.freeze(partEntries.map((p) => p.node));
  fullHandle.articulatedParts = articulatedParts;
  return {
    ...fullHandle,
    articulatedParts,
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

// 1. Oak Abacus Shopkeeper Ledger Counter (counter, 3x1)
function buildOakAbacusShopCounter(id, ctx) {
  const vs = 0.016;
  const g = grid(136, 78, 56, vs);
  const whiteOak = paint('timber', 0x7b5334);
  const darkOak = paint('timber', 0x4b301d);
  const walnut = paint('timber', 0x623d24);
  const endOak = paint('endgrain', 0x8f6642);
  const brass = paint('metal', 0xd6a545);
  const iron = paint('metal', 0x454d57);
  const leather = paint('silk', 0x6b2f28);
  const paper = paint('plaster', 0xeadfc5);
  const crimson = paint('glaze', 0xa82830);
  const slate = paint('ashlar', 0x545c66);

  // Chamfered moisture plinth & floor runners
  g.box(2, 0, 4, 133, 4, 49, darkOak);
  g.box(4, 5, 6, 131, 55, 46, whiteOak);

  // Customer-facing (+Z) 3-bay recessed wainscot paneling with carved mouldings
  for (let bay = 0; bay < 3; bay += 1) {
    const x0 = 10 + bay * 40;
    const x1 = x0 + 34;
    g.box(x0, 10, 46, x1, 49, 48, darkOak);
    g.box(x0 + 3, 13, 47, x1 - 3, 46, 48, walnut);
    relief(g, x0 + 4, 14, 48, 26, 31, brass);
    // Diamond centre boss per panel
    g.ellipsoid((x0 + x1) >> 1, 29, 49, 4, 5, 1, endOak);
    g.set((x0 + x1) >> 1, 29, 50, 0xe6b85c);
  }

  // Pilasters & riveted iron/brass corner brackets
  for (const px of [4, 46, 86, 128]) {
    g.box(px, 5, 45, px + 3, 55, 49, darkOak);
  }
  for (const cx of [3, 130]) {
    for (const cz of [5, 46]) {
      for (const cy of [6, 28, 50]) {
        g.box(cx, cy, cz, cx + 2, cy + 4, cz + 3, iron);
        g.set(cx + 1, cy + 2, cz + 3, 0xe2b454);
      }
    }
  }

  // Clerk-side (-Z) open knee-well, ledger shelves & twin lockable cash drawers
  g.clearBox(12, 6, 6, 82, 38, 34);
  g.box(12, 22, 10, 82, 24, 34, walnut);
  // Stacked archive ledgers on lower cubby shelf
  for (let i = 0; i < 6; i += 1) {
    const lx = 16 + i * 10;
    const bookPaint = paint('silk', i % 2 === 0 ? 0x7c2d2a : 0x2b4d66);
    g.box(lx, 25, 12, lx + 7, 36, 28, bookPaint);
    g.box(lx + 1, 26, 11, lx + 6, 35, 12, paper);
  }
  // Twin upper cash drawers + right strongbox bay
  for (const dx of [14, 50, 88]) {
    g.box(dx, 41, 5, dx + 30, 52, 8, walnut);
    relief(g, dx + 2, 42, 4, 26, 9, darkOak);
    strand(g, [[dx + 11, 47, 4], [dx + 13, 45, 2], [dx + 17, 45, 2], [dx + 19, 47, 4]], brass, 1);
    g.set(dx + 15, 49, 4, 0xf2c96b);
  }

  // Bullnose overhanging thick oak & walnut counter slab
  g.box(1, 56, 2, 134, 60, 52, walnut);
  g.box(2, 61, 3, 133, 61, 51, endOak);
  g.box(1, 57, 52, 134, 59, 53, brass);

  // Desktop Prop 1: 13-rod rosewood & brass-bead abacus (x = 14..38, z = 18..36)
  g.box(14, 62, 18, 38, 64, 36, darkOak);
  g.clearBox(16, 63, 20, 36, 64, 34);
  g.box(15, 62, 29, 37, 64, 30, walnut);
  for (let r = 0; r < 9; r += 1) {
    const rx = 17 + r * 2;
    g.box(rx, 62, 19, rx, 63, 35, brass);
    g.set(rx, 64, 22 + (r % 3), 0xe6b852);
    g.set(rx, 64, 25 + ((r + 1) % 3), 0xd49c3d);
    g.set(rx, 64, 32 + (r % 2), 0xe6b852);
  }

  // Desktop Prop 2: Open cowhide master ledger, inkwell, quill & wax seal pad (x = 46..82)
  g.box(46, 62, 14, 80, 63, 38, leather);
  g.box(48, 64, 16, 62, 65, 36, paper);
  g.box(64, 64, 16, 78, 65, 36, paper);
  g.box(62, 63, 15, 64, 65, 37, leather);
  for (let row = 19; row <= 33; row += 3) {
    g.box(50, 65, row, 60, 65, row, slate);
    g.box(66, 65, row, 76, 65, row, row === 25 ? crimson : slate);
  }
  // Crimson wax-seal pad + turned brass seal stamp + porcelain inkpot & feather quill
  g.box(84, 62, 16, 94, 63, 26, crimson);
  lathe(g, 89, 21, [[63, 2], [66, 1], [69, 2]], brass);
  lathe(g, 89, 35, [[62, 3], [65, 3], [67, 2]], slate);
  strand(g, [[89, 66, 35], [92, 71, 37], [95, 75, 39]], paper, 1);

  // Desktop Prop 3: Merchant brass balance scale with twin suspended pans (x = 98..126)
  g.box(106, 62, 22, 118, 64, 34, darkOak);
  lathe(g, 112, 28, [[64, 3], [68, 2], [75, 1]], brass);
  g.box(100, 74, 28, 124, 75, 28, brass);
  for (const sx of [101, 123]) {
    strand(g, [[sx, 74, 28], [sx - 2, 68, 26]], brass, 0);
    strand(g, [[sx, 74, 28], [sx + 2, 68, 30]], brass, 0);
    g.ellipsoid(sx, 67, 28, 4, 1, 4, brass);
  }
  // Iron-bound coin strongbox on far right corner
  g.box(102, 62, 38, 128, 70, 49, iron);
  g.box(104, 63, 39, 126, 69, 48, darkOak);
  g.box(113, 65, 48, 117, 68, 50, brass);

  return finalizeGrid(id, g, ctx);
}

// 2. Ironwood Riveted Tavern L-Bar Counter (counter, 3x2)
function buildIronwoodRivetedBarCounter(id, ctx) {
  const vs = 0.018;
  const g = grid(132, 76, 96, vs);
  const ironwood = paint('timber', 0x4a2d1d);
  const darkStave = paint('timber', 0x331e13);
  const honeyOak = paint('timber', 0x8b5e38);
  const copper = paint('metal', 0xc56f3d);
  const brass = paint('metal', 0xd9a846);
  const wrought = paint('metal', 0x3b424c);
  const slate = paint('ashlar', 0x4f565f);
  const towel = paint('silk', 0xe8dec6);
  const amber = paint('glaze', 0xd88827);
  const foam = paint('plaster', 0xf6f0de);

  // Unified L-shaped stone & ironwood floor threshold connecting main front bar + left return wing + foot-rail
  g.box(6, 0, 8, 125, 3, 89, slate);
  // Main front bar body (x = 12..121, z = 48..78) & left return wing (x = 12..42, z = 10..78)
  g.box(12, 3, 48, 121, 56, 78, ironwood);
  g.box(12, 3, 10, 42, 56, 52, ironwood);

  // Recessed charred-stave customer facade panels & copper rivet straps
  for (let b = 0; b < 3; b += 1) {
    const x0 = 46 + b * 24;
    g.box(x0, 9, 77, x0 + 19, 49, 79, darkStave);
    relief(g, x0 + 1, 10, 79, 17, 38, copper);
  }
  for (let b = 0; b < 2; b += 1) {
    const z0 = 16 + b * 28;
    g.box(11, 9, z0, 13, 49, z0 + 21, darkStave);
    relief(g, 10, 10, z0 + 1, 1, 38, copper);
  }
  // Vertical forged iron & copper-riveted straps
  for (const rx of [13, 42, 68, 92, 118]) {
    g.box(rx, 4, 78, rx + 2, 55, 80, wrought);
    for (let y = 8; y <= 52; y += 9) g.set(rx + 1, y, 80, 0xd8834f);
  }

  // Customer wraparound brass foot-rail on forged floor brackets (+Z front & -X side)
  for (const bx of [20, 54, 86, 116]) {
    g.box(bx, 3, 78, bx + 2, 10, 87, wrought);
  }
  g.box(18, 9, 85, 119, 11, 87, brass);
  for (const bz of [16, 48, 78]) {
    g.box(5, 3, bz, 12, 10, bz + 2, wrought);
  }
  g.box(5, 9, 15, 7, 11, 87, brass);

  // Bartender interior duckboard shelves, bottle niche & chilled keg bay
  g.clearBox(44, 4, 48, 116, 42, 64);
  g.box(44, 22, 50, 116, 24, 64, honeyOak);
  for (let i = 0; i < 6; i += 1) {
    const bx = 50 + i * 10;
    lathe(g, bx, 56, [[25, 3], [32, 3], [35, 1], [38, 1]], i % 2 === 0 ? amber : paint('glaze', 0x2d6b4f));
  }
  // Small tapped reserve cask under return wing
  for (let z = 18; z <= 38; z += 1) {
    g.ellipsoid(28, 15, z, 8, 8, 1, honeyOak);
  }
  g.box(20, 14, 22, 36, 16, 23, wrought);
  g.box(20, 14, 33, 36, 16, 34, wrought);

  // Overhanging copper-rimmed polished L-shaped bar slab
  g.box(9, 57, 45, 124, 61, 83, honeyOak);
  g.box(9, 57, 8, 45, 61, 50, honeyOak);
  g.box(9, 58, 83, 124, 60, 84, copper);
  g.box(8, 58, 8, 9, 60, 84, copper);

  // Triple swan-neck brass draft beer tower + perforated copper drip grate (x = 64..92)
  g.box(62, 62, 56, 92, 63, 72, copper);
  for (let gx = 65; gx <= 89; gx += 3) {
    for (let gz = 59; gz <= 69; gz += 3) g.set(gx, 63, gz, 0x2b241f);
  }
  g.box(71, 63, 58, 83, 71, 63, brass);
  for (const tx of [73, 77, 81]) {
    strand(g, [[tx, 70, 61], [tx, 74, 63], [tx, 74, 67], [tx, 71, 68]], brass, 1);
    g.box(tx, 73, 62, tx, 75, 62, tx === 77 ? ironwood : amber);
  }

  // Draped linen bar towel over front counter lip (continuous drape)
  drape(g, 14, 18, (u, v) => [
    98 + u,
    v < 5 ? 62 : 62 - (v - 4),
    v < 5 ? 77 + v : 84 + Math.round(Math.sin(u * 0.7)),
  ], towel);

  // Foaming oak & iron-hooped ale tankards + snack bowl on return counter
  for (const [mx, mz] of [[50, 68], [112, 66], [26, 28]]) {
    lathe(g, mx, mz, [[62, 4], [69, 4], [70, 3]], ironwood);
    g.box(mx - 4, 64, mz - 1, mx + 4, 65, mz + 1, brass);
    g.ellipsoid(mx, 70, mz, 3, 2, 3, foam);
    strand(g, [[mx + 4, 68, mz], [mx + 6, 66, mz], [mx + 4, 63, mz]], brass, 0);
  }
  lathe(g, 26, 44, [[62, 4], [64, 6], [66, 6]], copper);
  g.ellipsoid(26, 66, 44, 4, 2, 4, amber);

  return finalizeGrid(id, g, ctx);
}

// 3. Tiered Carved Walnut Curio Display Shelf / Bogujia (display_shelf, 2x1)
function buildTieredCurioDisplayShelf(id, ctx) {
  const vs = 0.015;
  const g = grid(92, 126, 40, vs);
  const walnut = paint('timber', 0x563522);
  const rosewood = paint('timber', 0x6e3b26);
  const maple = paint('timber', 0xb68a58);
  const brass = paint('metal', 0xd6a648);
  const bronze = paint('metal', 0x7b6a44);
  const celadon = paint('glaze', 0x7fb59d);
  const coral = paint('glaze', 0xd6483e);
  const crystal = paint('glaze', 0x74d4f2);
  const brocade = paint('silk', 0x8f2e3a);

  // Carved bracket plinth, front silk runner step & twin-door base cabinet (y = 0..28, z = 2..37)
  g.box(4, 0, 2, 87, 2, 37, walnut);
  g.box(8, 2, 31, 83, 3, 37, brocade);
  g.box(4, 2, 4, 14, 5, 34, walnut);
  g.box(77, 2, 4, 87, 5, 34, walnut);
  g.box(4, 4, 4, 87, 7, 34, walnut);
  g.box(6, 7, 8, 85, 28, 31, rosewood);
  for (const dx of [9, 47]) {
    relief(g, dx, 9, 31, 34, 17, maple);
    g.box(dx + 15, 16, 32, dx + 18, 19, 33, brass);
  }
  g.box(4, 28, 6, 87, 30, 33, walnut);

  // Outer Bogujia frame uprights & stepped crown cornice
  for (const ux of [6, 83]) {
    g.box(ux, 30, 8, ux + 2, 118, 11, walnut);
    g.box(ux, 30, 28, ux + 2, 118, 31, walnut);
    for (let y = 36; y <= 114; y += 16) g.box(ux, y, 11, ux + 2, y + 1, 28, walnut);
  }
  g.box(4, 118, 6, 87, 121, 33, walnut);
  g.box(14, 121, 9, 77, 124, 30, rosewood);
  relief(g, 16, 121, 30, 59, 3, brass);

  // Staggered asymmetrical Bogujia shelves & vertical dividers creating genuine open display voids
  // Shelf A (left mid, y=56), Shelf B (right lower-mid, y=46), Shelf C (center-right high, y=76), Shelf D (left high, y=94)
  g.box(8, 56, 8, 54, 58, 31, rosewood);
  g.box(52, 30, 8, 54, 58, 31, walnut);

  g.box(38, 46, 8, 83, 48, 31, rosewood);
  g.box(38, 46, 8, 40, 78, 31, walnut);

  g.box(38, 76, 8, 83, 78, 31, rosewood);
  g.box(62, 78, 8, 64, 118, 31, walnut);

  g.box(8, 94, 8, 64, 96, 31, rosewood);
  g.box(28, 58, 8, 30, 96, 31, walnut);

  // Pierced fretwork corner spandrels inside shelf bays
  for (const [sx, sy] of [[9, 53], [80, 43], [80, 73], [9, 91], [9, 115], [80, 115]]) {
    g.box(sx, sy, 29, sx + 3, sy + 2, 30, maple);
  }

  // Curio 1: Tall celadon long-neck vase in lower-left bay (x=17, y=31..53, leaving bare display deck x=25..37)
  lathe(g, 17, 19, [[31, 4], [35, 7], [42, 6], [47, 2], [52, 3]], celadon);

  // Curio 2: Tied brocade scroll box & jade tablet in lower-right bay (x=68, y=31..43)
  g.box(60, 31, 14, 78, 36, 25, brocade);
  g.box(68, 31, 13, 70, 37, 26, brass);

  // Curio 3: Branching scarlet coral specimen on dark stand in mid-right bay (x=62, y=49..74)
  g.box(55, 49, 15, 69, 52, 24, walnut);
  strand(g, [[62, 52, 19], [60, 60, 19], [54, 68, 17], [51, 72, 16]], coral, 1);
  strand(g, [[60, 60, 19], [66, 67, 21], [71, 72, 22]], coral, 1);
  strand(g, [[63, 63, 20], [63, 71, 17]], coral, 1);

  // Curio 4: Astral crystal orb on brass tripod in mid-left bay (x=18, y=59..78)
  g.box(13, 59, 15, 23, 62, 24, brass);
  g.ellipsoid(18, 68, 19, 6, 6, 6, crystal, 'emissive_glass');

  // Curio 5: Chased antique bronze mirror on wooden easel in center bay (x=45, y=79..93)
  g.box(39, 79, 16, 51, 81, 23, walnut);
  g.ellipsoid(45, 87, 19, 6, 6, 2, bronze);
  g.ellipsoid(45, 87, 21, 4, 4, 1, brass);

  // Curio 6: Gilt incense burner & twin porcelain tea caddies on top bays (y=97..116, 79..112)
  lathe(g, 24, 19, [[97, 3], [101, 6], [106, 5], [109, 3], [112, 1]], brass);
  lathe(g, 46, 19, [[97, 4], [104, 4], [106, 2]], paint('glaze', 0x2b558c));
  lathe(g, 73, 19, [[79, 4], [87, 5], [93, 2], [96, 3]], paint('glaze', 0xd9c9a3));

  return finalizeGrid(id, g, ctx);
}

// 4. Apothecary Multi-Drawer Herb & Glazed Tincture Cabinet (5x4 articulated storage_chest, 2x1)
function buildApothecaryHerbDrawerCabinet(id, ctx = {}) {
  const vs = 0.015;
  const camphor = paint('timber', 0x6e472b);
  const darkWood = paint('timber', 0x452a19);
  const cedar = paint('timber', 0x8d5d38);
  const slate = paint('ashlar', 0x4f5861);
  const brass = paint('metal', 0xd8a848);
  const porcelain = paint('plaster', 0xf0eadc);
  const emerald = paint('glaze', 0x2d8f68);
  const cobalt = paint('glaze', 0x2b5c9e);
  const amber = paint('glaze', 0xd68928);
  const ruby = paint('glaze', 0xa82e3e);
  const herbGreen = paint('thatch', 0x5c7c3e);
  const lavender = paint('silk', 0x7b5c96);

  const stampStaticBody = (target, includeClosedDrawers) => {
    // Footed base & 5x4 apothecary herb drawer chest carcass (y = 0..56)
    target.box(4, 0, 5, 91, 5, 39, darkWood);
    target.box(6, 5, 6, 89, 55, 37, camphor);
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        const x0 = 9 + col * 16;
        const y0 = 8 + row * 11;
        if (includeClosedDrawers) {
          target.box(x0, y0, 37, x0 + 13, y0 + 8, 38, cedar);
          target.box(x0 + 3, y0 + 5, 39, x0 + 10, y0 + 7, 39, porcelain);
          target.box(x0 + 5, y0 + 2, 39, x0 + 8, y0 + 3, 40, brass);
        } else {
          // Carve authentic interior drawer pocket leaving solid camphor stiles & rails
          target.clearBox(x0, y0, 15, x0 + 13, y0 + 8, 38);
        }
      }
    }

    // Slate compounding waist counter (y = 56..59 -> surfaceTopY = 60 * 0.015 = 0.90m)
    target.box(3, 56, 4, 92, 59, 41, slate);

    // Waist counter tools shifted slightly to leave bare compounding zone x = 22..47, z = 27..40
    lathe(target, 14, 32, [[60, 4], [63, 3], [67, 5]], brass);
    strand(target, [[14, 64, 32], [17, 71, 34]], brass, 1);
    target.box(50, 60, 27, 64, 62, 39, porcelain);
    target.box(56, 60, 26, 58, 62, 40, darkWood);
    target.box(52, 62, 31, 55, 62, 35, herbGreen);
    lathe(target, 75, 32, [[60, 3], [69, 1]], brass);
    target.box(68, 68, 32, 82, 69, 32, brass);
    strand(target, [[68, 68, 32], [68, 64, 32]], brass, 0);
    strand(target, [[82, 68, 32], [82, 64, 32]], brass, 0);
    target.ellipsoid(68, 64, 32, 3, 1, 3, brass);
    target.ellipsoid(82, 64, 32, 3, 1, 3, brass);

    // Recessed upper glazed tincture hutch (y = 60..130, z = 6..24)
    target.box(6, 60, 6, 89, 125, 9, darkWood);
    target.box(6, 60, 6, 9, 125, 24, camphor);
    target.box(86, 60, 6, 89, 125, 24, camphor);
    target.box(46, 60, 9, 49, 122, 23, darkWood);
    for (const sy of [80, 101]) {
      target.box(9, sy, 9, 86, sy + 2, 23, cedar);
    }
    // Moulded crown pediment with brass finial plaque
    target.box(4, 125, 5, 91, 128, 26, darkWood);
    target.box(18, 128, 7, 77, 131, 24, camphor);
    relief(target, 24, 128, 25, 47, 3, brass);

    // Rainbow tincture bottles & glowing elixirs across upper hutch shelves
    const bottleSpecs = [
      [16, 60, emerald, true], [26, 60, amber, false], [36, 60, cobalt, true],
      [56, 60, ruby, false], [68, 60, emerald, false], [78, 60, amber, true],
      [15, 83, cobalt, false], [25, 83, ruby, true], [37, 83, porcelain, false],
      [56, 83, amber, false], [67, 83, cobalt, true], [78, 83, emerald, false],
      [18, 104, porcelain, false], [32, 104, emerald, true],
    ];
    for (const [bx, by, tone, glow] of bottleSpecs) {
      lathe(
        target,
        bx,
        16,
        [[by, 3], [by + 8, 4], [by + 11, 1], [by + 13, 2]],
        tone,
        glow ? 'emissive_glass' : 1
      );
      target.set(bx, by + 14, 16, 0xc89e63);
    }

    // Hanging dried lavender & sage bundles under top right shelf
    for (const [hx, tone] of [[57, herbGreen], [68, lavender], [79, herbGreen]]) {
      strand(target, [[hx, 124, 18], [hx, 118, 18]], brass, 0);
      target.ellipsoid(hx, 113, 18, 3, 6, 3, tone);
    }
  };

  const fullGrid = grid(96, 132, 44, vs);
  stampStaticBody(fullGrid, true);
  if ('lodLevel' in ctx) {
    return finalizeGrid(id, fullGrid, ctx);
  }

  const bodyGrid = grid(96, 132, 44, vs);
  stampStaticBody(bodyGrid, false);
  bodyGrid.pruneFloatingVoxels({ policy: 'largest_component' });

  const herbFills = [herbGreen, lavender, amber, camphor];
  const drawerParts = [];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const node = `drawer_r${row}_c${col}`;
      const dg = grid(96, 132, 44, vs);
      const x0 = 9 + col * 16;
      const y0 = 8 + row * 11;
      // 3D cedar herb-drawer box tray + sorted dried herbs inside
      dg.box(x0, y0, 16, x0 + 13, y0 + 1, 36, cedar);
      dg.box(x0, y0 + 2, 16, x0, y0 + 6, 36, darkWood);
      dg.box(x0 + 13, y0 + 2, 16, x0 + 13, y0 + 6, 36, darkWood);
      dg.box(x0 + 1, y0 + 2, 16, x0 + 12, y0 + 6, 17, darkWood);
      dg.box(x0 + 2, y0 + 2, 19, x0 + 11, y0 + 4, 34, herbFills[(row + col) % herbFills.length]);
      // Front drawer faceplate, white porcelain label plaque & brass pull knob
      dg.box(x0, y0, 37, x0 + 13, y0 + 8, 38, cedar);
      dg.box(x0 + 3, y0 + 5, 39, x0 + 10, y0 + 7, 39, porcelain);
      dg.box(x0 + 5, y0 + 2, 39, x0 + 8, y0 + 3, 40, brass);
      drawerParts.push({ node, grid: dg });
    }
  }

  return buildArticulatedDualHandle(id, fullGrid, bodyGrid, drawerParts, ctx);
}

// 5. Copperanvil Double-Bellows Coal Forge & Anvil Station (workbench_anvil, 2x2)
function buildDwarvenBellowsForgeAnvil(id, ctx) {
  const vs = 0.017;
  const g = grid(112, 108, 104, vs);
  const basalt = paint('ashlar', 0x4b515a);
  const granite = paint('ashlar', 0x676f78);
  const firebrick = paint('tile', 0x7c382a);
  const oak = paint('timber', 0x6e482b);
  const endOak = paint('endgrain', 0x8c623f);
  const oxhide = paint('silk', 0x5c3724);
  const steel = paint('metal', 0x707b88);
  const darkIron = paint('metal', 0x353b43);
  const copper = paint('metal', 0xc7703d);
  const brass = paint('metal', 0xd8a645);
  const ember = paint('glaze', 0xf26419);
  const water = paint('glaze', 0x3a7ca5);

  // Unified basalt smithy hearth floor apron connecting forge, bellows, anvil stump & quench tub
  g.box(4, 0, 4, 107, 4, 99, basalt);
  g.box(8, 4, 8, 103, 5, 95, granite);

  // Rear-left arched coal forge & stepped chimney hood (x = 8..60, z = 8..54)
  g.box(8, 5, 8, 60, 38, 54, basalt);
  g.box(12, 36, 12, 56, 42, 50, firebrick);
  // Glowing coal bed & white-hot forge heart
  g.ellipsoid(34, 42, 31, 16, 4, 13, darkIron);
  g.ellipsoid(34, 44, 31, 13, 3, 10, ember, 'emissive_ember');
  for (let i = 0; i < 9; i += 1) {
    g.set(26 + (i * 5) % 17, 46, 25 + (i * 7) % 12, 0xffd15c, 'emissive_ember');
  }

  // Masonry side pillars & corbeled copper-banded chimney smoke hood (y = 39..106)
  g.box(8, 39, 8, 16, 70, 52, basalt);
  g.box(52, 39, 8, 60, 70, 52, basalt);
  g.box(8, 39, 8, 60, 70, 16, basalt);
  for (let step = 0; step < 12; step += 1) {
    const y0 = 70 + step * 2;
    const inset = step;
    g.box(8 + inset, y0, 8 + Math.floor(inset * 0.5), 60 - inset, y0 + 1, 52 - inset * 2, granite);
  }
  g.box(20, 72, 50, 48, 74, 52, copper);
  g.box(22, 94, 14, 46, 106, 30, basalt);
  g.box(20, 104, 12, 48, 106, 32, copper);

  // Rear-right twin-chamber pleated leather & oak bellows + rocker lever (x = 64..102, z = 12..52)
  g.box(64, 5, 18, 100, 22, 46, oak);
  // Iron tuyere blast pipe linking bellows nozzle into forge hearth
  g.box(58, 28, 29, 70, 32, 33, darkIron);
  // Lower, middle & inclined top oak bellows paddles with pleated oxhide ribs
  for (let x = 66; x <= 98; x += 1) {
    const t = (x - 66) / 32;
    const spread = Math.round(4 + t * 11);
    const fold = (x % 4 === 0) ? 1 : 0;
    g.box(x, 22, 20 - Math.round(t * 3), x, 24, 44 + Math.round(t * 3), oak);
    g.box(x, 25, 22 - fold, x, 25 + spread, 42 + fold, oxhide);
    g.box(x, 26 + spread, 20 - Math.round(t * 3), x, 28 + spread, 44 + Math.round(t * 3), oak);
    g.box(x, 29 + spread, 22 - fold, x, 29 + spread * 2, 42 + fold, oxhide);
    g.box(x, 30 + spread * 2, 20 - Math.round(t * 3), x, 32 + spread * 2, 44 + Math.round(t * 3), brass);
  }
  // Overhead bellows rocker stanchion & pull handle
  g.box(82, 5, 12, 86, 78, 16, oak);
  strand(g, [[84, 76, 14], [84, 72, 32], [84, 66, 56]], oak, 1);
  strand(g, [[84, 54, 32], [84, 71, 32]], darkIron, 0);
  strand(g, [[84, 65, 56], [84, 48, 56]], brass, 0);

  // Front-center iron-hooped oak stump & double-horn London-pattern steel anvil (x = 46, z = 74)
  lathe(g, 46, 74, [[5, 13], [16, 12], [28, 12]], oak);
  g.ellipsoid(46, 28, 74, 12, 1, 12, endOak);
  for (const hy of [10, 23]) {
    g.box(33, hy, 62, 59, hy + 2, 86, darkIron);
  }
  // Sculpted steel anvil feet, waist, table, hardy hole, round horn (-X) & flat bick (+X)
  g.box(37, 29, 68, 55, 32, 80, darkIron);
  g.box(41, 33, 70, 51, 38, 78, steel);
  g.box(34, 39, 69, 58, 44, 79, steel);
  for (let h = 1; h <= 13; h += 1) {
    const r = Math.max(1, Math.round(5 * (1 - h / 14)));
    g.ellipsoid(34 - h, 42, 74, 1, r, r, steel);
  }
  for (let h = 1; h <= 9; h += 1) {
    const w = Math.max(1, 5 - Math.floor(h / 2));
    g.box(58 + h, 41, 74 - w, 58 + h, 44, 74 + w, steel);
  }
  // Glowing forged blade blank, cross-peen hammer & smith's tongs on anvil face
  g.box(39, 45, 72, 52, 45, 74, ember, 'emissive_ember');
  g.box(48, 45, 76, 54, 47, 78, darkIron);
  strand(g, [[51, 46, 78], [51, 45, 86]], oak, 1);

  // Front-left basalt & end-grain oak smithing ingot/tool work-ledge (x = 8..20, y = 5..44, z = 54..90 -> surfaceTopY = 0.765m)
  g.box(8, 5, 54, 20, 41, 90, basalt);
  g.box(8, 42, 54, 20, 44, 90, endOak);

  // Front-right iron-hooped oak quench barrel filled with water (x = 84, z = 74)
  lathe(g, 84, 74, [[5, 11], [18, 13], [30, 12]], oak);
  g.ellipsoid(84, 28, 74, 10, 2, 10, water);
  for (const by of [10, 24]) {
    strand(g, [[72, by, 74], [76, by, 63], [84, by, 61], [92, by, 63], [96, by, 74], [92, by, 85], [84, by, 87], [76, by, 85], [72, by, 74]], darkIron, 1);
  }

  return finalizeGrid(id, g, ctx);
}

// 6. Clockwork Condenser Alchemical & Perfumery Workbench (workbench_anvil, 2x1)
function buildClockworkAlchemicalWorkbench(id, ctx) {
  const vs = 0.015;
  const g = grid(104, 114, 52, vs);
  const walnut = paint('timber', 0x583722);
  const oak = paint('timber', 0x7c5233);
  const slate = paint('ashlar', 0x454e59);
  const copper = paint('metal', 0xc9703d);
  const brass = paint('metal', 0xdca946);
  const iron = paint('metal', 0x3b424c);
  const emerald = paint('glaze', 0x2bbf7e);
  const amber = paint('glaze', 0xe29526);
  const cobalt = paint('glaze', 0x3374c4);
  const amethyst = paint('glaze', 0x8c4ec9);
  const paper = paint('plaster', 0xefe5cc);

  // Heavy mortised walnut trestle legs, lower carboy stretcher shelf & copper-bound slate top
  for (const lx of [6, 93]) {
    g.box(lx, 0, 6, lx + 4, 52, 10, walnut);
    g.box(lx, 0, 40, lx + 4, 52, 44, walnut);
    g.box(lx, 12, 10, lx + 4, 15, 40, walnut);
  }
  g.box(10, 13, 10, 93, 15, 40, oak);
  // Under-bench wicker-wrapped glass reagent carboys & copper kettle
  lathe(g, 26, 25, [[16, 6], [26, 8], [33, 3], [36, 4]], oak);
  lathe(g, 26, 25, [[33, 2], [37, 2]], emerald, 'emissive_glass');
  lathe(g, 52, 25, [[16, 6], [25, 7], [31, 3]], cobalt);
  lathe(g, 76, 25, [[16, 7], [24, 8], [28, 5]], copper);

  // Bench apron with 2 instrument drawers & acid-resistant slate top (y = 44..56)
  g.box(6, 42, 7, 97, 51, 43, walnut);
  for (const dx of [14, 56]) {
    relief(g, dx, 44, 44, 32, 6, oak);
    g.box(dx + 14, 46, 44, dx + 18, 48, 45, brass);
  }
  g.box(3, 52, 4, 100, 55, 47, copper);
  g.box(5, 53, 6, 98, 56, 45, slate);

  // Left Station: Brass spirit lamp, forged tripod, boiling emerald retort & helical red-copper condenser coil
  lathe(g, 20, 24, [[57, 4], [61, 5], [63, 2]], brass);
  g.ellipsoid(20, 65, 24, 2, 3, 2, amber, 'emissive_flame');
  for (const [tx, tz] of [[13, 18], [27, 18], [20, 31]]) {
    strand(g, [[tx, 57, tz], [tx, 68, tz]], iron, 0);
  }
  strand(g, [[13, 68, 18], [27, 68, 18], [20, 68, 31], [13, 68, 18]], iron, 1);
  lathe(g, 20, 24, [[69, 4], [75, 7], [81, 5], [85, 2]], emerald, 'emissive_glass');

  // Overhead gooseneck vapor tube feeding 3D helical copper condenser coil into amber receiving flask
  const coilPts = [[20, 86, 24], [26, 94, 24], [38, 96, 24]];
  for (let step = 0; step <= 26; step += 1) {
    const ang = step * 0.72;
    coilPts.push([
      42 + Math.round(5 * Math.cos(ang)),
      92 - step,
      24 + Math.round(5 * Math.sin(ang)),
    ]);
  }
  coilPts.push([42, 64, 24]);
  strand(g, coilPts, copper, 1);
  // Brass condenser stand column
  g.box(41, 57, 13, 43, 98, 15, brass);
  g.box(41, 80, 15, 43, 82, 21, brass);
  lathe(g, 42, 24, [[57, 5], [62, 6], [66, 2]], amber, 'emissive_glass');

  // Right-Center Station: Vertical brass clockwork gear-train & paddle stirrer over cobalt vessel
  g.box(62, 57, 12, 86, 59, 28, walnut);
  g.box(64, 59, 14, 67, 108, 17, brass);
  g.box(81, 59, 14, 84, 108, 17, brass);
  g.box(63, 106, 13, 85, 109, 27, brass);
  // Interlocking brass & copper clockwork spur gears
  g.ellipsoid(70, 98, 18, 6, 6, 1, brass);
  g.ellipsoid(79, 92, 19, 5, 5, 1, copper);
  g.ellipsoid(74, 102, 22, 4, 4, 1, iron);
  // Vertical stirring axle dipping into wide cobalt reaction jar
  g.box(74, 63, 23, 75, 106, 24, brass);
  lathe(g, 74, 23, [[59, 6], [68, 7], [73, 5]], cobalt, 'emissive_glass');

  // Front benchtop: rainbow glass vial rack & open formula manuscript
  g.box(50, 57, 34, 70, 62, 41, oak);
  const vialTones = [emerald, amber, amethyst, cobalt];
  for (let v = 0; v < 4; v += 1) {
    const vx = 53 + v * 5;
    g.box(vx, 59, 36, vx + 2, 67, 38, vialTones[v], 'emissive_glass');
  }
  g.box(75, 57, 31, 95, 58, 43, paper);
  g.box(78, 58, 34, 92, 58, 35, iron);
  g.box(78, 58, 39, 90, 58, 40, copper);

  return finalizeGrid(id, g, ctx);
}

// 7. Bluestone Hooded Masonry Cooking Hearth & Boiling Copper Cauldron (cooking_hearth, 2x2)
function buildMasonryCopperpotCookingHearth(id, ctx) {
  const vs = 0.017;
  const g = grid(104, 126, 92, vs);
  const bluestone = paint('ashlar', 0x5c6570);
  const granite = paint('ashlar', 0x777f88);
  const firebrick = paint('tile', 0x7a382c);
  const oak = paint('timber', 0x6f492c);
  const endOak = paint('endgrain', 0x9b704a);
  const copper = paint('metal', 0xc96e3b);
  const brass = paint('metal', 0xd8a846);
  const wrought = paint('metal', 0x353b42);
  const flame = paint('glaze', 0xf77f1e);
  const broth = paint('glaze', 0xd9a13b);
  const ceramic = paint('glaze', 0xd8cdb8);

  // Raised bluestone hearth plinth & ash curb (y = 0..10)
  g.box(4, 0, 4, 99, 8, 87, bluestone);
  g.box(8, 8, 8, 72, 11, 78, firebrick);

  // Masonry hearth surround walls & arched firebox opening (x = 8..72, z = 8..60)
  g.box(8, 11, 8, 72, 68, 20, bluestone);
  g.box(8, 11, 20, 18, 68, 58, bluestone);
  g.box(62, 11, 20, 72, 68, 58, bluestone);
  // Arched stone lintel across front of hearth
  for (let x = 18; x <= 62; x += 1) {
    const archY = 56 + Math.round(7 * Math.sin(((x - 18) * Math.PI) / 44));
    g.box(x, archY, 48, x, 68, 58, granite);
  }

  // Thick chamfered oak mantel shelf (y = 69..73) with spice jars & pewter plates
  g.box(5, 69, 6, 75, 73, 62, oak);
  for (const [jx, tone] of [[16, ceramic], [28, paint('glaze', 0x3b6e8c)], [54, ceramic]]) {
    lathe(g, jx, 54, [[74, 3], [80, 4], [83, 2]], tone);
  }
  g.ellipsoid(41, 80, 50, 7, 7, 1, brass);

  // Corbeled bluestone smoke hood & chimney stack (y = 74..124)
  for (let step = 0; step < 16; step += 1) {
    const y0 = 74 + step * 2;
    g.box(8 + step, y0, 8, 72 - step, y0 + 1, 58 - step * 2, step % 3 === 0 ? granite : bluestone);
  }
  g.box(24, 106, 8, 56, 124, 28, bluestone);
  g.box(22, 122, 6, 58, 125, 30, granite);

  // Split oak firewood logs, glowing embers & licking flames inside firebox
  for (const lz of [30, 38, 44]) {
    strand(g, [[25, 13, lz], [55, 14, lz + 2]], oak, 2);
  }
  g.ellipsoid(40, 15, 37, 13, 3, 9, flame, 'emissive_fire');
  for (const [fx, fz, fh] of [[34, 36, 23], [40, 38, 26], [46, 35, 22]]) {
    strand(g, [[fx, 16, fz], [fx, fh, fz]], 0xffcf54, 1, 'emissive_fire');
  }

  // Forged iron crane bar & toothed trammel suspending boiling two-handled copper soup cauldron
  g.box(18, 54, 37, 62, 56, 39, wrought);
  g.box(39, 41, 37, 41, 55, 39, wrought);
  strand(g, [[31, 35, 38], [34, 42, 38], [46, 42, 38], [49, 35, 38]], wrought, 1);
  lathe(g, 40, 38, [[24, 7], [28, 11], [35, 11], [37, 10]], copper);
  g.ellipsoid(40, 36, 38, 9, 2, 9, broth);
  // Twin brass ring handles on cauldron
  strand(g, [[29, 33, 38], [27, 31, 38], [29, 29, 38]], brass, 0);
  strand(g, [[51, 33, 38], [53, 31, 38], [51, 29, 38]], brass, 0);

  // Right side kitchen prep counter wing with butcher block, cleaver & ladle rack (x = 73..97)
  g.box(72, 8, 12, 96, 48, 72, bluestone);
  g.box(71, 49, 10, 98, 52, 74, oak);
  g.box(75, 53, 34, 94, 55, 58, endOak);
  // Iron meat cleaver embedded in butcher block + copper stockpot
  g.box(82, 56, 42, 83, 60, 50, wrought);
  g.box(82, 57, 51, 83, 58, 56, oak);
  lathe(g, 84, 22, [[53, 5], [60, 5], [62, 4]], copper);

  return finalizeGrid(id, g, ctx);
}

// 8. Grand Tavern Charcoal Roasting-Spit Fireplace (cooking_hearth, 3x2, heightM ~ 2.48m > 2.2m)
function buildRoastingSpitTavernHearth(id, ctx) {
  const vs = 0.018;
  const g = grid(132, 140, 94, vs);
  const bluestone = paint('ashlar', 0x565f6a);
  const dressedStone = paint('ashlar', 0x747c85);
  const firebrick = paint('tile', 0x7e3729);
  const oak = paint('timber', 0x684227);
  const birch = paint('timber', 0xd8ceb8);
  const wrought = paint('metal', 0x343a42);
  const brass = paint('metal', 0xd6a545);
  const copper = paint('metal', 0xc76d39);
  const roast = paint('glaze', 0x9e4722);
  const ember = paint('glaze', 0xf26716);

  // Wide tavern hearth flagstone apron & raised firecurb (y = 0..10)
  g.box(3, 0, 4, 128, 7, 89, bluestone);
  g.box(16, 7, 10, 115, 10, 82, dressedStone);
  g.box(22, 10, 14, 96, 12, 68, firebrick);

  // Massive arched fireplace surround & back firebrick wall (x = 14..104, z = 8..56)
  g.box(14, 8, 8, 104, 76, 20, bluestone);
  g.box(22, 12, 18, 96, 60, 21, firebrick);
  g.box(14, 8, 20, 26, 76, 56, bluestone);
  g.box(92, 8, 20, 104, 76, 56, bluestone);
  for (let x = 26; x <= 92; x += 1) {
    const archY = 60 + Math.round(9 * Math.sin(((x - 26) * Math.PI) / 66));
    g.box(x, archY, 44, x, 76, 56, dressedStone);
    if (x % 8 === 0) g.box(x, archY - 1, 43, x + 2, archY + 3, 57, bluestone);
  }

  // Carved oak mantel beam with pewter steins & brass candlesticks (y = 77..82)
  g.box(10, 77, 6, 108, 82, 60, oak);
  for (const sx of [24, 42, 76, 94]) {
    lathe(g, sx, 53, [[83, 3], [90, 3], [92, 2]], sx % 20 === 4 ? brass : wrought);
  }
  // Heraldic copper tavern shield mounted on chimney breast
  g.ellipsoid(59, 102, 46, 9, 11, 2, copper);
  g.ellipsoid(59, 102, 48, 5, 6, 1, brass);

  // Stepped bluestone chimney breast rising to y = 138 (~2.48m > 2.2m cellar ceiling!)
  for (let step = 0; step < 18; step += 1) {
    const y0 = 83 + step * 2;
    const inset = Math.floor(step * 0.8);
    g.box(14 + inset, y0, 8, 104 - inset, y0 + 1, 54 - Math.floor(step * 1.4), bluestone);
  }
  g.box(32, 119, 8, 86, 138, 28, bluestone);
  g.box(30, 136, 6, 88, 138, 30, dressedStone);

  // Glowing fruitwood charcoal firebed & copper basting drip pan
  g.ellipsoid(59, 14, 38, 24, 3, 10, ember, 'emissive_fire');
  for (let x = 38; x <= 80; x += 6) {
    strand(g, [[x, 15, 37], [x + 1, 22 + (x % 5), 39]], 0xffcb4d, 1, 'emissive_fire');
  }
  g.box(38, 13, 50, 80, 16, 64, copper);
  g.box(40, 15, 52, 78, 16, 62, paint('glaze', 0xb86428));

  // Twin forged iron spit standards, geared brass hand-crank & glazed roast haunch on steel spit
  for (const sx of [30, 88]) {
    g.box(sx - 2, 12, 54, sx + 2, 15, 62, wrought);
    g.box(sx - 1, 15, 57, sx + 1, 36, 59, wrought);
  }
  g.box(24, 33, 58, 96, 34, 59, wrought);
  g.ellipsoid(24, 33, 58, 1, 5, 5, brass);
  strand(g, [[23, 33, 58], [19, 33, 58], [19, 28, 63]], brass, 1);
  // Scored golden-glazed roast haunch with bone ends on spit
  for (let x = 43; x <= 75; x += 1) {
    const u = (x - 59) / 17;
    const r = Math.max(2, Math.round(8 * Math.sqrt(Math.max(0.1, 1 - u * u))));
    g.ellipsoid(x, 33, 58, 1, r, r, x % 5 === 0 ? brass : roast);
  }
  g.box(39, 33, 57, 43, 34, 59, birch);
  g.box(75, 33, 57, 79, 34, 59, birch);

  // Right-side split birch firewood crib & wrought-iron fire poker stand (x = 105..124)
  g.box(105, 7, 18, 124, 34, 54, wrought);
  g.clearBox(107, 10, 20, 122, 34, 52);
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      g.box(108 + col * 5, 11 + row * 6, 20, 111 + col * 5, 15 + row * 6, 52, birch);
    }
  }
  g.box(110, 7, 64, 118, 10, 72, wrought);
  g.box(113, 10, 67, 115, 48, 69, wrought);
  g.box(111, 46, 67, 117, 48, 69, brass);

  return finalizeGrid(id, g, ctx);
}

// 9. Morningstar Carved Four-Poster Canopy Bed (bed_rest, 2x3, d >= 1.8m, drapes >= 4, LOD0 <= 92k)
function buildMorningstarCanopyFourPosterBed(id, ctx) {
  const vs = 0.018;
  const g = grid(116, 136, 130, vs);
  const rawWalnut = paint('timber', 0x583622);
  const rawOak = paint('timber', 0x7c5333);
  const rawGold = paint('metal', 0xdba948);
  const rawAzure = paint('silk', 0x264b82);
  const rawIvory = paint('silk', 0xf0e4c8);
  const rawCrimson = paint('silk', 0x8f2934);
  const rawMattress = paint('plaster', 0xf4ecda);
  const band = (fn, sx, sy, sz) => (x, y, z) =>
    fn(Math.floor(x / sx) * sx, Math.floor(y / sy) * sy, Math.floor(z / sz) * sz);
  const walnut = band(rawWalnut, 6, 6, 8);
  const oak = band(rawOak, 6, 6, 8);
  const gold = band(rawGold, 6, 4, 6);
  const azure = band(rawAzure, 5, 10, 6);
  const ivorySilk = band(rawIvory, 8, 8, 10);
  const crimson = band(rawCrimson, 6, 8, 8);
  const mattress = band(rawMattress, 8, 6, 10);

  // Main carved bedstead frame & gilt rail moulding (x = 10..105, y = 7..24, z = 8..112)
  g.box(10, 7, 8, 105, 22, 112, walnut);
  g.box(9, 22, 7, 106, 24, 113, gold);

  // Arched sunburst carved headboard (z = 8..12) & low carved footboard (z = 109..112)
  for (let x = 10; x <= 105; x += 1) {
    const arch = Math.round(14 * Math.sin(((x - 10) * Math.PI) / 95));
    g.box(x, 24, 8, x, 50 + arch, 12, rawWalnut);
    if (x > 24 && x < 91 && (x - 57) % 12 === 0) {
      strand(g, [[57, 36, 13], [x, 48 + Math.round(arch * 0.7), 13]], rawGold, 0);
    }
    g.box(x, 24, 109, x, 33 + Math.round(arch * 0.25), 112, walnut);
  }
  g.ellipsoid(57, 36, 13, 6, 4, 1, rawGold);

  // Channel-quilted feather mattress, twin embroidered bolster pillows & crimson-gold brocade throw
  g.box(12, 25, 13, 103, 35, 108, mattress);
  for (const qz of [42, 60]) {
    g.box(16, 35, qz, 99, 36, qz + 8, ivorySilk);
  }
  for (const px of [34, 81]) {
    g.box(px - 17, 35, 17, px + 17, 41, 31, ivorySilk);
    g.box(px - 15, 41, 21, px + 15, 42, 28, gold);
  }
  g.box(11, 35, 78, 104, 38, 106, crimson);
  g.box(11, 38, 84, 104, 39, 87, gold);
  g.box(11, 38, 98, 104, 39, 101, gold);

  // Integrated carved walnut & brass blanket chest at foot of bed (z = 110..127 -> total Z = 2.25m)
  g.box(20, 0, 111, 95, 20, 125, oak);
  g.box(19, 20, 110, 96, 23, 126, walnut);
  relief(g, 24, 4, 126, 67, 14, rawGold);
  g.box(55, 15, 126, 60, 20, 127, rawGold);

  // Four turned walnut corner posts (y = 0..132, x = 5..110, z = 3..117 -> exact 106x133x125 span)
  for (const px of [10, 105]) {
    for (const pz of [8, 112]) {
      lathe(
        g,
        px,
        pz,
        [[0, 5], [5, 4], [10, 5], [25, 4], [32, 3], [104, 3], [112, 5], [122, 3], [132, 1]],
        walnut
      );
      for (const gy of [7, 26, 105, 116]) {
        g.ellipsoid(px, gy, pz, 5, 2, 5, gold);
      }
    }
  }

  // Coffered tester canopy roof deck, arched cornice & heraldic crimson valances
  g.box(10, 114, 8, 105, 117, 112, walnut);
  for (const pz of [8, 112]) {
    for (let x = 10; x <= 105; x += 1) {
      const arch = Math.round(6 * Math.sin(((x - 10) * Math.PI) / 95));
      g.box(x, 112, pz - 2, x, 117 + arch, pz + 2, walnut);
      g.box(x, 116 + arch, pz - 3, x, 118 + arch, pz + 3, gold);
      const valY = 107 + (Math.floor((x - 10) / 16) % 2 === 0 ? 0 : 2);
      g.box(x, valY, pz - 2, x, 112, pz + 2, crimson);
    }
  }
  for (const px of [10, 105]) {
    g.box(px - 2, 111, 8, px + 2, 117, 112, walnut);
    g.box(px - 3, 115, 8, px + 3, 117, 112, gold);
  }

  // 4 Royal-azure velvet corner drapes + 1 vaulted ivory-silk canopy ceiling liner (5 drapes >= 4!)
  for (const px of [10, 105]) {
    for (const pz of [8, 112]) {
      const sx = px === 10 ? 1 : -1;
      const sz = pz === 8 ? 1 : -1;
      drape(
        g,
        14,
        78,
        (u, v) => [
          px + sx * (2 + Math.round(u * (0.45 + 0.35 * Math.pow((v - 46) / 46, 2)))),
          111 - v,
          pz + sz * (3 + (u % 6 < 3 ? 0 : 1)),
        ],
        azure
      );
    }
  }
  drape(
    g,
    89,
    98,
    (u, v) => [
      13 + u,
      112 + Math.round(2 * Math.sin((Math.PI * u) / 89)),
      11 + v,
    ],
    ivorySilk
  );

  return finalizeGrid(id, g, ctx);
}

// 10. Frontier Thick-Pine Two-Tier Traveler Bunk Bed (bed_rest, 1x3, d >= 1.8m)
function buildPineTravelerBunkBed(id, ctx) {
  const vs = 0.017;
  const g = grid(68, 122, 126, vs);
  const pine = paint('timber', 0xa87948);
  const darkPine = paint('timber', 0x704b2b);
  const iron = paint('metal', 0x434a54);
  const brass = paint('metal', 0xcfa044);
  const linen = paint('plaster', 0xebe2cc);
  const woolGreen = paint('silk', 0x3b6348);
  const woolRust = paint('silk', 0x8f3f2c);
  const packLeather = paint('silk', 0x5e3a22);

  // Four heavy square chamfered pine corner posts (y = 0..119, z = 6..119 -> d ~ 2.02m >= 1.8m)
  for (const px of [6, 56]) {
    for (const pz of [6, 116]) {
      g.box(px, 0, pz, px + 5, 118, pz + 5, darkPine);
      g.box(px + 1, 2, pz + 1, px + 4, 119, pz + 4, pine);
      for (const iy of [14, 70]) {
        g.box(px - 1, iy, pz - 1, px + 6, iy + 4, pz + 6, iron);
        g.set(px + 2, iy + 2, pz + 6, 0xd8aa4c);
      }
    }
  }

  // Under-bunk boot & gear plank tray sitting on floor stretchers
  g.box(6, 2, 12, 61, 4, 114, darkPine);
  g.box(20, 5, 44, 26, 11, 56, packLeather);
  g.box(29, 5, 44, 35, 11, 56, packLeather);

  // Lower & Upper slatted bunk frames, mattresses, pillows & plaid blankets (y = 14 & y = 70)
  const bunks = [
    { baseY: 14, blanketTone: woolGreen, stripeTone: woolRust },
    { baseY: 70, blanketTone: woolRust, stripeTone: woolGreen },
  ];
  for (const { baseY, blanketTone, stripeTone } of bunks) {
    // Side rails & slatted headboard/footboard
    g.box(6, baseY, 6, 61, baseY + 5, 121, pine);
    for (const hz of [7, 118]) {
      for (const slatY of [baseY + 9, baseY + 16]) {
        g.box(11, slatY, hz, 56, slatY + 3, hz + 2, pine);
      }
    }
    // Linen mattress & bolster pillow
    g.box(10, baseY + 6, 11, 57, baseY + 12, 116, linen);
    g.ellipsoid(33, baseY + 15, 21, 16, 4, 7, linen);
    // Coarse plaid wool blanket covering lower two-thirds of mattress
    for (let z = 36; z <= 114; z += 1) {
      const tone = (z % 12 < 3) ? stripeTone : blanketTone;
      g.box(10, baseY + 12, z, 57, baseY + 14, z, tone);
    }
  }

  // Upper bunk safety guardrails along left & right flanks (leaving ladder entry gap at front-right)
  g.box(7, 88, 11, 9, 91, 116, pine);
  g.box(7, 96, 11, 9, 99, 116, darkPine);
  for (let z = 24; z <= 104; z += 20) {
    g.box(7, 75, z, 9, 96, z + 2, pine);
  }
  g.box(58, 88, 11, 60, 91, 86, pine);
  g.box(58, 96, 11, 60, 99, 86, darkPine);
  for (let z = 24; z <= 84; z += 20) {
    g.box(58, 75, z, 60, 96, z + 2, pine);
  }

  // Hooked 5-rung oak climbing ladder on right flank (z = 88..112, x = 60..65)
  for (const lz of [90, 110]) {
    g.box(61, 0, lz, 64, 96, lz + 2, darkPine);
    g.box(58, 95, lz, 64, 98, lz + 2, iron);
  }
  for (let ry = 16; ry <= 84; ry += 17) {
    g.box(61, ry, 92, 63, ry + 2, 110, pine);
  }

  // Draped travel cloak / blanket fold over lower bunk edge + hung traveler pack on post peg
  drape(g, 20, 12, (u, v) => [
    57 + (v > 2 ? 1 : 0),
    27 - v,
    52 + u,
  ], woolGreen);
  g.box(5, 51, 10, 7, 55, 22, darkPine);
  g.box(3, 52, 16, 6, 54, 18, brass);
  g.ellipsoid(3, 42, 17, 3, 9, 7, packLeather);
  strand(g, [[4, 53, 17], [3, 49, 13], [3, 49, 21], [4, 53, 17]], brass, 0);

  return finalizeGrid(id, g, ctx);
}

// 11. Silver-Alloy Clasped Carved Camphorwood Storage Chest (articulated rear-hinge lid + hollow interior, 2x1)
function buildClaspedCamphorChest(id, ctx = {}) {
  const vs = 0.014;
  const camphor = paint('timber', 0x7c3e26);
  const darkCamphor = paint('timber', 0x4d2416);
  const cedar = paint('timber', 0xa66a3f);
  const bluedSteel = paint('metal', 0x455264);
  const silverAlloy = paint('metal', 0xdce4ee);
  const brass = paint('metal', 0xd8a846);
  const leather = paint('silk', 0x3d2518);
  const indigoSilk = paint('silk', 0x2b4b73);
  const crimsonSilk = paint('silk', 0x8f2c34);

  const stampLowerBody = (target, hollowInterior) => {
    // Chamfered moisture-proof floor skid & carved bracket feet (y = 0..7)
    target.box(4, 0, 5, 87, 3, 48, darkCamphor);
    for (const fx of [5, 75]) {
      for (const fz of [6, 39]) {
        target.box(fx, 3, fz, fx + 11, 7, fz + 8, darkCamphor);
      }
    }

    // Main camphorwood chest body with relief-carved recessed panels (y = 7..34)
    target.box(6, 7, 7, 85, 34, 46, camphor);
    target.box(5, 7, 6, 86, 10, 47, darkCamphor);
    for (const px of [12, 50]) {
      target.box(px, 12, 46, px + 29, 29, 47, cedar);
      relief(target, px + 1, 13, 47, 27, 15, darkCamphor);
      target.box(px, 12, 6, px + 29, 29, 7, cedar);
    }
    relief(target, 5, 13, 12, 1, 15, cedar);
    relief(target, 86, 13, 12, 1, 15, cedar);

    if (hollowInterior) {
      // Authentic hollow camphorwood & cedar-lined storage cavity with left trinket tray & folded textiles
      target.clearBox(10, 11, 11, 81, 35, 42);
      target.box(10, 10, 11, 81, 11, 42, cedar);
      // Left sliding cedar keepsake tray (x = 10..27, y = 24..28)
      target.box(10, 24, 11, 27, 25, 42, cedar);
      target.box(27, 25, 11, 28, 29, 42, darkCamphor);
      // Folded silk bolts & brass scroll case stowed neatly inside cavity floor
      target.box(32, 12, 15, 54, 16, 28, indigoSilk);
      target.box(34, 17, 16, 52, 19, 27, crimsonSilk);
      target.box(58, 12, 18, 77, 15, 36, cedar);
      target.box(61, 16, 23, 75, 18, 26, brass);
    }

    // Lower body corner armor, front straps & buckles, lower lockplate & rear hinge barrels
    for (const cx of [5, 84]) {
      target.box(cx, 7, 6, cx + 2, 34, 9, bluedSteel);
      target.box(cx, 7, 44, cx + 2, 34, 47, bluedSteel);
    }
    for (const sx of [20, 45, 70]) {
      target.box(sx - 1, 8, 47, sx + 1, 34, 48, sx === 45 ? bluedSteel : leather);
      target.box(sx - 2, 20, 48, sx + 2, 24, 49, brass);
    }
    // Twin rear forged-steel hinge knuckles anchored along back rim (z = 5..7, y = 32..34)
    for (const hx of [19, 70]) {
      target.box(hx, 28, 5, hx + 3, 34, 7, bluedSteel);
      target.box(hx + 1, 33, 5, hx + 2, 34, 6, brass);
    }
    // Lower silver-alloy geometric star lockplate body (y = 26..34)
    target.box(40, 26, 47, 51, 34, 49, silverAlloy);
    target.ellipsoid(45, 31, 50, 4, 3, 1, silverAlloy);
    target.set(45, 31, 51, 0x2b3440);

    // Side forged carrying ring handles (x = 2..89 -> total X span = 90 cells: 2..91)
    for (const [hx, dir] of [[5, -1], [86, 1]]) {
      target.box(hx, 21, 23, hx + dir, 27, 30, bluedSteel);
      strand(
        target,
        [
          [hx + dir, 25, 24],
          [hx + dir * 3, 19, 23],
          [hx + dir * 3, 17, 27],
          [hx + dir * 3, 19, 30],
          [hx + dir, 25, 29],
        ],
        silverAlloy,
        1
      );
    }
  };

  const stampHingedLid = (target, hollowUnderside) => {
    // Barrel-vaulted domed camphorwood lid (y = 35..51, z = 6..47)
    for (let z = 6; z <= 47; z += 1) {
      const u = (z - 26.5) / 21.5;
      const domeH = 36 + Math.round(14 * Math.sqrt(Math.max(0, 1 - u * u)));
      target.box(5, 35, z, 86, domeH, z, camphor);
    }
    if (hollowUnderside) {
      for (let z = 11; z <= 42; z += 1) {
        const u = (z - 26.5) / 17.5;
        const inH = 35 + Math.round(9 * Math.sqrt(Math.max(0, 1 - u * u)));
        target.clearBox(10, 35, z, 81, inH, z);
      }
    }
    for (const cx of [5, 84]) {
      target.box(cx, 35, 6, cx + 2, 36, 9, bluedSteel);
      target.box(cx, 35, 44, cx + 2, 36, 47, bluedSteel);
    }
    for (const sx of [20, 45, 70]) {
      for (let z = 6; z <= 47; z += 1) {
        const u = (z - 26.5) / 21.5;
        const domeH = 37 + Math.round(14 * Math.sqrt(Math.max(0, 1 - u * u)));
        target.box(sx - 1, domeH - 1, z, sx + 1, domeH + 1, z, sx === 45 ? bluedSteel : leather);
      }
      target.box(sx - 1, 35, 47, sx + 1, 36, 48, sx === 45 ? bluedSteel : leather);
    }
    for (const hx of [19, 70]) {
      target.box(hx, 35, 5, hx + 3, 37, 7, bluedSteel);
    }
    // Upper hinged hasp clasp descending over front lockplate (y = 34..40, z = 47..51 -> Z span 5..51 = 47 cells)
    target.box(40, 35, 47, 51, 39, 49, silverAlloy);
    target.box(44, 34, 50, 46, 40, 51, brass);
  };

  const fullGrid = grid(94, 54, 54, vs);
  stampLowerBody(fullGrid, true);
  stampHingedLid(fullGrid, false);
  if ('lodLevel' in ctx) {
    const h = finalizeGrid(id, fullGrid, ctx);
    h.articulatedParts = Object.freeze(['chest_lid']);
    return h;
  }

  const bodyGrid = grid(94, 54, 54, vs);
  stampLowerBody(bodyGrid, true);
  bodyGrid.pruneFloatingVoxels({ policy: 'largest_component' });

  const lidGrid = grid(94, 54, 54, vs);
  stampHingedLid(lidGrid, true);
  lidGrid.pruneFloatingVoxels({ policy: 'largest_component' });

  return buildArticulatedDualHandle(id, fullGrid, bodyGrid, [{ node: 'chest_lid', grid: lidGrid }], ctx);
}

// 12. Cellar Octagonal Oak Ale Cask Saddle Rack (storage_chest, 2x1)
function buildOctagonalOakAleCaskRack(id, ctx) {
  const vs = 0.015;
  const g = grid(96, 98, 58, vs);
  const frameOak = paint('timber', 0x5c3b23);
  const staveOak = paint('timber', 0x845736);
  const endOak = paint('endgrain', 0x9b6d46);
  const iron = paint('metal', 0x3b424b);
  const brass = paint('metal', 0xd8a846);
  const copper = paint('metal', 0xc46e3c);
  const ale = paint('glaze', 0xb86d24);

  // Heavy cellar oak floor skids & front copper-lined drip tray (y = 0..6)
  for (const sx of [8, 46, 84]) {
    g.box(sx, 0, 6, sx + 4, 5, 52, frameOak);
  }
  g.box(8, 2, 8, 88, 5, 42, frameOak);
  g.box(16, 1, 43, 80, 5, 54, frameOak);
  g.box(18, 3, 45, 78, 5, 52, copper);
  g.box(20, 4, 46, 76, 4, 51, ale);

  // Two-tier mortised oak upright posts & curved saddle beams (y = 5..84)
  for (const px of [8, 46, 84]) {
    g.box(px, 5, 8, px + 4, 82, 12, frameOak);
    g.box(px, 5, 38, px + 4, 82, 42, frameOak);
    g.box(px, 44, 12, px + 4, 48, 38, frameOak);
  }
  for (const sy of [12, 52]) {
    g.box(8, sy, 9, 88, sy + 5, 13, frameOak);
    g.box(8, sy, 37, 88, sy + 5, 41, frameOak);
    // Iron tie-bolts on front uprights
    for (const px of [9, 47, 85]) {
      g.box(px, sy + 1, 42, px + 2, sy + 3, 43, iron);
    }
  }

  // Four horizontal iron-hooped charred-oak ale casks (2 lower, 2 upper)
  const caskCenters = [
    [28, 27],
    [66, 27],
    [28, 67],
    [66, 67],
  ];
  for (const [cx, cy] of caskCenters) {
    for (let z = 6; z <= 44; z += 1) {
      const u = (z - 25) / 20;
      const r = Math.round(13 - 2.5 * u * u);
      const isHoop = z === 10 || z === 17 || z === 33 || z === 40;
      g.ellipsoid(cx, cy, z, r, r, 1, isHoop ? iron : staveOak);
    }
    // Recessed barrel heads & front brass tap spigot
    g.ellipsoid(cx, cy, 6, 10, 10, 1, endOak);
    g.ellipsoid(cx, cy, 44, 10, 10, 1, endOak);
    g.box(cx - 1, cy - 5, 44, cx + 1, cy - 3, 50, brass);
    g.box(cx, cy - 3, 48, cx, cy, 49, brass);
    g.box(cx - 3, cy - 1, 48, cx + 3, cy, 49, brass);
    g.box(cx, cy - 7, 49, cx, cy - 5, 50, brass);
    // Top wooden bung stopper
    g.box(cx - 1, cy + 12, 24, cx + 1, cy + 15, 26, endOak);
  }

  // Cellar top shelf & accessories: wooden tasting funnel, bung mallet & pewter tasting mug on drip tray
  g.box(8, 81, 10, 88, 82, 40, frameOak);
  lathe(g, 48, 25, [[83, 2], [87, 2], [93, 6]], staveOak);
  g.box(44, 83, 33, 54, 86, 36, frameOak);
  strand(g, [[49, 85, 36], [49, 84, 44]], staveOak, 1);
  lathe(g, 28, 48, [[5, 3], [11, 3], [12, 2]], brass);

  return finalizeGrid(id, g, ctx);
}

// 13. Parquetry Thick-Oak Four-Seat Trestle Feast Table (dining_table, 3x2)
function buildTrestleFeastDiningTable(id, ctx) {
  const vs = 0.017;
  const g = grid(132, 68, 92, vs);
  const lightOak = paint('timber', 0x9b6d43);
  const darkOak = paint('timber', 0x563720);
  const walnut = paint('timber', 0x6e472b);
  const brass = paint('metal', 0xd8a846);
  const pewter = paint('metal', 0x8d959e);
  const runner = paint('silk', 0x942932);
  const goldCloth = paint('silk', 0xd8ae4f);
  const redGlaze = paint('glaze', 0xa8322c);
  const fruitGreen = paint('glaze', 0x5ea346);

  // Unified floor sled runners connecting both H-trestles & all 4 dining benches (0 floating!)
  for (const sx of [24, 104]) {
    g.box(sx, 0, 8, sx + 4, 3, 83, darkOak);
  }
  g.box(24, 2, 44, 108, 6, 47, darkOak);

  // Twin heavy H-trestle table legs with pegged mortise wedges
  for (const tx of [24, 104]) {
    g.box(tx, 3, 28, tx + 5, 43, 63, darkOak);
    g.clearBox(tx, 7, 36, tx + 5, 34, 55);
    g.box(tx, 20, 28, tx + 5, 24, 63, darkOak);
  }
  g.box(18, 20, 43, 114, 24, 48, walnut);
  g.box(17, 19, 45, 18, 25, 46, brass);
  g.box(114, 19, 45, 115, 25, 46, brass);

  // Four thick-oak dining benches aligned to the 4 seating InteractionSockets (NW, NE, SW, SE)
  for (const bx of [16, 74]) {
    for (const bz of [7, 73]) {
      g.box(bx + 4, 0, bz + 2, bx + 7, 25, bz + 9, darkOak);
      g.box(bx + 33, 0, bz + 2, bx + 36, 25, bz + 9, darkOak);
      // Solid tie from bench leg to floor sled runner
      g.box(bx + 4, 0, Math.min(bz + 5, 20), bx + 36, 2, Math.max(bz + 6, 72), darkOak);
      g.box(bx, 25, bz, bx + 41, 28, bz + 11, lightOak);
      g.box(bx, 26, bz, bx + 1, 27, bz + 11, brass);
      g.box(bx + 40, 26, bz, bx + 41, 27, bz + 11, brass);
    }
  }

  // Parquetry thick-oak tabletop with brass corner armor (y = 43..47, x = 8..123, z = 22..69)
  g.box(8, 43, 22, 123, 47, 69, walnut);
  for (let x = 11; x <= 120; x += 1) {
    for (let z = 25; z <= 66; z += 1) {
      const tileParity = ((Math.floor(x / 11) + Math.floor(z / 11)) % 2) === 0;
      g.set(x, 47, z, tileParity ? lightOak(x, 47, z) : walnut(x, 47, z));
    }
  }
  for (const cx of [8, 120]) {
    for (const cz of [22, 66]) {
      g.box(cx, 43, cz, cx + 3, 47, cz + 3, brass);
    }
  }

  // Embroidered crimson & gold linen table runner overhanging both ends via drape()
  drape(g, 126, 12, (u, v) => {
    const x = 3 + u;
    const drop = x < 8 ? 8 - x : (x > 123 ? x - 123 : 0);
    const toneZ = 40 + v;
    return [x, 48 - drop, toneZ];
  }, (x, y, z) => (z === 40 || z === 52 ? goldCloth(x, y, z) : runner(x, y, z)));

  // Centerpiece 1: Twin-arm brass candelabra with burning beeswax candles (x = 66, z = 45)
  lathe(g, 66, 45, [[49, 4], [52, 2], [58, 1]], brass);
  strand(g, [[58, 59, 45], [62, 55, 45], [66, 57, 45], [70, 55, 45], [74, 59, 45]], brass, 1);
  for (const cx of [58, 74]) {
    g.box(cx - 1, 60, 44, cx + 1, 64, 46, 0xf2e7c9);
    g.box(cx, 65, 45, cx, 67, 45, 0xffc845, 'emissive_flame');
  }

  // Centerpiece 2: Red-glazed wine ewer & fruit bowl + 4 pewter place settings & goblets
  lathe(g, 46, 45, [[49, 3], [54, 5], [58, 2], [61, 3]], redGlaze);
  strand(g, [[42, 58, 45], [40, 54, 45], [43, 51, 45]], redGlaze, 0);
  lathe(g, 86, 45, [[49, 3], [52, 6], [53, 7]], brass);
  g.ellipsoid(85, 54, 44, 3, 2, 3, fruitGreen);
  g.ellipsoid(88, 54, 47, 3, 2, 3, redGlaze);

  for (const px of [34, 96]) {
    for (const pz of [30, 61]) {
      g.ellipsoid(px, 48, pz, 6, 1, 6, pewter);
      lathe(g, px + 8, pz, [[48, 2], [51, 1], [54, 2]], brass);
    }
  }

  return finalizeGrid(id, g, ctx);
}

// 14. Six-Arm Stepped Brass Standing Candelabra (lighting, 1x1, span >= 48x122x48)
function buildBrassSixArmCandelabra(id, ctx) {
  const vs = 0.014;
  const g = grid(54, 124, 54, vs);
  const brass = paint('metal', 0xdba946);
  const bronze = paint('metal', 0x8a662e);
  const wrought = paint('metal', 0x3b414a);
  const copper = paint('metal', 0xc76e3b);
  const ruby = paint('glaze', 0xb8293d);
  const wax = paint('plaster', 0xf3ead2);

  // Heavy wrought-iron 6-claw counterweight base & stepped bronze pedestal (y = 0..18)
  lathe(g, 27, 27, [[0, 14], [4, 13], [8, 10], [13, 7], [18, 4]], bronze);
  for (let k = 0; k < 6; k += 1) {
    const ang = (k * Math.PI) / 3;
    const ex = 27 + Math.round(23 * Math.cos(ang));
    const ez = 27 + Math.round(23 * Math.sin(ang));
    const mx = 27 + Math.round(14 * Math.cos(ang));
    const mz = 27 + Math.round(14 * Math.sin(ang));
    strand(g, [[27, 5, 27], [mx, 6, mz], [ex, 2, ez], [ex, 0, ez]], wrought, 2);
    g.ellipsoid(ex, 1, ez, 2, 1, 2, brass);
  }

  // Turned brass baluster shaft with bronze knops & ruby astral orb (y = 18..106)
  lathe(
    g,
    27,
    27,
    [
      [18, 4], [28, 2], [36, 4], [44, 2],
      [58, 2], [66, 5], [74, 2], [90, 2],
      [98, 4], [106, 2],
    ],
    brass
  );
  g.ellipsoid(27, 66, 27, 5, 5, 5, ruby, 'emissive_glass');
  for (const ky of [36, 98]) {
    g.ellipsoid(27, ky, 27, 4, 2, 4, bronze);
  }

  // Six radiating S-scroll brass arms across 3 stepped tiers + central crown candle (7 candles total)
  for (let k = 0; k < 6; k += 1) {
    const ang = (k * Math.PI) / 3 + 0.25;
    const tier = k % 3;
    const hubY = 76 + tier * 9;
    const armTipY = 86 + tier * 8;
    const rad = 20 - tier;
    const mx = 27 + Math.round(rad * 0.55 * Math.cos(ang));
    const mz = 27 + Math.round(rad * 0.55 * Math.sin(ang));
    const tx = 27 + Math.round(rad * Math.cos(ang));
    const tz = 27 + Math.round(rad * Math.sin(ang));

    strand(
      g,
      [
        [27, hubY, 27],
        [mx, hubY - 4, mz],
        [tx, armTipY - 2, tz],
        [tx, armTipY, tz],
      ],
      brass,
      1
    );
    // Red-copper wax drip pan, beeswax taper candle & warm glowing flame
    g.ellipsoid(tx, armTipY + 1, tz, 4, 1, 4, copper);
    g.box(tx - 1, armTipY + 2, tz - 1, tx + 1, armTipY + 13, tz + 1, wax);
    g.box(tx + 1, armTipY + 6, tz, tx + 2, armTipY + 11, tz, 0xe6d6ad);
    g.box(tx, armTipY + 14, tz, tx, armTipY + 18, tz, 0xffca48, 'emissive_flame');
    g.set(tx, armTipY + 15, tz + 1, 0xff9424, 'emissive_flame');
  }

  // Central apex drip pan & crown candle reaching y = 122
  g.ellipsoid(27, 107, 27, 4, 1, 4, copper);
  g.box(26, 108, 26, 28, 118, 28, wax);
  g.box(27, 119, 27, 27, 122, 27, 0xffd257, 'emissive_flame');

  return finalizeGrid(id, g, ctx);
}

// 15. Embroidered Velvet Companion Pet Cushion Nest & Hearth Runner (pet_bed, 1x1, d >= 1.8m & Y >= 36)
function buildEmbroideredCompanionPetBed(id, ctx) {
  const vs = 0.014;
  const g = grid(72, 40, 136, vs);
  const cedar = paint('timber', 0x7c4e2e);
  const darkCedar = paint('timber', 0x4d2e1b);
  const brass = paint('metal', 0xd8a848);
  const velvet = paint('silk', 0x852936);
  const creamPlush = paint('silk', 0xefe3c8);
  const rugCrimson = paint('silk', 0x6e242c);
  const rugGold = paint('silk', 0xcfa044);
  const rugTeal = paint('silk', 0x2c5e63);
  const celadon = paint('glaze', 0x82b8a0);
  const water = paint('glaze', 0x4ca3c9);

  // Long embroidered hearthside companion runner rug (z = 2..133 -> d = 1.848m >= 1.8m!)
  for (let z = 2; z <= 133; z += 1) {
    for (let x = 6; x <= 65; x += 1) {
      const border = x < 10 || x > 61 || z < 7 || z > 128;
      const motif = ((Math.floor(x / 6) + Math.floor(z / 8)) % 3) === 0;
      const c = border ? rugGold(x, 1, z) : (motif ? rugTeal(x, 1, z) : rugCrimson(x, 1, z));
      g.set(x, 0, z, c);
      g.set(x, 1, z, c);
    }
  }
  // Tassel fringes at both ends of runner
  for (let x = 8; x <= 63; x += 3) {
    g.box(x, 0, 0, x + 1, 1, 1, creamPlush);
    g.box(x, 0, 134, x + 1, 1, 135, creamPlush);
  }

  // Chamfered cedarwood companion bed frame with brass corner guards (x = 8..63, z = 18..88)
  g.box(8, 2, 18, 63, 12, 88, cedar);
  g.clearBox(14, 7, 78, 57, 12, 89);
  for (const cx of [8, 60]) {
    for (const cz of [18, 85]) {
      g.box(cx, 2, cz, cx + 3, 12, cz + 3, brass);
    }
  }

  // High arched burgundy-velvet draft-shield bolster backrest reaching y = 38 (>= 28!) & rolled side bolsters
  for (let x = 10; x <= 61; x += 1) {
    const archH = 26 + Math.round(12 * Math.sin(((x - 10) * Math.PI) / 51));
    g.box(x, 12, 19, x, archH, 29, velvet);
    if (x % 8 === 2) g.box(x, 14, 29, x, archH - 3, 30, rugGold);
  }
  // Brass crest medallion on velvet headboard
  g.ellipsoid(35, 31, 30, 5, 4, 1, brass);

  for (const sx of [10, 55]) {
    for (let z = 28; z <= 84; z += 1) {
      const slope = z > 70 ? Math.round((84 - z) * 0.7) : 11;
      g.box(sx, 12, z, sx + 6, 13 + slope, z, velvet);
    }
  }

  // Diamond-quilted embroidered plush sleeping cushion & linen bone-shaped pillow
  g.box(16, 8, 29, 55, 16, 82, creamPlush);
  for (let qx = 22; qx <= 50; qx += 9) {
    for (let qz = 36; qz <= 74; qz += 11) {
      g.ellipsoid(qx, 16, qz, 4, 2, 4, creamPlush);
      g.set(qx, 18, qz, 0xd8a848);
    }
  }
  // Linen bone pillow nestled inside cushion
  g.box(27, 17, 36, 43, 20, 41, creamPlush);
  for (const bx of [26, 44]) {
    g.ellipsoid(bx, 19, 36, 3, 3, 3, rugGold);
    g.ellipsoid(bx, 19, 41, 3, 3, 3, rugGold);
  }
  // Draped soft blanket corner over front right of pet nest
  drape(g, 14, 12, (u, v) => [
    46 + u,
    18 - Math.min(14, v),
    74 + v,
  ], rugTeal);

  // Braided rope chew ring on fore-rug & connected cedar feeding tray with celadon water/food bowls
  strand(
    g,
    [[20, 3, 98], [26, 3, 95], [31, 3, 100], [27, 3, 105], [21, 3, 104], [20, 3, 98]],
    rugGold,
    1
  );
  g.box(22, 2, 110, 58, 6, 125, darkCedar);
  lathe(g, 32, 117, [[6, 5], [10, 6]], celadon);
  g.ellipsoid(32, 9, 117, 4, 1, 4, water);
  lathe(g, 48, 117, [[6, 5], [10, 6]], celadon);
  g.ellipsoid(48, 10, 117, 4, 2, 4, cedar);

  return finalizeGrid(id, g, ctx);
}

// 16. Double-Sided Carved Guild Standing Shop Signboard (decor, 1x1, Z ballast >= 40)
function buildCarvedGuildStandingSignboard(id, ctx) {
  const vs = 0.016;
  const g = grid(68, 120, 44, vs);
  const bluestone = paint('ashlar', 0x565f6a);
  const slateRoof = paint('tile', 0x424c58);
  const oak = paint('timber', 0x6f482b);
  const walnut = paint('timber', 0x4d301c);
  const wrought = paint('metal', 0x353b43);
  const brass = paint('metal', 0xdca948);
  const crimson = paint('glaze', 0x9c2830);
  const lanternGlow = paint('glaze', 0xffc84a);

  // Stepped bluestone ballast sled plinth spanning z = 2..41 (40 cells >= 32!)
  g.box(4, 0, 2, 63, 4, 41, bluestone);
  g.box(8, 4, 8, 59, 8, 35, bluestone);

  // Twin chamfered oak upright posts with riveted wrought-iron angled knee braces
  for (const px of [12, 51]) {
    g.box(px, 8, 19, px + 4, 104, 24, oak);
    // Front & back forged iron buttress struts anchored into ballast plinth
    strand(g, [[px + 2, 26, 19], [px + 2, 6, 5]], wrought, 1);
    strand(g, [[px + 2, 26, 24], [px + 2, 6, 38]], wrought, 1);
    g.box(px + 1, 4, 4, px + 3, 7, 7, brass);
    g.box(px + 1, 4, 36, px + 3, 7, 39, brass);
  }

  // Lower carved oak stretcher rail with merchant planter / milestone detail
  g.box(16, 14, 19, 51, 18, 24, walnut);
  g.box(26, 8, 14, 41, 14, 29, bluestone);

  // Pitched bluestone rain-hood gable roof with solid walnut gable core & brass finial (y = 101..119)
  g.box(8, 101, 13, 59, 104, 30, walnut);
  for (let z = 10; z <= 33; z += 1) {
    const rise = Math.round(11 * (1 - Math.abs(z - 21.5) / 12.5));
    if (z >= 14 && z <= 29) {
      g.box(10, 104, z, 57, 103 + rise, z, walnut);
    }
    g.box(6, 102 + rise, z, 61, 105 + rise, z, slateRoof);
  }
  g.box(6, 115, 21, 61, 117, 22, brass);
  g.box(32, 117, 21, 35, 119, 22, brass);

  // Scroll-forged iron hanger bar & twin solid chains suspending double-sided guild plaque
  g.box(16, 94, 20, 51, 96, 23, wrought);
  for (const cx of [23, 44]) {
    g.box(cx, 82, 21, cx + 1, 94, 22, wrought);
  }

  // Carved walnut signboard frame with crimson lacquer field & double-sided gilded guild crest
  g.box(19, 44, 18, 48, 82, 25, walnut);
  g.box(22, 47, 17, 45, 79, 26, crimson);
  relief(g, 21, 46, 26, 25, 34, brass);
  relief(g, 21, 46, 16, 25, 34, brass);
  g.box(21, 46, 17, 46, 80, 17, crimson);
  // Double-sided high-relief gilded shield, balance beam & wheat sheaf emblem
  for (const faceZ of [16, 27]) {
    g.ellipsoid(33, 63, faceZ, 7, 9, 1, brass);
    g.box(28, 66, faceZ, 38, 67, faceZ, walnut);
    g.box(33, 57, faceZ, 34, 70, faceZ, walnut);
  }

  // Side cantilever wrought-iron scroll arm & hanging brass storm lantern (x = 55..65)
  strand(g, [[55, 86, 21], [62, 88, 21], [63, 82, 21]], wrought, 1);
  g.box(60, 79, 18, 66, 81, 24, brass);
  g.box(61, 71, 19, 65, 78, 23, lanternGlow, 'emissive_glass');
  g.box(60, 69, 18, 66, 70, 24, brass);

  return finalizeGrid(id, g, ctx);
}

// 17. Carved Tall Scholar Bookcase with Sliding Ladder & Scattered Scrolls (display_shelf, 3x1)
function buildScholarBookcaseScatteredScrolls(id, ctx) {
  const vs = 0.016;
  const g = grid(138, 138, 60, vs);
  const walnut = paint('timber', 0x543420);
  const darkWalnut = paint('timber', 0x3b2315);
  const oak = paint('timber', 0x875c37);
  const brass = paint('metal', 0xd8a848);
  const iron = paint('metal', 0x3d444e);
  const parchment = paint('plaster', 0xeee3c8);
  const rug = paint('silk', 0x6b2830);
  const rugBorder = paint('silk', 0xc99c42);
  const tomeRed = paint('silk', 0x8f2930);
  const tomeBlue = paint('silk', 0x284b78);
  const tomeGreen = paint('silk', 0x2d684c);
  const tomeTan = paint('silk', 0x9c6e3c);
  const bamboo = paint('thatch', 0x9e844c);

  // Unified library floor rug apron (2 merged boxes instead of 7,260 single-cell boxes!)
  g.box(3, 0, 3, 134, 1, 57, rugBorder);
  g.box(7, 0, 6, 130, 1, 54, rug);

  // Three-bay walnut bookcase carcass & lower archive cabinet (x = 6..131, z = 4..28, y = 2..135)
  g.box(6, 2, 4, 131, 6, 30, darkWalnut);
  g.box(8, 6, 5, 129, 34, 28, walnut);
  for (let bay = 0; bay < 3; bay += 1) {
    const bx = 12 + bay * 39;
    relief(g, bx, 9, 29, 16, 21, oak);
    relief(g, bx + 19, 9, 29, 16, 21, oak);
    g.box(bx + 14, 18, 29, bx + 15, 21, 30, brass);
    g.box(bx + 20, 18, 29, bx + 21, 21, 30, brass);
    g.box(bx, 11, 29, bx + 1, 14, 30, iron);
    g.box(bx + 34, 11, 29, bx + 35, 14, 30, iron);
  }
  // Waist reading ledge extended across left & center bays (y = 35..37 -> surfaceTopY = 38 * 0.016 = 0.608m)
  g.box(5, 35, 4, 132, 37, 33, darkWalnut);
  g.box(5, 35, 33, 88, 37, 40, darkWalnut);
  for (const cx of [8, 47, 85]) {
    g.box(cx, 27, 29, cx + 3, 34, 38, walnut);
  }

  // Upper 4-tier bookcase back wall, bay pilasters, shelves & carved crown pediment
  g.box(8, 38, 5, 129, 124, 8, darkWalnut);
  for (const px of [8, 47, 87, 126]) {
    g.box(px, 38, 8, px + 3, 125, 27, walnut);
  }
  const shelfYs = [58, 79, 100, 122];
  for (const sy of shelfYs) {
    g.box(11, sy, 8, 126, sy + 2, 26, walnut);
  }
  // Moulded crown cornice & arched center crest reaching y = 136
  g.box(5, 125, 4, 132, 129, 30, darkWalnut);
  for (let x = 36; x <= 101; x += 1) {
    const arch = Math.round(7 * Math.sin(((x - 36) * Math.PI) / 65));
    g.box(x, 129, 6, x, 130 + arch, 28, walnut);
  }
  g.ellipsoid(68, 132, 29, 6, 3, 1, brass);

  // Packed staggered leather-bound tomes, leaned folios & brass armillary astrolabe across 12 compartments
  const tomePaints = [tomeRed, tomeBlue, tomeGreen, tomeTan];
  const tierBottoms = [38, 61, 82, 103];
  for (let tier = 0; tier < 4; tier += 1) {
    const by = tierBottoms[tier];
    for (let bay = 0; bay < 3; bay += 1) {
      if (tier === 2 && bay === 1) {
        // Brass armillary sphere & stacked horizontal atlas in center display bay
        g.box(54, by, 12, 67, by + 4, 23, tomeBlue);
        lathe(g, 76, 17, [[by, 4], [by + 3, 2], [by + 6, 1]], brass);
        g.ellipsoid(76, by + 11, 17, 5, 5, 5, brass);
        g.clearBox(74, by + 9, 15, 78, by + 13, 19);
        g.ellipsoid(76, by + 11, 17, 2, 2, 2, tomeBlue);
        continue;
      }
      let cursor = 12 + bay * 40;
      const limit = cursor + 33;
      let idx = tier * 7 + bay * 3;
      while (cursor < limit - 2) {
        const w = 2 + (idx % 2);
        const h = 13 + ((idx * 3) % 5);
        const tone = tomePaints[idx % 4];
        g.box(cursor, by, 10, cursor + w, by + h, 23, tone);
        g.box(cursor, by + 1, 9, cursor + w, by + h - 1, 10, tone);
        if (idx % 3 === 0) g.box(cursor, by + h - 3, 23, cursor + w, by + h - 2, 24, brass);
        cursor += w + 1;
        idx += 1;
      }
    }
  }

  // Full-width brass sliding rail (y = 119, z = 28) & hooked 6-rung angled oak library ladder (x = 92..108)
  g.box(10, 119, 28, 127, 120, 29, brass);
  for (const sx of [92, 106]) {
    strand(g, [[sx, 120, 29], [sx, 116, 30], [sx, 2, 53]], oak, 1);
    g.box(sx - 1, 119, 27, sx + 1, 122, 30, brass);
  }
  for (let r = 0; r < 6; r += 1) {
    const t = (r + 1) / 7;
    const ry = Math.round(116 * (1 - t) + 4 * t);
    const rz = Math.round(30 * (1 - t) + 52 * t);
    g.box(93, ry, rz, 105, ry + 1, rz + 1, oak);
  }

  // Wax-sealed parchment scrolls grouped on left waist ledge, leaving center bay x = 50..85, z = 28..40 bare
  for (const [sx, sz] of [[14, 30], [26, 34], [32, 29]]) {
    g.box(sx, 38, sz, sx + 11, 40, sz + 2, parchment);
    g.box(sx + 5, 38, sz, sx + 6, 41, sz + 2, tomeRed);
  }
  g.clearBox(50, 38, 28, 85, 57, 40);
  // Woven bamboo scroll basket filled with rolled maps (x = 116, z = 42)
  lathe(g, 118, 43, [[2, 6], [12, 7], [20, 7]], bamboo);
  g.clearBox(114, 14, 39, 122, 21, 47);
  for (const [mx, mz, mh] of [[116, 41, 28], [120, 42, 31], [118, 45, 26]]) {
    g.box(mx, 12, mz, mx + 2, mh, mz + 2, parchment);
    g.set(mx + 1, mh - 4, mz + 2, 0xa82830);
  }
  // Low walnut scholar step-stool with open scroll on front-left rug (x = 24..44, z = 38..50)
  g.box(24, 2, 39, 27, 15, 49, darkWalnut);
  g.box(41, 2, 39, 44, 15, 49, darkWalnut);
  g.box(22, 15, 38, 46, 17, 50, walnut);
  g.box(26, 18, 40, 42, 18, 48, parchment);

  return finalizeGrid(id, g, ctx);
}

const PART1_DIRECT_SPECS = Object.freeze({
  c1_furn_oak_abacus_shop_counter: {
    vs: 0.016,
    span: [134, 77, 53],
    build: buildOakAbacusShopCounter,
  },
  c1_furn_ironwood_riveted_bar_counter: {
    vs: 0.018,
    span: [121, 76, 82],
    build: buildIronwoodRivetedBarCounter,
  },
  c1_furn_tiered_curio_display_shelf: {
    vs: 0.015,
    span: [84, 125, 36],
    build: buildTieredCurioDisplayShelf,
  },
  c1_furn_apothecary_herb_drawer_cabinet: {
    vs: 0.015,
    span: [90, 132, 38],
    build: buildApothecaryHerbDrawerCabinet,
  },
  c1_furn_dwarven_bellows_forge_anvil: {
    vs: 0.017,
    span: [104, 107, 96],
    build: buildDwarvenBellowsForgeAnvil,
  },
  c1_furn_clockwork_alchemical_workbench: {
    vs: 0.015,
    span: [98, 110, 44],
    build: buildClockworkAlchemicalWorkbench,
  },
  c1_furn_masonry_copperpot_cooking_hearth: {
    vs: 0.017,
    span: [96, 126, 84],
    build: buildMasonryCopperpotCookingHearth,
  },
  c1_furn_roasting_spit_tavern_hearth: {
    vs: 0.018,
    span: [126, 139, 86],
    build: buildRoastingSpitTavernHearth,
  },
  c1_furn_morningstar_canopy_four_poster_bed: {
    vs: 0.018,
    span: [106, 133, 125],
    build: buildMorningstarCanopyFourPosterBed,
  },
  c1_furn_pine_traveler_bunk_bed: {
    vs: 0.017,
    span: [65, 120, 118],
    build: buildPineTravelerBunkBed,
  },
  c1_furn_octagonal_oak_ale_cask_rack: {
    vs: 0.015,
    span: [81, 94, 50],
    build: buildOctagonalOakAleCaskRack,
  },
  c1_furn_trestle_feast_dining_table: {
    vs: 0.017,
    span: [127, 68, 78],
    build: buildTrestleFeastDiningTable,
  },
  c1_furn_brass_six_arm_candelabra: {
    vs: 0.014,
    span: [51, 123, 45],
    build: buildBrassSixArmCandelabra,
  },
  c1_furn_embroidered_companion_pet_bed: {
    vs: 0.014,
    span: [60, 39, 136],
    build: buildEmbroideredCompanionPetBed,
  },
  c1_furn_carved_guild_standing_signboard: {
    vs: 0.016,
    span: [63, 120, 40],
    build: buildCarvedGuildStandingSignboard,
  },
  c5_furn_scholar_bookcase_scattered_scrolls: {
    vs: 0.016,
    span: [132, 138, 55],
    build: buildScholarBookcaseScatteredScrolls,
  },
});

const CAMPHOR_CHEST_SPEC = Object.freeze({
  vs: 0.014,
  span: [90, 53, 47],
  build: buildClaspedCamphorChest,
});

export function resolvePart1FurnishingSpec(id) {
  if (Object.prototype.hasOwnProperty.call(PART1_DIRECT_SPECS, id)) {
    return PART1_DIRECT_SPECS[id];
  }
  if (typeof id === 'string' && id.startsWith('c1_furn_') && id.endsWith('_clasped_camphor_chest')) {
    return CAMPHOR_CHEST_SPEC;
  }
  return null;
}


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
  c1_furn_clockwork_alchemical_workbench: Object.freeze({ mod: _atFwMod0, vs: 0.02, span: Object.freeze([90, 90, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9, y: 0, z: -0.38 }), max: Object.freeze({ x: 0.9, y: 1.8, z: 0.38 }) }), oneArg: false }),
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
  c1_furn_dwarven_bellows_forge_anvil: Object.freeze({ mod: _wtHmMod0, clearZeroColorVoxels: true, vs: 0.02, span: Object.freeze([120, 120, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -1.2, y: 0, z: -0.8 }), max: Object.freeze({ x: 1.2, y: 2.4, z: 0.8 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "dwarven_forge_quench_tub", outlineXZ: Object.freeze([Object.freeze([0.67716, -0.56]), Object.freeze([0.84284, -0.56]), Object.freeze([0.96, -0.44284]), Object.freeze([0.96, -0.27716]), Object.freeze([0.84284, -0.16]), Object.freeze([0.67716, -0.16]), Object.freeze([0.56, -0.27716]), Object.freeze([0.56, -0.44284])]), bottomY: 0.16, levelY: 0.55, rimY: 0.64, waveM: 0.002 })]), flows: Object.freeze([]) }) }),
  c1_furn_masonry_copperpot_cooking_hearth: Object.freeze({ mod: _wtHmMod1, vs: 0.02, span: Object.freeze([94, 132, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.94, y: 0, z: -0.64 }), max: Object.freeze({ x: 0.94, y: 2.64, z: 0.64 }) }) }),
  c1_furn_roasting_spit_tavern_hearth: Object.freeze({ mod: _wtHmMod2, clearZeroColorVoxels: true, vs: 0.02, span: Object.freeze([120, 152, 68]), bounds: Object.freeze({ min: Object.freeze({ x: -1.2, y: 0, z: -0.68 }), max: Object.freeze({ x: 1.2, y: 3.04, z: 0.68 }) }) }),
});

export function upgradeFurnishingPart1Entry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  const spec = resolvePart1FurnishingSpec(entry.id);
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
