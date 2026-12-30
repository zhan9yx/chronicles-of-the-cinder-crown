import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_rough_wooden_rake';
export const VOXEL_SIZE = 0.008;

const GRID_W = 60;
const GRID_H = 188;
const GRID_D = 16;
const ALLOWED_MATS = Object.freeze(['timber', 'endgrain']);

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function timberColor(x, y, z, dark) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const g = Math.sin(y * 0.35 + x * 0.7) * 10;
  const d = dark ? -18 : 4;
  return rgb(146 + g + d + n, 108 + g * 0.75 + d * 0.7 + n, 66 + g * 0.5 + d * 0.5 + n);
}

function endgrainColor(x, y, z, tip) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const r = tip ? 12 : 0;
  return rgb(172 + r + n, 134 + r * 0.8 + n, 88 + r * 0.6 + n);
}

function drawLine3D(g, x0, y0, z0, x1, y1, z1, r, colorFn, mat) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz++) {
          if (dx * dx + dy * dy + dz * dz <= r * r + 0.35) {
            const x = Math.round(cx + dx);
            const y = Math.round(cy + dy);
            const z = Math.round(cz + dz);
            if (x >= 0 && x < GRID_W && y >= 0 && y < GRID_H && z >= 0 && z < GRID_D) {
              g.set(x, y, z, colorFn(x, y, z, t), mat);
            }
          }
        }
      }
    }
  }
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['hand_r', 'hand_l', 'surface']),
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'tool_gather']),
  }),
});

export const weaponMeta = Object.freeze({
  standardId: 'weapon.tool',
  weaponClass: 'tool_gather',
  attackClass: 'tool_gather',
  gripMode: 'two_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.036,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.32, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  secondaryGripSocket: Object.freeze({
    parentBoneId: 'grip.L',
    position: Object.freeze([0, 0.78, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  toolActionPoint: Object.freeze([0, 1.48, 0.056]),
  tipPoint: Object.freeze([0, 1.496, 0.08]),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const id = isObj ? ITEM_ID : (idOrOpts || ITEM_ID);
  const ctx = isObj ? idOrOpts : (maybeOpts || {});
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const cx = 30;
  const cz = 5;

  // Rounded endgrain butt at y=0
  for (let x = cx - 2; x <= cx + 2; x++) {
    for (let z = cz - 2; z <= cz + 2; z++) {
      if ((x - cx) ** 2 + (z - cz) ** 2 <= 4.5) {
        g.set(x, 0, z, endgrainColor(x, 0, z, false), 'endgrain');
      }
    }
  }

  // Long straight timber shaft y=1..155 (slightly tapering toward fork)
  for (let y = 1; y <= 155; y++) {
    const r = y < 12 ? 2.15 : (y > 130 ? 2.0 : 2.25);
    const dark = (y % 18) === 0;
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
        if ((x - cx) ** 2 + (z - cz) ** 2 <= r * r + 0.25) {
          g.set(x, y, z, timberColor(x, y, z, dark), 'timber');
        }
      }
    }
  }

  // Y-split fork braces from shaft (y=146..179) out to crossbar
  drawLine3D(g, cx, 148, cz, cx, 179, cz, 1.8, (x, y, z) => timberColor(x, y, z, false), 'timber');
  drawLine3D(g, cx - 1, 150, cz, cx - 16, 178, cz, 1.35, (x, y, z) => timberColor(x, y, z, y > 170), 'timber');
  drawLine3D(g, cx + 1, 150, cz, cx + 16, 178, cz, 1.35, (x, y, z) => timberColor(x, y, z, y > 170), 'timber');

  // Wide mortised wooden crossbar x=2..57 (~0.45m wide), y=177..182, z=3..7
  for (let x = 2; x <= 57; x++) {
    for (let y = 177; y <= 182; y++) {
      for (let z = cz - 2; z <= cz + 2; z++) {
        // Chamfer top/bottom rear corners
        if ((y === 177 || y === 182) && (z === cz - 2 || z === cz + 2)) continue;
        const isEnd = x <= 3 || x >= 56;
        g.set(
          x, y, z,
          isEnd ? endgrainColor(x, y, z, false) : timberColor(x, y, z, y === 182 || y === 177),
          isEnd ? 'endgrain' : 'timber'
        );
      }
    }
  }

  // Center tenon peg protruding at top of crossbar
  for (let y = 183; y <= 186; y++) {
    for (let x = cx - 1; x <= cx + 1; x++) {
      for (let z = cz - 1; z <= cz + 1; z++) {
        g.set(x, y, z, endgrainColor(x, y, z, y === 186), 'endgrain');
      }
    }
  }

  // 9 distinct tapered wooden tines protruding forward (+Z) from crossbar
  const tinePositions = [];
  for (let i = 0; i < 9; i++) {
    tinePositions.push(Math.round(5 + i * 6.25));
  }
  for (const tx of tinePositions) {
    // Back mortise peg on rear of crossbar (-Z)
    for (let z = cz - 3; z <= cz - 2; z++) {
      g.set(tx, 179, z, endgrainColor(tx, 179, z, true), 'endgrain');
      g.set(tx, 180, z, endgrainColor(tx, 180, z, true), 'endgrain');
    }
    // Forward tapered tine z=7..15 curving slightly upward toward top
    for (let z = cz + 2; z <= 15; z++) {
      const t = (z - (cz + 2)) / (15 - (cz + 2));
      const ty = Math.round(179 + t * 2);
      const isTip = z >= 13;
      const isBase = z <= cz + 4;
      g.set(tx, ty, z, isTip ? endgrainColor(tx, ty, z, true) : timberColor(tx, ty, z, false), isTip ? 'endgrain' : 'timber');
      if (isBase) {
        g.set(tx, ty + 1, z, timberColor(tx, ty + 1, z, true), 'timber');
        g.set(tx + 1, ty, z, timberColor(tx + 1, ty, z, false), 'timber');
      } else if (z <= 12) {
        g.set(tx, ty + 1, z, timberColor(tx, ty + 1, z, true), 'timber');
      }
    }
  }

  g.pruneFloatingVoxels();
  const targetGrid = isLod1 ? g.downsample(2) : g;

  return finish(id, targetGrid, ctx, {
    atomicSpec,
    weaponMeta,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_weapons_common_everyday_tools',
  name: '粗木齿晒谷长耙',
  nameEn: 'Rough Wooden Hay Rake',
  category: 'weapon_tool',
  subKind: 'tool_gather',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  standardId: 'weapon.tool',
  weaponClass: 'tool_gather',
  attackClass: 'tool_gather',
  gripMode: 'two_hand',
  delivery: 'physical',
  weaponMeta,
  gripSocket: weaponMeta.gripSocket,
  secondaryGripSocket: weaponMeta.secondaryGripSocket,
  toolActionPoint: weaponMeta.toolActionPoint,
  tipPoint: weaponMeta.tipPoint,
  materialKeys: ALLOWED_MATS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'tool_gather']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
