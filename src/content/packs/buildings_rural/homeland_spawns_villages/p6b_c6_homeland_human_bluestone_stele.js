/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p6b_c6_homeland_human_bluestone_stele.js
 * Pack: pack_c6_homeland_spawns_villages
 * Standalone hard-surface micro-voxel prop:
 * `c6_homeland_human_bluestone_stele` (青石村碑 / Bluestone Village Boundary Stele).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: 3-tier river-valley bluestone stepped pedestal, tapered milestone stele with domed crown, recessed inscription tablet
 *  - plaster: pale cream carved mileage script grooves on the front inscription face
 *  - thatch: golden wheat-sheaf harvest offering at the pedestal base, wormwood moss cushion, sculpted wheat-ear relief stalks
 *  - brass / forged_metal: harbor-brass sundial medallion, iron gnomon, wrought-iron scroll lantern bracket & lantern cap
 *  - emissive_glow: warm-amber hanging roadside milestone lantern
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_human_bluestone_stele';

const VS = 0.016; // 1.6cm micro-voxel -> ~1.22m x 2.30m x 0.85m village boundary milestone stele
const GRID_W = 88;
const GRID_H = 146;
const GRID_D = 72;
const CX = 40;
const CZ = 35;

export const spec = Object.freeze({
  id: entryId,
  name: '青石村碑',
  nameEn: 'Bluestone Village Boundary Stele',
  category: 'prop',
  subCategory: 'homeland_boundary_stele',
  polityId: 'kingdom_morningstar',
  zoneKey: 'human_plains',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'plaster',
    'thatch',
    'brass',
    'forged_metal',
    'emissive_rune',
  ]),
  tags: Object.freeze(['homeland', 'human', 'stele', 'boundary', 'morningstar']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'homeland_boundary_stele',
  functionalSlotType: 'homeland_milestone_stele',
  socketRole: 'read_village_milestone',
  actionId: 'inspect_bluestone_stele',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_bluestone_stele_front',
      role: 'read_village_milestone',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.96, z: 0.30 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_bluestone_stele',
      kind: 'clue',
      socket: 'sock_bluestone_stele_front',
      at: Object.freeze([0, 0.96, 0.16]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'milestone_road_lantern',
      kind: 'light',
      socket: 'sock_bluestone_stele_front',
      at: Object.freeze([0.51, 1.40, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});

  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  // 1-voxel fine paint() surface shaders
  const bluestoneDark = paint('ashlar', 0x3b4454);
  const bluestone = paint('ashlar', 0x5c687a);
  const bluestoneLight = paint('ashlar', 0x7a8699);
  const sailCream = paint('plaster', 0xe8e1cf);
  const wormwoodMoss = paint('thatch', 0x4c6e46);
  const wheatGold = paint('thatch', 0xd9b152);
  const harborBrass = paint('metal', 0xcf9e3e);
  const darkIron = paint('metal', 0x262b34);

  // =========================================================================
  // 1. GROUNDED THREE-TIER BLUESTONE PEDESTAL, MOSS & WHEAT OFFERING (y = 0..23)
  // =========================================================================
  g.box(CX - 32, 0, CZ - 26, CX + 32, 8, CZ + 26, bluestoneDark, 'ashlar');
  g.box(CX - 26, 8, CZ - 21, CX + 26, 16, CZ + 21, bluestone, 'ashlar');
  g.box(CX - 20, 16, CZ - 16, CX + 20, 23, CZ + 16, bluestoneDark, 'ashlar');
  // Wormwood moss patch on front-left plinth step
  g.ellipsoid(CX - 24, 10, CZ + 16, 6, 3, 5, wormwoodMoss, 'thatch');
  // Golden harvest wheat sheaf bound with a brass ring on front-right step
  lathe(g, CX + 21, CZ + 14, [[9, 4], [14, 6], [19, 3.5], [22, 2]], wheatGold, 'thatch');
  g.ellipsoid(CX + 21, 23, CZ + 14, 2, 1.5, 2, harborBrass, 'brass');

  // =========================================================================
  // 2. TAPERED BLUESTONE MILESTONE STELE & DOMED CROWN (y = 23..143)
  // =========================================================================
  for (let y = 23; y <= 130; y += 1) {
    const tap = Math.floor((y - 23) / 42);
    const fn = y % 28 === 0 ? bluestoneLight : bluestone;
    g.box(
      CX - 15 + tap,
      y,
      CZ - 9 + Math.floor(tap / 2),
      CX + 15 - tap,
      y,
      CZ + 9 - Math.floor(tap / 2),
      fn,
      'ashlar',
    );
  }
  for (let dy = 0; dy <= 13; dy += 1) {
    const hw = Math.max(3, Math.round(Math.sqrt(Math.max(1, 169 - dy * dy))));
    g.box(CX - hw, 130 + dy, CZ - 8, CX + hw, 130 + dy, CZ + 8, bluestoneDark, 'ashlar');
  }

  // =========================================================================
  // 3. INSCRIPTION TABLET, WHEAT-EAR RELIEF & BRASS SUNDIAL MEDALLION
  // =========================================================================
  for (let i = 0; i < 2; i += 1) {
    strand(g, [
      [CX - 10 + i, 34 + i, CZ + 9 + i],
      [CX + 10 - i, 34 + i, CZ + 9 + i],
      [CX + 10 - i, 90 - i, CZ + 9 + i],
      [CX - 10 + i, 90 - i, CZ + 9 + i],
      [CX - 10 + i, 34 + i, CZ + 9 + i],
    ], bluestoneDark, 1, 'ashlar');
  }
  for (let row = 42; row <= 80; row += 8) {
    g.box(CX - 6, row, CZ + 9, CX + 6, row + 2, CZ + 9, sailCream, 'plaster');
  }
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [CX + s * 3, 88, CZ + 10],
        [CX + s * 9, 102, CZ + 10],
        [CX + s * 8, 118, CZ + 10],
      ],
      wheatGold,
      1.2,
      'thatch',
    );
    for (let k = 0; k < 4; k += 1) {
      g.ellipsoid(CX + s * (8 + (k % 2)), 98 + k * 5, CZ + 10, 2, 2.8, 1.5, wheatGold, 'thatch');
    }
  }
  // Brass sundial medallion & projecting forged-iron gnomon
  g.ellipsoid(CX, 118, CZ + 9, 6.5, 6.5, 2, harborBrass, 'brass');
  strand(g, [[CX, 118, CZ + 11], [CX, 122, CZ + 14]], darkIron, 1, 'forged_metal');

  // =========================================================================
  // 4. SIDE WROUGHT-IRON SCROLL BRACKET & HANGING ROAD LANTERN (emissive_rune)
  // =========================================================================
  strand(
    g,
    [
      [CX + 13, 102, CZ],
      [CX + 24, 110, CZ],
      [CX + 32, 108, CZ],
      [CX + 32, 98, CZ],
    ],
    darkIron,
    1.5,
    'forged_metal',
  );
  strand(g, [[CX + 13, 92, CZ], [CX + 23, 106, CZ]], darkIron, 1.2, 'forged_metal');
  lathe(g, CX + 32, CZ, [[78, 3], [82, 6], [93, 6], [97, 2.5]], 0xffcf66, 'emissive_rune');
  g.box(CX + 26, 93, CZ - 6, CX + 38, 95, CZ + 6, darkIron, 'forged_metal');
  g.box(CX + 27, 77, CZ - 5, CX + 37, 79, CZ + 5, darkIron, 'forged_metal');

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
