/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p6a_c11_mch_veinsilver_assay_crucible.js
 * Phase 6 (Wave P6A04) Pure-Deterministic Hard-Voxel Prop Module:
 * `c11_mch_veinsilver_assay_crucible` (脉银试金坩埚炉 / Veinsilver Assay Crucible Furnace).
 * Pack: `pack_c11_artisan_workshops_and_machines`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * zero static fake water voxels (solid metallic veinsilver charge inside dry graphite crucible),
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations
 * aligned to `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_veinsilver_assay_crucible';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c11_artisan_workshops_and_machines',
  name: '脉银试金坩埚炉',
  nameEn: 'Veinsilver Assay Crucible Furnace',
  lore: '铸币与工坊行会用于提纯鉴定脉银成色的耐火砖试金坩埚炉，玄武岩阶梯炉座承托铆接铁箍圆炉膛，侧装皮囊风箱与黄铜排烟弯管，炉口石墨坩埚盛有固态脉银坯料，旁置铸锭模与试金天平。',
  category: 'prop',
  functionalSlotType: 'artisan_assay_furnace',
  interactionPurpose: 'assay_and_refine_veinsilver',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['artisan', 'machine', 'furnace', 'crucible', 'veinsilver', 'assay', 'prop', 'c11', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 58;  // 1.8125m width
const GRID_H = 68;  // 2.125m height
const GRID_D = 56;  // 1.75m depth
const CX = 28;
const CZ = 28;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"station_veinsilver_assay","kind":"station","socket":"sock_assay_front","at":[0,1.32,0],"domain":"assay_smelting"}),
    Object.freeze({"id":"control_assay_bellows","kind":"control","socket":"sock_assay_front","at":[0.58,0.78,0.05]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'indoor_or_courtyard_ground',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.72, depth: 1.56, height: 2.04 }),
  semanticMaterialCategory: 'masonry_and_forged_metal',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_assay_front',
      role: 'craft',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.1 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.2 }), yawRad: Math.PI }),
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

export function buildVeinsilverAssayCrucible(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // 1-voxel fine procedural materials (semantic_material_table.json)
  const basaltBase = paint('ashlar', 0x353940); // semantic: stone
  const stoneTrim = paint('ashlar', 0x5c6069); // semantic: ashlar
  const fireBrick = paint('ashlar', 0x874332); // semantic: brick
  const fireBrickDark = paint('ashlar', 0x612f23); // semantic: brick
  const ironDark = paint('metal', 0x252a32); // semantic: forged_metal
  const graphiteCup = paint('ashlar', 0x303338); // semantic: stone
  const brassTrim = paint('metal', 0xc2933e); // semantic: brass
  const copperPipe = paint('metal', 0xa85834); // semantic: copper
  const veinsilver = paint('metal', 0xcfd6de); // semantic: silver_metal
  const oakBench = paint('timber', 0x63452c); // semantic: timber
  const bellowsLeather = paint('fur', 0x4f3021); // semantic: leather
  const hearthGlow = 0xff8c2e; // semantic: emissive_rune
  const hearthCore = 0xffd56e; // semantic: emissive_rune

  // 1. Heavy stepped basalt & masonry furnace plinth grounded flush at Y = 0..16
  g.box(CX - 22, 0, CZ - 16, CX + 22, 4, CZ + 16, basaltBase, 'stone');
  g.box(CX - 20, 4, CZ - 14, CX + 20, 14, CZ + 14, stoneTrim, 'ashlar');
  g.box(CX - 21, 14, CZ - 15, CX + 21, 16, CZ + 15, basaltBase, 'stone');

  // Arched front ash-pit draft opening & iron grate on +Z face
  g.clearBox(CX - 5, 2, CZ + 6, CX + 5, 11, CZ + 16);
  for (let gx = CX - 4; gx <= CX + 4; gx += 2) {
    g.box(gx, 2, CZ + 13, gx, 10, CZ + 13, ironDark, 'forged_metal');
  }
  g.box(CX - 6, 11, CZ + 13, CX + 6, 12, CZ + 15, ironDark, 'forged_metal');

  // 2. Cylindrical firebrick assay furnace drum with riveted forged-iron compression hoops (Y = 16..42)
  const drumR = 11.5;
  for (let y = 16; y <= 41; y += 1) {
    const isHoop = y === 18 || y === 28 || y === 39;
    for (let dz = -12; dz <= 12; dz += 1) {
      for (let dx = -12; dx <= 12; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (isHoop && dist <= drumR + 0.9 && dist >= drumR - 0.8) {
          g.box(CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, ironDark, 'forged_metal');
        } else if (dist <= drumR && (y < 22 || dist >= 6.8)) {
          const brickCol = (y + Math.floor(dx / 3)) % 4 === 0 ? fireBrickDark : fireBrick;
          g.box(CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, brickCol, 'ashlar');
        }
      }
    }
  }
  // Brass rivets on the three iron compression hoops
  for (const hy of [18, 28, 39]) {
    for (let i = 0; i < 8; i += 1) {
      const ang = (i * Math.PI) / 4;
      const rx = CX + Math.round(Math.cos(ang) * 12);
      const rz = CZ + Math.round(Math.sin(ang) * 12);
      g.box(rx, hy, rz, rx, hy, rz, brassTrim, 'forged_metal');
    }
  }
  // Top cast-iron furnace collar ring (Y = 41..43)
  for (let dz = -12; dz <= 12; dz += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist <= 12.2 && dist >= 7.2) {
        g.box(CX + dx, 41, CZ + dz, CX + dx, 43, CZ + dz, ironDark, 'forged_metal');
      }
    }
  }

  // Front firebox sight door with glowing hearth coals (`emissive_rune`)
  g.clearBox(CX - 4, 21, CZ + 7, CX + 4, 30, CZ + 13);
  g.box(CX - 5, 20, CZ + 11, CX + 5, 21, CZ + 13, ironDark, 'forged_metal');
  g.box(CX - 5, 30, CZ + 11, CX + 5, 31, CZ + 13, ironDark, 'forged_metal');
  g.box(CX - 5, 21, CZ + 11, CX - 4, 30, CZ + 13, ironDark, 'forged_metal');
  g.box(CX + 4, 21, CZ + 11, CX + 5, 30, CZ + 13, ironDark, 'forged_metal');
  g.box(CX - 3, 22, CZ + 8, CX + 3, 29, CZ + 10, hearthGlow, 'emissive_rune');
  g.box(CX - 2, 24, CZ + 9, CX + 2, 27, CZ + 11, hearthCore, 'emissive_rune');

  // 3. Seated graphite assay crucible cup & solid metallic veinsilver billet charge (Y = 35..49)
  for (let y = 35; y <= 48; y += 1) {
    const rCup = 4.5 + ((y - 35) / 13) * 2.4;
    const rInt = Math.ceil(rCup);
    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= rCup && (y <= 37 || dist >= rCup - 1.5)) {
          g.box(CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, graphiteCup, 'stone');
        } else if (dist < rCup - 1.5 && y >= 38 && y <= 45) {
          // Solid metallic veinsilver charge inside crucible (silver-white metal, NOT water)
          g.box(CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, veinsilver, 'forged_metal');
        }
      }
    }
  }
  // Pouring lip notch on front rim of crucible
  g.box(CX - 1, 47, CZ + 6, CX + 1, 48, CZ + 8, graphiteCup, 'stone');

  // 4. Rear copper-and-brass exhaust flue stack rising cleanly to Y = 64
  const flueZ = CZ - 12;
  g.box(CX - 4, 34, flueZ - 3, CX + 4, 41, CZ - 7, ironDark, 'forged_metal');
  for (let y = 34; y <= 63; y += 1) {
    const isBand = y === 42 || y === 52 || y === 61;
    const col = isBand ? brassTrim : copperPipe;
    g.box(CX - 3, y, flueZ - 3, CX + 3, y, flueZ + 3, col, 'forged_metal');
  }
  g.clearBox(CX - 1, 38, flueZ - 1, CX + 1, 64, flueZ + 1);
  // Conical rain-cap hood atop exhaust flue
  g.box(CX - 4, 64, flueZ - 4, CX + 4, 65, flueZ + 4, ironDark, 'forged_metal');
  g.box(CX - 2, 66, flueZ - 2, CX + 2, 66, flueZ + 2, brassTrim, 'forged_metal');

  // 5. Side hand-bellows assembly mounted on +X plinth ledge (X = CX+12..CX+23)
  // Forged-iron support stand & brass air-nozzle into furnace drum
  g.box(CX + 11, 20, CZ - 2, CX + 15, 23, CZ + 2, brassTrim, 'forged_metal');
  g.box(CX + 16, 16, CZ - 2, CX + 18, 22, CZ + 2, ironDark, 'forged_metal');
  // Twin oak paddles & pleated leather bellows body
  drawLineVoxel(g, CX + 14, 21, CZ, CX + 25, 27, CZ, 1, oakBench, 'timber');
  drawLineVoxel(g, CX + 14, 21, CZ, CX + 25, 17, CZ, 1, oakBench, 'timber');
  g.box(CX + 15, 19, CZ - 4, CX + 23, 25, CZ + 4, bellowsLeather, 'fur');
  g.box(CX + 16, 25, CZ - 5, CX + 24, 26, CZ + 5, oakBench, 'timber');
  g.box(CX + 16, 18, CZ - 5, CX + 24, 19, CZ + 5, oakBench, 'timber');
  // Brass rivets along bellows leather rim
  g.box(CX + 23, 25, CZ - 4, CX + 24, 26, CZ + 4, brassTrim, 'forged_metal');

  // 6. Left side (-X plinth ledge) veinsilver ingot mold, cast bars & brass assay balance scale
  // Cast-iron ingot mold with two gleaming veinsilver bars
  g.box(CX - 19, 16, CZ + 2, CX - 13, 18, CZ + 11, ironDark, 'forged_metal');
  g.box(CX - 18, 18, CZ + 3, CX - 14, 19, CZ + 6, veinsilver, 'forged_metal');
  g.box(CX - 18, 18, CZ + 8, CX - 14, 19, CZ + 10, veinsilver, 'forged_metal');
  // Brass assay balance scale standing on back-left plinth ledge
  const scX = CX - 16;
  const scZ = CZ - 8;
  g.box(scX - 3, 16, scZ - 3, scX + 3, 17, scZ + 3, brassTrim, 'forged_metal');
  g.box(scX, 17, scZ, scX, 29, scZ, brassTrim, 'forged_metal');
  g.box(scX - 5, 28, scZ, scX + 5, 29, scZ, brassTrim, 'forged_metal');
  // Two suspended brass weighing pans
  g.box(scX - 5, 23, scZ, scX - 5, 27, scZ, ironDark, 'forged_metal');
  g.box(scX + 5, 23, scZ, scX + 5, 27, scZ, ironDark, 'forged_metal');
  g.box(scX - 6, 22, scZ - 1, scX - 4, 23, scZ + 1, brassTrim, 'forged_metal');
  g.box(scX + 4, 22, scZ - 1, scX + 6, 23, scZ + 1, brassTrim, 'forged_metal');

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.34,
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

export const build = buildVeinsilverAssayCrucible;
export default buildVeinsilverAssayCrucible;
