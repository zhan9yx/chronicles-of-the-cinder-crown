/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p6b_c8_str_sundial_shadow_altar.js
 * Pack: pack_c8_living_town_streets_and_squares
 * Standalone hard-surface micro-voxel prop:
 * `c8_str_sundial_shadow_altar` (日晷投影仪祭坛 / Sundial Shadow Altar).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: stepped octagonal granite & bluestone terrace, turned waisted pedestal, and carved pale-ashlar dial table
 *  - brass: gilt-bronze inscription plaque, corner finials, concentric hour rings, cardinal markers, and inclined gnomon fin
 *  - forged_metal: wrought-iron gnomon collar and armillary meridian ring
 *  - fabric: cinnabar-red and jade-green inlaid cardinal compass indices
 *  - emissive_glow: solar zenith alignment orb atop the meridian gnomon
 */

import { grid, paint, lathe, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_sundial_shadow_altar';

const VS = 0.010; // 1.0cm micro-voxel -> ~0.90m x 1.01m x 0.90m octagonal sundial altar
const GRID_W = 100;
const GRID_H = 108;
const GRID_D = 100;
const CX = 50;
const CZ = 50;

export const spec = Object.freeze({
  id: entryId,
  name: '日晷投影仪祭坛',
  nameEn: 'Sundial Shadow Altar',
  category: 'prop',
  subCategory: 'town_square_monument_prop',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'brass',
    'forged_metal',
    'fabric',
    'emissive_glow',
  ]),
  tags: Object.freeze(['town_square', 'sundial', 'altar', 'astronomy', 'clockwork']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'town_square_monument_prop',
  functionalSlotType: 'plaza_sundial_altar',
  socketRole: 'read_solar_time',
  actionId: 'inspect_sundial_shadow',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_sundial_front',
      role: 'read_solar_time',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.62, z: 0.36 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_sundial_shadow',
      kind: 'clue',
      socket: 'sock_sundial_front',
      at: Object.freeze([0, 0.62, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'solar_zenith_orb',
      kind: 'light',
      socket: 'sock_sundial_front',
      at: Object.freeze([0, 0.98, -0.20]),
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
  const darkGranite = paint('ashlar', 0x52575e);
  const bluestone = paint('ashlar', 0x767f87);
  const paleAshlar = paint('ashlar', 0xc9c2b2);
  const warmSandstone = paint('ashlar', 0xd6c6a5);
  const giltBronze = paint('metal', 0xd1a13d);
  const agedCopper = paint('metal', 0x628c7a);
  const wroughtIron = paint('metal', 0x3a3f47);
  const cinnabarInlay = paint('silk', 0xa8362c);
  const jadeInlay = paint('silk', 0x3b8c6b);

  // =========================================================================
  // 1. STEPPED OCTAGONAL GRANITE & BLUESTONE DAIS WITH CORNER FINIALS (y = 0..16)
  // =========================================================================
  for (let i = -45; i <= 45; i += 1) {
    for (let j = -45; j <= 45; j += 1) {
      const oct = Math.max(Math.abs(i), Math.abs(j), Math.round((Math.abs(i) + Math.abs(j)) * 0.71));
      if (oct <= 44) g.box(CX + i, 0, CZ + j, CX + i, 5, CZ + j, darkGranite, 'ashlar');
      if (oct <= 37) g.box(CX + i, 6, CZ + j, CX + i, 10, CZ + j, bluestone, 'ashlar');
      if (oct <= 30) g.box(CX + i, 11, CZ + j, CX + i, 15, CZ + j, paleAshlar, 'ashlar');
    }
  }
  for (let i = 0; i < 2; i += 1) {
    const x = CX - 10 + i, y = 6 + i, z = CZ + 36 + i, w = 20 - 2 * i, h = 4 - 2 * i;
    strand(g, [[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], [x, y, z]], giltBronze, 0, 'brass');
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      lathe(g, CX + sx * 25, CZ + sz * 25, [[10, 3.0], [16, 2.2], [20, 3.2], [23, 1.2]], giltBronze, 'brass');
    }
  }

  // =========================================================================
  // 2. TURNED WAISTED PEDESTAL COLUMN & BRONZE/COPPER COLLARS (y = 16..50)
  // =========================================================================
  lathe(
    g,
    CX,
    CZ,
    [
      [16, 19],
      [20, 15],
      [25, 10],
      [35, 9],
      [43, 12],
      [47, 18],
      [50, 25],
    ],
    paleAshlar,
    'ashlar',
  );
  lathe(g, CX, CZ, [[24, 11.5], [26, 11.5]], giltBronze, 'brass');
  lathe(g, CX, CZ, [[42, 13.5], [44, 13.5]], agedCopper, 'brass');

  // =========================================================================
  // 3. OCTAGONAL SUNDIAL TABLE WITH 12-HOUR RADIAL BRONZE DIAL (y = 51..60)
  // =========================================================================
  for (let i = -35; i <= 35; i += 1) {
    for (let j = -35; j <= 35; j += 1) {
      const oct = Math.max(Math.abs(i), Math.abs(j), Math.round((Math.abs(i) + Math.abs(j)) * 0.71));
      if (oct > 34) continue;
      g.box(CX + i, 51, CZ + j, CX + i, 57, CZ + j, oct >= 31 ? bluestone : warmSandstone, 'ashlar');
      const d = Math.hypot(i, j);
      if (oct <= 31) {
        const ring = (d >= 25 && d <= 27) || (d >= 14 && d <= 15.5);
        g.set(
          CX + i,
          58,
          CZ + j,
          ring ? giltBronze(CX + i, 58, CZ + j) : paleAshlar(CX + i, 58, CZ + j),
          ring ? 'brass' : 'ashlar',
        );
      } else {
        g.box(CX + i, 58, CZ + j, CX + i, 59, CZ + j, agedCopper, 'brass');
      }
    }
  }

  for (let h = 0; h < 12; h += 1) {
    const ang = (h / 12) * Math.PI * 2;
    const isCard = h % 3 === 0;
    strand(
      g,
      [
        [CX + Math.cos(ang) * 8, 59, CZ + Math.sin(ang) * 8],
        [CX + Math.cos(ang) * 26, 59, CZ + Math.sin(ang) * 26],
      ],
      isCard ? cinnabarInlay : giltBronze,
      0.6,
      isCard ? 'fabric' : 'brass',
    );
    g.ellipsoid(
      Math.round(CX + Math.cos(ang) * 28),
      59,
      Math.round(CZ + Math.sin(ang) * 28),
      1.5,
      1.1,
      1.5,
      isCard ? jadeInlay : giltBronze,
      isCard ? 'fabric' : 'brass',
    );
  }

  // =========================================================================
  // 4. INCLINED GILT-BRONZE GNOMON FIN, ARMILLARY MERIDIAN RING & SOLAR ORB
  // =========================================================================
  lathe(g, CX, CZ, [[59, 7.5], [62, 6.0], [65, 4.0]], wroughtIron, 'forged_metal');
  for (let s = 0; s <= 32; s += 1) {
    const gy = 63 + s;
    const gzNorth = CZ - Math.round(s * 0.62);
    const gzBack = Math.min(CZ + 8, gzNorth + Math.max(3, 14 - Math.floor(s * 0.35)));
    g.box(CX - 1, gy, gzNorth, CX + 1, gy, gzBack, s % 6 === 0 ? agedCopper : giltBronze, 'brass');
  }
  strand(g, [[CX, 59, CZ + 14], [CX, 74, CZ + 11], [CX, 86, CZ - 10]], giltBronze, 1.0, 'brass');
  for (let k = 0; k < 20; k += 1) {
    const a0 = (k / 20) * Math.PI * 2;
    const a1 = ((k + 1) / 20) * Math.PI * 2;
    strand(
      g,
      [
        [CX, 77 + Math.sin(a0) * 18, CZ + Math.cos(a0) * 18],
        [CX, 77 + Math.sin(a1) * 18, CZ + Math.cos(a1) * 18],
      ],
      wroughtIron,
      1.0,
      'forged_metal',
    );
  }
  g.ellipsoid(CX, 97, CZ - 20, 2.2, 2.2, 2.2, 0xffd166, 'emissive_glow');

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
