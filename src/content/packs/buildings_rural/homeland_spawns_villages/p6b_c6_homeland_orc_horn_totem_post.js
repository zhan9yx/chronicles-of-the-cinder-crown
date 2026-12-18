/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p6b_c6_homeland_orc_horn_totem_post.js
 * Pack: pack_c6_homeland_spawns_villages
 * Standalone hard-surface micro-voxel prop: `c6_homeland_orc_horn_totem_post` (牛角界桩 / Ox-Horn Frontier Boundary Post).
 *
 * Semantic materials (per docs/architecture_research/semantic_material_table.json):
 * - stone / ashlar: packed rubble earth-and-stone cairn base
 * - timber: carved black-pine totem post and wolf-head relief mask
 * - iron / forged_metal: heavy hammered iron banding hoops
 * - plaster / fabric: curved ox horns with war-paint crimson tips and twin leather wind-pennants
 * - emissive_lamp: glowing amber totem eyes
 */

import { grid, paint, lathe, strand, drape, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_orc_horn_totem_post';

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '牛角界桩',
  nameEn: 'Ox-Horn Frontier Boundary Post',
  lore: '夯入碎石土台的黑松木包铁领地界桩，桩顶横绑一对涂红漆的野牛弯角与皮绳风幡，提醒外客已踏入猎场牧界。',
  category: 'prop',
  subCategory: 'homeland_stele',
  polityId: 'neutral_steppe_nomad_khanate',
  tags: Object.freeze(['homeland', 'orc', 'totem', 'ox_horn', 'nomad_khanate']),
});

const VS = 0.0075;
const GRID_W = 96;
const GRID_H = 156;
const GRID_D = 74;
const CX = 48;
const CZ = 37;

export const spec = Object.freeze({
  id: entryId,
  name: '牛角界桩',
  nameEn: 'Ox-Horn Frontier Boundary Post',
  category: 'prop',
  subCategory: 'homeland_stele',
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze(['stone', 'timber', 'iron', 'plaster', 'fabric', 'emissive_lamp']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subCategory: 'homeland_stele',
  functionalSlotType: 'homeland_territory_marker',
  isLandmarkStele: true,
  socketRole: 'read_territory_stele',
  actionId: 'inspect_orc_horn_totem',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_totem_front',
      role: 'read_territory_stele',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.68, z: 0.2 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.66 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'leather_wind_pennants',
    node: 'leather_wind_pennants',
    mode: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.08,
    speed: 2.1,
    pivot: Object.freeze([0, 0.88, 0.03]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"port_totem_front","kind":"control","socket":"sock_totem_front","at":[0,0.68,0.2],"rotation":[0,0,0,1]}),
  ]),
});

function createPalette() {
  return {
    cairnEarth: paint('ashlar', 0x4b4238),
    cairnBoulder: paint('ashlar', 0x6b6f75),
    steppePine: paint('timber', 0x5c3c24),
    pineDark: paint('timber', 0x3f2918),
    pineEndgrain: paint('timber', 0x8a6544),
    darkIron: paint('metal', 0x242830),
    oxHornBone: paint('plaster', 0xd9cdb8),
    tribalRed: paint('silk', 0x9e2a24),
    leatherCord: paint('timber', 0x70482a),
    amberEye: paint('metal', 0xffaa2b),
  };
}

export function build(id = entryId, ctx = {}) {
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const lod = Number.isFinite(rawCtx?.lodLevel) ? rawCtx.lodLevel : (Number.isFinite(rawCtx?.lod) ? rawCtx.lod : 0);

  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const P = createPalette();

  // 1. Grounded packed-earth & boulder cairn mound (y = 0..14)
  g.ellipsoid(CX, 6, CZ, 30, 7, 26, P.cairnEarth, 'stone');
  for (const [ox, oz, r] of [
    [-19, 12, 8.5],
    [19, 10, 9.0],
    [-17, -13, 8.0],
    [18, -12, 7.5],
    [0, 17, 7.0],
  ]) {
    g.ellipsoid(CX + ox, 7, CZ + oz, r, 6.2, r, P.cairnBoulder, 'stone');
  }

  // 2. Tapered black-pine totem post with iron reinforcement bands (y = 4..150)
  lathe(g, CX, CZ, [[4, 15.2], [24, 13.6], [136, 11.6], [149, 9.2]], P.steppePine, 'timber');
  g.ellipsoid(CX, 150, CZ, 8.6, 1.5, 8.6, P.pineEndgrain, 'timber');
  for (const iy of [18, 52, 126]) {
    lathe(g, CX, CZ, [[iy, 14.6], [iy + 3, 14.6]], P.darkIron, 'iron');
  }

  // 3. Sculpted steppe wolf-head totem mask with glowing eyes, fangs & war-paint stripes
  g.ellipsoid(CX, 92, CZ + 10, 12.2, 15.2, 8.2, P.pineDark, 'timber');
  g.box(CX - 7, 76, CZ + 12, CX + 7, 88, CZ + 22, P.steppePine, 'timber');
  for (const s of [-1, 1]) {
    strand(g, [[CX + s * 9, 104, CZ + 9], [CX + s * 13, 117, CZ + 8]], P.steppePine, 2.4, 'timber');
    g.ellipsoid(CX + s * 5, 95, CZ + 16, 2.4, 2.0, 2.0, P.amberEye, 'emissive_lamp');
    g.box(CX + s * 4, 72, CZ + 19, CX + s * 5, 77, CZ + 21, P.oxHornBone, 'plaster');
  }
  strand(g, [[CX - 11, 88, CZ + 13], [CX - 6, 90, CZ + 16]], P.tribalRed, 1.3, 'fabric');
  strand(g, [[CX + 11, 88, CZ + 13], [CX + 6, 90, CZ + 16]], P.tribalRed, 1.3, 'fabric');

  // 4. Sweeping twin curved ox horns lashed with leather cords & hanging crimson wind-pennants
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [CX + s * 10, 118, CZ + 2],
        [CX + s * 24, 120, CZ + 4],
        [CX + s * 36, 131, CZ + 3],
        [CX + s * 41, 147, CZ],
      ],
      P.oxHornBone,
      3.6,
      'plaster',
    );
    // Crimson war-paint tips & leather cross-lashing near horn root
    strand(g, [[CX + s * 36, 131, CZ + 3], [CX + s * 42, 151, CZ - 1]], P.tribalRed, 2.3, 'fabric');
    strand(g, [[CX + s * 12, 115, CZ + 4], [CX + s * 16, 122, CZ + 4]], P.leatherCord, 1.6, 'timber');
    // Hanging crimson leather wind-pennants
    drape(
      g,
      8,
      38,
      (u, v) => [CX + s * (20 + u), 118 - v, CZ + 4 + Math.round(Math.sin(v * 0.25))],
      P.tribalRed,
      'fabric',
    );
  }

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
