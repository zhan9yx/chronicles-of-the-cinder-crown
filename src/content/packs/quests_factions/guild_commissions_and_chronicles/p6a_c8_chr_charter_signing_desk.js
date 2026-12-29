/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/p6a_c8_chr_charter_signing_desk.js
 * Phase 6 (Wave P6A08) Pure-Deterministic Hard-Voxel Prop Module:
 * `c8_chr_charter_signing_desk` (宪章签署写字台 / Guild Charter Signing Desk).
 * Pack: `pack_c8_guild_commissions_and_chronicles`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations
 * aligned to `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_chr_charter_signing_desk';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c8_guild_commissions_and_chronicles',
  name: '宪章签署写字台',
  nameEn: 'Guild Charter Signing Desk',
  lore: '行会书记处用于签署盟约与特许宪章的深色胡桃木镶绿呢写字台，双侧抽屉配黄铜拉环，桌面摊开垂挂红蜡封印的羊皮宪章卷轴，旁置羽管墨水瓶、铜印章与黄铜台灯。',
  category: 'prop',
  functionalSlotType: 'guild_signing_desk',
  interactionPurpose: 'sign_guild_charter_and_ledger',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['guild', 'charter', 'desk', 'chronicle', 'prop', 'c8', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 62;  // 1.9375m width
const GRID_H = 52;  // 1.625m height
const GRID_D = 44;  // 1.375m depth
const CX = 31;
const CZ = 22;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"interact_sign_charter","kind":"text","socket":"sock_charter_desk_front","at":[0,0.92,0.08]}),
    Object.freeze({"id":"inspect_guild_ledgers","kind":"clue","socket":"sock_charter_desk_front","at":[0.38,1.18,-0.35]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'indoor_floor',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.82, depth: 1.18, height: 1.48 }),
  semanticMaterialCategory: 'timber_and_brass',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_charter_desk_front',
      role: 'write',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.08 }), yawRad: Math.PI }),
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

export function buildCharterSigningDesk(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // 1-voxel fine procedural materials (semantic_material_table.json)
  const walnutDark = paint('timber', 0x422a1c); // semantic: timber
  const walnutMain = paint('timber', 0x5c3c27); // semantic: timber
  const walnutTrim = paint('timber', 0x734d33); // semantic: timber
  const baizeGreen = paint('silk', 0x264d36); // semantic: fabric
  const parchment = paint('silk', 0xdecfa8); // semantic: fabric
  const waxCrimson = paint('silk', 0x992320); // semantic: fabric
  const bookRed = paint('fur', 0x6e2321); // semantic: leather
  const bookNavy = paint('fur', 0x233552); // semantic: leather
  const quillWhite = paint('feather', 0xe8e4d8); // semantic: fabric
  const brassBright = paint('metal', 0xd1a345); // semantic: brass
  const brassAged = paint('metal', 0x99732c); // semantic: brass
  const inkBlack = paint('silk', 0x1d2026); // semantic: fabric
  const lampGlow = 0xffcf6e; // semantic: emissive_rune

  // 1. Twin drawer pedestals grounded flush on carved plinth feet (Y = 0..25)
  const xL0 = CX - 26;
  const xL1 = CX - 11;
  const xR0 = CX + 11;
  const xR1 = CX + 26;
  const z0 = CZ - 15;
  const z1 = CZ + 15;

  for (const [px0, px1] of [[xL0, xL1], [xR0, xR1]]) {
    // Grounded corner bracket feet (Y = 0..2)
    g.box(px0 - 1, 0, z0 - 1, px0 + 3, 2, z0 + 3, walnutDark, 'timber');
    g.box(px1 - 3, 0, z0 - 1, px1 + 1, 2, z0 + 3, walnutDark, 'timber');
    g.box(px0 - 1, 0, z1 - 3, px0 + 3, 2, z1 + 1, walnutDark, 'timber');
    g.box(px1 - 3, 0, z1 - 3, px1 + 1, 2, z1 + 1, walnutDark, 'timber');
    // Pedestal cabinet body (Y = 2..25)
    g.box(px0, 2, z0, px1, 25, z1, walnutMain, 'timber');
    // Front 3 stacked drawer faces with recessed shadow lines & brass ring pulls
    for (const dy of [4, 11, 18]) {
      g.box(px0 + 2, dy, z1, px1 - 2, dy + 5, z1 + 1, walnutTrim, 'timber');
      const midX = Math.floor((px0 + px1) / 2);
      g.box(midX - 2, dy + 2, z1 + 2, midX + 2, dy + 3, z1 + 2, brassBright, 'forged_metal');
    }
  }
  // Recessed rear modesty panel & center footrest stretcher bar
  g.box(xL1, 3, z0, xR0, 24, z0 + 2, walnutDark, 'timber');
  g.box(xL1, 5, CZ - 2, xR0, 7, CZ, walnutDark, 'timber');
  // Center pencil drawer under knee-well apron
  g.box(xL1, 21, z0 + 2, xR0, 25, z1, walnutMain, 'timber');
  g.box(CX - 3, 22, z1 + 1, CX + 3, 24, z1 + 1, brassBright, 'forged_metal');

  // 2. Molded overhanging walnut desktop with inlaid green baize writing mat (Y = 26..29)
  g.box(xL0 - 2, 26, z0 - 2, xR1 + 2, 28, z1 + 2, walnutDark, 'timber');
  g.box(xL0 - 1, 28, z0 - 1, xR1 + 1, 29, z1 + 1, walnutTrim, 'timber');
  // Recessed green baize writing pad in center desktop
  g.box(CX - 18, 29, CZ - 6, CX + 18, 29, CZ + 13, baizeGreen, 'silk');
  // Brass corner guard brackets on desktop
  for (const [bx, bz] of [[xL0 - 2, z1], [xR1, z1], [xL0 - 2, z0 - 2], [xR1, z0 - 2]]) {
    g.box(bx, 27, bz, bx + 2, 29, bz + 2, brassAged, 'forged_metal');
  }

  // 3. Rear pigeonhole chronicle hutch with rolled scrolls & leather guild ledgers (Y = 30..44)
  g.box(xL0, 30, z0, xR1, 43, z0 + 9, walnutMain, 'timber');
  g.box(xL0 - 1, 43, z0 - 1, xR1 + 1, 45, z0 + 10, walnutDark, 'timber');
  // Carve 4 tidy cubby niches facing +Z
  for (const [cx0, cx1] of [[xL0 + 2, CX - 13], [CX - 10, CX - 1], [CX + 2, CX + 11], [CX + 14, xR1 - 2]]) {
    g.clearBox(cx0, 31, z0 + 2, cx1, 41, z0 + 10);
  }
  // Rolled parchment scrolls inside left-center cubby
  g.box(CX - 9, 31, z0 + 3, CX - 7, 33, z0 + 10, parchment, 'fabric');
  g.box(CX - 5, 31, z0 + 3, CX - 3, 33, z0 + 10, parchment, 'fabric');
  g.box(CX - 7, 34, z0 + 3, CX - 5, 36, z0 + 10, parchment, 'fabric');
  // Standing leather-bound guild chronicles in right cubbies
  g.box(CX + 3, 31, z0 + 3, CX + 5, 40, z0 + 9, bookRed, 'fur');
  g.box(CX + 6, 31, z0 + 3, CX + 8, 39, z0 + 9, bookNavy, 'fur');
  g.box(CX + 9, 31, z0 + 3, CX + 10, 40, z0 + 9, bookRed, 'fur');
  g.box(CX + 15, 31, z0 + 3, CX + 18, 40, z0 + 9, bookNavy, 'fur');
  g.box(CX + 19, 31, z0 + 3, CX + 22, 38, z0 + 9, bookRed, 'fur');
  // Brass crest pediment centered atop hutch
  g.box(CX - 6, 45, z0 + 3, CX + 6, 48, z0 + 6, walnutDark, 'timber');
  g.box(CX - 3, 46, z0 + 6, CX + 3, 48, z0 + 7, brassBright, 'forged_metal');

  // 4. Unrolled guild charter parchment, crimson wax seal ribbon, inkwell, quill & brass desk lamp
  // Unrolled cream parchment sheet on center writing mat
  g.box(CX - 10, 30, CZ - 2, CX + 10, 30, CZ + 11, parchment, 'fabric');
  // Rolled scroll cylinders at top and bottom edges of charter
  g.box(CX - 11, 30, CZ - 3, CX + 11, 32, CZ - 1, parchment, 'fabric');
  // Dark ink calligraphy script rows on charter
  for (const rz of [CZ + 1, CZ + 3, CZ + 5, CZ + 7]) {
    g.box(CX - 7, 30, rz, CX + 6, 30, rz, inkBlack, 'fabric');
  }
  // Crimson ribbon & wax seal draping over front edge of desktop
  g.box(CX + 5, 30, CZ + 9, CX + 8, 31, CZ + 12, waxCrimson, 'silk');
  g.box(CX + 6, 25, CZ + 13, CX + 7, 30, CZ + 15, waxCrimson, 'silk');

  // Brass inkwell, feather quill & sealing stamp on right side of writing mat
  const inkX = CX + 15;
  const inkZ = CZ + 3;
  g.box(inkX - 2, 30, inkZ - 2, inkX + 2, 32, inkZ + 2, brassAged, 'forged_metal');
  g.box(inkX - 1, 32, inkZ - 1, inkX + 1, 33, inkZ + 1, inkBlack, 'fabric');
  drawLineVoxel(g, inkX, 33, inkZ, inkX + 4, 41, inkZ - 2, 0, quillWhite, 'feather');
  // Brass wax-seal stamp handle
  g.box(CX + 14, 30, CZ + 9, CX + 16, 31, CZ + 11, brassBright, 'forged_metal');
  g.box(CX + 15, 32, CZ + 10, CX + 15, 35, CZ + 10, walnutDark, 'timber');

  // Ornate brass desk lamp with green-glass shade & warm bulb on left desktop corner
  const lX = CX - 20;
  const lZ = CZ + 5;
  g.box(lX - 3, 30, lZ - 3, lX + 3, 31, lZ + 3, brassAged, 'forged_metal');
  g.box(lX - 1, 32, lZ - 1, lX + 1, 41, lZ + 1, brassBright, 'forged_metal');
  g.box(lX - 1, 41, lZ - 1, lX + 3, 42, lZ + 1, brassBright, 'forged_metal');
  g.box(lX + 1, 38, lZ - 2, lX + 5, 40, lZ + 2, lampGlow, 'emissive_lamp');
  g.box(lX, 40, lZ - 3, lX + 6, 42, lZ + 3, baizeGreen, 'glass');
  g.box(lX + 1, 42, lZ - 2, lX + 5, 43, lZ + 2, brassBright, 'forged_metal');

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.24,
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

export const build = buildCharterSigningDesk;
export default buildCharterSigningDesk;
