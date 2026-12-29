/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p6b_c6_lab_firejet_beast_wall.js
 * Pack: pack_c6_labyrinth_floors_and_ff_crystals
 * Standalone hard-surface micro-voxel trap prop:
 * `c6_lab_firejet_beast_wall` (喷火兽首墙 / Flame-Jet Bronze Beast Wall).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: grounded dungeon wall plinth, scorched floor apron, recessed wall niche, fluted pilasters, stepped cornice
 *  - plaster: fine soot ash deposits fanning out below the nozzle
 *  - brass / forged_metal: roaring red-bronze lion head, layered bright-bronze mane, copper naphtha oil feed pipe, spoked shutoff handwheel, soot-blackened throat bore
 *  - endgrain: four sharp ivory fangs flanking the open roaring jaws
 *  - emissive_glow: twin incandescent amber beast eyes and layered flame-jet pilot core inside the mouth
 */

import { grid, paint, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_firejet_beast_wall';

const VS = 0.012; // 1.2cm micro-voxel -> ~1.06m x 1.38m x 0.88m dungeon flame-jet wall trap
const GRID_W = 96;
const GRID_H = 118;
const GRID_D = 84;
const CX = 48;

export const spec = Object.freeze({
  id: entryId,
  name: '喷火兽首墙',
  nameEn: 'Flame-Jet Bronze Beast Wall',
  category: 'prop',
  subCategory: 'labyrinth_trap',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'plaster',
    'brass',
    'forged_metal',
    'emissive_glow',
  ]),
  tags: Object.freeze(['labyrinth', 'trap', 'flame_jet', 'bronze_beast', 'fire_hazard']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'labyrinth_trap',
  functionalSlotType: 'labyrinth_firejet_wall',
  socketRole: 'crimped_oil_pipe',
  actionId: 'shut_naphtha_valve',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_crimped_oil_pipe',
      role: 'crimped_oil_pipe',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0.29, z: 0.18 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.50, y: 0, z: 0.64 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'shut_naphtha_valve',
      kind: 'control',
      socket: 'sock_crimped_oil_pipe',
      at: Object.freeze([0.24, 0.29, 0.18]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'flame_jet_nozzle_clue',
      kind: 'clue',
      socket: 'sock_crimped_oil_pipe',
      at: Object.freeze([0, 0.68, 0.28]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const isLod1 = (effectiveCtx.lodLevel ?? effectiveCtx.lod ?? 0) >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  // 1-voxel fine paint() surface shaders
  const sootStone = paint('ashlar', 0x221e1d);
  const sootAsh = paint('plaster', 0x352f2d);
  const wallDark = paint('ashlar', 0x45404f);
  const wallStone = paint('ashlar', 0x5e5869);
  const pilasterStone = paint('ashlar', 0x7e778c);
  const corniceStone = paint('ashlar', 0x958ea3);
  const redBronze = paint('metal', 0x9c5533);
  const brightBronze = paint('metal', 0xd48b46);
  const sootBronze = paint('metal', 0x362620);
  const copperPipe = paint('metal', 0xbd6936);
  const ironCollar = paint('metal', 0x2c3038);
  const ivoryFang = paint('plaster', 0xead7b0);

  // =========================================================================
  // 1. GROUNDED ASHLAR WALL NICHE, PILASTERS, CORNICE & SCORCHED APRON
  // =========================================================================
  // Heavy stone base plinth grounded flush at y = 0..11
  g.box(4, 0, 6, 91, 11, 77, wallStone, 'ashlar');
  g.box(5, 0, 7, 90, 3, 76, wallDark, 'ashlar');

  // Fan-shaped soot-blackened scorch apron on top of the front plinth (y = 11..12)
  for (let z = 38; z <= 74; z += 1) {
    const spread = Math.round(14 + (z - 38) * 0.55);
    for (let dx = -spread; dx <= spread; dx += 1) {
      const x = CX + dx;
      if (x < 8 || x > 87) continue;
      const edgeNorm = Math.abs(dx) / Math.max(1, spread);
      const h = hash2D(x, z, 23);
      if (edgeNorm < 0.72 || h > (isLod1 ? 0.55 : 0.35)) {
        const fn = edgeNorm < 0.45 ? sootStone : sootAsh;
        g.set(x, 11, z, fn(x, 11, z), edgeNorm < 0.45 ? 'ashlar' : 'plaster');
        if (edgeNorm < 0.35 && h > 0.65) {
          g.set(x, 12, z, sootStone(x, 12, z), 'ashlar');
        }
      }
    }
  }

  // Main recessed dungeon wall slab (x = 6..89, y = 12..106, z = 8..34)
  g.box(6, 12, 8, 89, 106, 34, wallStone, 'ashlar');
  // Recessed dark niche backplate behind the bronze lion head
  g.box(20, 24, 33, 75, 92, 35, wallDark, 'ashlar');
  // Flanking fluted stone pilasters (x = 6..18 and 77..89, z = 6..40)
  for (const [px0, px1] of [[6, 18], [77, 89]]) {
    g.box(px0, 12, 6, px1, 108, 40, pilasterStone, 'ashlar');
    // Pilaster base & capital moldings
    g.box(px0 - 1, 12, 5, px1 + 1, 17, 41, corniceStone, 'ashlar');
    g.box(px0 - 1, 101, 5, px1 + 1, 106, 41, corniceStone, 'ashlar');
  }
  // Stepped overhanging stone cornice crown (y = 105..114)
  g.box(4, 105, 5, 91, 110, 42, pilasterStone, 'ashlar');
  g.box(6, 111, 7, 89, 114, 40, corniceStone, 'ashlar');
  // Embossed bright-bronze frieze plaque above the lion head
  for (let i = 0; i < 2; i += 1) {
    const x = 21 + i, y = 93 + i, z = 34 + i, w = 54 - 2 * i, h = 10 - 2 * i;
    strand(g, [[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], [x, y, z]], brightBronze, 0, 'brass');
  }

  // =========================================================================
  // 2. ROARING RED-BRONZE LION HEAD NOZZLE, MANE, FANGS & FLAME CORE
  // =========================================================================
  const headY = 64;
  // Circular bronze mounting medallion & sculpted lion cranium
  g.ellipsoid(CX, headY, 37, 23, 25, 6, sootBronze, 'forged_metal');
  g.ellipsoid(CX, headY, 44, 21, 24, 13, redBronze, 'brass');

  // 10 radiating layered bright-bronze mane locks encircling the head
  for (let i = 0; i < 10; i += 1) {
    const a = (i * Math.PI * 2) / 10;
    const ix = CX + Math.cos(a) * 14;
    const iy = headY + Math.sin(a) * 16;
    const mx = CX + Math.cos(a) * 22;
    const my = headY + Math.sin(a) * 24;
    const ox = CX + Math.cos(a) * 25;
    const oy = headY + Math.sin(a) * 26;
    strand(
      g,
      [
        [ix, iy, 38],
        [mx, my, 47],
        [ox, oy, 40],
      ],
      i % 2 === 0 ? brightBronze : redBronze,
      2.5,
      'brass',
    );
  }

  // Swept bronze horns/ears, fierce brow ridges & glowing amber eyes
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [CX + s * 11, headY + 16, 48],
        [CX + s * 19, headY + 26, 42],
        [CX + s * 23, headY + 34, 36],
      ],
      brightBronze,
      2.2,
      'brass',
    );
    strand(
      g,
      [
        [CX + s * 4, headY + 8, 56],
        [CX + s * 13, headY + 13, 54],
      ],
      brightBronze,
      1.9,
      'brass',
    );
    // Twin glowing golden-amber eyes (emissive_glow)
    g.ellipsoid(CX + s * 9, headY + 7, 55, 2.6, 1.9, 2.0, 0xfacc15, 'emissive_glow');
  }

  // Upper roaring snout & protruding lower jaw
  g.box(CX - 13, headY - 3, 45, CX + 13, headY + 6, 68, redBronze, 'brass');
  g.box(CX - 11, headY - 22, 45, CX + 11, headY - 14, 66, redBronze, 'brass');
  // Bright bronze nasal bridge & lower chin ridge
  g.box(CX - 5, headY + 4, 52, CX + 5, headY + 7, 67, brightBronze, 'brass');
  g.box(CX - 6, headY - 23, 50, CX + 6, headY - 21, 65, brightBronze, 'brass');

  // Deeply carved open roaring mouth cavity & soot-blackened throat bore
  g.clearBox(CX - 9, headY - 14, 49, CX + 9, headY - 3, 70);
  g.box(CX - 10, headY - 15, 47, CX + 10, headY - 2, 53, sootBronze, 'forged_metal');

  // Four sharp ivory fangs flanking the roaring jaws
  for (const s of [-1, 1]) {
    strand(g, [[CX + s * 7, headY - 3, 64], [CX + s * 7, headY - 10, 65]], ivoryFang, 1.3, 'plaster');
    strand(g, [[CX + s * 6, headY - 14, 62], [CX + s * 6, headY - 9, 63]], ivoryFang, 1.2, 'plaster');
  }

  // Incandescent flame-jet pilot nozzle core deep inside the beast's throat (emissive_glow)
  g.ellipsoid(CX, headY - 8, 55, 6.0, 4.2, 5.2, 0xff5514, 'emissive_glow');
  g.ellipsoid(CX, headY - 8, 59, 3.6, 2.6, 4.0, 0xfef08a, 'emissive_glow');

  // =========================================================================
  // 3. UNDER-JAW COPPER NAPHTHA OIL PIPE & SPOKED SHUTOFF HANDWHEEL
  // =========================================================================
  // Main vertical copper feed pipe rising from stone plinth into lower jaw
  strand(
    g,
    [
      [CX, 11, 40],
      [CX, 26, 44],
      [CX, 42, 49],
    ],
    copperPipe,
    2.6,
    'brass',
  );
  // Forged iron pipe mounting collars along the feed riser
  g.box(CX - 4, 12, 37, CX + 4, 15, 44, ironCollar, 'forged_metal');
  g.box(CX - 4, 34, 43, CX + 4, 37, 50, ironCollar, 'forged_metal');

  // Side branch manifold pipe leading to the right-side shutoff valve wheel
  strand(
    g,
    [
      [CX + 2, 24, 44],
      [CX + 17, 24, 48],
    ],
    copperPipe,
    1.8,
    'brass',
  );
  g.box(CX + 13, 21, 45, CX + 16, 27, 51, ironCollar, 'forged_metal');

  // Spoked bright-bronze naphtha shutoff valve handwheel (facing +X)
  const wheelPts = [];
  for (let deg = 0; deg <= 360; deg += 18) {
    const th = (deg * Math.PI) / 180;
    wheelPts.push([CX + 18, 24 + 7.2 * Math.sin(th), 48 + 7.2 * Math.cos(th)]);
  }
  strand(g, wheelPts, brightBronze, 1.1, 'brass');
  strand(g, [[CX + 18, 17, 48], [CX + 18, 31, 48]], brightBronze, 1.0, 'brass');
  strand(g, [[CX + 18, 24, 41], [CX + 18, 24, 55]], brightBronze, 1.0, 'brass');
  g.ellipsoid(CX + 19, 24, 48, 1.8, 2.0, 2.0, redBronze, 'brass');

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
  handle.spec = spec;
  handle.propMeta = propMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;
  return handle;
}

export const buildVisual = build;
export default build;
