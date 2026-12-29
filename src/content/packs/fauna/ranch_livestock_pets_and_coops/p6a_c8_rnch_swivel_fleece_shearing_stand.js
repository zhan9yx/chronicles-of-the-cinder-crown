/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p6a_c8_rnch_swivel_fleece_shearing_stand.js
 * Phase 6 (Wave P6A05) Pure-Deterministic Hard-Voxel Prop Module:
 * `c8_rnch_swivel_fleece_shearing_stand` (旋转剪毛架 / Swivel Fleece Shearing Stand).
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_rnch_swivel_fleece_shearing_stand';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c8_ranch_livestock_pets_and_coops',
  name: '旋转剪毛架',
  nameEn: 'Swivel Fleece Shearing Stand',
  lore: '牧场剪毛工位专用的橡木旋转圆盘站台，带防滑上下坡道、可调颈部保定枷架、铁制剪刀挂杆以及满载蓬松乳白原毛的柳编毛篓。',
  category: 'prop',
  functionalSlotType: 'workstation',
  interactionPurpose: 'shear_livestock_fleece_on_swivel_stand',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['fauna', 'ranch', 'shearing_stand', 'fleece', 'prop', 'c8', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 68;  // 2.125m
const GRID_H = 60;  // 1.875m
const GRID_D = 64;  // 2.00m
const CX = 36;
const CZ = 30;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"operate_shearing_stand","kind":"station","socket":"sock_shearing_operator","at":[0.55,0.9,0.1],"domain":"craft"}),
    Object.freeze({"id":"collect_fleece_basket","kind":"clue","socket":"sock_shearing_operator","at":[-0.75,0.45,0.15]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_ranch_or_barn',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.95, depth: 1.85, height: 1.75 }),
  semanticMaterialCategory: 'timber_and_forged_metal',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_shearing_operator',
      role: 'workstation',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.05, y: 0, z: 0.1 }), yawRad: -Math.PI * 0.5 }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 0.1 }), yawRad: -Math.PI * 0.5 }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.15, y: 0, z: 0.1 }), yawRad: -Math.PI * 0.5 }),
    }),
  ]),
});

