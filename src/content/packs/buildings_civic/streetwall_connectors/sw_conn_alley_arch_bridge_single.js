import { grid, paint, finish, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'sw_conn_alley_arch_bridge_single';
export const entryId = id;
export const name = 'Single-Arch Alley Bridge';
export const nameZh = '窄巷跨街单拱连桥过道';
export const subGroup = 'alley_connector';
export const category = 'building';
export const voxelSizeMeters = 0.0625;

const W = 104;
const H = 88;
const D = 38;

const STONE_LIGHT = [0x928a7c, 0x9b9385, 0x877f72, 0xa29a8b];
const STONE_MID = [0x767065, 0x7f796e, 0x6b655b, 0x878175];
const STONE_DARK = [0x4c4a45, 0x55534d, 0x43413c, 0x5e5c55];
const VOUSSOIR_PAL = [0xa59b8a, 0xafa594, 0x988e7e, 0xb6ac9b];
const KEYSTONE_PAL = [0xb9ae9a, 0xc2b7a3, 0xa99e8b];
const DECK_SLAB = [0x827c72, 0x8c857a, 0x777168, 0x948d81];
const MORTAR_DARK = 0x262421;
const IRON_PAL = [0x24282e, 0x2d3239, 0x373d46];
const BRASS_PAL = [0xb08a3e, 0xc9a24c, 0x967432];
const MOSS_PAL = [0x39522d, 0x466337, 0x2e4324];
const GLASS_WARM = 0x8aa2ad;
const GLOW_LANTERN = 0xffcf70;

function hash3(x, y, z, seed = 31) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function blockPick(pal, x, y, z, bw, ch, seed) {
  const bx = Math.floor(x / bw);
  const by = Math.floor(y / ch);
  const bz = Math.floor(z / bw);
  return pal[Math.floor(hash3(bx, by, bz, seed) * pal.length)];
}

export function build(optsOrId = {}, maybeCtx) {
  const ctx = (typeof optsOrId === 'object' && optsOrId !== null) ? optsOrId : (maybeCtx || {});
  const g = grid(W, H, D, voxelSizeMeters);
  const ashlarXY = paint('ashlar', 0x7d7669, { plane: 'xy', blockW: 10, courseH: 5, mortar: true, variance: 0.08 });
  const ashlarZY = paint('ashlar', 0x746d61, { plane: 'zy', blockD: 10, courseH: 5, mortar: true, variance: 0.08 });

  const cx = 51.5;
  const cz = 18.5;
  const pierL = 25;
  const pierR = 78;
  const springY = 32;
  const rIn = 26;
  const rOut = 32;
  const bodyZ0 = 4;
  const bodyZ1 = 33;

  // 1. Flanking stone pier abutments solidly grounded at y = 0
  for (let y = 0; y < 63; y++) {
    const isPlinth = y <= 7;
    const isDripCap = y === 8;
    const flare = isPlinth ? 2 : (isDripCap ? 1 : 0);
    const z0 = bodyZ0 - flare;
    const z1 = bodyZ1 + flare;
    const course = Math.floor(y / 5);

    // Left pier (x = 0..pierL)
    for (let x = 0; x <= pierL + (isPlinth ? 1 : 0); x++) {
      for (let z = z0; z <= z1; z++) {
        const outer = x === 0 || z === z0 || z === z1 || x === pierL + (isPlinth ? 1 : 0);
        if (isDripCap && outer) {
          g.set(x, y, z, STONE_LIGHT[1], 'ashlar');
        } else if (isPlinth) {
          const isMortar = y % 4 === 0 || ((x + z + (course & 1) * 4) % 8 === 0);
          const col = isMortar ? MORTAR_DARK : blockPick(STONE_DARK, x, y, z, 8, 4, 17);
          g.set(x, y, z, col, isMortar ? 'stone' : 'ashlar');
        } else if (outer) {
          const isQuoin = (x <= 4 || x >= pierL - 3) && (y % 10 < 5);
          if (isQuoin && (z <= bodyZ0 + 1 || z >= bodyZ1 - 1 || x <= 1 || x >= pierL - 1)) {
            g.set(x, y, z, blockPick(STONE_LIGHT, x, y, z, 6, 5, 29), 'ashlar');
          } else if (z === z0 || z === z1) {
            g.set(x, y, z, ashlarXY(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, ashlarZY(x, y, z), 'ashlar');
          }
        } else {
          g.set(x, y, z, STONE_MID[0], 'stone');
        }
      }
    }

    // Right pier (x = pierR..W-1)
    for (let x = pierR - (isPlinth ? 1 : 0); x < W; x++) {
      for (let z = z0; z <= z1; z++) {
        const outer = x === W - 1 || z === z0 || z === z1 || x === pierR - (isPlinth ? 1 : 0);
        if (isDripCap && outer) {
          g.set(x, y, z, STONE_LIGHT[2], 'ashlar');
        } else if (isPlinth) {
          const isMortar = y % 4 === 0 || ((x + z + (course & 1) * 4) % 8 === 0);
          const col = isMortar ? MORTAR_DARK : blockPick(STONE_DARK, x, y, z, 8, 4, 23);
          g.set(x, y, z, col, isMortar ? 'stone' : 'ashlar');
        } else if (outer) {
          const isQuoin = (x >= W - 5 || x <= pierR + 3) && (y % 10 < 5);
          if (isQuoin && (z <= bodyZ0 + 1 || z >= bodyZ1 - 1 || x >= W - 2 || x <= pierR + 1)) {
            g.set(x, y, z, blockPick(STONE_LIGHT, x, y, z, 6, 5, 37), 'ashlar');
          } else if (z === z0 || z === z1) {
            g.set(x, y, z, ashlarXY(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, ashlarZY(x, y, z), 'ashlar');
          }
        } else {
          g.set(x, y, z, STONE_MID[1], 'stone');
        }
      }
    }
  }

  // Impost capitals at the arch springing line (y = 30..32)
  for (const [px0, px1] of [[0, pierL + 1], [pierR - 1, W - 1]]) {
    for (let y = 30; y <= 32; y++) {
      const ext = y === 31 ? 1 : 0;
      for (let x = Math.max(0, px0 - ext); x <= Math.min(W - 1, px1 + ext); x++) {
        for (let z = bodyZ0 - 1 - ext; z <= bodyZ1 + 1 + ext; z++) {
          if (x === 0 || x === W - 1 || x === px1 + ext || x === px0 - ext || z <= bodyZ0 || z >= bodyZ1) {
            g.set(x, y, z, blockPick(VOUSSOIR_PAL, x, y, z, 6, 2, 41), 'ashlar');
          }
        }
      }
    }
  }

  // 2. Semicircular flying stone arch + voussoirs + spandrel walls
  for (let y = springY; y <= 62; y++) {
    for (let x = pierL; x <= pierR; x++) {
      const dx = x - cx;
      const dy = y - springY;
      const dist = Math.hypot(dx, dy);

      if (dist < rIn - 0.15) continue; // Hollow walkable alley opening!

      const isVoussoir = dist <= rOut;
      const angle = Math.atan2(dy, dx);
      const wedge = Math.floor(((angle + Math.PI) / Math.PI) * 19);
      const isKeystone = Math.abs(dx) <= 3.6 && dy >= rIn - 0.2 && dy <= rOut + 3.2;

      for (let z = bodyZ0; z <= bodyZ1; z++) {
        if (isVoussoir) {
          const isJoint = Math.abs(((angle / Math.PI) * 19) - Math.round((angle / Math.PI) * 19)) < 0.06;
          const col = isJoint ? MORTAR_DARK : VOUSSOIR_PAL[Math.abs(wedge) % VOUSSOIR_PAL.length];
          g.set(x, y, z, col, isJoint ? 'stone' : 'ashlar');
        } else {
          const outerZ = z === bodyZ0 || z === bodyZ1;
          g.set(x, y, z, outerZ ? ashlarXY(x, y, z) : STONE_MID[0], 'ashlar');
        }
      }

      // Proud projecting voussoir trim on front and rear faces
      if (isVoussoir) {
        const isJoint = Math.abs(((angle / Math.PI) * 19) - Math.round((angle / Math.PI) * 19)) < 0.06;
        const vCol = isJoint ? MORTAR_DARK : VOUSSOIR_PAL[Math.abs(wedge) % VOUSSOIR_PAL.length];
        g.set(x, y, bodyZ0 - 1, vCol, 'ashlar');
        g.set(x, y, bodyZ1 + 1, vCol, 'ashlar');
      }

      // Carved proud keystone at apex
      if (isKeystone) {
        const kCol = blockPick(KEYSTONE_PAL, x, y, 0, 4, 4, 53);
        g.set(x, y, bodyZ0 - 2, kCol, 'ashlar');
        g.set(x, y, bodyZ1 + 2, kCol, 'ashlar');
        g.set(x, y, bodyZ0 - 1, kCol, 'ashlar');
        g.set(x, y, bodyZ1 + 1, kCol, 'ashlar');
      }
    }
  }

  // Carved keystone bevel crest & brass boss studs
  for (let x = 49; x <= 54; x++) {
    for (let y = 59; y <= 65; y++) {
      g.set(x, y, bodyZ0 - 2, KEYSTONE_PAL[0], 'ashlar');
      g.set(x, y, bodyZ1 + 2, KEYSTONE_PAL[0], 'ashlar');
    }
  }
  for (const bz of [bodyZ0 - 3, bodyZ1 + 3]) {
    g.set(51, 61, bz, BRASS_PAL[1], 'brass');
    g.set(52, 61, bz, BRASS_PAL[1], 'brass');
    g.set(51, 62, bz, BRASS_PAL[0], 'brass');
    g.set(52, 62, bz, BRASS_PAL[0], 'brass');
  }

  // 3. Cornice stringcourse & carved stone corbels underneath deck
  for (let x = 0; x < W; x++) {
    for (let z = 1; z <= D - 2; z++) {
      const isEdge = z <= bodyZ0 - 1 || z >= bodyZ1 + 1;
      if (isEdge) {
        g.set(x, 62, z, blockPick(STONE_LIGHT, x, 62, z, 6, 2, 61), 'ashlar');
        g.set(x, 63, z, blockPick(VOUSSOIR_PAL, x, 63, z, 6, 2, 67), 'ashlar');
      }
    }
  }
  // Corbel brackets every 10 voxels on front and rear faces
  for (let cxPos = 6; cxPos < W - 4; cxPos += 10) {
    if (cxPos >= 46 && cxPos <= 57) continue; // Keep keystone clean
    for (const side of [-1, 1]) {
      const baseZ = side < 0 ? bodyZ0 - 1 : bodyZ1 + 1;
      g.box(cxPos, 61, baseZ, cxPos + 2, 62, baseZ + side * 1, STONE_LIGHT[1], 'ashlar');
      g.box(cxPos, 60, baseZ, cxPos + 2, 60, baseZ, STONE_MID[0], 'ashlar');
    }
  }

  // 4. Bridge walkway deck slab (y = 63..66)
  for (let x = 0; x < W; x++) {
    for (let z = 2; z <= D - 3; z++) {
      const isFlagJoint = (x % 8 === 0) || (z % 6 === 0);
      for (let y = 63; y <= 66; y++) {
        if (y === 66 && isFlagJoint && z >= bodyZ0 && z <= bodyZ1) {
          g.set(x, y, z, MORTAR_DARK, 'stone');
        } else {
          g.set(x, y, z, blockPick(DECK_SLAB, x, y, z, 8, 2, 73), 'ashlar');
        }
      }
    }
  }

  // 5. Parapet walkway railing (front & rear, stone dwarf wall + pierced iron balusters + coping)
  for (const rz of [3, D - 4]) {
    const zIn = rz === 3 ? 4 : D - 5;
    // Lower stone dwarf parapet wall
    for (let x = 0; x < W; x++) {
      for (let y = 67; y <= 72; y++) {
        g.set(x, y, rz, ashlarXY(x, y, rz), 'ashlar');
        g.set(x, y, zIn, blockPick(STONE_MID, x, y, zIn, 8, 4, 83), 'ashlar');
      }
      // Dwarf rail coping
      g.set(x, 73, rz, blockPick(STONE_LIGHT, x, 73, rz, 6, 2, 89), 'ashlar');
      g.set(x, 73, zIn, blockPick(STONE_LIGHT, x, 73, zIn, 6, 2, 89), 'ashlar');
      // Heavy top stone handrail coping across end piers, iron top rail in middle
      g.set(x, 81, rz, (x <= 18 || x >= W - 19) ? STONE_LIGHT[0] : IRON_PAL[1], (x <= 18 || x >= W - 19) ? 'ashlar' : 'iron');
      g.set(x, 81, zIn, (x <= 18 || x >= W - 19) ? STONE_LIGHT[0] : IRON_PAL[1], (x <= 18 || x >= W - 19) ? 'ashlar' : 'iron');
    }

    // Solid stone parapet end-posts & mid pilasters
    for (const px of [0, 14, 86, W - 5]) {
      g.box(px, 67, Math.min(rz, zIn) - 1, px + 4, 84, Math.max(rz, zIn) + 1, STONE_LIGHT[1], 'ashlar');
      g.box(px + 1, 85, Math.min(rz, zIn), px + 3, 86, Math.max(rz, zIn), VOUSSOIR_PAL[1], 'ashlar');
      g.set(px + 2, 87, Math.round((rz + zIn) / 2), BRASS_PAL[1], 'brass');
    }

    // Pierced wrought-iron balusters spanning between stone pilasters (100% connected top & bottom)
    for (let x = 19; x <= 85; x++) {
      if (x % 4 === 0) {
        for (let y = 74; y <= 80; y++) {
          g.set(x, y, rz, IRON_PAL[(y + x) % IRON_PAL.length], 'iron');
        }
        // Brass collar ring at midpoint
        g.set(x, 77, rz, BRASS_PAL[0], 'brass');
      }
      // Continuous horizontal iron mid-bars
      g.set(x, 74, rz, IRON_PAL[0], 'iron');
      g.set(x, 80, rz, IRON_PAL[1], 'iron');
    }
  }

  // 6. Iron tie-rod anchor plates on spandrels
  for (const ax of [12, 91]) {
    for (const az of [bodyZ0 - 1, bodyZ1 + 1]) {
      for (let dy = -3; dy <= 3; dy++) g.set(ax, 48 + dy, az, IRON_PAL[0], 'iron');
      for (let dx = -2; dx <= 2; dx++) g.set(ax + dx, 48, az, IRON_PAL[1], 'iron');
      g.set(ax, 48, az, BRASS_PAL[1], 'brass');
    }
  }

  // 7. Hanging iron alley lantern under arch apex (100% connected via bracket & chain!)
  const lx = 51;
  const lz = 18;
  // Ceiling anchor plate fused directly into arch soffit (y = 58..60)
  g.box(lx - 1, 58, lz - 1, lx + 2, 60, lz + 2, IRON_PAL[0], 'iron');
  // Continuous iron chain links (y = 53..57)
  for (let y = 53; y <= 57; y++) {
    g.set(lx, y, lz, IRON_PAL[y % 2], 'iron');
    g.set(lx + 1, y, lz, IRON_PAL[(y + 1) % 2], 'iron');
    if (y % 2 === 0) {
      g.set(lx, y, lz + 1, IRON_PAL[1], 'iron');
    }
  }
  // Lantern roof hood (y = 51..52)
  g.box(lx - 2, 51, lz - 2, lx + 3, 51, lz + 3, IRON_PAL[0], 'iron');
  g.box(lx - 1, 52, lz - 1, lx + 2, 52, lz + 2, IRON_PAL[1], 'iron');
  // Lantern cage with corner mullions, translucent glass panes & glowing emissive_rune core (y = 46..50)
  for (let y = 46; y <= 50; y++) {
    for (let dx = -2; dx <= 3; dx++) {
      for (let dz = -2; dz <= 3; dz++) {
        const x = lx + dx;
        const z = lz + dz;
        const onCorner = (dx === -2 || dx === 3) && (dz === -2 || dz === 3);
        const onEdge = dx === -2 || dx === 3 || dz === -2 || dz === 3;
        if (onCorner) {
          g.set(x, y, z, IRON_PAL[0], 'iron');
        } else if (onEdge) {
          g.set(x, y, z, GLASS_WARM, 'glass');
        } else if (y >= 47 && y <= 49 && dx >= 0 && dx <= 1 && dz >= 0 && dz <= 1) {
          g.set(x, y, z, GLOW_LANTERN, 'emissive_rune');
        }
      }
    }
  }
  // Lantern base pan & finial (lowest voxel y = 43 -> 2.6875m >= 2.6m clearance)
  g.box(lx - 2, 45, lz - 2, lx + 3, 45, lz + 3, IRON_PAL[0], 'iron');
  g.box(lx, 44, lz, lx + 1, 44, lz + 1, BRASS_PAL[0], 'brass');
  g.set(lx, 43, lz, IRON_PAL[1], 'iron');

  // 8. Mossy weathered stone bases & ledge crevices (y = 0..6, y = 9)
  for (let x = 0; x < W; x++) {
    if (x > pierL + 2 && x < pierR - 2) continue;
    for (let z = 2; z <= D - 3; z++) {
      for (let y = 0; y <= 6; y++) {
        const onSurface = (x === 0 || x === W - 1 || x === pierL + 1 || x === pierR - 1 || z === 2 || z === D - 3);
        if (!onSurface) continue;
        const n = hash3(x, y, z, 97);
        const mossChance = y <= 2 ? 0.42 : (y <= 4 ? 0.22 : 0.08);
        if (n < mossChance) {
          g.set(x, y, z, MOSS_PAL[Math.floor(n * 19) % MOSS_PAL.length], 'foliage');
        }
      }
    }
  }
  // Sparse moss accents tucked on pier drip caps
  for (const mx of [4, 7, 14, 21, 82, 89, 96, 100]) {
    g.set(mx, 9, bodyZ0 - 1, MOSS_PAL[mx % MOSS_PAL.length], 'foliage');
    g.set(mx, 9, bodyZ1 + 1, MOSS_PAL[(mx + 1) % MOSS_PAL.length], 'foliage');
  }

  return finish(id, g, ctx, {
    id,
    entryId: id,
    name,
    nameZh,
    category,
    subGroup,
    voxelSizeMeters,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
    clearanceMeters: Object.freeze({ width: 3.0, height: 3.625, depth: 2.0 }),
  });
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export const entry = Object.freeze({
  id,
  name,
  nameZh,
  category,
  subGroup,
  voxelSizeMeters,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
  buildVisual,
});

export default entry;
