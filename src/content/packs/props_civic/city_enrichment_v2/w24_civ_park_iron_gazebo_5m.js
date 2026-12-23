/**
 * Wave-24C Prop: mc_civ_park_iron_gazebo_5m
 * Wrought-iron domed park gazebo with stone plinth, seat sockets, and lantern hook.
 * Bounds: 5.0 x 4.4 x 5.0 m at VS = 0.03125 m.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'mc_civ_park_iron_gazebo_5m';
export const entryId = 'mc_civ_park_iron_gazebo_5m';
export const category = 'props_civic';
export const voxelSizeMeters = 0.03125;

const MATS = Object.freeze(['stone', 'iron', 'brass', 'copper', 'timber']);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    { id: 'gazebo_entry_s', kind: 'walkway', at: [0, 0, 2.4], normal: [0, 0, 1], widthM: 1.8, heightM: 2.6 },
  ]),
  sockets: Object.freeze([
    { id: 'seat_nw', kind: 'seat', at: [-1.4, 0.55, -1.2] },
    { id: 'seat_ne', kind: 'seat', at: [1.4, 0.55, -1.2] },
    { id: 'lantern_hook_center', kind: 'light', at: [0, 3.15, 0] },
  ]),
});

export function buildVisual(ctx = {}) {
  const options = typeof ctx === 'object' && ctx !== null ? ctx : {};
  const VS = 0.0625; // 80 x 70 x 80 = 5.0 x 4.375 x 5.0 m
  const W = 80;
  const H = 70;
  const D = 80;
  const cx = 40;
  const cz = 40;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS, materialKeys: MATS });

  const plinth = (x, y, z) => dressedBlockColor(Math.floor(x / 8) * 8, y, Math.floor(z / 8) * 8, { baseHex: 0xb9b0a1, blockW: 8, blockH: 4, hueJitterDeg: 6, lumJitter: 0.06 });
  const iron = paint('metal', 0x3b4248);
  const copper = paint('metal', 0x4d8276);
  const brass = paint('metal', 0xc29842);
  const wood = paint('timber', 0x6e4a2d);

  // Raised circular stone deck
  for (let y = 0; y <= 3; y += 1) {
    for (let x = 0; x < W; x += 1) {
      for (let z = 0; z < D; z += 1) {
        if (Math.hypot(x - cx, z - cz) <= 38) g.set(x, y, z, plinth(x, y, z), 'stone');
      }
    }
  }

  // 8 iron columns around perimeter + balustrade railing (leaving south entry clear)
  const colR = 34;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const px = Math.round(cx + Math.sin(a) * colR);
    const pz = Math.round(cz + Math.cos(a) * colR);
    g.box(px - 1, 4, pz - 1, px + 1, 42, pz + 1, iron, 'iron');
    g.box(px - 2, 40, pz - 2, px + 2, 43, pz + 2, brass, 'brass');
  }
  // Continuous curved wrought-iron balustrade (1-degree stepping with bridged top handrail & mid-rail, zero floating dots)
  const isDoorway = (a) => Math.cos(a) > 0.85;
  for (let deg = 0; deg < 360; deg += 1) {
    const a = (deg * Math.PI) / 180;
    if (isDoorway(a)) continue;
    const rx = Math.round(cx + Math.sin(a) * colR);
    const rz = Math.round(cz + Math.cos(a) * colR);
    // Thick continuous top handrail (y=15..16) and lower mid-rail (y=6..7) bridged horizontally
    g.box(rx, 15, rz, rx, 16, rz, iron, 'iron');
    g.set(rx, 6, rz, iron(rx, 6, rz), 'iron');
    g.set(rx, 11, rz, iron(rx, 11, rz), 'iron');
    // Bridge diagonal step to previous angle sample so railing is 26-connected everywhere
    const prevA = ((deg - 1) * Math.PI) / 180;
    if (!isDoorway(prevA)) {
      const prx = Math.round(cx + Math.sin(prevA) * colR);
      const prz = Math.round(cz + Math.cos(prevA) * colR);
      if (Math.abs(rx - prx) + Math.abs(rz - prz) >= 2) {
        g.box(prx, 15, rz, prx, 16, rz, iron, 'iron');
        g.set(prx, 6, rz, iron(prx, 6, rz), 'iron');
        g.set(prx, 11, rz, iron(prx, 11, rz), 'iron');
      }
    }
    // Vertical balusters cleanly anchored to stone plinth (y=4) up to handrail (y=15)
    if (deg % 8 === 0) {
      g.box(rx, 4, rz, rx, 15, rz, iron, 'iron');
    }
  }
  // Connect ends of the railing cleanly into the flanking south entry columns
  for (const sign of [-1, 1]) {
    const a = sign * (Math.PI / 8);
    const px = Math.round(cx + Math.sin(a) * colR);
    const pz = Math.round(cz + Math.cos(a) * colR);
    g.box(px - 1, 14, pz - 1, px + 1, 16, pz + 1, brass, 'brass');
  }

  // Built-in curved wooden bench pads on north side
  for (let deg = 135; deg <= 225; deg += 4) {
    const a = (deg * Math.PI) / 180;
    const bx = Math.round(cx + Math.sin(a) * 28);
    const bz = Math.round(cz + Math.cos(a) * 28);
    g.box(bx - 2, 9, bz - 2, bx + 2, 10, bz + 2, wood, 'timber');
    if (deg % 30 === 0) g.box(bx, 4, bz, bx, 9, bz, iron, 'iron');
  }

  // Verdigris copper dome roof with 8 clean radial brass standing-seam ribs & eave/crown collars (no dithering)
  for (let y = 42; y <= 61; y += 1) {
    const t = (y - 42) / 19;
    const r = Math.max(2, Math.round(37 * Math.cos(t * Math.PI * 0.48)));
    const isEaveRing = y === 42 || y === 43;
    const isCrownRing = y === 60 || y === 61;
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r && d >= r - 2.3) {
          const ang = Math.atan2(dx, dz);
          const sector = (((ang - Math.PI / 8) / (Math.PI / 4)) % 1 + 1) % 1;
          const isRib = sector < 0.09 || sector > 0.91;
          const useBrass = isEaveRing || isCrownRing || isRib;
          if (useBrass) {
            g.set(cx + dx, y, cz + dz, brass(cx + dx, y, cz + dz), 'brass');
          } else {
            g.set(cx + dx, y, cz + dz, copper(cx + dx, y, cz + dz), 'copper');
          }
        }
      }
    }
  }
  // Sculpted multi-tiered turned brass urn finial (stepped collar, bulbous orb, tapered spire)
  g.box(cx - 3, 62, cz - 3, cx + 3, 62, cz + 3, brass, 'brass');
  g.box(cx - 2, 63, cz - 2, cx + 2, 63, cz + 2, brass, 'brass');
  g.box(cx - 1, 64, cz - 1, cx + 1, 64, cz + 1, iron, 'iron');
  g.box(cx - 2, 65, cz - 2, cx + 2, 66, cz + 2, brass, 'brass');
  g.box(cx - 1, 67, cz - 1, cx + 1, 68, cz + 1, brass, 'brass');
  g.set(cx, 69, cz, brass(cx, 69, cz), 'brass');
  g.box(cx - 1, 46, cz - 1, cx + 1, 52, cz + 1, brass, 'brass'); // central lantern hook rod

  const handle = buildCraftAssetHandle(entryId, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const build = buildVisual;
export default buildVisual;
