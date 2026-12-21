/**
 * @file item_wooden_bucket.js
 * Portable Hard-Goods Prop (PI5-W1): 铁箍橡木水桶 (pi_item_wooden_bucket)
 *
 * Micro-voxel dry closed-shell container asset built via VoxelCraftGrid +
 * VoxelV3SurfaceCraft.paint() quantized oak cooperage, concentric endgrain, and
 * forged-iron hoop weathering. Strictly dry (initialMass: 0, zero water voxels),
 * closed bottom/wall shell, grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_wooden_bucket';
export const VOXEL_SIZE_M = 0.01;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['wooden_bucket', 'bucket', 'water_container', 'portable_container']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.23, 0.24, 0.20]) }),
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.23, 0.24, 0.20]) }),
      Object.freeze({ kind: 'cargo', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.23, 0.24, 0.20]) }),
    ]),
  }),
});
export const atomicSpec = ATOMIC_SPEC;

// Pure-data dry closed-shell fluid container sidecar (Blueprint 402B / Skill 21 s5.2)
export const FLUID_CONTAINERS = Object.freeze([
  Object.freeze({
    id: 'wooden_bucket_cavity',
    part: 'root',
    closedShell: true,
    initialMass: 0,
    capacityL: 2.3,
    spillRimY: 0.17,
    interiorSeed: Object.freeze([0, 0.06, 0]),
    rim: Object.freeze({
      y: 0.17,
      radiusM: 0.0795,
      normal: Object.freeze([0, 1, 0]),
    }),
    allowedKinds: Object.freeze(['water', 'brine', 'oil']),
    ports: Object.freeze([
      Object.freeze({
        id: 'bucket_open_top',
        kind: 'rim',
        localPos: Object.freeze({ x: 0, y: 0.18, z: 0 }),
        position: Object.freeze([0, 0.18, 0]),
        normal: Object.freeze([0, 1, 0]),
        radiusM: 0.0795,
        areaM2: 0.0199,
      }),
      Object.freeze({
        id: 'bucket_pour_lip',
        kind: 'spout',
        localPos: Object.freeze({ x: 0, y: 0.17, z: 0.095 }),
        position: Object.freeze([0, 0.17, 0.095]),
        normal: Object.freeze([0, 0.35, 0.94]),
        radiusM: 0.032,
        areaM2: 0.0032,
      }),
    ]),
  }),
]);
export const fluidContainers = FLUID_CONTAINERS;

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(24, 24, 24, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['timber', 'endgrain', 'iron', 'forged_metal'],
  });

  // Quantized VoxelV3SurfaceCraft.paint() brushes (zero per-voxel random noise, zero flat slabs)
  const oakStaveLight = paint('timber', 0x94633c);
  const oakStaveMid = paint('timber', 0x7d502e);
  const oakStaveSeam = paint('timber', 0x57361e);
  const oakRimEndgrain = paint('endgrain', 0x91613b);
  const oakBottomBoard = paint('endgrain', 0x855734);
  const oakBottomSeam = paint('endgrain', 0x613e23);
  const ironHoopUpper = paint('metal', 0x3b424c);
  const ironHoopLower = paint('metal', 0x454144);
  const ironRivet = paint('metal', 0x5d6673);
  const forgedLug = paint('metal', 0x353c45);
  const forgedBail = paint('metal', 0x414954);
  const bailWoodGrip = paint('timber', 0x6e4627);

  const cx = 11.5;
  const cz = 11.5;

  // Tapered oak stave bucket wall (y = 0..17) + watertight dry wooden bottom (y = 0..2)
  // Bottom sits flush at y = 0 with a subtle stepped cooperage chime ring and solid watertight base at y = 1..2.
  for (let y = 0; y <= 17; y += 1) {
    const t = y / 17;
    const rOut = 7.4 + t * 2.4;
    const rIn = rOut - 1.85;
    const isLowerHoop = y >= 3 && y <= 4;
    const isUpperHoop = y >= 13 && y <= 14;
    const isHoop = isLowerHoop || isUpperHoop;

    for (let z = 0; z < 24; z += 1) {
      for (let x = 0; x < 24; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);

        if (y === 0 && d <= rOut && d >= rOut - 2.1) {
          // Grounded chime skirt ring resting flush at y = 0
          const ang = Math.atan2(dz, dx);
          const stave = Math.floor((ang + Math.PI) / (Math.PI / 6));
          const col = oakStaveSeam(y * 2 + stave * 5, x + stave * 3, z);
          grid.set(x, y, z, col, 'endgrain');
        } else if (y >= 1 && y <= 2 && d <= rOut - 0.45) {
          // Solid watertight 2-voxel dry wooden bottom planks with concentric endgrain rings
          const isBoardSeam = x % 4 === 0;
          const brush = isBoardSeam ? oakBottomSeam : oakBottomBoard;
          grid.set(x, y, z, brush(Math.round(dx * 1.4), y, Math.round(dz * 1.4)), 'endgrain');
        } else if (d <= rOut && d >= rIn) {
          const ang = Math.atan2(dz, dx);
          const normAng = ang + Math.PI;
          const staveSpan = Math.PI / 6;
          const stave = Math.floor(normAng / staveSpan);
          const staveLocal = normAng % staveSpan;

          if (isHoop && d >= rOut - 0.95) {
            // Forged iron hoop band with peened rivets at cardinal overlap joints & subtle lower-hoop weathering
            const isRivetPos =
              (y === 4 || y === 14) &&
              ((Math.abs(dx) < 0.8 && Math.abs(dz) > rOut - 1.3) ||
                (Math.abs(dz) < 0.8 && Math.abs(dx) > rOut - 1.3));
            const hoopBrush = isRivetPos ? ironRivet : isLowerHoop ? ironHoopLower : ironHoopUpper;
            grid.set(x, y, z, hoopBrush(x + stave, y * 2, z), 'iron');
          } else if (y === 17) {
            // Cut stave top rim showing authentic concentric endgrain
            const col = oakRimEndgrain(Math.round(dx * 1.5), y, Math.round(dz * 1.5));
            grid.set(x, y, z, col, 'endgrain');
          } else {
            const seam = Math.abs(staveLocal - staveSpan * 0.5) > Math.PI / 14;
            const staveBrush = seam ? oakStaveSeam : (stave & 1) ? oakStaveLight : oakStaveMid;
            // Orient timber grain vertically along stave axis (y) with stave-stepped offset
            grid.set(x, y, z, staveBrush(y * 3 + stave * 7, x + stave * 4, z + stave * 2), 'timber');
          }
        }
      }
    }
  }

  // Forged iron bail ear lugs with raised rivet heads (y = 16..18, zero flat-color boxes)
  for (const side of [-1, 1]) {
    const lx = Math.round(cx + side * 10);
    grid.box(lx - 1, 16, 11, lx + 1, 18, 12, forgedLug, 'forged_metal');
    grid.set(lx, 17, 11, ironRivet(lx, 17, 11), 'iron');
    grid.set(lx, 17, 12, ironRivet(lx, 17, 12), 'iron');
  }

  // Arching forged-iron bail handle (y = 18..23) with turned oak center grip sleeve
  for (let i = 0; i <= 32; i += 1) {
    const a = (i / 32) * Math.PI;
    const hx = Math.round(cx + Math.cos(a) * 10.2);
    const hy = Math.round(18 + Math.sin(a) * 5.2);
    const isGrip = i >= 12 && i <= 20;
    if (isGrip) {
      grid.set(hx, hy, 11, bailWoodGrip(hx * 2, hy, 11), 'timber');
      grid.set(hx, hy, 12, bailWoodGrip(hx * 2, hy, 12), 'timber');
    } else {
      grid.set(hx, hy, 11, forgedBail(hx, hy, 11), 'forged_metal');
      grid.set(hx, hy, 12, forgedBail(hx + 2, hy, 12), 'forged_metal');
    }
  }

  ctx.inspectGrid?.(grid, 'root');
  const handle = buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.92,
    heightGroundShade: 0.12,
  });
  handle.craftTier = MASTER;
  handle.atomicSpec = ATOMIC_SPEC;
  handle.fluidContainers = FLUID_CONTAINERS;
  return handle;
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  name: '铁箍橡木水桶',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  fluidContainers: FLUID_CONTAINERS,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
