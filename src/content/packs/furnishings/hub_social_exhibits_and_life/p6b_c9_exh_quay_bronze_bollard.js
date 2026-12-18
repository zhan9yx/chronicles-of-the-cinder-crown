/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p6b_c9_exh_quay_bronze_bollard.js
 * Pack: pack_c9_hub_social_exhibits_and_life
 * Standalone hard-surface micro-voxel furnishing: `c9_exh_quay_bronze_bollard` (青铜系船柱 / Quayside Twin-Horn Bronze Bollard).
 *
 * Semantic materials (per docs/architecture_research/semantic_material_table.json):
 * - ashlar / stone: dressed granite seawall corner quay block and bevelled coping stone
 * - brass / forged_metal / iron: twin cast-bronze bollards with verdigris patina & sun-polished waist bands, brass berth plaque, heavy iron anchor chain & mooring ring
 * - timber / thatch: coiled figure-eight hemp mooring hawser and woven rope harbor fender ball
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_quay_bronze_bollard';

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '青铜系船柱',
  nameEn: 'Quayside Twin-Horn Bronze Bollard',
  lore: '嵌固于条石驳岸墩上的厚铸青铜双耳系船柱，柱身被粗麻缆绳磨出温润金亮包浆，旁挂备用防撞藤球与泊位铜号牌。',
  category: 'furnishing',
  subCategory: 'hub_harbor',
  polityId: 'commonwealth_freeport',
  tags: Object.freeze(['furnishings', 'hub_harbor', 'bollard', 'maritime', 'decor']),
});

const VS = 0.015;
const GRID_W = 96;
const GRID_H = 68;
const GRID_D = 70;

export const spec = Object.freeze({
  id: entryId,
  name: '青铜系船柱',
  nameEn: 'Quayside Twin-Horn Bronze Bollard',
  category: 'furnishing',
  subCategory: 'hub_harbor',
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'brass', 'forged_metal', 'iron', 'timber', 'thatch']),
});

export const furnishingMeta = Object.freeze({
  category: 'furnishing',
  subCategory: 'hub_harbor',
  functionalSlotType: 'decor',
  footprintW: 1,
  footprintD: 1,
  socketRole: 'moor_harbor_vessel',
  actionId: 'inspect_quay_bronze_bollard',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_bollard_front',
      role: 'moor_harbor_vessel',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.56, z: 0.36 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }) }),
    }),
  ]),
});

export const propMeta = furnishingMeta;

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"port_bollard_front","kind":"control","socket":"sock_bollard_front","at":[0,0.56,0.36],"rotation":[0,0,0,1]}),
  ]),
});

function createPalette() {
  return {
    seawallDark: paint('ashlar', 0x434852),
    graniteQuay: paint('ashlar', 0x737b87),
    copingStone: paint('ashlar', 0x969eab),
    bronzeCast: paint('metal', 0x8f6633),
    brassPolish: paint('metal', 0xdfa944),
    verdigris: paint('tile', 0x457d73),
    anchorIron: paint('metal', 0x262a33),
    hempRope: paint('plaster', 0xb89660),
    fenderRope: paint('timber', 0x8c643b),
  };
}

function stampOctFlange(g, cx, cz, y0, y1, r, bodyFn, trimFn) {
  const cut = Math.round(r * 1.42);
  for (let dx = -r; dx <= r; dx += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= cut) {
        const edge = Math.abs(dx) === r || Math.abs(dz) === r || Math.abs(dx) + Math.abs(dz) >= cut - 1;
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, edge ? trimFn : bodyFn, 'brass');
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const lod = Number.isFinite(rawCtx?.lodLevel) ? rawCtx.lodLevel : (Number.isFinite(rawCtx?.lod) ? rawCtx.lod : 0);

  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const P = createPalette();

  // 1. Dressed granite seawall quay block with bevelled coping, mooring ring & brass berth plaque (y = 0..19)
  g.box(4, 0, 4, 91, 13, 65, P.seawallDark, 'ashlar');
  g.box(6, 13, 6, 89, 18, 63, P.graniteQuay, 'ashlar');
  g.box(4, 15, 56, 91, 19, 65, P.copingStone, 'ashlar');
  g.box(44, 8, 64, 51, 14, 66, P.anchorIron, 'iron');
  strand(g, [[45, 10, 66], [42, 4, 67], [48, 2, 67], [53, 4, 67], [50, 10, 66]], P.anchorIron, 1.3, 'iron');
  g.box(16, 11, 64, 30, 16, 66, P.brassPolish, 'brass');

  // 2. Twin heavy mushroom-head verdigris-patinated bronze mooring bollards (y = 18..63)
  for (const bx of [31, 65]) {
    stampOctFlange(g, bx, 33, 18, 22, 14, P.verdigris, P.bronzeCast);
    for (const [dx, dz] of [[-11, -11], [11, -11], [-11, 11], [11, 11]]) {
      g.box(bx + dx - 1, 22, 33 + dz - 1, bx + dx + 1, 24, 33 + dz + 1, P.brassPolish, 'brass');
    }
    lathe(
      g,
      bx,
      33,
      [
        [22, 10.5],
        [30, 8.2],
        [46, 8.5],
        [53, 12.8],
        [59, 13.2],
        [63, 7.5],
      ],
      bx === 31 ? P.bronzeCast : P.verdigris,
      'brass',
    );
    lathe(g, bx, 33, [[34, 8.8], [42, 8.8]], P.brassPolish, 'brass');
    g.box(bx - 1, 46, 19, bx + 1, 50, 47, P.bronzeCast, 'brass');
  }

  // 3. Figure-eight coiled hemp hawser & black-iron anchor chain wrapping both bollards
  const fig8 = [];
  for (let s = 0; s <= 32; s += 1) {
    const t = (s / 32) * Math.PI * 2;
    const fx = 48 + Math.cos(t) * 26;
    const fz = 33 + Math.sin(t * 2) * 12;
    const fy = 33 + Math.cos(t * 2) * 3;
    fig8.push([fx, fy, fz]);
  }
  strand(g, fig8, P.hempRope, 2.5, 'thatch');
  strand(
    g,
    [
      [21, 31, 36],
      [16, 20, 45],
      [28, 20, 51],
      [48, 20, 49],
      [62, 20, 52],
    ],
    P.anchorIron,
    2.2,
    'iron',
  );

  // 4. Woven rope harbor fender ball resting at right-front corner
  g.ellipsoid(79, 25, 49, 8.0, 7.2, 8.0, P.fenderRope, 'timber');
  lathe(g, 79, 49, [[23, 8.4], [27, 8.4]], P.hempRope, 'thatch');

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
