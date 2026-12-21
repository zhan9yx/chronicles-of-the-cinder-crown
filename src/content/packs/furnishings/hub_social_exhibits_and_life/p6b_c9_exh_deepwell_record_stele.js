/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p6b_c9_exh_deepwell_record_stele.js
 * Pack: pack_c9_hub_social_exhibits_and_life
 * Standalone hard-surface micro-voxel furnishing: `c9_exh_deepwell_record_stele` (百层攻略碑 / Deepwell Stratum Record Stele).
 *
 * Semantic materials (per docs/architecture_research/semantic_material_table.json):
 * - ashlar / stone: three-tier bluestone stepped dais, jet-black basalt commemorative obelisk stele
 * - brass / forged_metal: bronze guard bars, stratum collar bands, inlaid gold and silver roster plaques, astral starburst finial
 * - fabric / silk: flanking navy honor banners
 * - emissive_lamp / emissive_rune: vertical glowing stratum rune spine, twin crystal sconces, crowning starlight core
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_deepwell_record_stele';

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '百层攻略碑',
  nameEn: 'Deepwell Stratum Record Stele',
  lore: '青灰花岗岩方尖纪功碑沿四棱镌刻深井百层地层刻度，碑腰箍以锻铜铭带与长明火盆，记录各队抵达的最深层数与吉日。',
  category: 'furnishing',
  subCategory: 'hub_exhibit',
  polityId: 'commonwealth_freeport',
  tags: Object.freeze(['furnishings', 'hub_exhibit', 'deepwell', 'record_stele', 'decor']),
});

const VS = 0.018;
const GRID_W = 88;
const GRID_H = 130;
const GRID_D = 60;
const CX = 44;
const CZ = 30;

export const spec = Object.freeze({
  id: entryId,
  name: '百层攻略碑',
  nameEn: 'Deepwell Stratum Record Stele',
  category: 'furnishing',
  subCategory: 'hub_exhibit',
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'brass', 'forged_metal', 'fabric', 'emissive_lamp', 'emissive_rune']),
});

export const furnishingMeta = Object.freeze({
  category: 'furnishing',
  subCategory: 'hub_exhibit',
  functionalSlotType: 'decor',
  footprintW: 1,
  footprintD: 1,
  socketRole: 'inspect_deepwell_records',
  actionId: 'read_deepwell_record_stele',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_stele_front',
      role: 'inspect_deepwell_records',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.05, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.06 }) }),
    }),
  ]),
});

export const propMeta = furnishingMeta;

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'astral_starburst_crown',
    node: 'astral_starburst_crown',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.9,
    pivot: Object.freeze([0, Number((118 * VS).toFixed(4)), 0]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"port_stele_front","kind":"control","socket":"sock_stele_front","at":[0,1.05,0.34],"rotation":[0,0,0,1]}),
  ]),
});

function createPalette() {
  return {
    bluestoneDark: paint('ashlar', 0x3b424f),
    bluestone: paint('ashlar', 0x656e80),
    obsidianStele: paint('ashlar', 0x20242e),
    basaltBand: paint('ashlar', 0x323846),
    brass: paint('metal', 0xe3b549),
    silverPlaque: paint('metal', 0xd6e0ed),
    bronze: paint('metal', 0x9c6e32),
    navyBanner: paint('silk', 0x274c78),
    crystalCyan: paint('metal', 0x38bdf8),
    starGold: paint('metal', 0xfacc15),
  };
}

