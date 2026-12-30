import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_plain_carpenter_hammer';
export const VOXEL_SIZE = 0.00625;

function hash3(x, y, z, seed = 727) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.88)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.82)));
  return (r << 16) | (g << 8) | b;
}

function buildHammerGrid() {
  const dimX = 32;
  const dimY = 60;
  const dimZ = 12;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const woodBase = 0xb08452;
  const woodDark = 0x825d35;
  const woodLight = 0xc99f6b;
  const steelBase = 0x5d646d;
  const steelBright = 0x838b96;
  const steelDark = 0x3a3f46;

  const cx = 16;
  const cz = 6;

  // 1. Contoured oval ash/hickory handle (y = 0..57 = 0.3625m exact)
  for (let y = 0; y <= 57; y++) {
    let hw = 2.0;
    let hd = 2.4;
    if (y <= 4) {
      hw = 2.4;
      hd = 2.8;
    } else if (y <= 16) {
      hw = 2.15;
      hd = 2.55;
    } else if (y <= 34) {
      hw = 1.7;
      hd = 2.1;
    } else if (y <= 46) {
      hw = 1.85;
      hd = 2.25;
    } else {
      hw = 2.05;
      hd = 2.35;
    }

    for (let x = cx - 3; x <= cx + 3; x++) {
      for (let z = cz - 3; z <= cz + 3; z++) {
        const nx = (x - cx) / hw;
        const nz = (z - cz) / hd;
        if (nx * nx + nz * nz > 1.0) continue;
        if (y === 0 && nx * nx + nz * nz > 0.72) continue;

        const h = hash3(x, y, z, 13);
        const d = Math.round((h - 0.5) * 24);
        const isGrain = ((x + Math.floor(y / 4)) % 3 === 0);
        const base = y <= 14 ? woodDark : (isGrain ? woodLight : woodBase);
        g.set(x, y, z, jitterHex(base, d), 'timber');
      }
    }
  }

  // 2. Forged metal hammer head eye sleeve (y = 48..57)
  for (let y = 48; y <= 57; y++) {
    const isTopCap = y === 57;
    for (let x = cx - 3; x <= cx + 3; x++) {
      for (let z = cz - 3; z <= cz + 3; z++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        if (dx === 3 && dz === 3) continue;
        if (isTopCap && dx <= 1 && dz <= 1) continue; // timber wedge visible at top eye
        const h = hash3(x, y, z, 29);
        const d = Math.round((h - 0.5) * 20);
        g.set(x, y, z, jitterHex(y === 57 || dx === 3 ? steelBright : steelBase, d), 'forged_metal');
      }
    }
  }

  // 3. Bell neck & octagonal striking face (+X side, x = 19..28)
  for (let x = cx + 3; x <= 28; x++) {
    let r = 2.0;
    if (x <= 21) r = 2.1;
    else if (x <= 24) r = 1.65; // pinched bell neck
    else r = 2.55; // flared octagonal striking face

    for (let y = 49; y <= 56; y++) {
      for (let z = cz - 3; z <= cz + 3; z++) {
        const ny = (y - 52.5) / r;
        const nz = (z - cz) / r;
        if (ny * ny + nz * nz > 1.05) continue;
        const h = hash3(x, y, z, 41);
        const d = Math.round((h - 0.5) * 20);
        const isFace = x === 28;
        g.set(x, y, z, jitterHex(isFace ? steelBright : (x <= 24 ? steelDark : steelBase), d), 'forged_metal');
      }
    }
  }

  // 4. Curved split V-notch nail-pulling claw (-X side, x = 3..13)
  for (let x = 13; x >= 3; x--) {
    const t = (13 - x) / 10; // 0 at eye, 1 at claw tip
    const curveY = 52.5 - t * t * 6.5;
    const thickY = Math.max(0.8, 2.6 - t * 1.9);
    const yLo = Math.floor(curveY - thickY);
    const yHi = Math.ceil(curveY + thickY * 0.8);

    for (let y = yLo; y <= yHi; y++) {
      for (let z = cz - 2; z <= cz + 2; z++) {
        // V-notch split starts halfway along the claw
        if (x <= 8 && z === cz) continue;
        if (x <= 5 && Math.abs(z - cz) >= 2) continue;
        const h = hash3(x, y, z, 59);
        const d = Math.round((h - 0.5) * 22);
        const isEdge = x <= 5 || y === yLo;
        g.set(x, y, z, jitterHex(isEdge ? steelBright : steelDark, d), 'forged_metal');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export const weaponMeta = {
  standardId: 'weapon.tool',
  weaponClass: 'tool_craft',
  attackClass: 'tool_craft',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.032,
  gripSocket: { parentBoneId: 'grip.R', position: [0, 0.09, 0], rotation: [0, 0, 0, 1] },
  toolActionPoint: [0.075, 0.33, 0],
  tipPoint: [0, 0.3625, 0],
};

export const furnishingMeta = {
  mountType: 'wall_or_ground',
  surfaceTags: ['workbench', 'tool_rack', 'wall'],
  voxelSizeMeters: VOXEL_SIZE,
};

export const atomicSpec = {
  item: {
    mounts: ['hand_R', 'belt', 'workbench'],
    tags: ['weapon_tool', 'tool_craft', 'hammer', 'carpenter', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildHammerGrid();
  if (lodLevel >= 1) {
    outGrid = outGrid.downsample(2);
  }
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(outGrid);
  if (typeof ctx.inspectGrid === 'function' && ctx.inspectGrid !== opts.inspectGrid) ctx.inspectGrid(outGrid);

  const handle = finish(ITEM_ID, outGrid, { ...ctx, lodLevel });
  return { ...handle, grid: outGrid, weaponMeta };
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = {
  id: ITEM_ID,
  category: 'weapon_tool',
  standardId: 'weapon.tool',
  subKind: 'tool_craft',
  weaponClass: 'tool_craft',
  gripMode: 'one_hand',
  delivery: 'physical',
  displayNameZh: '木工羊角铁锤',
  displayNameEn: 'Plain Iron Claw Hammer',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ['forged_metal', 'timber'],
  weaponMeta,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
