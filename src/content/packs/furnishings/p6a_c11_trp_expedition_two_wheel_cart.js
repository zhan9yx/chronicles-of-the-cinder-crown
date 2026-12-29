/**
 * @file src/content/packs/furnishings/p6a_c11_trp_expedition_two_wheel_cart.js
 * Phase 6 (Wave P6A04) Pure-Deterministic Hard-Voxel Prop Module:
 * `c11_trp_expedition_two_wheel_cart` (远征双轮补给车 / Expedition Two-Wheel Supply Cart).
 * Pack: `pack_c1_furnishings_interior_fixtures`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations
 * aligned to `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_expedition_two_wheel_cart';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c1_furnishings_interior_fixtures',
  name: '远征双轮补给车',
  nameEn: 'Expedition Two-Wheel Supply Cart',
  lore: '深井与边疆远征队常用的铁箍橡木双轮补给手推车，车厢满载补给木桶、铁皮干粮箱、卷起的帆布帐篷与麻绳，后半车棚架覆防风帆布并悬一盏铜灯。',
  category: 'prop',
  functionalSlotType: 'camp_supply_cart',
  interactionPurpose: 'inspect_expedition_supplies',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['furnishings', 'expedition', 'cart', 'camp', 'supplies', 'prop', 'c11', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 68;  // 2.125m width
const GRID_H = 54;  // 1.6875m height
const GRID_D = 104; // 3.25m length
const CX = 34;
const CZ = 44; // Axle center along Z

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_supply_crates","kind":"clue","socket":"sock_cart_side","at":[0,0.88,-0.25]}),
    Object.freeze({"id":"pull_cart_handles","kind":"control","socket":"sock_cart_side","at":[0,0.62,1.45]}),
    Object.freeze({"id":"expedition_cart_cargo","kind":"cargo","socket":"sock_cart_side","at":[0,0.72,-0.2],"clearanceM":[1.1,0.75,1.4],"accepts":["barrel","crate","burlap_sack","parcel","sack","crafting_tool","tool"]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.98, depth: 3.1, height: 1.62 }),
  semanticMaterialCategory: 'timber_and_canvas',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_cart_side',
      role: 'inspect',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.35, y: 0, z: 0 }), yawRad: -Math.PI * 0.5 }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.98, y: 0, z: 0 }), yawRad: -Math.PI * 0.5 }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 0, z: 0 }), yawRad: -Math.PI * 0.5 }),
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

function stampCartWheel(g, wx, cy, cz, radius, rimIron, woodCol, hubIron) {
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist <= radius + 0.35 && dist >= radius - 1.5) {
        g.box(wx - 1, cy + dy, cz + dz, wx + 1, cy + dy, cz + dz, rimIron, 'forged_metal');
      } else if (dist < radius - 1.5 && dist >= radius - 3.6) {
        g.box(wx - 1, cy + dy, cz + dz, wx + 1, cy + dy, cz + dz, woodCol, 'timber');
      }
    }
  }
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4;
    const y1 = cy + Math.round(Math.sin(ang) * (radius - 2.2));
    const z1 = cz + Math.round(Math.cos(ang) * (radius - 2.2));
    drawLineVoxel(g, wx, cy, cz, wx, y1, z1, 0, woodCol, 'timber');
  }
  g.box(wx - 2, cy - 3, cz - 3, wx + 2, cy + 3, cz + 3, woodCol, 'timber');
  g.box(wx - 3, cy - 2, cz - 2, wx + 3, cy + 2, cz + 2, hubIron, 'forged_metal');
}

export function buildExpeditionTwoWheelCart(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // 1-voxel fine procedural materials (semantic_material_table.json)
  const oakHeavy = paint('timber', 0x573e29); // semantic: timber
  const oakPlank = paint('timber', 0x7a593b); // semantic: timber
  const cratePine = paint('timber', 0x997349); // semantic: timber
  const barrelWood = paint('timber', 0x6b462b); // semantic: timber
  const ironDark = paint('metal', 0x262b32); // semantic: forged_metal
  const ironRust = paint('metal', 0x4b3c33); // semantic: forged_metal
  const brassLamp = paint('metal', 0xbd903d); // semantic: brass
  const canvasCream = paint('silk', 0xc9bc9d); // semantic: fabric
  const canvasOlive = paint('silk', 0x546146); // semantic: fabric
  const ropeHemp = paint('silk', 0xb39a6f); // semantic: fabric
  const leatherStrap = paint('fur', 0x452d1e); // semantic: leather
  const lampGlow = 0xffc65e; // semantic: emissive_rune

  // 1. Two sturdy iron-rimmed utility wheels grounded flush at Y = 0 (radius = 16 -> cy = 16)
  const wheelR = 16;
  const wheelY = 16;
  const wheelLX = CX - 26;
  const wheelRX = CX + 26;
  stampCartWheel(g, wheelLX, wheelY, CZ, wheelR, ironDark, oakPlank, ironRust);
  stampCartWheel(g, wheelRX, wheelY, CZ, wheelR, ironDark, oakPlank, ironRust);

  // 2. Heavy timber axle, bolster & twin forward pulling shafts with grounded rest props
  g.box(wheelLX + 2, wheelY - 2, CZ - 2, wheelRX - 2, wheelY + 1, CZ + 2, oakHeavy, 'timber');
  g.box(wheelLX + 1, wheelY - 1, CZ - 1, wheelRX - 1, wheelY, CZ + 1, ironDark, 'forged_metal');

  const bedY = 19;
  // Twin longitudinal bed rails extending forward into pulling handles (Z = 14..96)
  g.box(CX - 18, bedY - 2, 14, CX - 15, bedY, 96, oakHeavy, 'timber');
  g.box(CX + 15, bedY - 2, 14, CX + 18, bedY, 96, oakHeavy, 'timber');
  // Cross-yoke handle bar at front tip
  g.box(CX - 18, bedY - 1, 93, CX + 18, bedY + 1, 95, oakPlank, 'timber');
  g.box(CX - 19, bedY - 2, 92, CX - 14, bedY + 1, 96, ironDark, 'forged_metal');
  g.box(CX + 14, bedY - 2, 92, CX + 19, bedY + 1, 96, ironDark, 'forged_metal');

  // Front grounded timber support legs so parked cart sits stably at Y = 0
  g.box(CX - 17, 0, 74, CX - 16, bedY - 2, 76, oakHeavy, 'timber');
  g.box(CX + 16, 0, 74, CX + 17, bedY - 2, 76, oakHeavy, 'timber');
  g.box(CX - 18, 0, 73, CX - 15, 1, 77, ironDark, 'forged_metal');
  g.box(CX + 15, 0, 73, CX + 18, 1, 77, ironDark, 'forged_metal');

  // 3. Planked cargo bed & slatted expedition side rails (Z = 14..70)
  g.box(CX - 18, bedY, 14, CX + 18, bedY + 1, 70, oakPlank, 'timber');
  // Corner posts & intermediate stakes
  for (const pz of [15, 32, 50, 69]) {
    g.box(CX - 20, bedY, pz - 1, CX - 18, bedY + 13, pz + 1, oakHeavy, 'timber');
    g.box(CX + 18, bedY, pz - 1, CX + 20, bedY + 13, pz + 1, oakHeavy, 'timber');
  }
  // Horizontal side rails & iron corner straps
  for (const ry of [bedY + 4, bedY + 9, bedY + 12]) {
    g.box(CX - 20, ry, 14, CX - 18, ry + 1, 70, oakPlank, 'timber');
    g.box(CX + 18, ry, 14, CX + 20, ry + 1, 70, oakPlank, 'timber');
  }
  // Front headboard & rear tailgate slats
  g.box(CX - 19, bedY + 1, 69, CX + 19, bedY + 12, 71, oakHeavy, 'timber');
  g.box(CX - 19, bedY + 1, 13, CX + 19, bedY + 10, 15, oakHeavy, 'timber');
  for (const cz of [14, 70]) {
    g.box(CX - 20, bedY + 1, cz - 1, CX - 18, bedY + 13, cz + 1, ironDark, 'forged_metal');
    g.box(CX + 18, bedY + 1, cz - 1, CX + 20, bedY + 13, cz + 1, ironDark, 'forged_metal');
  }

  // 4. Curved bentwood canvas canopy over the rear half of the cart (Z = 15..46)
  const archR = 19;
  const archBaseY = bedY + 13;
  for (let z = 15; z <= 46; z += 1) {
    const isHoop = z === 16 || z === 31 || z === 45;
    for (let deg = 0; deg <= 180; deg += 1) {
      const rad = (deg * Math.PI) / 180;
      const ax = CX + Math.round(Math.cos(rad) * archR);
      const ay = archBaseY + Math.round(Math.sin(rad) * (archR * 0.85));
      if (isHoop) {
        g.box(ax, ay - 1, z, ax, ay, z, oakHeavy, 'timber');
      }
      g.box(ax, ay, z, ax, ay + 1, z, canvasCream, 'fabric');
    }
  }
  // Leather tie-down cords along canopy hem
  for (const tz of [18, 28, 38, 44]) {
    g.box(CX - 20, archBaseY - 3, tz, CX - 19, archBaseY, tz, leatherStrap, 'fur');
    g.box(CX + 19, archBaseY - 3, tz, CX + 20, archBaseY, tz, leatherStrap, 'fur');
  }

  // 5. Expedition cargo packed neatly inside the bed (zero loose floating parts)
  // Two standing oak provision barrels near rear-left
  for (const [bx, bz] of [[CX - 10, 24], [CX - 10, 38]]) {
    g.box(bx - 5, bedY + 2, bz - 5, bx + 5, bedY + 17, bz + 5, barrelWood, 'timber');
    g.box(bx - 6, bedY + 5, bz - 6, bx + 6, bedY + 6, bz + 6, ironDark, 'forged_metal');
    g.box(bx - 6, bedY + 13, bz - 6, bx + 6, bedY + 14, bz + 6, ironDark, 'forged_metal');
  }
  // Iron-bound provision crates on right and front
  g.box(CX + 1, bedY + 2, 20, CX + 15, bedY + 14, 34, cratePine, 'timber');
  g.box(CX + 1, bedY + 2, 20, CX + 15, bedY + 3, 34, ironRust, 'forged_metal');
  g.box(CX + 1, bedY + 13, 20, CX + 15, bedY + 14, 34, ironRust, 'forged_metal');

  g.box(CX - 14, bedY + 2, 48, CX + 2, bedY + 15, 65, cratePine, 'timber');
  g.box(CX - 14, bedY + 8, 48, CX + 2, bedY + 9, 65, leatherStrap, 'fur');

  // Rolled olive canvas tent bedrolls & coiled hemp rope stacked at front-right
  g.box(CX + 4, bedY + 2, 42, CX + 15, bedY + 10, 66, canvasOlive, 'fabric');
  g.box(CX + 4, bedY + 2, 47, CX + 15, bedY + 10, 48, leatherStrap, 'fur');
  g.box(CX + 4, bedY + 2, 59, CX + 15, bedY + 10, 60, leatherStrap, 'fur');
  // Coiled hemp rope ring resting atop front crate
  for (let a = 0; a < 24; a += 1) {
    const ang = (a * Math.PI * 2) / 24;
    const rx = CX - 6 + Math.round(Math.cos(ang) * 4);
    const rz = 56 + Math.round(Math.sin(ang) * 4);
    g.box(rx - 1, bedY + 16, rz - 1, rx + 1, bedY + 18, rz + 1, ropeHemp, 'fabric');
  }

  // 6. Strapped iron pickaxe along the right exterior rail & warm brass camp lantern on front hoop
  drawLineVoxel(g, CX + 21, bedY + 5, 48, CX + 21, bedY + 9, 68, 0, oakPlank, 'timber');
  drawLineVoxel(g, CX + 21, bedY + 5, 66, CX + 21, bedY + 13, 68, 0, ironDark, 'forged_metal');
  // Brass expedition lantern hanging from front canopy arch apex
  g.box(CX - 1, archBaseY + 11, 45, CX + 1, archBaseY + 15, 47, ironDark, 'forged_metal');
  g.box(CX - 2, archBaseY + 9, 44, CX + 2, archBaseY + 11, 48, brassLamp, 'brass');
  g.box(CX - 1, archBaseY + 4, 45, CX + 1, archBaseY + 9, 47, lampGlow, 'emissive_rune');
  g.box(CX - 2, archBaseY + 3, 44, CX + 2, archBaseY + 4, 48, brassLamp, 'brass');

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.82,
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

export const build = buildExpeditionTwoWheelCart;
export default buildExpeditionTwoWheelCart;
export const kineticParts = Object.freeze([]);
