/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/p6a_c9_clu_salt_crusted_totem_pile.js
 * Phase 6 (Wave P6A02) Pure-Deterministic Hard-Voxel Prop Module:
 * `c9_clu_salt_crusted_totem_pile` (盐壳海神木雕 / Salt Crusted Sea Deity Totem).
 * Pack: `pack_c9_rare_encounter_clue_sites`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_salt_crusted_totem_pile';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c9_rare_encounter_clue_sites',
  name: '盐壳海神木雕',
  nameEn: 'Salt Crusted Sea Deity Totem',
  lore: '碎石滩礁石上竖着一尊蓝金褪色船木海神像，腰腹以下结满厚硬白海盐壳，脚边堆着生锈断锚爪与翠青玻璃浮球。',
  category: 'prop',
  functionalSlotType: 'clue_site',
  interactionPurpose: 'inspect_sea_deity_totem_and_relics',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['biomes', 'clue_site', 'totem', 'coastal', 'prop', 'c9', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 56;  // 1.75m
const GRID_H = 74;  // 2.3125m
const GRID_D = 48;  // 1.50m
const CX = 28;
const CZ = 24;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_sea_totem","kind":"clue","socket":"sock_totem_front","at":[0,1.15,0.25]}),
    Object.freeze({"id":"inspect_glass_float","kind":"clue","socket":"sock_totem_front","at":[0.38,0.34,0.28]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.5, depth: 1.25, height: 2.2 }),
  semanticMaterialCategory: 'timber_and_stone',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_totem_front',
      role: 'inspect',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.95 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.55 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
    }),
  ]),
});

function drawBar(g, x0, y0, z0, x1, y1, z1, r, col, mat) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - r, y - r, z - r, x + r, y + r, z + r, col, mat);
  }
}

