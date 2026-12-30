import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_curved_hand_sickle';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 44;
const GRID_H = 68;
const GRID_D = 12;
const ALLOWED_MATS = Object.freeze(['iron', 'timber']);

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

function ironColor(x, y, z, edge, spine) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  if (edge) return rgb(186 + n, 192 + n, 200 + n);
  if (spine) return rgb(72 + n, 76 + n, 84 + n);
  return rgb(118 + n, 124 + n, 134 + n);
}

function timberColor(x, y, z, ring) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const g = Math.sin(y * 0.55 + x * 0.9) * 10;
  const d = ring ? -14 : 6;
  return rgb(124 + g + d + n, 82 + g * 0.7 + d * 0.6 + n, 48 + g * 0.4 + d * 0.3 + n);
}

function drawDisk(g, cx, y, cz, rx, rz, colorFn, mat) {
  for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
      if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) continue;
      if (((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 <= 1.04) {
        g.set(x, y, z, colorFn(x, y, z), mat);
      }
    }
  }
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['hand_r', 'surface']),
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'tool_gather']),
  }),
});

export const weaponMeta = Object.freeze({
  standardId: 'weapon.tool',
  weaponClass: 'tool_gather',
  attackClass: 'tool_gather',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.032,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([-0.0875, 0.0875, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  toolActionPoint: Object.freeze([0.075, 0.3125, 0]),
  tipPoint: Object.freeze([0.15, 0.275, 0]),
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
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);

  const gripX = 8;
  const cz = 6;

  // Iron butt cap y=0..1
  drawDisk(g, gripX, 0, cz, 2.2, 2.0, (x, y, z) => ironColor(x, y, z, false, true), 'iron');
  drawDisk(g, gripX, 1, cz, 2.6, 2.3, (x, y, z) => ironColor(x, y, z, false, false), 'iron');

  // Barrel-turned timber grip y=2..26
  for (let y = 2; y <= 26; y++) {
    const t = (y - 2) / 24;
    const swell = 1.0 + Math.sin(t * Math.PI) * 0.24;
    const rx = 2.4 * swell;
    const rz = 2.1 * swell;
    const ring = y === 6 || y === 14 || y === 22;
    drawDisk(g, gripX, y, cz, rx, rz, (x, yy, z) => timberColor(x, yy, z, ring), 'timber');
  }

  // Iron bolster ferrule y=26..31
  for (let y = 26; y <= 31; y++) {
    const r = y === 31 ? 2.5 : 2.9;
    drawDisk(g, gripX, y, cz, r, r - 0.35, (x, yy, z) => ironColor(x, yy, z, y === 28, y === 26), 'iron');
  }

  // Cranked iron tang rising from ferrule y=31..39
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const bx = gripX + t * 2.5;
    const by = 31 + t * 8;
    const ix = Math.round(bx);
    const iy = Math.round(by);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        g.set(ix + dx, iy, cz + dz, ironColor(ix + dx, iy, cz + dz, false, dx === -1), 'iron');
      }
    }
  }

  // Sweeping crescent-curved beveled iron harvesting blade
  // Parametrize along arc from neck (10, 39) arching up to (24, 65) and hooking down to (39, 43)
  const steps = 180;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = Math.PI * (1.02 - t * 1.18); // sweeps up and around right
    const cxArc = 23.5 + Math.sin(t * Math.PI) * 1.0;
    const cyArc = 42.5;
    const radOuter = 14.5 + Math.sin(t * Math.PI) * 8.2;
    const bladeWidth = t < 0.12
      ? 3.2 + (t / 0.12) * 3.0
      : Math.max(1.0, (6.2 - t * 4.9) * (t > 0.85 ? 1 - (t - 0.85) / 0.17 : 1));

    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle);
    const wSteps = Math.max(1, Math.ceil(bladeWidth * 2));
    for (let j = 0; j <= wSteps; j++) {
      const f = j / wSteps; // 0 = inner sharp edge, 1 = outer reinforced spine
      const r = radOuter - bladeWidth * (1 - f);
      const x = Math.round(cxArc + dirX * r);
      const y = Math.round(cyArc + dirY * r);
      if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H) continue;
      const isEdge = f < 0.28;
      const isSpine = f > 0.72;
      const zHalf = isSpine ? 1 : 0;
      for (let dz = -zHalf; dz <= zHalf; dz++) {
        g.set(x, y, cz + dz, ironColor(x, y, cz + dz, isEdge, isSpine), 'iron');
      }
      // Guarantee smooth connectivity along spine
      if (isSpine) {
        g.set(x, Math.max(0, y - 1), cz, ironColor(x, y - 1, cz, false, true), 'iron');
      }
    }
  }

  // Bridge tang directly into inner blade base to guarantee single 26-connected component
  for (let y = 37; y <= 46; y++) {
    for (let x = 8; x <= 14; x++) {
      const dist = Math.abs(x - (10 + (y - 37) * 0.2));
      if (dist <= 2.2) {
        g.set(x, y, cz, ironColor(x, y, cz, x > 12, x < 10), 'iron');
        if (x < 12) g.set(x, y, cz - 1, ironColor(x, y, cz - 1, false, true), 'iron');
        if (x < 12) g.set(x, y, cz + 1, ironColor(x, y, cz + 1, false, true), 'iron');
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
  name: '弯刃收割小镰刀',
  nameEn: 'Curved Iron Hand Sickle',
  category: 'weapon_tool',
  subKind: 'tool_gather',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  standardId: 'weapon.tool',
  weaponClass: 'tool_gather',
  attackClass: 'tool_gather',
  gripMode: 'one_hand',
  delivery: 'physical',
  weaponMeta,
  gripSocket: weaponMeta.gripSocket,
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
