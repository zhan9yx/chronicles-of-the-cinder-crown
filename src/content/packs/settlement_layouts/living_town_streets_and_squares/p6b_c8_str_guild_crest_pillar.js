/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p6b_c8_str_guild_crest_pillar.js
 * Pack: pack_c8_living_town_streets_and_squares
 * Standalone hard-surface micro-voxel prop: `c8_str_guild_crest_pillar` (行会徽章柱 / Four-Way Guild Emblem Milestone).
 *
 * Semantic materials (per docs/architecture_research/semantic_material_table.json):
 * - ashlar / stone: three-tier granite milestone plinth with rain-runoff channels, lotus-petal stone collar, tapered fluted obelisk shaft
 * - brass / forged_metal / iron: gilt-bronze collar bands, forged-iron four-way scroll arms, four suspended guild heraldic shields
 * - fabric / silk: enameled guild shield field accents
 * - emissive_lamp: crowning warm brass milestone beacon orb
 */

import { grid, paint, lathe, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c8_str_guild_crest_pillar';

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '行会徽章柱',
  nameEn: 'Four-Way Guild Emblem Milestone',
  lore: '十字街心竖立镶嵌铁锤麦穗铜徽的指路方石柱，柱础凹槽排走雨水，外乡行商按徽记便能寻到匠坊。',
  category: 'prop',
  subCategory: 'street_milestone',
  polityId: 'commonwealth_freeport',
  tags: Object.freeze(['street', 'guild', 'milestone', 'pillar', 'heraldry']),
});

const VS = 0.007;
const GRID_W = 108;
const GRID_H = 160;
const GRID_D = 108;
const CX = 54;
const CZ = 54;

export const spec = Object.freeze({
  id: entryId,
  name: '行会徽章柱',
  nameEn: 'Four-Way Guild Emblem Milestone',
  category: 'prop',
  subCategory: 'street_milestone',
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([GRID_W, GRID_H, GRID_D]),
  minY: 0,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze(['ashlar', 'stone', 'brass', 'forged_metal', 'iron', 'fabric', 'emissive_lamp']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subCategory: 'street_milestone',
  functionalSlotType: 'street_guild_signpost',
  isWayfinder: true,
  socketRole: 'read_guild_directions',
  actionId: 'inspect_guild_crest_pillar',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_pillar_south',
      role: 'read_guild_directions',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.62, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.66 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'hanging_guild_shields',
    node: 'hanging_guild_shields',
    mode: 'pendulum',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.04,
    speed: 1.5,
    pivot: Object.freeze([0, 0.74, 0]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"port_pillar_south","kind":"control","socket":"sock_pillar_south","at":[0,0.62,0.24],"rotation":[0,0,0,1]}),
  ]),
});

function createPalette() {
  return {
    darkGranite: paint('ashlar', 0x3b414c),
    bluestone: paint('ashlar', 0x525d6e),
    paleAshlar: paint('ashlar', 0x8e949c),
    warmSandstone: paint('plaster', 0xb8a88e),
    giltBronze: paint('metal', 0xc99c3c),
    agedCopper: paint('metal', 0x995534),
    wroughtIron: paint('metal', 0x2a2e38),
    crimsonField: paint('silk', 0x8c2828),
    indigoField: paint('silk', 0x2a4570),
    jadeField: paint('silk', 0x2b6b4c),
    saffronField: paint('silk', 0xc48b28),
    beaconGold: paint('metal', 0xffd166),
  };
}