export function buildSwivelFleeceShearingStand(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Per-voxel 1-cell (0.03125m) surface craft shaders (aligned to semantic_material_table.json)
  const oakDark = paint('timber', 0x4f3622); // semantic: timber
  const oakPlank = paint('timber', 0x785638); // semantic: timber
  const pineLight = paint('timber', 0x9c7852); // semantic: timber
  const ironDark = paint('metal', 0x262c34); // semantic: forged_metal
  const steelBlade = paint('metal', 0xaab4bd); // semantic: forged_metal
  const brassPin = paint('metal', 0xc99c42); // semantic: brass
  const wickerBasket = paint('thatch', 0xa88248); // semantic: tile
  const fleeceCream = paint('fur', 0xede6d8); // semantic: fabric
  const fleeceWarm = paint('fur', 0xd6cab6); // semantic: fabric

  // 1. Sturdy timber base frame & splayed corner support legs (Y = 0..9)
  for (const lx of [CX - 16, CX + 13]) {
    for (const lz of [CZ - 15, CZ + 12]) {
      g.box(lx, 0, lz, lx + 3, 9, lz + 3, oakDark, 'timber');
      g.box(lx, 0, lz, lx + 3, 1, lz + 3, ironDark, 'forged_metal');
    }
  }
  // Cross-bracing floor beams & square sub-deck
  g.box(CX - 16, 4, CZ - 14, CX + 16, 6, CZ - 12, oakDark, 'timber');
  g.box(CX - 16, 4, CZ + 12, CX + 16, 6, CZ + 14, oakDark, 'timber');
  g.box(CX - 16, 7, CZ - 15, CX + 16, 9, CZ + 15, oakPlank, 'timber');

  // 2. Non-slip slatted livestock loading ramp on -Z side (Z = CZ - 26 .. CZ - 15)
  for (let i = 0; i <= 11; i += 1) {
    const z = CZ - 26 + i;
    const yTop = 1 + Math.round((i / 11) * 8);
    g.box(CX - 11, 0, z, CX + 11, yTop, z, i % 3 === 0 ? oakDark : pineLight, 'timber');
  }
  // Side ramp guide curbs
  g.box(CX - 12, 1, CZ - 26, CX - 11, 5, CZ - 15, oakDark, 'timber');
  g.box(CX + 11, 1, CZ - 26, CX + 12, 5, CZ - 15, oakDark, 'timber');

  // 3. Circular iron-rimmed swivel turntable deck (Y = 10..12, radius = 15)
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 15.2) {
        const isRim = d >= 13.8;
        const isHub = d <= 3.0;
        const col = isRim ? ironDark : isHub ? brassPin : pineLight;
        const mat = isRim || isHub ? 'forged_metal' : 'timber';
        g.box(CX + dx, 10, CZ + dz, CX + dx, 12, CZ + dz, col, mat);
      }
    }
  }

  // 4. Adjustable front timber-and-iron neck stanchion head-yoke (+Z side, Y = 12..42)
  g.box(CX - 10, 12, CZ + 11, CX - 8, 41, CZ + 14, oakDark, 'timber');
  g.box(CX + 8, 12, CZ + 11, CX + 10, 41, CZ + 14, oakDark, 'timber');
  // Top header crossbar with brass height-adjust locking pins
  g.box(CX - 12, 39, CZ + 11, CX + 12, 42, CZ + 14, oakPlank, 'timber');
  g.box(CX - 10, 40, CZ + 10, CX - 8, 41, CZ + 15, brassPin, 'forged_metal');
  g.box(CX + 8, 40, CZ + 10, CX + 10, 41, CZ + 15, brassPin, 'forged_metal');
  // Curved inner neck yoke bars framing the sheep head opening
  g.box(CX - 7, 14, CZ + 12, CX - 5, 38, CZ + 13, ironDark, 'forged_metal');
  g.box(CX + 5, 14, CZ + 12, CX + 7, 38, CZ + 13, ironDark, 'forged_metal');
  g.box(CX - 7, 22, CZ + 12, CX + 7, 24, CZ + 13, oakPlank, 'timber');
  // Front iron tie-ring & feed pan bracket bolted flush into neck yoke crossbar
  g.box(CX - 4, 24, CZ + 13, CX + 4, 29, CZ + 20, ironDark, 'forged_metal');
  g.clearBox(CX - 3, 26, CZ + 15, CX + 3, 29, CZ + 19);

  // 5. Right-side wrought-iron tool gallows grounded to floor & hanging twin steel spring-shears (+X side, Y = 0..56)
  g.box(CX + 15, 0, CZ - 2, CX + 19, 55, CZ + 1, ironDark, 'forged_metal');
  g.box(CX + 14, 0, CZ - 3, CX + 20, 1, CZ + 2, ironDark, 'forged_metal');
  g.box(CX + 8, 53, CZ - 1, CX + 22, 55, CZ + 1, ironDark, 'forged_metal');
  g.box(CX + 12, 50, CZ - 1, CX + 15, 52, CZ + 1, ironDark, 'forged_metal');
  g.box(CX + 16, 56, CZ - 2, CX + 19, 57, CZ + 1, brassPin, 'forged_metal');
  // Hanging steel wool-shears #1 (X = CX + 21, Y = 40..52)
  g.box(CX + 21, 50, CZ - 1, CX + 22, 52, CZ + 1, brassPin, 'forged_metal');
  g.box(CX + 21, 41, CZ - 2, CX + 22, 49, CZ - 1, steelBlade, 'forged_metal');
  g.box(CX + 21, 41, CZ + 1, CX + 22, 49, CZ + 2, steelBlade, 'forged_metal');
  // Hanging steel wool-shears #2 (X = CX + 11, Y = 42..52)
  g.box(CX + 11, 50, CZ - 1, CX + 12, 52, CZ + 1, brassPin, 'forged_metal');
  g.box(CX + 11, 43, CZ - 2, CX + 12, 49, CZ - 1, steelBlade, 'forged_metal');
  g.box(CX + 11, 43, CZ + 1, CX + 12, 49, CZ + 2, steelBlade, 'forged_metal');

  // 6. Left-side woven wicker basket overflowing with fluffy cream sheared fleece (-X side)
  const bx = CX - 24;
  const bz = CZ + 2;
  for (let y = 0; y <= 16; y += 1) {
    const r = Math.round(7 + (y / 16) * 2.5);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.25 && (y <= 2 || d >= r - 1.6)) {
          g.box(bx + dx, y, bz + dz, bx + dx, y, bz + dz, y % 4 === 0 ? oakDark : wickerBasket, 'thatch');
        }
      }
    }
  }
  // Fluffy mounded sheared wool fleece overflowing basket top (Y = 12..25)
  for (const [ox, oy, oz, r] of [[0, 17, 0, 7], [-3, 20, 2, 5], [3, 21, -2, 5], [0, 22, 2, 4]]) {
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (Math.hypot(dx, dy * 1.1, dz) <= r + 0.2) {
            const col = (dx + dy + dz) % 3 === 0 ? fleeceWarm : fleeceCream;
            g.box(bx + ox + dx, oy + dy, bz + oz + dz, bx + ox + dx, oy + dy, bz + oz + dz, col, 'fur');
          }
        }
      }
    }
  }

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.76,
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

export const build = buildSwivelFleeceShearingStand;
export default buildSwivelFleeceShearingStand;
