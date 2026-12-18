/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p6b_c6_homeland_harbor_bronze_anchor_stele.js
 * Phase 6B standalone hard-voxel prop module for `pack_c6_homeland_spawns_villages`:
 * `c6_homeland_harbor_bronze_anchor_stele` (铜锚路碑 / Bronze-Anchor Coastal Milestone Stele).
 *
 * Pure deterministic hard micro-voxel craft (zero `three` imports, zero static water voxels,
 * 1-voxel `paint()` surface sampling via `VoxelV3SurfaceCraft.js`, solidly grounded at y = 0).
 *
 * Semantic materials (ref `docs/architecture_research/semantic_material_table.json`):
 * - `ashlar`       : salt-weathered coral-limestone wharf plinth & tapered coastal milestone obelisk
 * - `stone`        : barnacle-crusted harbor reef boulders wedged around plinth base
 * - `brass`        : verdigris-patinated bronze ship anchor, tide-gauge scale notches & compass seal
 * - `iron`         : wrought-iron storm-lantern cage, anchor shackle ring & mooring chain links
 * - `fabric`       : coiled hemp dockside mooring hawser rope resting on plinth ledge
 * - `crystal`      : warm amber harbor storm-lantern beacon flame (`emissive_rune`)
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_harbor_bronze_anchor_stele';

const VS = 0.024; // 0.024m per voxel (~1.82m x 2.78m x 1.82m)
const GRID_W = 76;
const GRID_H = 116;
const GRID_D = 76;
const CX = 38;
const CZ = 38;

const r4 = (n) => Number(n.toFixed(4));
const toLocal = (vx, vy, vz) => Object.freeze({
  x: r4((vx - CX) * VS),
  y: r4(vy * VS),
  z: r4((vz - CZ) * VS),
});
const toVec3 = (vx, vy, vz) => Object.freeze([
  r4((vx - CX) * VS),
  r4(vy * VS),
  r4((vz - CZ) * VS),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '铜锚路碑',
  nameEn: 'Bronze-Anchor Coastal Milestone Stele',
  category: 'prop',
  subCategory: 'homeland_harbor_stele',
  polityId: 'kingdom_greyharbor_south',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  semanticMaterials: Object.freeze([
    'ashlar',
    'stone',
    'brass',
    'iron',
    'fabric',
    'crystal',
  ]),
  homelandMeta: Object.freeze({
    zoneKey: 'harbor_isles',
    steleStyle: 'bronze_anchor_beacon_stele',
  }),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_harbor_stele_tide_gauge',
    role: 'text',
    label: '查看铜锚路碑潮汐刻度与浅滩航志',
    approachLocal: Object.freeze({ position: toLocal(38, 0, 66) }),
    contactLocal: Object.freeze({ position: toLocal(38, 44, 52) }),
    exitLocal: Object.freeze({ position: toLocal(38, 0, 70) }),
  }),
  Object.freeze({
    id: 'sock_harbor_stele_beacon',
    role: 'light',
    label: '拨亮碑顶海港玻璃防风灯',
    approachLocal: Object.freeze({ position: toLocal(38, 0, 62) }),
    contactLocal: Object.freeze({ position: toLocal(38, 98, 44) }),
    exitLocal: Object.freeze({ position: toLocal(38, 0, 68) }),
  }),
]);