export function build(id = entryId, ctx = {}) {
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const lod = Number.isFinite(rawCtx?.lodLevel) ? rawCtx.lodLevel : (Number.isFinite(rawCtx?.lod) ? rawCtx.lod : 0);

  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const P = createPalette();

  // 1. Three-tier bluestone stepped platform with corner balustrade posts & bronze rails (y = 0..28)
  g.box(4, 0, 4, 84, 6, 56, P.bluestoneDark, 'ashlar');
  g.box(10, 6, 9, 78, 13, 51, P.bluestone, 'ashlar');
  g.box(16, 13, 14, 72, 20, 46, P.bluestoneDark, 'ashlar');
  for (const [px, pz] of [[12, 11], [76, 11], [12, 49], [76, 49]]) {
    g.box(px - 2, 13, pz - 2, px + 2, 26, pz + 2, P.bluestone, 'ashlar');
    g.box(px - 1, 26, pz - 1, px + 1, 28, pz + 1, P.brass, 'brass');
  }
  g.box(12, 21, 10, 76, 23, 12, P.bronze, 'brass');
  g.box(10, 21, 11, 12, 23, 49, P.bronze, 'brass');
  g.box(76, 21, 11, 78, 23, 49, P.bronze, 'brass');

  // 2. Towering jet-black basalt commemorative obelisk with four bronze stratum bands (y = 20..110)
  for (let y = 20; y <= 110; y += 1) {
    const t = (y - 20) / 90;
    const rx = Math.round(16 - t * 4.5);
    const rz = Math.round(10 - t * 2.5);
    const isBand = y === 38 || y === 58 || y === 78 || y === 98;
    g.box(CX - rx, y, CZ - rz, CX + rx, y, CZ + rz, isBand ? P.bronze : P.obsidianStele, isBand ? 'brass' : 'ashlar');
  }

  // 3. Tiered inlaid silver & gold expedition roster plaques (strata 25 / 50 / 75 / 100) + glowing rune spine
  const plaques = [
    [27, 11, P.silverPlaque, 'forged_metal'],
    [46, 10, P.silverPlaque, 'forged_metal'],
    [66, 9, P.brass, 'brass'],
    [86, 8, P.brass, 'brass'],
  ];
  for (const [py, rx, plaqueFn, matKey] of plaques) {
    g.box(CX - rx, py, CZ + 8, CX + rx, py + 7, CZ + 10, plaqueFn, matKey);
    g.box(CX - rx, py, CZ - 10, CX + rx, py + 7, CZ - 8, P.basaltBand, 'stone');
  }
  g.box(CX - 1, 25, CZ + 9, CX + 1, 96, CZ + 11, P.crystalCyan, 'emissive_rune');

  // 4. Twin eternal crystal wall sconces flanking the stele waist & honor banners
  for (const s of [-1, 1]) {
    const lx = CX + s * 20;
    g.box(CX + s * 14, 46, CZ - 2, lx, 49, CZ + 2, P.bronze, 'brass');
    lathe(g, lx, CZ, [[43, 2.2], [49, 4.0], [52, 3.2]], P.brass, 'brass');
    g.ellipsoid(lx, 56, CZ, 3.0, 4.5, 3.0, P.crystalCyan, 'emissive_lamp');
  }
  g.box(CX - 19, 20, CZ + 8, CX - 14, 36, CZ + 10, P.navyBanner, 'fabric');
  g.box(CX + 14, 20, CZ + 8, CX + 19, 36, CZ + 10, P.navyBanner, 'fabric');

  // 5. Brass astral starburst crown base collar atop the obelisk (y = 109..113)
  g.box(CX - 13, 109, CZ - 9, CX + 13, 113, CZ + 9, P.brass, 'brass');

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

  // Movable kinetic child: astral_starburst_crown (rotates around obelisk vertical axis)
  const crownG = grid(28, 20, 16, VS);
  const ccx = 14;
  const ccy = 10;
  const ccz = 8;
  crownG.ellipsoid(ccx, ccy, ccz, 6.5, 6.5, 4.5, P.brass, 'brass');
  crownG.ellipsoid(ccx, ccy, ccz, 3.5, 3.5, 5.2, P.starGold, 'emissive_lamp');
  strand(crownG, [[ccx - 11, ccy, ccz], [ccx + 11, ccy, ccz]], P.brass, 1.4, 'brass');
  strand(crownG, [[ccx, ccy - 7, ccz], [ccx, ccy + 8, ccz]], P.brass, 1.5, 'brass');
  rawCtx?.inspectGrid?.(crownG, 'astral_starburst_crown');
  const crownMesh = crownG.meshWithBakedAO({
    lodStep: lod >= 1 ? 2 : 1,
    aoStrength: 0.72,
    heightGroundShade: 0,
    pivotOrigin: 'center',
  });
  const crownPivotY = Number((118 * VS).toFixed(4));
  const crownNode = {
    isObject3D: true,
    type: 'Group',
    name: 'astral_starburst_crown',
    position: { x: 0, y: crownPivotY, z: 0 },
    pivot: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    buffers: crownMesh.buffers.map((b) => ({ ...b, name: b.materialKey || b.name || 'brass', materialKey: b.materialKey || 'brass' })),
    children: [],
  };
  if (handle.object3D && Array.isArray(handle.object3D.children)) {
    handle.object3D.children.push(crownNode);
  }
  if (handle.stats && Number.isFinite(handle.stats.vertexCount) && Number.isFinite(handle.stats.drawCalls)) {
    let cv = 0;
    let cd = 0;
    for (const buf of crownNode.buffers) {
      const pos = buf?.positions;
      if (pos && pos.length > 0) {
        cv += Math.floor(pos.length / 3);
        cd += 1;
      }
    }
    handle.stats = { ...handle.stats, vertexCount: handle.stats.vertexCount + cv, drawCalls: handle.stats.drawCalls + cd };
  }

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
