/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p6b_c6_homeland_dragon_scale_pillar.js
 * Pack: pack_c6_homeland_spawns_villages
 * Standalone hard-surface micro-voxel prop: `c6_homeland_dragon_scale_pillar` (龙纹石柱 / Scale-Carved Basalt Boundary Pillar).
 *
 * Semantic materials (per docs/architecture_research/semantic_material_table.json):
 * - ashlar / stone: stepped hexagonal dark basalt plinth and chamfered volcanic column
 * - forged_metal / iron / brass: overlapping obsidian-iron and molten-copper dragon scales, six-clawed brazier bowl
 * - emissive_coal: volcanic magma seam bands and glowing ember-ore beacon mound
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_dragon_scale_pillar';

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '龙纹石柱',
  nameEn: 'Scale-Carved Basalt Boundary Pillar',
  lore: '六棱黑玄武岩叠砌而成的熔岩山道界柱，柱身浮雕层叠鳞甲纹路，顶部铁盆内嵌赤橙余烬矿石，浓雾天亦清晰可辨。',
  category: 'prop',
  subCategory: 'homeland_stele',
  polityId: 'marches_ironthorn',
  tags: Object.freeze(['homeland', 'dragonkin', 'basalt', 'pillar', 'ironthorn']),
});

const VS = 0.0075;
const GRID_W = 80;
const GRID_H = 152;
const GRID_D = 78;
const CX = 40;
const CZ = 39;

export const spec = Object.freeze({
  id: entryId,
  name: '龙纹石柱',
  nameEn: 'Scale-Carved Basalt Boundary Pillar',
  category: 'prop',
  subCategory: 'homeland_stele',
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'forged_metal', 'iron', 'brass', 'emissive_coal']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subCategory: 'homeland_stele',
  functionalSlotType: 'homeland_territory_marker',
  isLandmarkStele: true,
  socketRole: 'read_territory_stele',
  actionId: 'inspect_dragon_scale_pillar',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_pillar_front',
      role: 'read_territory_stele',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.58, z: 0.18 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.66 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"port_pillar_front","kind":"control","socket":"sock_pillar_front","at":[0,0.58,0.18],"rotation":[0,0,0,1]}),
  ]),
});

function createPalette() {
  return {
    deepBasalt: paint('ashlar', 0x20232b),
    basaltAshlar: paint('ashlar', 0x333742),
    obsidianMetal: paint('metal', 0x1b1e26),
    moltenCopper: paint('metal', 0xb35b32),
    burnishedGold: paint('metal', 0xc9963a),
    emberOrange: paint('metal', 0xff6418),
    emberGold: paint('metal', 0xffbe3d),
  };
}

export function build(id = entryId, ctx = {}) {
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const lod = Number.isFinite(rawCtx?.lodLevel) ? rawCtx.lodLevel : (Number.isFinite(rawCtx?.lod) ? rawCtx.lod : 0);

  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const P = createPalette();

  // 1. Stepped octagonal/hexagonal volcanic basalt plinth (y = 0..23)
  g.box(CX - 27, 0, CZ - 23, CX + 27, 8, CZ + 23, P.deepBasalt, 'ashlar');
  g.box(CX - 23, 0, CZ - 27, CX + 23, 8, CZ + 27, P.deepBasalt, 'ashlar');
  g.box(CX - 21, 9, CZ - 18, CX + 21, 16, CZ + 18, P.basaltAshlar, 'ashlar');
  g.box(CX - 18, 9, CZ - 21, CX + 18, 16, CZ + 21, P.basaltAshlar, 'ashlar');
  g.box(CX - 16, 17, CZ - 15, CX + 16, 23, CZ + 15, P.obsidianMetal, 'iron');

  // 2. Chamfered hexagonal basalt column with 6 tiers of overlapping dragon scales (y = 24..118)
  g.box(CX - 13, 24, CZ - 10, CX + 13, 118, CZ + 10, P.basaltAshlar, 'ashlar');
  g.box(CX - 10, 24, CZ - 13, CX + 10, 118, CZ + 13, P.deepBasalt, 'ashlar');

  for (let tier = 0; tier < 6; tier += 1) {
    const sy = 30 + tier * 14;
    for (let side = 0; side < 6; side += 1) {
      const ang = (side / 6) * Math.PI * 2 + (tier % 2) * 0.52;
      const sx = CX + Math.round(13 * Math.cos(ang));
      const sz = CZ + Math.round(13 * Math.sin(ang));
      const scaleFn = tier % 2 === 0 ? P.moltenCopper : P.obsidianMetal;
      g.ellipsoid(sx, sy, sz, 3.8, 4.8, 3.8, scaleFn, tier % 2 === 0 ? 'forged_metal' : 'iron');
    }
    if (tier % 2 === 1) {
      g.box(CX - 14, sy + 6, CZ - 6, CX + 14, sy + 7, CZ + 6, P.emberOrange, 'emissive_coal');
      g.box(CX - 6, sy + 6, CZ - 14, CX + 6, sy + 7, CZ + 14, P.emberOrange, 'emissive_coal');
    }
  }

  // 3. Six-clawed wrought-iron brazier bowl & glowing volcanic ember-ore mound (y = 118..149)
  lathe(g, CX, CZ, [[118, 15.2], [124, 11.2], [132, 20.2], [138, 22.2]], P.obsidianMetal, 'iron');
  lathe(g, CX, CZ, [[135, 22.6], [137, 22.6]], P.burnishedGold, 'brass');
  for (let k = 0; k < 6; k += 1) {
    const ang = (k / 6) * Math.PI * 2;
    strand(
      g,
      [
        [CX + Math.round(14 * Math.cos(ang)), 120, CZ + Math.round(14 * Math.sin(ang))],
        [CX + Math.round(23 * Math.cos(ang)), 134, CZ + Math.round(23 * Math.sin(ang))],
        [CX + Math.round(21 * Math.cos(ang)), 143, CZ + Math.round(21 * Math.sin(ang))],
      ],
      P.moltenCopper,
      1.7,
      'forged_metal',
    );
  }
  g.ellipsoid(CX, 138, CZ, 16.0, 5.2, 16.0, P.emberOrange, 'emissive_coal');
  g.ellipsoid(CX, 143, CZ, 9.6, 5.6, 9.6, P.emberGold, 'emissive_coal');

  rawCtx?.inspectGrid?.(g, 'root');

  const handle = finish(resolvedId, g, { ...rawCtx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    entryId: resolvedId,
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });

  handle.entryId = resolvedId;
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