export function buildSaltCrustedTotemPile(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Per-voxel 1-cell (0.03125m) surface craft shaders (aligned to semantic_material_table.json)
  const reefDark = paint('ashlar', 0x3b4248); // semantic: stone
  const reefMid = paint('ashlar', 0x566068); // semantic: ashlar
  const shingleLight = paint('ashlar', 0x767f85); // semantic: stone
  const driftwood = paint('timber', 0x6b5c4d); // semantic: timber
  const driftwoodDark = paint('timber', 0x483d33); // semantic: timber
  const fadedTeal = paint('plaster', 0x3c7682); // semantic: plaster
  const fadedGold = paint('metal', 0xc7a048); // semantic: brass
  const saltBright = paint('plaster', 0xeaeef0); // semantic: plaster
  const saltRim = paint('plaster', 0xd1dce0); // semantic: plaster
  const rustIron = paint('metal', 0x693a28); // semantic: forged_metal
  const darkIron = paint('metal', 0x332b29); // semantic: forged_metal
  const glassEmerald = paint('glaze', 0x2f9982); // semantic: glass
  const glassHi = paint('glaze', 0x5cc4a9); // semantic: glass
  const ropeHemp = paint('thatch', 0x998462); // semantic: fabric

  // 1. Grounded coastal basalt reef & shingle rock mound (Y = 0..14)
  for (let dz = -17; dz <= 17; dz += 1) {
    for (let dx = -20; dx <= 20; dx += 1) {
      const r = Math.hypot(dx / 19, dz / 16);
      if (r <= 1.0) {
        const ridge = Math.sin(dx * 0.35) * Math.cos(dz * 0.4) * 1.4;
        const h = Math.max(1, Math.round((1 - r * r) * 8 + ridge));
        g.box(CX + dx, 0, CZ + dz, CX + dx, h, CZ + dz, r > 0.72 ? shingleLight : reefDark, r > 0.72 ? 'stone' : 'ashlar');
      }
    }
  }
  // Stepped jagged coastal boulders around pedestal base
  const boulders = [
    [-10, 0, -8, 10, 11, 7, reefMid],
    [-14, 0, -4, -6, 8, 6, reefDark],
    [6, 0, -6, 15, 7, 5, reefDark],
    [-7, 0, 5, 6, 8, 12, reefMid],
    [-12, 0, 7, -5, 5, 13, shingleLight],
  ];
  for (const [x0, y0, z0, x1, y1, z1, col] of boulders) {
    g.box(CX + x0, y0, CZ + z0, CX + x1, y1, CZ + z1, col, col === reefMid ? 'ashlar' : 'stone');
  }

  // 2. Carved shipwreck-timber Sea Deity Totem (Y = 10..68)
  for (let y = 10; y <= 60; y += 1) {
    const taper = y > 46 ? 1 : 0;
    const rx = 7 - taper;
    const rz = 6 - taper;
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.08) {
          let col = driftwood;
          let mat = 'timber';
          if (y >= 34 && y <= 40 && Math.abs(dx) <= 5) { col = fadedTeal; mat = 'plaster'; }
          else if (y === 41 || y === 42) { col = fadedGold; mat = 'brass'; }
          else if (y >= 46 && y <= 55 && dz >= 3) { col = fadedTeal; mat = 'plaster'; }
          else if (y === 56 || y === 57) { col = fadedGold; mat = 'brass'; }
          g.box(CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, col, mat);
        }
      }
    }
  }

  // Carved sea-deity face relief on +Z (Y = 44..56): brow, deep eyes, nose bridge, beard waves
  g.box(CX - 5, 54, CZ + 5, CX + 5, 56, CZ + 7, fadedGold, 'forged_metal');
  g.box(CX - 4, 51, CZ + 5, CX - 2, 52, CZ + 6, driftwoodDark, 'timber');
  g.box(CX + 2, 51, CZ + 5, CX + 4, 52, CZ + 6, driftwoodDark, 'timber');
  g.box(CX - 1, 48, CZ + 6, CX + 1, 53, CZ + 7, fadedTeal, 'plaster');
  // Stylized wave-beard & carved chest emblem
  for (let i = -4; i <= 4; i += 2) {
    g.box(CX + i, 43, CZ + 6, CX + i + 1, 47, CZ + 7, i % 4 === 0 ? fadedGold : fadedTeal, i % 4 === 0 ? 'brass' : 'plaster');
  }
  g.box(CX - 4, 34, CZ + 6, CX + 4, 39, CZ + 7, fadedGold, 'forged_metal');
  g.box(CX - 2, 35, CZ + 7, CX + 2, 38, CZ + 7, fadedTeal, 'plaster');

  // Carved side wave-fins protruding from shoulders (X = CX +- 8..13, Y = 34..54)
  for (const s of [-1, 1]) {
    g.box(CX + s * 7, 36, CZ - 2, CX + s * 11, 51, CZ + 2, driftwood, 'timber');
    g.box(CX + s * 11, 40, CZ - 1, CX + s * 14, 53, CZ + 1, fadedTeal, 'plaster');
    g.box(CX + s * 13, 46, CZ, CX + s * 15, 55, CZ + 1, fadedGold, 'forged_metal');
  }

  // Trident-crest sea crown atop head (Y = 60..70)
  g.box(CX - 6, 60, CZ - 4, CX + 6, 63, CZ + 4, fadedGold, 'forged_metal');
  g.box(CX - 1, 63, CZ - 1, CX + 1, 70, CZ + 1, fadedGold, 'forged_metal');
  g.box(CX - 6, 63, CZ - 1, CX - 4, 68, CZ + 1, fadedTeal, 'plaster');
  g.box(CX + 4, 63, CZ - 1, CX + 6, 68, CZ + 1, fadedTeal, 'plaster');

  // 3. Thick crystalline white sea-salt crust encasing lower waist & reef base (Y = 6..32)
  for (let y = 6; y <= 31; y += 1) {
    const t = (y - 6) / 25;
    const crustR = Math.round(9.5 - t * 2.0);
    for (let dz = -crustR; dz <= crustR; dz += 1) {
      for (let dx = -crustR; dx <= crustR; dx += 1) {
        const d = Math.hypot(dx, dz);
        const wave = Math.sin(dx * 0.7 + y * 0.4) * 1.1 + Math.cos(dz * 0.8 - y * 0.3) * 0.9;
        if (d <= crustR + wave * 0.6 && d >= 5.5) {
          if (y > 26 && wave < 0.2) continue;
          const col = (y + dx + dz) % 3 === 0 ? saltRim : saltBright;
          g.box(CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, col, 'plaster');
        }
      }
    }
  }
  // White salt crust patches on surrounding reef boulders
  g.box(CX - 11, 8, CZ - 5, CX - 7, 10, CZ + 4, saltBright, 'plaster');
  g.box(CX + 7, 7, CZ - 4, CX + 11, 9, CZ + 3, saltRim, 'plaster');
  g.box(CX - 5, 8, CZ + 6, CX + 4, 10, CZ + 10, saltBright, 'plaster');

  // 4. Rusted broken iron anchor fluke leaning against left reef base (-X side)
  // Broken shank
  drawBar(g, CX - 16, 4, CZ + 6, CX - 9, 24, CZ + 1, 1, rustIron, 'forged_metal');
  // Curved anchor crown & surviving fluke
  drawBar(g, CX - 18, 5, CZ + 7, CX - 11, 2, CZ + 10, 1, darkIron, 'forged_metal');
  drawBar(g, CX - 11, 2, CZ + 10, CX - 7, 6, CZ + 12, 1, rustIron, 'forged_metal');
  // Broad triangular fluke blade
  g.box(CX - 9, 4, CZ + 10, CX - 5, 7, CZ + 13, rustIron, 'forged_metal');
  // Rusted cross-stock near top of shank
  drawBar(g, CX - 13, 21, CZ - 3, CX - 6, 22, CZ + 5, 1, darkIron, 'forged_metal');

  // 5. Emerald-green netted glass fishing float sphere resting on right reef ledge (+X, +Z)
  const fx = CX + 12;
  const fy = 11;
  const fz = CZ + 8;
  const fr = 5;
  for (let dy = -fr; dy <= fr; dy += 1) {
    for (let dz = -fr; dz <= fr; dz += 1) {
      for (let dx = -fr; dx <= fr; dx += 1) {
        const d = Math.hypot(dx, dy, dz);
        if (d <= fr + 0.2) {
          const isNet = d >= fr - 0.8 && (Math.abs(dx) === Math.abs(dz) || Math.abs(dy) === 2);
          const col = isNet ? ropeHemp : dy > 1 ? glassHi : glassEmerald;
          g.box(fx + dx, fy + dy, fz + dz, fx + dx, fy + dy, fz + dz, col, isNet ? 'fabric' : 'glass');
        }
      }
    }
  }
  // Smaller companion glass float nestled beside it
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dy, dz) <= 3.1) {
          g.box(CX + 17 + dx, 8 + dy, CZ + 3 + dz, CX + 17 + dx, 8 + dy, CZ + 3 + dz, glassEmerald, 'glass');
        }
      }
    }
  }

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.74,
    metalness: 0.18,
    groundOffsetY: 0,
    atomicSpec,
    furnishingMeta,
  });

  handle.voxelSize = VS;
  handle.voxelSizeMeters = VS;
  handle.boundingBox = handle.bounds;
  handle.meta = ASSET_META;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  return handle;
}

export const build = buildSaltCrustedTotemPile;
export default buildSaltCrustedTotemPile;
