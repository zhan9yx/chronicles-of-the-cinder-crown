/**
 * Wave-24C Prop: mc_urb_castiron_tree_grate_pit
 * Empty cast-iron tree grate & stone curb shell (NO baked tree foliage or trunk).
 * Bounds: 2.2 x 0.36 x 2.2 m at VS = 0.025 m.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'mc_urb_castiron_tree_grate_pit';
export const entryId = 'mc_urb_castiron_tree_grate_pit';
export const category = 'props_civic';
export const voxelSizeMeters = 0.025;

const MATS = Object.freeze(['stone', 'iron', 'brass']);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([]),
  sockets: Object.freeze([
    { id: 'tree_anchor_center', kind: 'flora_anchor', at: [0, 0.16, 0] },
  ]),
});

export function buildVisual(ctx = {}) {
  const options = typeof ctx === 'object' && ctx !== null ? ctx : {};
  const VS = 0.025; // 88 x 14 x 88 = 2.20 x 0.35 x 2.20 m
  const g = new VoxelCraftGrid(88, 14, 88, { voxelSizeMeters: VS, materialKeys: MATS });
  const curb = (x, y, z) => dressedBlockColor(x, y, z, { baseHex: 0xa49c8f, blockW: 11, blockH: 6, hueJitterDeg: 4, lumJitter: 0.05 });
  const curbTop = (x, y, z) => dressedBlockColor(x, y, z, { baseHex: 0xb7afa1, blockW: 11, blockH: 4, hueJitterDeg: 3, lumJitter: 0.04 });
  const mortar = paint('ashlar', 0x6f695e);
  const soil = paint('ashlar', 0x4b3828);
  const soilDark = paint('ashlar', 0x3b2b1e);
  const iron = paint('metal', 0x30363c);
  const ironRim = paint('metal', 0x454d54);
  const brass = paint('metal', 0xc89b44);

  const C = 43.5;

  // Solid base plinth & recessed empty soil bed (y = 0..4)
  g.box(0, 0, 0, 87, 1, 87, mortar, 'stone');
  g.box(0, 2, 0, 87, 11, 87, curb, 'stone');
  g.clearBox(9, 5, 9, 78, 13, 78);
  for (let z = 9; z <= 78; z += 1) {
    for (let x = 9; x <= 78; x += 1) {
      const h = ((x * 73856093) ^ (z * 19349663)) & 7;
      g.set(x, 2, z, soilDark(x, 2, z), 'stone');
      g.set(x, 3, z, h < 3 ? soilDark(x, 3, z) : soil(x, 3, z), 'stone');
      g.set(x, 4, z, h < 4 ? soil(x, 4, z) : soilDark(x, 4, z), 'stone');
    }
  }

  // Beveled/chamfered granite coping cap (y = 11..12)
  g.box(0, 12, 0, 87, 12, 87, curbTop, 'stone');
  g.clearBox(9, 12, 9, 78, 12, 78);
  // Chamfer outer & inner top edges for crisp dressed coping silhouette
  for (let i = 0; i <= 87; i += 1) {
    g.clear(i, 12, 0); g.clear(i, 12, 87);
    g.clear(0, 12, i); g.clear(87, 12, i);
  }
  for (let i = 8; i <= 79; i += 1) {
    g.clear(i, 12, 8); g.clear(i, 12, 79);
    g.clear(8, 12, i); g.clear(79, 12, i);
  }

  // Recessed ashlar masonry joints around all 4 curb faces and top coping
  for (const j of [11, 22, 33, 44, 55, 66, 77]) {
    // Vertical joints on exterior walls (y = 2..11)
    for (let y = 2; y <= 11; y += 1) {
      g.set(j, y, 0, mortar(j, y, 0), 'stone');
      g.set(j, y, 87, mortar(j, y, 87), 'stone');
      g.set(0, y, j, mortar(0, y, j), 'stone');
      g.set(87, y, j, mortar(87, y, j), 'stone');
    }
    // Top coping stone seams
    for (let d = 1; d <= 7; d += 1) {
      g.set(j, 12, d, mortar(j, 12, d), 'stone');
      g.set(j, 12, 87 - d, mortar(j, 12, 87 - d), 'stone');
      g.set(d, 12, j, mortar(d, 12, j), 'stone');
      g.set(87 - d, 12, j, mortar(87 - d, 12, j), 'stone');
    }
  }
  // Subtle mid-course horizontal reveal groove
  for (let i = 0; i <= 87; i += 1) {
    g.set(i, 6, 0, mortar(i, 6, 0), 'stone');
    g.set(i, 6, 87, mortar(i, 6, 87), 'stone');
    g.set(0, 6, i, mortar(0, 6, i), 'stone');
    g.set(87, 6, i, mortar(87, 6, i), 'stone');
  }

  // Crisp civic radial + concentric-ring cast-iron grate (y = 6..8, empty center tree collar)
  const INNER_R = 13.5; // open circular collar for live tree placement
  const MID_R1 = 21.0;
  const MID_R2 = 29.0;
  const OUTER_R = 37.0;
  for (let z = 9; z <= 78; z += 1) {
    for (let x = 9; x <= 78; x += 1) {
      const dx = x - C;
      const dz = z - C;
      const r = Math.hypot(dx, dz);
      // Solid outer square seating flange tucked inside curb
      const onOuterFrame = x <= 11 || x >= 76 || z <= 11 || z >= 76;
      const onInnerCollar = r >= INNER_R && r <= INNER_R + 2.4;
      const onRing1 = r >= MID_R1 - 1.1 && r <= MID_R1 + 1.1;
      const onRing2 = r >= MID_R2 - 1.1 && r <= MID_R2 + 1.1;
      const onRing3 = r >= OUTER_R - 1.2 && r <= OUTER_R + 1.2;

      let onSpoke = false;
      if (r >= INNER_R) {
        const ang = Math.atan2(dz, dx);
        // 8 primary radial spokes all the way out
        for (let k = 0; k < 8; k += 1) {
          const target = (k * Math.PI) / 4;
          const diff = Math.abs(Math.atan2(Math.sin(ang - target), Math.cos(ang - target)));
          if (diff * r <= 1.25) { onSpoke = true; break; }
        }
        // 8 secondary ribs outside first ring for civic starburst detail
        if (!onSpoke && r >= MID_R1) {
          for (let k = 0; k < 8; k += 1) {
            const target = ((k + 0.5) * Math.PI) / 4;
            const diff = Math.abs(Math.atan2(Math.sin(ang - target), Math.cos(ang - target)));
            if (diff * r <= 1.05) { onSpoke = true; break; }
          }
        }
      }

      if (onOuterFrame || onInnerCollar || onRing1 || onRing2 || onRing3 || onSpoke) {
        g.set(x, 6, z, iron(x, 6, z), 'iron');
        g.set(x, 7, z, onInnerCollar || onOuterFrame ? ironRim(x, 7, z) : iron(x, 7, z), 'iron');
      }
    }
  }

  // Raised brass corner bolts anchored solidly onto the iron outer flange
  for (const [bx, bz] of [[10, 10], [77, 10], [10, 77], [77, 77]]) {
    g.box(bx - 1, 8, bz - 1, bx + 1, 9, bz + 1, brass, 'brass');
  }

  const handle = buildCraftAssetHandle(entryId, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const build = buildVisual;
export default buildVisual;
