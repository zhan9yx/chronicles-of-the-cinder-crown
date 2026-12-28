/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6a_c11_trp_campfire_trivet_march_pot.js
 * Phase 6 (Wave P6A04) Pure-Deterministic Hard-Voxel Prop Module:
 * `c11_trp_campfire_trivet_march_pot` (篝火三角架行军锅 / Campfire Trivet March Pot).
 * Pack: `pack_c11_deepwell_traps_puzzles_and_camps`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * zero static fake water voxels (dry closed iron-and-copper march pot with domed lid),
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations
 * aligned to `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_campfire_trivet_march_pot';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c11_deepwell_traps_puzzles_and_camps',
  name: '篝火三角架行军锅',
  nameEn: 'Campfire Trivet March Pot',
  lore: '深井营地标配的石圈篝火与锻铁三角吊架，铁链悬起一只厚壁铆接行军铁锅与弧顶铜盖，下方炭火柴薪炽亮，旁置劈柴砧木与木勺。',
  category: 'prop',
  functionalSlotType: 'camp_cooking_fire',
  interactionPurpose: 'cook_camp_ration_over_trivet',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['camp', 'campfire', 'trivet', 'march_pot', 'cooking', 'prop', 'c11', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 56;  // 1.75m width
const GRID_H = 64;  // 2.00m height
const GRID_D = 56;  // 1.75m depth
const CX = 28;
const CZ = 28;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"station_camp_cooking","kind":"station","socket":"sock_campfire_front","at":[0,0.72,0],"domain":"cooking"}),
    Object.freeze({"id":"inspect_firewood_stack","kind":"clue","socket":"sock_campfire_front","at":[0.55,0.25,0.35]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.65, depth: 1.65, height: 1.88 }),
  semanticMaterialCategory: 'stone_and_forged_metal',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_campfire_front',
      role: 'cook',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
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

export function buildCampfireTrivetMarchPot(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // 1-voxel fine procedural materials (semantic_material_table.json)
  const ashBed = paint('ashlar', 0x3b3836); // semantic: soil
  const sootAsh = paint('ashlar', 0x262322); // semantic: soil
  const stoneDark = paint('ashlar', 0x45494f); // semantic: stone
  const stoneWarm = paint('ashlar', 0x6b675f); // semantic: ashlar
  const stoneSoot = paint('ashlar', 0x343433); // semantic: stone
  const barkWood = paint('timber', 0x4a3120); // semantic: timber
  const splitWood = paint('timber', 0x8d6741); // semantic: timber
  const endSap = paint('endgrain', 0xb89362); // semantic: endgrain
  const charWood = paint('timber', 0x241d1a); // semantic: timber
  const ironCast = paint('metal', 0x23272e); // semantic: forged_metal
  const ironSoot = paint('metal', 0x343942); // semantic: forged_metal
  const ironRivet = paint('metal', 0x5c6370); // semantic: forged_metal
  const copperLid = paint('metal', 0xb35f39); // semantic: brass
  const copperRim = paint('metal', 0x8a472a); // semantic: brass
  const brassHandle = paint('metal', 0xd19f44); // semantic: brass
  const roastMeat = paint('fur', 0x8c3c29); // semantic: fur
  const boneIvory = 0xe0d8c4; // semantic: ashlar
  const emberDeep = 0xd94814; // semantic: emissive_rune
  const emberGlow = 0xff7b29; // semantic: emissive_rune
  const flameCore = 0xffcf5a; // semantic: emissive_rune
  const flameTip = 0xfff0a3; // semantic: emissive_rune

  // 1. Grounded ash hearth bed & ring of 12 rounded soot-darkened river cobbles (Y = 0..6)
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist <= 13.8) {
        const m = dist < 8.5 ? sootAsh : ashBed;
        g.box(CX + dx, 0, CZ + dz, CX + dx, 1, CZ + dz, m, 'soil');
      }
    }
  }
  for (let i = 0; i < 12; i += 1) {
    const ang = (i * Math.PI * 2) / 12 + (i % 2 === 0 ? 0.04 : -0.05);
    const rx = CX + Math.round(Math.cos(ang) * 14);
    const rz = CZ + Math.round(Math.sin(ang) * 14);
    const rh = 4.2 + (i % 3) * 0.9;
    const cobbleR = 3.1 + (i % 2) * 0.35;
    const baseFn = i % 3 === 0 ? stoneWarm : stoneDark;
    const baseMat = i % 3 === 0 ? 'ashlar' : 'stone';
    for (let dy = 0; dy <= Math.ceil(rh); dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const d = Math.hypot(dx / cobbleR, dz / cobbleR, (dy - 1.5) / rh);
          if (d > 1.0) continue;
          const distCenter = Math.hypot((rx + dx) - CX, (rz + dz) - CZ);
          const isInnerSoot = distCenter < 12.2 && dy >= 1;
          g.set(rx + dx, dy, rz + dz, isInnerSoot ? stoneSoot(rx + dx, dy, rz + dz) : baseFn(rx + dx, dy, rz + dz), baseMat);
        }
      }
    }
  }

  // 2. Crisscrossed split firewood logs with pale cut ends & glowing ember coal bed
  const fireLogs = [
    [CX - 10, 2, CZ - 5, CX + 9, 6, CZ + 6, barkWood],
    [CX - 8, 2, CZ + 8, CX + 10, 6, CZ - 5, barkWood],
    [CX - 5, 3, CZ - 10, CX + 6, 5, CZ + 10, charWood],
    [CX + 7, 2, CZ + 7, CX - 6, 7, CZ - 6, charWood],
  ];
  for (const [x0, y0, z0, x1, y1, z1, colFn] of fireLogs) {
    drawLineVoxel(g, x0, y0, z0, x1, y1, z1, 1, colFn, 'timber');
    g.box(x0 - 1, y0 - 1, z0 - 1, x0 + 1, y0 + 1, z0 + 1, endSap, 'endgrain');
    g.box(x1 - 1, y1 - 1, z1 - 1, x1 + 1, y1 + 1, z1 + 1, endSap, 'endgrain');
  }
  // Warm glowing ember bed & tapered orange-gold flame tongues under pot (zero water!)
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist > 6.2) continue;
      if (dist > 3.6) {
        g.set(CX + dx, 2, CZ + dz, emberDeep, 'emissive_rune');
        if ((dx + dz) % 2 === 0) g.set(CX + dx, 3, CZ + dz, emberGlow, 'emissive_rune');
      } else {
        g.set(CX + dx, 2, CZ + dz, emberGlow, 'emissive_rune');
        g.set(CX + dx, 3, CZ + dz, dist < 2.2 ? flameCore : emberGlow, 'emissive_rune');
      }
    }
  }
  g.box(CX - 3, 4, CZ - 3, CX + 3, 6, CZ + 3, emberGlow, 'emissive_rune');
  g.box(CX - 2, 5, CZ - 2, CX + 2, 8, CZ + 2, flameCore, 'emissive_rune');
  g.box(CX - 1, 9, CZ - 1, CX + 1, 10, CZ + 1, flameTip, 'emissive_rune');
  g.set(CX + 2, 7, CZ - 1, emberGlow, 'emissive_rune');
  g.set(CX - 2, 8, CZ + 1, emberGlow, 'emissive_rune');

  // 3. Heavy forged-iron tripod trivet legs planted stably at Y = 0 outside fire ring
  const apexY = 56;
  const footRadius = 21;
  for (let i = 0; i < 3; i += 1) {
    const ang = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const fx = CX + Math.round(Math.cos(ang) * footRadius);
    const fz = CZ + Math.round(Math.sin(ang) * footRadius);
    // Flared spiked iron foot pad grounded at Y = 0
    g.box(fx - 2, 0, fz - 2, fx + 2, 2, fz + 2, ironCast, 'forged_metal');
    g.box(fx - 1, 2, fz - 1, fx + 1, 3, fz + 1, ironRivet, 'forged_metal');
    // Sturdy angled forged-iron leg up to apex collar
    drawLineVoxel(g, fx, 1, fz, CX, apexY, CZ, 1, ironCast, 'forged_metal');
    // Forged bracket band halfway up leg
    const mx = Math.round((fx + CX) * 0.5);
    const mz = Math.round((fz + CZ) * 0.5);
    const my = Math.round((1 + apexY) * 0.5);
    g.box(mx - 1, my - 1, mz - 1, mx + 1, my + 1, mz + 1, brassHandle, 'brass');
  }
  // Top forged-iron tripod ring collar, brass finial & suspension chain
  g.box(CX - 3, apexY - 2, CZ - 3, CX + 3, apexY + 2, CZ + 3, ironSoot, 'forged_metal');
  g.box(CX - 2, apexY + 2, CZ - 2, CX + 2, apexY + 5, CZ + 2, brassHandle, 'brass');
  g.box(CX - 1, apexY + 5, CZ - 1, CX + 1, apexY + 6, CZ + 1, ironRivet, 'forged_metal');
  // Hanging chain links from apex down to pot bail (Y = 36..54)
  for (let y = 36; y <= apexY - 2; y += 3) {
    if (y % 6 === 0) {
      g.box(CX - 1, y, CZ, CX + 1, y + 2, CZ, ironSoot, 'forged_metal');
    } else {
      g.box(CX, y, CZ - 1, CX, y + 2, CZ + 1, ironCast, 'forged_metal');
    }
  }
  // Forged S-hook meeting bail handle
  g.box(CX - 1, 34, CZ - 1, CX + 1, 36, CZ + 1, ironRivet, 'forged_metal');

  // 4. Cast-iron riveted march pot suspended over embers (Y = 14..29) + domed hammered-copper lid (dry closed shell)
  for (let y = 14; y <= 28; y += 1) {
    const t = (y - 14) / 14;
    const rad = t < 0.3 ? 6 + t * 14 : (t < 0.85 ? 10.2 : 10.8);
    const rInt = Math.ceil(rad);
    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= rad && (y <= 16 || dist >= rad - 1.9)) {
          const isRivetRow = y === 21 && Math.abs(Math.sin(Math.atan2(dz, dx) * 4)) > 0.92;
          const col = isRivetRow ? ironRivet : (y <= 17 ? charWood : (y % 5 === 0 ? ironSoot : ironCast));
          g.box(CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }
  // Flared cast-iron pot rim & twin brass lug ears
  for (let dz = -12; dz <= 12; dz += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist <= 11.8 && dist >= 9.4) {
        g.box(CX + dx, 28, CZ + dz, CX + dx, 29, CZ + dz, ironSoot, 'forged_metal');
      }
    }
  }
  g.box(CX - 13, 27, CZ - 2, CX - 11, 30, CZ + 2, brassHandle, 'brass');
  g.box(CX + 11, 27, CZ - 2, CX + 13, 30, CZ + 2, brassHandle, 'brass');
  // Curved arched iron bail handle connecting pot ears to chain hook
  for (let deg = 0; deg <= 180; deg += 6) {
    const rad = (deg * Math.PI) / 180;
    const bx = CX + Math.round(Math.cos(rad) * 12);
    const by = 29 + Math.round(Math.sin(rad) * 8);
    g.box(bx, by, CZ, bx, by + 1, CZ, ironCast, 'forged_metal');
  }
  // Solid domed hammered-copper march-pot lid seated tightly atop rim (zero water voxels!)
  for (let dy = 0; dy <= 5; dy += 1) {
    const lidR = Math.max(2, Math.round(10.5 - dy * 1.65));
    for (let dz = -lidR; dz <= lidR; dz += 1) {
      for (let dx = -lidR; dx <= lidR; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= lidR + 0.25) {
          const isRimBand = dy === 0 && dist > lidR - 1.2;
          g.box(CX + dx, 29 + dy, CZ + dz, CX + dx, 29 + dy, CZ + dz, isRimBand ? copperRim : copperLid, 'brass');
        }
      }
    }
  }
  g.box(CX - 2, 34, CZ - 2, CX + 2, 36, CZ + 2, brassHandle, 'brass');
  g.box(CX - 1, 36, CZ - 1, CX + 1, 37, CZ + 1, copperRim, 'brass');

  // 5. Rounded side chopping-block stump, meat joint & wooden ladle + spare firewood stack
  const stX = CX + 18;
  const stZ = CZ + 14;
  for (let y = 0; y <= 9; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) > 4.4) continue;
        if (y === 9) {
          g.set(stX + dx, y, stZ + dz, splitWood(stX + dx, y, stZ + dz), 'endgrain');
        } else {
          g.set(stX + dx, y, stZ + dz, barkWood(stX + dx, y, stZ + dz), 'timber');
        }
      }
    }
  }
  // Wooden camp ladle & roasted haunch bone resting on chopping block
  drawLineVoxel(g, stX - 3, 10, stZ - 2, stX + 4, 10, stZ + 3, 0, splitWood, 'timber');
  g.box(stX - 4, 10, stZ - 3, stX - 2, 11, stZ - 1, splitWood, 'timber');
  g.box(stX - 1, 10, stZ + 1, stX + 2, 12, stZ + 3, roastMeat, 'fur');
  g.box(stX + 2, 10, stZ + 2, stX + 4, 11, stZ + 2, boneIvory, 'ashlar');

  // Small neat pyramid of split oak logs beside fire-ring (-X/+Z quadrant)
  const fwX = CX - 18;
  const fwZ = CZ + 15;
  g.box(fwX - 5, 0, fwZ - 3, fwX + 5, 3, fwZ - 1, barkWood, 'timber');
  g.box(fwX - 5, 0, fwZ, fwX + 5, 3, fwZ + 2, splitWood, 'timber');
  g.box(fwX - 5, 3, fwZ - 2, fwX + 5, 6, fwZ + 1, barkWood, 'timber');
  // Exposed pale endgrain faces on log ends
  g.box(fwX - 5, 1, fwZ - 3, fwX - 5, 2, fwZ + 2, endSap, 'endgrain');
  g.box(fwX + 5, 1, fwZ - 3, fwX + 5, 2, fwZ + 2, endSap, 'endgrain');
  g.box(fwX - 5, 4, fwZ - 2, fwX - 5, 5, fwZ + 1, endSap, 'endgrain');
  g.box(fwX + 5, 4, fwZ - 2, fwX + 5, 5, fwZ + 1, endSap, 'endgrain');

  // BotW monster-camp roasting meat skewer leaning on forked green-wood stake (+X/-Z)
  g.box(CX + 14, 0, CZ - 15, CX + 16, 2, CZ - 13, stoneDark, 'stone');
  for (let sy = 1; sy <= 13; sy += 1) {
    g.box(CX + 14, sy, CZ - 14, CX + 15, sy, CZ - 13, barkWood, 'timber');
  }
  g.box(CX + 13, 12, CZ - 13, CX + 14, 14, CZ - 12, barkWood, 'timber');
  g.box(CX + 15, 12, CZ - 15, CX + 16, 14, CZ - 14, barkWood, 'timber');
  // 6-connected diagonal spit rod angling from forked stake over the flame
  for (let s = 0; s <= 10; s += 1) {
    const sx = CX + 14 - s;
    const sz = CZ - 13 + s;
    const sy = Math.round(12 - s * 0.35);
    g.box(sx, sy, sz, sx + 1, sy + 1, sz + 1, splitWood, 'timber');
  }
  g.box(CX + 6, 8, CZ - 7, CX + 10, 12, CZ - 3, roastMeat, 'fur');
  g.box(CX + 8, 9, CZ - 5, CX + 11, 11, CZ - 4, boneIvory, 'ashlar');

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.84,
    metalness: 0.28,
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

export const build = buildCampfireTrivetMarchPot;
export default buildCampfireTrivetMarchPot;
