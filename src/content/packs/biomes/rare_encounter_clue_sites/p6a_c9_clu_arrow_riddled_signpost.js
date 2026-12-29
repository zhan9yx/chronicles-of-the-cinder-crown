/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/p6a_c9_clu_arrow_riddled_signpost.js
 * Phase 6 (Wave P6A02) Pure-Deterministic Hard-Voxel Prop Module:
 * `c9_clu_arrow_riddled_signpost` (攒箭旧指路牌 / Arrow Riddled Crossroads Signpost).
 * Pack: `pack_c9_rare_encounter_clue_sites`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_arrow_riddled_signpost';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c9_rare_encounter_clue_sites',
  name: '攒箭旧指路牌',
  nameEn: 'Arrow Riddled Crossroads Signpost',
  lore: '岔路口的风化橡木指路牌钉满黑羽与红羽铁箭，箭杆将一张残缺通缉令死死钉在木柱上，歪斜铁灯笼还在风里晃荡。',
  category: 'prop',
  functionalSlotType: 'clue_site',
  interactionPurpose: 'inspect_wanted_notice_and_arrows',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['biomes', 'clue_site', 'signpost', 'crossroads', 'prop', 'c9', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 56;  // 1.75m
const GRID_H = 84;  // 2.625m
const GRID_D = 48;  // 1.50m
const CX = 28;
const CZ = 24;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_wanted_notice","kind":"text","socket":"sock_signpost_front","at":[0,1.05,0.24]}),
    Object.freeze({"id":"inspect_signpost_lantern","kind":"clue","socket":"sock_signpost_front","at":[0.44,1.82,0.08]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.5, depth: 1.25, height: 2.5 }),
  semanticMaterialCategory: 'timber_and_forged_metal',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_signpost_front',
      role: 'inspect',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.95 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.55 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
    }),
  ]),
});

function drawLineVoxel(g, x0, y0, z0, x1, y1, z1, r, col, mat) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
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

function stampArrow(g, xTip, yTip, zTip, dx, dy, dz, len, shaftCol, ironCol, fletchCol) {
  const mag = Math.hypot(dx, dy, dz) || 1;
  const ux = dx / mag;
  const uy = dy / mag;
  const uz = dz / mag;
  const xTail = xTip + ux * len;
  const yTail = yTip + uy * len;
  const zTail = zTip + uz * len;

  // Forged iron bodkin arrowhead embedded in wood (semantic: forged_metal)
  drawLineVoxel(g, xTip, yTip, zTip, xTip + ux * 2.2, yTip + uy * 2.2, zTip + uz * 2.2, 0, ironCol, 'forged_metal');
  // Ash arrow shaft (semantic: timber)
  drawLineVoxel(g, xTip + ux * 2, yTip + uy * 2, zTip + uz * 2, xTail, yTail, zTail, 0, shaftCol, 'timber');
  // Fletching feathers near tail (semantic: feather)
  const fx0 = xTip + ux * (len - 4.2);
  const fy0 = yTip + uy * (len - 4.2);
  const fz0 = zTip + uz * (len - 4.2);
  for (let i = 0; i <= 4; i += 1) {
    const t = i / 4;
    const fx = Math.round(fx0 + (xTail - fx0) * t);
    const fy = Math.round(fy0 + (yTail - fy0) * t);
    const fz = Math.round(fz0 + (zTail - fz0) * t);
    g.box(fx, fy - 1, fz, fx, fy + 1, fz, fletchCol, 'feather');
    g.box(fx - 1, fy, fz, fx + 1, fy, fz, fletchCol, 'feather');
  }
}

