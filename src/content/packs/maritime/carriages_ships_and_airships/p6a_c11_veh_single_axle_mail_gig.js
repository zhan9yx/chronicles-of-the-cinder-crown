/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/p6a_c11_veh_single_axle_mail_gig.js
 * Phase 6 (Wave P6A04) Pure-Deterministic Hard-Voxel Prop Module:
 * `c11_veh_single_axle_mail_gig` (单轴邮差双轮马车 / Single-Axle Royal Mail Gig).
 * Pack: `pack_c11_carriages_ships_and_airships`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations
 * aligned to `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_single_axle_mail_gig';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c11_carriages_ships_and_airships',
  name: '单轴邮差双轮马车',
  nameEn: 'Single-Axle Royal Mail Gig',
  lore: '轻捷高轮的单轴皇家邮差马车，朱红漆木车厢镶嵌黄铜邮号徽记，高弹性板簧与双前辕配以捆扎封蜡邮袋与铜质车灯，专司跨郡急件驿传。',
  category: 'prop',
  functionalSlotType: 'roadside_vehicle',
  interactionPurpose: 'inspect_mail_gig_and_postbags',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['vehicle', 'carriage', 'mail_gig', 'courier', 'prop', 'c11', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 72;  // 2.25m width
const GRID_H = 58;  // 1.8125m height
const GRID_D = 112; // 3.50m length
const CX = 36;
const CZ = 46; // Axle center along Z (body centered near Z = 46, shafts extend to +Z)

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_mail_chest","kind":"clue","socket":"sock_mail_gig_rear","at":[0,0.95,-0.78]}),
    Object.freeze({"id":"inspect_driver_seat","kind":"seat","socket":"sock_mail_gig_rear","at":[0,1.12,-0.18]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 2.15, depth: 3.35, height: 1.75 }),
  semanticMaterialCategory: 'timber_and_forged_metal',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_mail_gig_rear',
      role: 'inspect',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.65 }), yawRad: 0 }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.18 }), yawRad: 0 }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.75 }), yawRad: 0 }),
    }),
  ]),
});

function drawLineVoxel(g, x0, y0, z0, x1, y1, z1, r, col, mat) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.6));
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

function stampSpokedWheel(g, wx, cy, cz, radius, rimIron, woodCol, brassCol) {
  // Grounded circular wheel in YZ plane at X = wx (bottom touches y = cy - radius = 0)
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist <= radius + 0.35 && dist >= radius - 1.45) {
        g.box(wx - 1, cy + dy, cz + dz, wx + 1, cy + dy, cz + dz, rimIron, 'forged_metal');
      } else if (dist < radius - 1.45 && dist >= radius - 3.3) {
        g.box(wx - 1, cy + dy, cz + dz, wx + 1, cy + dy, cz + dz, woodCol, 'timber');
      }
    }
  }
  // 8 radial wooden spokes
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4;
    const y1 = cy + Math.round(Math.sin(ang) * (radius - 2.2));
    const z1 = cz + Math.round(Math.cos(ang) * (radius - 2.2));
    drawLineVoxel(g, wx, cy, cz, wx, y1, z1, 0, woodCol, 'timber');
  }
  // Central hub & brass axle cap
  g.box(wx - 2, cy - 3, cz - 3, wx + 2, cy + 3, cz + 3, woodCol, 'timber');
  g.box(wx - 3, cy - 2, cz - 2, wx + 3, cy + 2, cz + 2, brassCol, 'forged_metal');
}

export function buildSingleAxleMailGig(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // 1-voxel fine procedural materials (semantic_material_table.json)
  const oakChassis = paint('timber', 0x523926); // semantic: timber
  const oakSpoke = paint('timber', 0x735236); // semantic: timber
  const crimsonLacquer = paint('timber', 0x8a2420); // semantic: lacquered_timber
  const crimsonDark = paint('timber', 0x5c1816); // semantic: lacquered_timber
  const leatherDark = paint('fur', 0x3b281c); // semantic: leather
  const leatherTan = paint('fur', 0x7d5634); // semantic: leather
  const canvasBag = paint('silk', 0xc9b692); // semantic: fabric
  const waxRed = paint('silk', 0xa62624); // semantic: fabric
  const ironDark = paint('metal', 0x242930); // semantic: forged_metal
  const brassBright = paint('metal', 0xc99c42); // semantic: brass
  const brassAged = paint('metal', 0x916e2d); // semantic: brass
  const lampGlow = 0xffca66; // semantic: emissive_rune

  // 1. Two tall spoked carriage wheels grounded flush at Y = 0 (radius = 19 -> cy = 19)
  const wheelR = 19;
  const wheelY = 19;
  const wheelLX = CX - 28;
  const wheelRX = CX + 28;
  stampSpokedWheel(g, wheelLX, wheelY, CZ, wheelR, ironDark, oakSpoke, brassBright);
  stampSpokedWheel(g, wheelRX, wheelY, CZ, wheelR, ironDark, oakSpoke, brassBright);

  // 2. Heavy forged-iron single axle, wooden axle-bed & twin elliptical leaf springs
  g.box(wheelLX + 2, wheelY - 1, CZ - 1, wheelRX - 2, wheelY + 1, CZ + 1, ironDark, 'forged_metal');
  g.box(wheelLX + 4, wheelY + 1, CZ - 2, wheelRX - 4, wheelY + 3, CZ + 2, oakChassis, 'timber');
  // Elliptical leaf-spring stacks on left and right
  for (const sx of [CX - 21, CX + 21]) {
    g.box(sx - 1, wheelY + 3, CZ - 14, sx + 1, wheelY + 4, CZ + 14, ironDark, 'forged_metal');
    g.box(sx - 1, wheelY + 5, CZ - 12, sx + 1, wheelY + 5, CZ + 12, ironDark, 'forged_metal');
    g.box(sx - 1, wheelY + 6, CZ - 8, sx + 1, wheelY + 7, CZ + 8, ironDark, 'forged_metal');
    g.box(sx - 1, wheelY + 3, CZ - 15, sx + 1, wheelY + 6, CZ - 13, brassAged, 'forged_metal');
    g.box(sx - 1, wheelY + 3, CZ + 13, sx + 1, wheelY + 6, CZ + 15, brassAged, 'forged_metal');
  }

  // 3. Underframe rails & forward-extending twin horse shafts (+Z) with grounded prop-stand
  const deckY = 27;
  g.box(CX - 20, deckY - 1, CZ - 24, CX - 17, deckY + 1, CZ + 26, oakChassis, 'timber');
  g.box(CX + 17, deckY - 1, CZ - 24, CX + 20, deckY + 1, CZ + 26, oakChassis, 'timber');
  g.box(CX - 20, deckY - 1, CZ - 24, CX + 20, deckY + 1, CZ - 21, oakChassis, 'timber');
  g.box(CX - 20, deckY - 1, CZ + 22, CX + 20, deckY + 1, CZ + 25, oakChassis, 'timber');
  // Twin tapered shafts extending forward to Z = 104
  for (const sx of [CX - 18, CX + 18]) {
    drawLineVoxel(g, sx, deckY, CZ + 24, sx, deckY + 2, 104, 1, oakChassis, 'timber');
    // Brass harness trace rings & tip ferrules
    g.box(sx - 2, deckY + 1, 86, sx + 2, deckY + 4, 88, brassBright, 'forged_metal');
    g.box(sx - 1, deckY + 1, 102, sx + 1, deckY + 3, 106, brassAged, 'forged_metal');
  }
  // Whippletree crossbar & grounded hinged parking prop-leg (flush at Y = 0)
  g.box(CX - 20, deckY - 1, CZ + 28, CX + 20, deckY + 1, CZ + 30, oakSpoke, 'timber');
  g.box(CX - 2, deckY - 2, CZ + 28, CX + 2, deckY + 1, CZ + 31, ironDark, 'forged_metal');
  // Twin parking drop-legs under front shafts touching Y = 0 for stable ground seating
  g.box(CX - 18, 0, CZ + 38, CX - 17, deckY, CZ + 39, oakChassis, 'timber');
  g.box(CX + 17, 0, CZ + 38, CX + 18, deckY, CZ + 39, oakChassis, 'timber');
  g.box(CX - 19, 0, CZ + 37, CX - 16, 1, CZ + 40, ironDark, 'forged_metal');
  g.box(CX + 16, 0, CZ + 37, CX + 19, 1, CZ + 40, ironDark, 'forged_metal');

  // 4. Crimson-lacquered courier body, curved dashboard & mudguards
  // Floorboard deck
  g.box(CX - 17, deckY, CZ - 22, CX + 17, deckY + 1, CZ + 21, oakSpoke, 'timber');
  // Slanted side walls of gig body
  g.box(CX - 18, deckY + 1, CZ - 20, CX - 16, deckY + 14, CZ + 15, crimsonLacquer, 'timber');
  g.box(CX + 16, deckY + 1, CZ - 20, CX + 18, deckY + 14, CZ + 15, crimsonLacquer, 'timber');
  // Lower recessed panel molding & brass royal post-horn emblem on both sides
  g.box(CX - 19, deckY + 12, CZ - 21, CX - 16, deckY + 14, CZ + 16, brassBright, 'forged_metal');
  g.box(CX + 16, deckY + 12, CZ - 21, CX + 19, deckY + 14, CZ + 16, brassBright, 'forged_metal');
  for (const sx of [CX - 19, CX + 19]) {
    g.box(sx, deckY + 6, CZ - 6, sx, deckY + 8, CZ + 4, brassBright, 'forged_metal');
    g.box(sx, deckY + 5, CZ - 2, sx, deckY + 9, CZ + 1, brassAged, 'forged_metal');
  }
  // Curved leather-faced front dashboard & iron step plates
  g.box(CX - 17, deckY + 1, CZ + 17, CX + 17, deckY + 13, CZ + 19, crimsonDark, 'timber');
  g.box(CX - 16, deckY + 3, CZ + 19, CX + 16, deckY + 12, CZ + 20, leatherDark, 'fur');
  g.box(CX - 18, deckY + 13, CZ + 17, CX + 18, deckY + 14, CZ + 20, brassBright, 'forged_metal');
  // Iron mounting stirrup steps on left and right
  g.box(CX - 23, deckY - 7, CZ + 14, CX - 18, deckY - 6, CZ + 19, ironDark, 'forged_metal');
  g.box(CX - 19, deckY - 6, CZ + 16, CX - 18, deckY, CZ + 17, ironDark, 'forged_metal');
  g.box(CX + 18, deckY - 7, CZ + 14, CX + 23, deckY - 6, CZ + 19, ironDark, 'forged_metal');
  g.box(CX + 18, deckY - 6, CZ + 16, CX + 19, deckY, CZ + 17, ironDark, 'forged_metal');

  // 5. Raised upholstered leather driver bench, iron rail backrest & rear brass-bound mail locker
  // Seat box
  g.box(CX - 16, deckY + 2, CZ - 10, CX + 16, deckY + 12, CZ + 4, crimsonLacquer, 'timber');
  // Tufted tan leather seat cushion
  g.box(CX - 16, deckY + 12, CZ - 10, CX + 16, deckY + 15, CZ + 5, leatherTan, 'fur');
  // Padded backrest & forged-iron wrap-around armrest rail
  g.box(CX - 16, deckY + 15, CZ - 11, CX + 16, deckY + 25, CZ - 8, leatherDark, 'fur');
  g.box(CX - 17, deckY + 24, CZ - 12, CX + 17, deckY + 26, CZ - 8, brassBright, 'forged_metal');
  g.box(CX - 17, deckY + 15, CZ - 10, CX - 16, deckY + 22, CZ + 2, ironDark, 'forged_metal');
  g.box(CX + 16, deckY + 15, CZ - 10, CX + 17, deckY + 22, CZ + 2, ironDark, 'forged_metal');

  // 6. Rear locked courier strongbox, stacked canvas mailbags & wax seals
  g.box(CX - 15, deckY + 2, CZ - 24, CX + 15, deckY + 13, CZ - 12, oakChassis, 'timber');
  g.box(CX - 16, deckY + 12, CZ - 25, CX + 16, deckY + 14, CZ - 11, crimsonDark, 'timber');
  // Brass corner straps & lock hasp on mail chest
  g.box(CX - 16, deckY + 2, CZ - 25, CX - 14, deckY + 14, CZ - 23, brassBright, 'forged_metal');
  g.box(CX + 14, deckY + 2, CZ - 25, CX + 16, deckY + 14, CZ - 23, brassBright, 'forged_metal');
  g.box(CX - 2, deckY + 8, CZ - 25, CX + 2, deckY + 13, CZ - 24, brassBright, 'forged_metal');
  // Two bulging canvas postbags strapped atop rear chest
  g.box(CX - 12, deckY + 14, CZ - 23, CX - 1, deckY + 20, CZ - 14, canvasBag, 'fabric');
  g.box(CX + 1, deckY + 14, CZ - 22, CX + 12, deckY + 19, CZ - 14, canvasBag, 'fabric');
  // Leather cinch straps & red royal wax seals on postbags
  g.box(CX - 8, deckY + 14, CZ - 24, CX - 6, deckY + 21, CZ - 13, leatherDark, 'fur');
  g.box(CX + 5, deckY + 14, CZ - 23, CX + 7, deckY + 20, CZ - 13, leatherDark, 'fur');
  g.box(CX - 10, deckY + 16, CZ - 24, CX - 9, deckY + 18, CZ - 23, waxRed, 'fabric');
  g.box(CX + 8, deckY + 16, CZ - 23, CX + 9, deckY + 17, CZ - 22, waxRed, 'fabric');

  // 7. Twin brass side carriage lanterns flanking the dashboard (`emissive_rune`)
  for (const lx of [CX - 21, CX + 21]) {
    const dir = lx < CX ? -1 : 1;
    g.box(lx - dir * 3, deckY + 11, CZ + 14, lx, deckY + 13, CZ + 16, ironDark, 'forged_metal');
    g.box(lx - 2, deckY + 13, CZ + 13, lx + 2, deckY + 15, CZ + 17, brassBright, 'forged_metal');
    g.box(lx - 1, deckY + 15, CZ + 14, lx + 1, deckY + 20, CZ + 16, lampGlow, 'emissive_rune');
    g.box(lx - 2, deckY + 20, CZ + 13, lx + 2, deckY + 22, CZ + 17, brassAged, 'forged_metal');
    g.box(lx - 1, deckY + 22, CZ + 14, lx + 1, deckY + 24, CZ + 16, brassBright, 'forged_metal');
  }

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.76,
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

export const build = buildSingleAxleMailGig;
export default buildSingleAxleMailGig;
