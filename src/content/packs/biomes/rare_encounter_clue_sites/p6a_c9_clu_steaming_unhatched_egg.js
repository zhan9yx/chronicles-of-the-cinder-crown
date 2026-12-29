/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/p6a_c9_clu_steaming_unhatched_egg.js
 * Phase 6 (Wave P6A02) Pure-Deterministic Hard-Voxel Prop Module:
 * `c9_clu_steaming_unhatched_egg` (余温巨兽石巢 / Steaming Unhatched Megafauna Nest).
 * Pack: `pack_c9_rare_encounter_clue_sites`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_steaming_unhatched_egg';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c9_rare_encounter_clue_sites',
  name: '余温巨兽石巢',
  nameEn: 'Steaming Unhatched Megafauna Nest',
  lore: '焦黑树枝与温热卵石围成的浅巢中央竖着半人高的黑红斑驳巨蛋，蛋壳表面金丝热纹一明一暗，贴近能感到沉稳搏动。',
  category: 'prop',
  functionalSlotType: 'clue_site',
  interactionPurpose: 'feel_warmth_and_inspect_megafauna_egg',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['biomes', 'clue_site', 'egg', 'nest', 'volcanic', 'prop', 'c9', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 60;  // 1.875m
const GRID_H = 56;  // 1.75m
const GRID_D = 60;  // 1.875m
const CX = 30;
const CZ = 30;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_megafauna_egg","kind":"clue","socket":"sock_egg_nest_front","at":[0,0.85,0.35]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.75, depth: 1.75, height: 1.65 }),
  semanticMaterialCategory: 'stone_and_organic_shell',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_egg_nest_front',
      role: 'inspect',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }), yawRad: Math.PI }),
    }),
  ]),
});

function drawBough(g, x0, y0, z0, x1, y1, z1, r, col, mat = 'timber') {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - r, y - r, z - r, x + r, y + r, z + r, col, mat);
  }
}

export function buildSteamingUnhatchedEgg(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Per-voxel 1-cell (0.03125m) surface craft shaders (aligned to semantic_material_table.json)
  const ashBed = paint('ashlar', 0x3b3838); // semantic: soil
  const basaltCobble = paint('ashlar', 0x4d4c52); // semantic: stone
  const warmStone = paint('ashlar', 0x6b4b42); // semantic: ashlar
  const charredWood = paint('timber', 0x2a2321); // semantic: timber
  const scorchedBark = paint('timber', 0x423029); // semantic: timber
  const eggObsidian = paint('scale', 0x262126); // semantic: scale
  const eggCrimson = paint('scale', 0x7a2624); // semantic: scale
  const eggMottle = paint('scale', 0x4a2024); // semantic: scale
  const goldVein = 0xffb838; // semantic: emissive_rune
  const emberBed = 0xe85a24; // semantic: emissive_rune

  // 1. Grounded circular volcanic ash & warm cobble shallow nest crater (Y = 0..14)
  for (let dz = -24; dz <= 24; dz += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r <= 23.5) {
        const rimProfile = Math.exp(-Math.pow((r - 17.5) / 5.5, 2));
        const baseH = r < 14 ? 5 : Math.round(2 + rimProfile * 9);
        const col = r < 11 && ((dx * dx + dz * dz) % 19 === 0)
          ? emberBed
          : r < 14
            ? ashBed
            : r < 20
              ? basaltCobble
              : warmStone;
        const mat = col === emberBed
          ? 'emissive_rune'
          : col === ashBed
            ? 'soil'
            : col === basaltCobble
              ? 'stone'
              : 'ashlar';
        g.box(CX + dx, 0, CZ + dz, CX + dx, baseH, CZ + dz, col, mat);
      }
    }
  }

  // Ring of smooth heated volcanic cobbles cradling the nest rim
  for (let i = 0; i < 14; i += 1) {
    const ang = (i / 14) * Math.PI * 2;
    const rx = Math.round(CX + Math.cos(ang) * 17.5);
    const rz = Math.round(CZ + Math.sin(ang) * 17.5);
    const col = i % 3 === 0 ? warmStone : basaltCobble;
    const mat = i % 3 === 0 ? 'ashlar' : 'stone';
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.hypot(dx, dy * 1.25, dz) <= 3.4) {
            g.box(rx + dx, Math.max(0, 9 + dy), rz + dz, rx + dx, Math.max(0, 9 + dy), rz + dz, col, mat);
          }
        }
      }
    }
  }

  // Interwoven charred boughs forming outer rim basket
  for (let i = 0; i < 12; i += 1) {
    const a0 = (i / 12) * Math.PI * 2;
    const a1 = a0 + 0.72;
    const x0 = CX + Math.cos(a0) * 21;
    const z0 = CZ + Math.sin(a0) * 21;
    const x1 = CX + Math.cos(a1) * 16;
    const z1 = CZ + Math.sin(a1) * 16;
    drawBough(g, x0, 5 + (i % 3), z0, x1, 11 + ((i + 1) % 3), z1, 1, i % 2 === 0 ? charredWood : scorchedBark, 'timber');
  }

  // 2. Waist-high mottled obsidian-and-crimson megafauna egg with glowing gold thermal veins (Y = 6..48)
  const eggBaseY = 6;
  const eggH = 42; // 1.31m tall ovoid
  for (let dy = 0; dy <= eggH; dy += 1) {
    const t = dy / eggH; // 0 at bottom, 1 at pointed apex
    // Authentic ovoid profile: fuller lower belly (t ~ 0.36), tapered crown
    const profile = Math.sin(Math.pow(t, 0.78) * Math.PI);
    const rad = Math.max(1, Math.round(13.5 * profile));
    const y = eggBaseY + dy;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rad + 0.25) {
          const isSurface = d >= rad - 1.3 || dy <= 1 || dy >= eggH - 1;
          if (!isSurface) {
            // Solid core
            g.box(CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, eggObsidian, 'scale');
            continue;
          }
          const ang = Math.atan2(dz, dx);
          // Glowing golden thermal magma veins snaking up the shell
          const veinA = Math.abs(Math.sin(ang * 3 + t * 5.2 + Math.sin(t * 9) * 0.4));
          const veinB = Math.abs(Math.cos(ang * 2 - t * 6.5 + Math.cos(ang * 3) * 0.5));
          const isGoldVein = (veinA < 0.11 || (veinB < 0.08 && t > 0.15 && t < 0.88));
          if (isGoldVein) {
            g.box(CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, goldVein, 'emissive_rune');
          } else {
            // Obsidian-and-crimson mottled reptilian shell
            const patch = Math.sin(dx * 0.42 + dy * 0.28) * Math.cos(dz * 0.42 - dy * 0.24);
            const col = patch > 0.28 ? eggCrimson : patch > -0.1 ? eggMottle : eggObsidian;
            g.box(CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, col, 'scale');
          }
        }
      }
    }
  }

  // 3. Broken eggshell fragments & glowing ember stones nestled in the warm ash rim
  g.box(CX - 11, 6, CZ + 11, CX - 7, 9, CZ + 14, warmStone, 'ashlar');
  g.box(CX + 9, 6, CZ + 10, CX + 13, 9, CZ + 13, emberBed, 'emissive_rune');
  g.box(CX + 10, 8, CZ + 11, CX + 12, 10, CZ + 12, basaltCobble, 'stone');
  g.box(CX - 12, 6, CZ - 10, CX - 8, 8, CZ - 7, emberBed, 'emissive_rune');

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.68,
    metalness: 0.14,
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

export const build = buildSteamingUnhatchedEgg;
export default buildSteamingUnhatchedEgg;