export function buildArrowRiddledSignpost(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Per-voxel 1-cell (0.03125m) surface craft shaders (aligned to semantic_material_table.json)
  const cobbleDark = paint('ashlar', 0x484d54); // semantic: stone
  const cobbleMid = paint('ashlar', 0x676d73); // semantic: ashlar
  const earthBed = paint('ashlar', 0x4a3d31); // semantic: soil
  const oakDark = paint('timber', 0x4b3423); // semantic: timber
  const oakWeathered = paint('timber', 0x6b4e37); // semantic: timber
  const oakBoard = paint('timber', 0x826347); // semantic: timber
  const parchment = paint('plaster', 0xd6c7a3); // semantic: plaster
  const waxSeal = paint('silk', 0x8c2320); // semantic: fabric
  const ironDark = paint('metal', 0x262b33); // semantic: forged_metal
  const ironRust = paint('metal', 0x4a3b34); // semantic: forged_metal
  const brassTrim = paint('metal', 0xb38a42); // semantic: brass
  const shaftWood = paint('timber', 0x997a54); // semantic: timber
  const fletchRed = paint('silk', 0x942926); // semantic: feather
  const fletchBlack = paint('silk', 0x22252b); // semantic: feather
  const lanternGlow = 0xffc85c; // semantic: emissive_rune

  // 1. Grounded roadside stone cairn & compacted earth mound (Y = 0..10)
  for (let dz = -14; dz <= 14; dz += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const r = Math.hypot(dx / 15, dz / 13);
      if (r <= 1.0) {
        const h = Math.max(1, Math.round((1 - r * r) * 5));
        g.box(CX + dx, 0, CZ + dz, CX + dx, h, CZ + dz, earthBed, 'soil');
      }
    }
  }
  const cairnRocks = [
    [-7, 0, -5, -2, 6, 1, cobbleDark, 'stone'],
    [2, 0, -6, 8, 7, 0, cobbleMid, 'ashlar'],
    [-8, 0, 2, -1, 7, 8, cobbleMid, 'ashlar'],
    [1, 0, 2, 8, 6, 7, cobbleDark, 'stone'],
    [-5, 5, -4, 5, 10, 4, cobbleMid, 'ashlar'],
    [-11, 0, -2, -7, 4, 3, cobbleDark, 'stone'],
    [8, 0, -3, 12, 4, 3, cobbleDark, 'stone'],
    [-3, 0, 7, 4, 4, 11, cobbleMid, 'ashlar'],
  ];
  for (const [x0, y0, z0, x1, y1, z1, col, mat] of cairnRocks) {
    g.box(CX + x0, y0, CZ + z0, CX + x1, y1, CZ + z1, col, mat);
  }

  // 2. Main weathered oak crossroads post (square chamfered timber, Y = 4..78)
  g.box(CX - 3, 4, CZ - 3, CX + 3, 76, CZ + 3, oakWeathered, 'timber');
  // Subtle post cap & iron reinforcing collar bands
  g.box(CX - 4, 76, CZ - 4, CX + 4, 78, CZ + 4, oakDark, 'timber');
  g.box(CX - 3, 79, CZ - 3, CX + 3, 80, CZ + 3, ironDark, 'forged_metal');
  for (const by of [12, 36, 62]) {
    g.box(CX - 4, by, CZ - 4, CX + 4, by + 1, CZ + 4, ironDark, 'forged_metal');
  }
  // Diagonal timber base braces anchored into cairn
  drawLineVoxel(g, CX - 8, 5, CZ, CX - 3, 16, CZ, 1, oakDark, 'timber');
  drawLineVoxel(g, CX + 8, 5, CZ, CX + 3, 16, CZ, 1, oakDark, 'timber');
  drawLineVoxel(g, CX, 5, CZ - 7, CX, 16, CZ - 3, 1, oakDark, 'timber');

  // 3. Three staggered directional wooden arrow signboards
  // Top board pointing +X (East road)
  g.box(CX - 5, 65, CZ - 1, CX + 17, 71, CZ + 2, oakBoard, 'timber');
  g.box(CX + 18, 66, CZ - 1, CX + 20, 70, CZ + 2, oakBoard, 'timber');
  g.box(CX + 21, 67, CZ, CX + 23, 69, CZ + 1, oakDark, 'timber');
  // Painted dark inscription bars on top board
  g.box(CX + 4, 67, CZ + 2, CX + 15, 67, CZ + 2, oakDark, 'timber');
  g.box(CX + 5, 69, CZ + 2, CX + 13, 69, CZ + 2, oakDark, 'timber');

  // Middle board pointing -X (West border heath)
  g.box(CX - 18, 54, CZ - 2, CX + 5, 60, CZ + 1, oakWeathered, 'timber');
  g.box(CX - 21, 55, CZ - 2, CX - 19, 59, CZ + 1, oakWeathered, 'timber');
  g.box(CX - 24, 56, CZ - 1, CX - 22, 58, CZ, oakDark, 'timber');
  g.box(CX - 15, 56, CZ + 1, CX - 5, 56, CZ + 1, oakDark, 'timber');
  g.box(CX - 14, 58, CZ + 1, CX - 6, 58, CZ + 1, oakDark, 'timber');

  // Lower board pointing -Z (North ridge)
  g.box(CX - 1, 44, CZ - 16, CX + 2, 50, CZ + 4, oakBoard, 'timber');
  g.box(CX - 1, 45, CZ - 19, CX + 2, 49, CZ - 17, oakBoard, 'timber');
  g.box(CX, 46, CZ - 21, CX + 1, 48, CZ - 20, oakDark, 'timber');

  // 4. Nailed tattered wanted parchment notice with crimson wax seal on front (+Z) face
  g.box(CX - 4, 24, CZ + 4, CX + 4, 37, CZ + 5, parchment, 'plaster');
  // Torn corner notch at bottom-right
  g.clearBox(CX + 2, 24, CZ + 4, CX + 4, 26, CZ + 5);
  // Portrait silhouette & text lines on parchment
  g.box(CX - 2, 31, CZ + 5, CX + 2, 35, CZ + 5, oakDark, 'timber');
  g.box(CX - 3, 28, CZ + 5, CX + 2, 28, CZ + 5, ironRust, 'forged_metal');
  g.box(CX - 3, 26, CZ + 5, CX + 1, 26, CZ + 5, ironRust, 'forged_metal');
  // Crimson wax seal
  g.box(CX - 3, 25, CZ + 5, CX - 2, 26, CZ + 6, waxSeal, 'fabric');

  // 5. Tilted forged-iron lantern arm & hanging warm beacon lantern on +X upper post
  g.box(CX + 3, 73, CZ, CX + 15, 74, CZ + 1, ironDark, 'forged_metal');
  drawLineVoxel(g, CX + 3, 66, CZ, CX + 11, 73, CZ, 0, ironDark, 'forged_metal');
  // Iron chain & slightly tilted lantern body hanging below arm (y = 58..72)
  g.box(CX + 14, 68, CZ, CX + 14, 72, CZ + 1, ironRust, 'forged_metal');
  g.box(CX + 12, 66, CZ - 2, CX + 16, 67, CZ + 2, ironDark, 'forged_metal');
  g.box(CX + 11, 65, CZ - 3, CX + 17, 65, CZ + 3, brassTrim, 'brass');
  g.box(CX + 12, 59, CZ - 2, CX + 16, 64, CZ + 2, lanternGlow, 'emissive_rune');
  // Corner iron cage bars around lantern glow
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(CX + 14 + dx, 59, CZ + dz, CX + 14 + dx, 64, CZ + dz, ironDark, 'forged_metal');
    }
  }
  g.box(CX + 12, 58, CZ - 2, CX + 16, 58, CZ + 2, ironDark, 'forged_metal');

  // 6. Seven angled black-feathered & crimson-feathered iron arrows riddling post & boards
  // Arrow pinning the wanted poster directly to the post
  stampArrow(g, CX, 32, CZ + 4, 0.2, 0.3, 1.0, 13, shaftWood, ironDark, fletchRed);
  // Arrows piercing middle & upper signboards and shaft
  stampArrow(g, CX - 12, 57, CZ + 1, -0.35, 0.45, 0.85, 13, shaftWood, ironDark, fletchBlack);
  stampArrow(g, CX + 9, 68, CZ + 2, 0.25, 0.35, 0.9, 12, shaftWood, ironDark, fletchRed);
  stampArrow(g, CX - 3, 48, CZ - 2, -0.85, 0.35, -0.4, 13, shaftWood, ironDark, fletchBlack);
  stampArrow(g, CX + 3, 41, CZ + 1, 0.9, 0.4, 0.25, 12, shaftWood, ironDark, fletchRed);
  stampArrow(g, CX - 2, 21, CZ - 3, -0.45, 0.5, -0.75, 12, shaftWood, ironDark, fletchBlack);
  // One broken arrow sticking out of the roadside cairn base
  stampArrow(g, CX + 6, 6, CZ + 5, 0.55, 0.8, 0.35, 11, shaftWood, ironDark, fletchRed);

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.22,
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

export const build = buildArrowRiddledSignpost;
export default buildArrowRiddledSignpost;
