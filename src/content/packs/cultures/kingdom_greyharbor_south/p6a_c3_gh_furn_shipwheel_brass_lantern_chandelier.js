/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/p6a_c3_gh_furn_shipwheel_brass_lantern_chandelier.js
 * Phase 6 (Wave P6A08) Pure-Deterministic Hard-Voxel Furnishing Module:
 * `c3_gh_furn_shipwheel_brass_lantern_chandelier` (舵轮黄铜吊灯 / Shipwheel Brass Lantern Chandelier).
 * Pack: `pack_c3_culture_greyharbor_south`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations
 * aligned to `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_gh_furn_shipwheel_brass_lantern_chandelier';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c3_culture_greyharbor_south',
  name: '舵轮黄铜吊灯',
  nameEn: 'Shipwheel Brass Lantern Chandelier',
  lore: '灰港海事厅与水手酒馆标志性的橡木舵轮吊灯，八辐铜箍船舵水平悬于四股铁链之下，轮缘环列六盏六角黄铜船用油灯，中心垂一枚黄铜罗盘星饰。',
  category: 'furnishing',
  functionalSlotType: 'ceiling_chandelier',
  interactionPurpose: 'toggle_shipwheel_chandelier_lights',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['culture', 'greyharbor', 'maritime', 'shipwheel', 'chandelier', 'furnishing', 'c3', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine furnishing micro-voxel
const GRID_W = 60;  // 1.875m width
const GRID_H = 54;  // 1.6875m height
const GRID_D = 60;  // 1.875m depth
const CX = 30;
const CZ = 30;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"light_chandelier_ring","kind":"light","socket":"sock_chandelier_below","at":[0,0.72,0]}),
    Object.freeze({"id":"mount_ceiling_rose","kind":"control","socket":"sock_chandelier_below","at":[0,1.62,0]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'furnishing',
  placement: 'ceiling_hang',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.75, depth: 1.75, height: 1.62 }),
  semanticMaterialCategory: 'timber_and_brass',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_chandelier_below',
      role: 'toggle_light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.9 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.45 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.0 }), yawRad: Math.PI }),
    }),
  ]),
});

function drawLineVoxel(g, x0, y0, z0, x1, y1, z1, r, col, mat) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.8));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    if (r <= 0) {
      g.box(x, y, z, x, y, z, col, mat);
    } else {
      g.box(x - r, y - r, z - r, x + r, y + r, z + r, col, mat);
    }
  }
}

export function buildShipwheelBrassLanternChandelier(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // 1-voxel fine procedural materials (semantic_material_table.json)
  const teakWood = paint('timber', 0x5c3a23); // semantic: timber
  const oakTrim = paint('timber', 0x7d5333); // semantic: timber
  const brassBright = paint('metal', 0xd1a345); // semantic: brass
  const brassAged = paint('metal', 0x99732c); // semantic: brass
  const copperCap = paint('metal', 0xab5c35); // semantic: copper
  const ironChain = paint('metal', 0x262b33); // semantic: forged_metal
  const lanternGlow = 0xffca64; // semantic: emissive_rune

  const wheelY = 14;
  const wheelR = 19;

  // 1. Horizontal varnished-teak shipwheel rim with outer & inner brass binding rings (Y = 13..17)
  for (let dz = -21; dz <= 21; dz += 1) {
    for (let dx = -21; dx <= 21; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist <= wheelR + 1.4 && dist >= wheelR - 2.6) {
        const isEdge = dist >= wheelR + 0.5 || dist <= wheelR - 1.8;
        g.box(CX + dx, wheelY, CZ + dz, CX + dx, wheelY + 2, CZ + dz, isEdge ? brassAged : teakWood, isEdge ? 'forged_metal' : undefined);
      }
    }
  }

  // 2. Eight radial turned shipwheel spokes with protruding brass-tipped helm handles
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4;
    const xEnd = CX + Math.round(Math.cos(ang) * (wheelR + 7));
    const zEnd = CZ + Math.round(Math.sin(ang) * (wheelR + 7));
    drawLineVoxel(g, CX, wheelY + 1, CZ, xEnd, wheelY + 1, zEnd, 1, oakTrim);
    // Brass handle cap at outer tip of each spoke
    g.box(xEnd - 1, wheelY, zEnd - 1, xEnd + 1, wheelY + 2, zEnd + 1, brassBright, 'forged_metal');
  }

  // 3. Central turned brass compass-rose hub & lower pendant finial (Y = 2..20)
  for (let y = 10; y <= 19; y += 1) {
    const r = y < 12 || y > 17 ? 4 : 6;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.25) {
          const isBrass = y === 10 || y === 11 || y === 18 || y === 19;
          g.box(CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, isBrass ? brassBright : teakWood, isBrass ? 'forged_metal' : undefined);
        }
      }
    }
  }
  // Lower turned brass drop-finial acorn descending from hub center
  g.box(CX - 2, 6, CZ - 2, CX + 2, 9, CZ + 2, brassAged, 'forged_metal');
  g.box(CX - 1, 3, CZ - 1, CX + 1, 5, CZ + 1, brassBright, 'forged_metal');
  g.box(CX, 1, CZ, CX, 2, CZ, brassBright, 'forged_metal');

  // 4. Six ornate brass marine lanterns mounted atop the shipwheel rim (Y = 17..30)
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI * 2) / 6 + Math.PI / 6;
    const lx = CX + Math.round(Math.cos(ang) * wheelR);
    const lz = CZ + Math.round(Math.sin(ang) * wheelR);
    // Brass pedestal base collar on rim
    g.box(lx - 3, wheelY + 3, lz - 3, lx + 3, wheelY + 4, lz + 3, brassAged, 'forged_metal');
    g.box(lx - 2, wheelY + 5, lz - 2, lx + 2, wheelY + 5, lz + 2, brassBright, 'forged_metal');
    // Warm glowing marine oil-lamp glass core (`emissive_lamp`)
    g.box(lx - 2, wheelY + 6, lz - 2, lx + 2, wheelY + 11, lz + 2, lanternGlow, 'emissive_lamp');
    // 4 forged-iron protective cage ribs around lantern glass
    for (const dx of [-2, 2]) {
      for (const dz of [-2, 2]) {
        g.box(lx + dx, wheelY + 6, lz + dz, lx + dx, wheelY + 11, lz + dz, ironChain, 'forged_metal');
      }
    }
    // Vented copper-and-brass lantern hood & top ring
    g.box(lx - 3, wheelY + 12, lz - 3, lx + 3, wheelY + 13, lz + 3, brassBright, 'forged_metal');
    g.box(lx - 2, wheelY + 14, lz - 2, lx + 2, wheelY + 15, lz + 2, copperCap, 'forged_metal');
    g.box(lx - 1, wheelY + 16, lz - 1, lx + 1, wheelY + 17, lz + 1, brassBright, 'forged_metal');
  }

  // 5. Ceiling rose canopy (Y = 48..52), central iron chain & 4 diagonal suspension chains
  const topY = 49;
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 6.2) {
        g.box(CX + dx, topY + 1, CZ + dz, CX + dx, topY + 2, CZ + dz, ironChain, 'forged_metal');
      }
      if (d <= 4.2) {
        g.box(CX + dx, topY - 1, CZ + dz, CX + dx, topY, CZ + dz, brassBright, 'forged_metal');
      }
    }
  }
  // Central vertical suspension chain from hub to ceiling rose
  for (let y = 20; y <= topY - 1; y += 3) {
    if (y % 6 === 0) {
      g.box(CX - 1, y, CZ, CX + 1, y + 2, CZ, ironChain, 'forged_metal');
    } else {
      g.box(CX, y, CZ - 1, CX, y + 2, CZ + 1, ironChain, 'forged_metal');
    }
  }
  // Four diagonal iron suspension chains from ceiling rose collar down to brass wheel shackles
  for (let i = 0; i < 4; i += 1) {
    const ang = (i * Math.PI) / 2;
    const sx = CX + Math.round(Math.cos(ang) * wheelR);
    const sz = CZ + Math.round(Math.sin(ang) * wheelR);
    g.box(sx - 1, wheelY + 3, sz - 1, sx + 1, wheelY + 5, sz + 1, brassBright, 'forged_metal');
    drawLineVoxel(g, sx, wheelY + 5, sz, CX + Math.round(Math.cos(ang) * 3), topY - 1, CZ + Math.round(Math.sin(ang) * 3), 0, ironChain, 'forged_metal');
  }

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.68,
    metalness: 0.38,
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

export const build = buildShipwheelBrassLanternChandelier;
export default buildShipwheelBrassLanternChandelier;