export const propMeta = Object.freeze({
  familyId: 'homeland_harbor_landmarks',
  variantId: 'p6b_harbor_bronze_anchor_stele',
  zoneKey: 'harbor_isles',
  interactionSockets: INTERACTION_SOCKETS,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'harbor_milestone_stele',
  familyId: 'homeland_harbor_landmarks',
  variantId: 'p6b_harbor_bronze_anchor_stele',
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_harbor_stele_text',
      kind: 'text',
      socket: 'sock_harbor_stele_tide_gauge',
      at: toVec3(38, 44, 52),
    }),
    Object.freeze({
      id: 'port_harbor_stele_light',
      kind: 'light',
      socket: 'sock_harbor_stele_beacon',
      at: toVec3(38, 98, 44),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(g, x, y, z) {
  return x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ;
}

function setV(g, x, y, z, colorOrFn, mat = 1) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!inBounds(g, ix, iy, iz)) return;
  const col = typeof colorOrFn === 'function' ? colorOrFn(ix, iy, iz) : colorOrFn;
  g.set(ix, iy, iz, col, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function octDist(dx, dz) {
  return Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
}

export function build(id = entryId, ctx = {}) {
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  // 1-voxel surface-craft painters
  const pal = {
    coralDark: paint('ashlar', 0x6c695d),
    coralMid: paint('ashlar', 0x9c9581),
    coralLight: paint('ashlar', 0xbab19b),
    seaMoss: paint('plaster', 0x486655),
    reefRock: paint('ashlar', 0x4e585e),
    verdigris: paint('metal', 0x4d877a),
    bronzeDark: paint('metal', 0x6b5430),
    bronzeGold: paint('metal', 0xb88f46),
    wroughtIron: paint('metal', 0x2c323b),
    hempRope: paint('silk', 0xb39a68),
    beaconAmber: paint('plaster', 0xffcc63),
    beaconCore: paint('plaster', 0xfff2c2),
  };

  // 1. Grounded stepped octagonal coral-limestone wharf plinth (y = 0..16)
  for (let y = 0; y <= 16; y += 1) {
    let r = 28;
    if (y <= 4) r = 29.5;
    else if (y <= 9) r = 25.0;
    else if (y <= 13) r = 20.5;
    else r = 17.5;
    const span = Math.ceil(r);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const od = octDist(dx, dz);
        if (od > r) continue;
        const isRim = od > r - 1.6;
        const isMoss = y <= 7 && isRim && ((dx * 5 + dz * 7 + y * 3) & 7) === 0;
        const fn = isMoss ? pal.seaMoss : (y <= 3 ? pal.coralDark : (isRim ? pal.coralLight : pal.coralMid));
        setV(g, CX + dx, y, CZ + dz, fn, 1);
      }
    }
  }

  // Barnacle-crusted reef boulders & coiled hemp mooring hawser around plinth base
  const boulders = [
    [CX - 22, 4, CZ + 18, 6, 5, 5],
    [CX + 23, 3, CZ + 15, 5, 4, 6],
    [CX - 20, 4, CZ - 20, 6, 5, 6],
    [CX + 21, 5, CZ - 19, 7, 6, 5],
  ];
  for (const [bx, by, bz, rx, ry, rz] of boulders) {
    for (let dy = -ry; dy <= ry; dy += 1) {
      for (let dz = -rz; dz <= rz; dz += 1) {
        for (let dx = -rx; dx <= rx; dx += 1) {
          if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz) <= 1.0) {
            if (by + dy >= 0) {
              setV(g, bx + dx, by + dy, bz + dz, (dy > 1 && ((dx + dz) & 3) === 0) ? pal.seaMoss : pal.reefRock, 1);
            }
          }
        }
      }
    }
  }
  // Coiled dockside mooring rope resting on front-west plinth step (y = 10..13)
  for (let ring = 0; ring < 3; ring += 1) {
    const rr = 3.5 + ring * 1.4;
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * Math.PI * 2;
      setV(g, CX - 13 + Math.cos(a) * rr, 10 + (ring === 0 ? 2 : 1), CZ + 14 + Math.sin(a) * rr, pal.hempRope, 1);
      setV(g, CX - 13 + Math.cos(a) * rr, 10, CZ + 14 + Math.sin(a) * rr, pal.hempRope, 1);
    }
  }

  // 2. Tapered salt-weathered coral-limestone milestone stele shaft (y = 16..88)
  for (let y = 16; y <= 88; y += 1) {
    const t = (y - 16) / 72;
    const hw = Math.round(11.5 - t * 3.0);
    const hd = Math.round(8.5 - t * 2.2);
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        // Chamfer vertical corners
        if (Math.abs(dx) === hw && Math.abs(dz) === hd) continue;
        const isEdge = Math.abs(dx) >= hw - 1 || Math.abs(dz) >= hd - 1;
        const isTideNotch = Math.abs(dx) === hw && (y === 28 || y === 40 || y === 52 || y === 64 || y === 76);
        if (isTideNotch) {
          setV(g, CX + dx, y, CZ + dz, pal.bronzeGold, 'metallic_forged');
        } else {
          const fn = isEdge ? pal.coralLight : pal.coralMid;
          setV(g, CX + dx, y, CZ + dz, fn, 1);
        }
      }
    }
  }
  // Stepped stone cornice cap & bronze collar atop stele (y = 84..90)
  fillBox(g, CX - 10, 84, CZ - 8, CX + 10, 86, CZ + 8, pal.coralDark, 1);
  fillBox(g, CX - 11, 87, CZ - 9, CX + 11, 89, CZ + 9, pal.coralLight, 1);
  fillBox(g, CX - 9, 90, CZ - 7, CX + 9, 91, CZ + 7, pal.verdigris, 'metallic_forged');

  // 3. Full 3D Verdigris-Patinated Bronze Ship Anchor bolted onto Front (+Z) Stele Face (y = 22..76)
  const az = CZ + 9;
  // Vertical anchor shank & crown block
  fillBox(g, CX - 2, 26, az - 1, CX + 2, 72, az + 2, pal.verdigris, 'metallic_forged');
  fillBox(g, CX - 1, 28, az + 2, CX + 1, 70, az + 2, pal.bronzeGold, 'metallic_forged');
  // Upper horizontal bronze anchor stock bar (y = 63..67)
  fillBox(g, CX - 13, 63, az, CX + 13, 66, az + 3, pal.bronzeDark, 'metallic_forged');
  fillBox(g, CX - 14, 62, az, CX - 12, 67, az + 3, pal.bronzeGold, 'metallic_forged');
  fillBox(g, CX + 12, 62, az, CX + 14, 67, az + 3, pal.bronzeGold, 'metallic_forged');
  // Top wrought-iron shackle ring (y = 72..78)
  for (let i = 0; i < 20; i += 1) {
    const a = (i / 20) * Math.PI * 2;
    setV(g, CX + Math.cos(a) * 3.5, 75 + Math.sin(a) * 3.5, az + 1, pal.wroughtIron, 'metallic_forged');
    setV(g, CX + Math.cos(a) * 3.5, 75 + Math.sin(a) * 3.5, az + 2, pal.wroughtIron, 'metallic_forged');
  }
  // Curved anchor arms & flared triangular flukes sweeping outward at y = 24..44
  strand(
    g,
    [
      [CX - 14, 41, az + 1],
      [CX - 9, 28, az + 1],
      [CX, 24, az + 1],
      [CX + 9, 28, az + 1],
      [CX + 14, 41, az + 1],
    ],
    pal.verdigris,
    2.2,
    'metallic_forged'
  );
  // Fluke arrowheads at both tips
  for (const s of [-1, 1]) {
    fillBox(g, CX + s * 13 - 2, 38, az, CX + s * 13 + 2, 43, az + 3, pal.bronzeGold, 'metallic_forged');
    fillBox(g, CX + s * 14 - 1, 43, az, CX + s * 14 + 1, 46, az + 2, pal.verdigris, 'metallic_forged');
  }
  // Short iron mooring chain draping from anchor shackle down to east plinth lug
  if (!isLod1) {
    strand(
      g,
      [
        [CX + 3, 74, az + 1],
        [CX + 12, 52, CZ + 8],
        [CX + 15, 28, CZ + 11],
        [CX + 14, 15, CZ + 13],
      ],
      pal.wroughtIron,
      1.2,
      'metallic_forged'
    );
  }

  // 4. Rear (-Z) recessed bronze compass rose plaque on stele back
  fillBox(g, CX - 5, 48, CZ - 9, CX + 5, 58, CZ - 7, pal.bronzeDark, 'metallic_forged');
  fillBox(g, CX - 3, 50, CZ - 10, CX + 3, 56, CZ - 9, pal.bronzeGold, 'metallic_forged');

  // 5. Crown Wrought-Iron & Bronze Harbor Storm-Lantern Beacon (y = 91..114)
  fillBox(g, CX - 6, 91, CZ - 6, CX + 6, 93, CZ + 6, pal.wroughtIron, 'metallic_forged');
  // Four corner iron lantern stanchions
  for (const sx of [-5, 5]) {
    for (const sz of [-5, 5]) {
      fillBox(g, CX + sx, 93, CZ + sz, CX + sx, 105, CZ + sz, pal.wroughtIron, 'metallic_forged');
    }
  }
  // Glowing warm amber beacon lantern core
  fillBox(g, CX - 3, 94, CZ - 3, CX + 3, 104, CZ + 3, pal.beaconAmber, 'emissive_rune');
  fillBox(g, CX - 2, 96, CZ - 2, CX + 2, 102, CZ + 2, pal.beaconCore, 'emissive_rune');
  // Stepped verdigris storm-lantern hood & bronze finial
  fillBox(g, CX - 7, 105, CZ - 7, CX + 7, 107, CZ + 7, pal.verdigris, 'metallic_forged');
  fillBox(g, CX - 5, 108, CZ - 5, CX + 5, 109, CZ + 5, pal.bronzeDark, 'metallic_forged');
  fillBox(g, CX - 3, 110, CZ - 3, CX + 3, 111, CZ + 3, pal.verdigris, 'metallic_forged');
  fillBox(g, CX - 1, 112, CZ - 1, CX + 1, 114, CZ + 1, pal.bronzeGold, 'metallic_forged');

  ctx?.inspectGrid?.(g, 'root');

  return finish(
    id,
    g,
    { ...ctx, lodLevel },
    {
      roughness: 0.78,
      metalness: 0.30,
      groundOffsetY: 0,
      spec,
      propMeta,
      furnishingMeta,
      atomicSpec,
      kineticParts,
    }
  );
}

export const buildVisual = build;
export default build;