export function build(id = entryId, ctx = {}) {
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const lod = Number.isFinite(rawCtx?.lodLevel) ? rawCtx.lodLevel : (Number.isFinite(rawCtx?.lod) ? rawCtx.lod : 0);

  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const P = createPalette();

  // 1. Three-tier granite milestone plinth with rain-drainage channels & corner bronze rivets (y = 0..24)
  g.box(CX - 38, 0, CZ - 38, CX + 38, 7, CZ + 38, P.darkGranite, 'ashlar');
  g.box(CX - 31, 8, CZ - 31, CX + 31, 15, CZ + 31, P.bluestone, 'ashlar');
  g.box(CX - 25, 16, CZ - 25, CX + 25, 23, CZ + 25, P.paleAshlar, 'ashlar');
  // Carved rain-runoff channels on four lower step faces
  g.clearBox(CX - 3, 6, CZ - 38, CX + 3, 7, CZ - 32);
  g.clearBox(CX - 3, 6, CZ + 32, CX + 3, 7, CZ + 38);
  g.clearBox(CX - 38, 6, CZ - 3, CX - 32, 7, CZ + 3);
  g.clearBox(CX + 32, 6, CZ - 3, CX + 38, 7, CZ + 3);
  for (const sx of [-34, 32]) {
    for (const sz of [-34, 32]) {
      g.box(CX + sx, 7, CZ + sz, CX + sx + 2, 10, CZ + sz + 2, P.giltBronze, 'brass');
    }
  }
  for (let i = 0; i < 2; i += 1) {
    strand(g, [[CX - 16 + i, 9 + i, CZ + 31 + i], [CX + 16 - i, 9 + i, CZ + 31 + i], [CX + 16 - i, 14 - i, CZ + 31 + i], [CX - 16 + i, 14 - i, CZ + 31 + i], [CX - 16 + i, 9 + i, CZ + 31 + i]], P.warmSandstone, 0, 'stone');
  }

  // 2. Sculpted lotus-petal stone collar (y = 24..37)
  lathe(g, CX, CZ, [[24, 22], [28, 18], [33, 21], [37, 16]], P.warmSandstone, 'stone');
  for (let p = 0; p < 8; p += 1) {
    const ang = (p / 8) * Math.PI * 2;
    g.ellipsoid(
      Math.round(CX + Math.cos(ang) * 19),
      31,
      Math.round(CZ + Math.sin(ang) * 19),
      3.5,
      4.5,
      3.5,
      P.paleAshlar,
      'stone',
    );
  }

  // 3. Tapered fluted granite obelisk shaft with chased bronze collar bands (y = 38..122)
  for (let y = 38; y <= 122; y += 1) {
    const half = 15 - Math.floor(((y - 38) / 84) * 4);
    g.box(CX - half, y, CZ - half + 2, CX + half, y, CZ + half - 2, P.paleAshlar, 'ashlar');
    g.box(CX - half + 2, y, CZ - half, CX + half - 2, y, CZ + half, P.warmSandstone, 'stone');
    g.box(CX - 2, y, CZ - half, CX + 2, y, CZ + half, P.bluestone, 'ashlar');
    g.box(CX - half, y, CZ - 2, CX + half, y, CZ + 2, P.bluestone, 'ashlar');
  }
  for (const by of [44, 72, 114]) {
    const bh = 16 - Math.floor(((by - 38) / 84) * 4);
    g.box(CX - bh, by, CZ - bh, CX + bh, by + 2, CZ + bh, P.giltBronze, 'brass');
  }

  // 4. Four directional forged-iron scroll arms suspending four guild heraldic shields
  const arms = [
    [0, 1, P.crimsonField, P.giltBronze],
    [0, -1, P.indigoField, P.saffronField],
    [1, 0, P.jadeField, P.giltBronze],
    [-1, 0, P.saffronField, P.agedCopper],
  ];
  for (const [dx, dz, fieldFn, emblemFn] of arms) {
    const armOut = 44;
    strand(
      g,
      [
        [CX + dx * 12, 108, CZ + dz * 12],
        [CX + dx * 28, 112, CZ + dz * 28],
        [CX + dx * armOut, 108, CZ + dz * armOut],
      ],
      P.wroughtIron,
      1.5,
      'iron',
    );
    strand(
      g,
      [
        [CX + dx * 13, 98, CZ + dz * 13],
        [CX + dx * 26, 108, CZ + dz * 26],
      ],
      P.wroughtIron,
      1.1,
      'iron',
    );
    // Suspended heraldic shield plaques are built in the movable hanging_guild_shields child node
  }

  // 5. Bronze capital crown, four-way finial & glowing wayfinder beacon orb (y = 122..156)
  lathe(g, CX, CZ, [[122, 13], [127, 16], [133, 10], [138, 6]], P.giltBronze, 'brass');
  g.ellipsoid(CX, 145, CZ, 6.2, 6.2, 6.2, P.beaconGold, 'emissive_lamp');
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    strand(g, [[CX + dx * 6, 138, CZ + dz * 6], [CX + dx * 6, 151, CZ + dz * 6]], P.wroughtIron, 1.0, 'iron');
  }
  lathe(g, CX, CZ, [[151, 5.5], [154, 2.5], [157, 1.0]], P.giltBronze, 'brass');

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

  const shieldGrid = grid(84, 34, 84, VS);
  const sCX = 42;
  const sCZ = 42;
  for (const [dx, dz, fieldFn, emblemFn] of arms) {
    const sx = sCX + dx * 32;
    const sz = sCZ + dz * 32;
    strand(shieldGrid, [[sx, 31, sz], [sx, 22, sz]], P.giltBronze, 1.0, 'brass');
    for (let sy = 1; sy <= 22; sy += 1) {
      const w = sy < 8 ? Math.max(2, Math.round((sy + 1) * 0.85)) : 8;
      if (dx === 0) {
        shieldGrid.box(sx - w, sy, sz - 2, sx + w, sy, sz + 2, P.wroughtIron, 'iron');
        shieldGrid.box(sx - w + 1, sy, sz - 1, sx + w - 1, sy, sz + 1, fieldFn, 'fabric');
      } else {
        shieldGrid.box(sx - 2, sy, sz - w, sx + 2, sy, sz + w, P.wroughtIron, 'iron');
        shieldGrid.box(sx - 1, sy, sz - w + 1, sx + 1, sy, sz + w - 1, fieldFn, 'fabric');
      }
    }
    shieldGrid.box(sx - 3, 8, sz - 3, sx + 3, 17, sz + 3, emblemFn, 'brass');
  }
  const shieldHandle = buildCraftAssetHandle(`${resolvedId}__hanging_guild_shields`, shieldGrid, {
    voxelSizeMeters: VS,
    lodLevel: lod,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.48,
    metalness: 0.35,
  });
  const shieldBuffers = shieldHandle.object3D?.buffers ?? [];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const buf of shieldBuffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (minX + maxX) * 0.5 : 0;
  const oy = Number.isFinite(maxY) ? maxY : 0;
  const oz = Number.isFinite(minZ) ? (minZ + maxZ) * 0.5 : 0;
  for (const buf of shieldBuffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] = Math.round((pos[i] - ox) * 10000) / 10000;
      pos[i + 1] = Math.round((pos[i + 1] - oy) * 10000) / 10000;
      pos[i + 2] = Math.round((pos[i + 2] - oz) * 10000) / 10000;
    }
    if (!buf.materialKey) buf.materialKey = 'brass';
    buf.name = buf.materialKey;
  }
  const shieldPivot = kineticParts[0].pivot;
  const shieldNode = {
    name: 'hanging_guild_shields',
    isBone: true,
    position: { x: shieldPivot[0], y: shieldPivot[1], z: shieldPivot[2] },
    pivot: [shieldPivot[0], shieldPivot[1], shieldPivot[2]],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: shieldBuffers,
    children: [],
  };
  handle.object3D.children = [...(handle.object3D.children ?? []), shieldNode];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    if (targetName === 'hanging_guild_shields') return shieldNode;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

  return handle;
}

export const buildVisual = build;
export default build;
