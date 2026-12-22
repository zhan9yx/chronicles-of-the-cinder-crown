/**
 * @file src/content/packs/cultures/concord_emerald_bough/standalone/w8_atomic_c3_eb_furn_moonstone_lotus_hanging_lamp.js
 * Wave S2W8D-AN02 standalone atomic furnishing (A-LIGHT-PORT):
 * `c3_eb_furn_moonstone_lotus_hanging_lamp` (月白莹石花瓣落地清辉灯).
 *
 * Graceful curving elven living-wood floor stand rooted on a mossy stone plinth,
 * twined with emerald tendrils and suspending a carved moonstone lotus-petal lantern
 * with a glowing emissive rune core.
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ITEM_ID = 'c3_eb_furn_moonstone_lotus_hanging_lamp';
export const entryId = ITEM_ID;

const CANONICAL_MATERIALS = Object.freeze(['timber', 'foliage', 'brass', 'glass', 'emissive_rune', 'stone']);

const BASE_VOXEL_SIZE = 0.02;
const DIM_X = 52;
const DIM_Y = 96;
const DIM_Z = 52;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'lamp_light_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.16, y: 0, z: 0.62 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.16, y: 1.32, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.16, y: 0, z: 0.76 }) }),
  }),
  Object.freeze({
    id: 'lamp_clue_socket',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 0, z: 0.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.16, y: 1.32, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 0, z: 0.74 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'moonstone_lamp_light',
      kind: 'light',
      socket: 'lamp_light_socket',
      at: Object.freeze([0.16, 1.32, 0]),
    }),
    Object.freeze({
      id: 'moonstone_lamp_clue',
      kind: 'clue',
      socket: 'lamp_clue_socket',
      at: Object.freeze([0.16, 1.32, 0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '月白莹石花瓣落地清辉灯',
  nameEn: 'Moonstone Lotus Hanging Lamp',
  category: 'furnishing',
  voxelSizeMeters: BASE_VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['furnishing', 'emerald_bough', 'lamp', 'light', 'clue', 'atomic']),
});

function boxClamped(g, x0, y0, z0, x1, y1, z1, color, mat) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: BASE_VOXEL_SIZE,
    materialKeys: CANONICAL_MATERIALS,
  });

  const P = {
    stoneDark: 0x5c6662,
    stonePale: 0x86948e,
    woodDark: 0x4b4238,
    woodSilver: 0x6f675b,
    woodHighlight: 0x8f8574,
    leafDeep: 0x2f6b47,
    leafBright: 0x4f9c68,
    brassDark: 0x9c7b38,
    brassBright: 0xd9b86c,
    moonGlass: 0xd8eef5,
    moonPale: 0xc0e0ec,
    runeCore: 0xb8f6ff,
    runeGlow: 0x7fdcf0,
  };

  const baseCx = 18;
  const baseCz = 26;

  // 1. Three-lobed mossy stone & braided root pedestal grounded at y = 0
  for (let z = 6; z <= 46; z += 1) {
    for (let x = 4; x <= 38; x += 1) {
      const dx = x - baseCx;
      const dz = z - baseCz;
      const d = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const lobe = 11 + 3.2 * Math.cos(ang * 3);
      if (d <= lobe) {
        boxClamped(g, x, 0, z, x, 2, z, d > lobe - 2 ? P.stoneDark : P.stonePale, 'stone');
        if (d <= lobe * 0.72) {
          boxClamped(g, x, 3, z, x, 4, z, d > lobe * 0.5 ? P.stoneDark : P.woodDark, d > lobe * 0.5 ? 'stone' : 'timber');
        }
      }
    }
  }
  // Twined root buttresses gripping the stone plinth
  for (let i = 0; i < 3; i += 1) {
    const a = (i * Math.PI * 2) / 3;
    for (let t = 0; t <= 10; t += 1) {
      const f = t / 10;
      const rx = baseCx + Math.cos(a) * (10 - f * 7);
      const rz = baseCz + Math.sin(a) * (10 - f * 7);
      const ry = 2 + Math.round(f * 10);
      boxClamped(g, rx - 1, ry, rz - 1, rx + 1, ry + 1, rz + 1, f > 0.5 ? P.woodSilver : P.woodDark, 'timber');
    }
  }

  // 2. Graceful S-curving living-wood floor stand rising to a shepherd's crook hook (y = 6..90)
  for (let y = 6; y <= 88; y += 1) {
    const t = (y - 6) / 82;
    const sx = baseCx - 3 * Math.sin(t * Math.PI * 1.15) + (t > 0.7 ? ((t - 0.7) / 0.3) * 16 : 0);
    const sz = baseCz + 1.5 * Math.sin(t * Math.PI * 2.0);
    const rad = t > 0.85 ? 1 : t < 0.25 ? 2 : 1.5;
    boxClamped(g, sx - rad, y, sz - rad, sx + rad, y, sz + rad, t > 0.55 ? P.woodHighlight : P.woodSilver, 'timber');
    // Brass binding collars at graceful intervals
    if (y === 24 || y === 48 || y === 70) {
      boxClamped(g, sx - rad - 1, y, sz - rad - 1, sx + rad + 1, y + 1, sz + rad + 1, P.brassBright, 'brass');
    }
    // Twining emerald leaf tendrils climbing the lower and mid stem
    if (y >= 12 && y <= 66 && y % 5 === 0) {
      const leafAng = y * 0.65;
      const lx = sx + Math.cos(leafAng) * (rad + 2.5);
      const lz = sz + Math.sin(leafAng) * (rad + 2.5);
      boxClamped(g, lx - 1, y, lz - 1, lx + 1, y + 1, lz + 1, y % 10 === 0 ? P.leafBright : P.leafDeep, 'foliage');
    }
  }
  // Curved finial tip & leaf crest at top of shepherd's crook
  const hookX = 34;
  const hookZ = 26;
  boxClamped(g, hookX - 2, 87, hookZ - 2, hookX + 2, 89, hookZ + 2, P.brassBright, 'brass');
  boxClamped(g, hookX, 90, hookZ - 1, hookX + 4, 91, hookZ + 1, P.leafBright, 'foliage');

  // 3. Hanging brass chain descending to the moonstone lotus-petal lantern
  for (let y = 76; y <= 86; y += 1) {
    const alt = y % 2 === 0;
    boxClamped(g, hookX, y, hookZ - (alt ? 1 : 0), hookX, y, hookZ + (alt ? 1 : 0), P.brassDark, 'brass');
  }

  // 4. Carved moonstone lotus-petal lantern (center x = 34, z = 26, y = 52..75)
  // Upper brass calyx crown
  boxClamped(g, hookX - 3, 73, hookZ - 3, hookX + 3, 75, hookZ + 3, P.brassBright, 'brass');
  boxClamped(g, hookX - 5, 71, hookZ - 5, hookX + 5, 72, hookZ + 5, P.brassDark, 'brass');

  // Glowing moonstone emissive rune core (even-aligned >= 4x8x4 for LOD0 & LOD1 visibility)
  boxClamped(g, hookX - 3, 58, hookZ - 3, hookX + 3, 68, hookZ + 3, P.runeCore, 'emissive_rune');
  boxClamped(g, hookX - 2, 60, hookZ - 2, hookX + 2, 66, hookZ + 2, P.runeGlow, 'emissive_rune');

  // Sculpted overlapping moonstone lotus petals ringing the lantern
  for (let p = 0; p < 6; p += 1) {
    const a = (p * Math.PI * 2) / 6;
    for (let y = 56; y <= 70; y += 1) {
      const ft = (y - 56) / 14;
      const spread = 4.2 + 2.8 * Math.sin(ft * Math.PI);
      const px = hookX + Math.cos(a) * spread;
      const pz = hookZ + Math.sin(a) * spread;
      boxClamped(g, px - 1, y, pz - 1, px + 1, y, pz + 1, ft > 0.6 ? P.moonGlass : P.moonPale, 'glass');
    }
  }

  // Lower brass teardrop finial & floating leaf charm
  boxClamped(g, hookX - 4, 54, hookZ - 4, hookX + 4, 55, hookZ + 4, P.brassBright, 'brass');
  boxClamped(g, hookX - 2, 51, hookZ - 2, hookX + 2, 53, hookZ + 2, P.brassDark, 'brass');
  boxClamped(g, hookX - 1, 48, hookZ - 1, hookX + 1, 50, hookZ + 1, P.brassBright, 'brass');

  return g;
}

export function build(idOrOpts = {}, maybeOpts) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const lodLevel = Math.max(0, Number(opts.lodLevel ?? opts.lod ?? 0) || 0);
  const g = buildGrid();
  opts.inspectGrid?.(g, 'root');
  const meshed = g.meshWithBakedAO({ lodStep: lodLevel >= 1 ? 2 : 1 });
  const stats = {
    ...meshed.stats,
    vertexCount: meshed.stats?.vertexCount ?? 0,
    solidVoxels: meshed.stats?.solidVoxels ?? g.countSolid(),
    voxelSizeMeters: meshed.stats?.voxelSizeMeters ?? (BASE_VOXEL_SIZE * (lodLevel >= 1 ? 2 : 1)),
    drawCalls: meshed.stats?.drawCalls ?? Math.max(1, meshed.buffers?.length ?? 1),
    distinctColorCount: meshed.stats?.distinctColorCount ?? 0,
  };
  return {
    ...meshed,
    id: ITEM_ID,
    entryId: ITEM_ID,
    stats,
    atomicSpec,
    interactionSockets,
    materialKeys: g.materialKeys,
  };
}

export function buildVisual(idOrOpts = {}, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  spec,
  atomicSpec,
  interactionSockets,
  build,
  buildVisual,
});
