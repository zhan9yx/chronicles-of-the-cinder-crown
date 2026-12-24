import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'fnd_edge_rain_barrel_slate_stand';
export const entryId = id;
export const nameZh = '墙角石垫铁箍储雨橡木桶';
export const subGroup = 'wall_drain';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id,
  nameZh,
  nameEn: 'Rain Barrel on Slate Stand (Empty Dry Shell)',
  subGroup,
  worldRole: 'foundation_edge',
  zones: Object.freeze(['residential', 'commercial', 'harbor', 'rural']),
  voxelSizeMeters,
  footprintM: Object.freeze([1.4, 1.4, 1.3]),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 28;
const H = 28;
const D = 26;

const STONE_LIGHT = [0x7c7b75, 0x84827c, 0x72716c];
const STONE_MID = [0x585752, 0x605f59, 0x676660];
const STONE_DARK = [0x393935, 0x41413c, 0x484843];
const MORTAR = 0x262623;
const SLATE_PAL = [0x3d434a, 0x464d55, 0x343a40, 0x4e565e];
const PLASTER_PAL = [0xb3a895, 0xaba08d, 0xa29684, 0x998d7c];
const OAK_LIGHT = [0x875f39, 0x91673e, 0x7c5734];
const OAK_MID = [0x694729, 0x734e2d, 0x5f3f24];
const OAK_DARK = [0x3f2a17, 0x48301b, 0x342212];
const OAK_INNER = [0x362415, 0x2e1e11, 0x402b19];
const IRON_PAL = [0x262a2f, 0x30353b, 0x3b4149];
const RUST_PAL = [0x5e3824, 0x6e422b];
const BRASS_PAL = [0xaa8842, 0xc29c4c];
const SILT_PAL = [0x352f28, 0x3e372f, 0x2b2620];
const MOSS_PAL = [0x3b532e, 0x476338, 0x304425];

function hash2(a, b, seed = 31) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(itemId = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);
  const wallAshlar = paint('ashlar', 0x605f59, {
    plane: 'xy',
    blockW: 6,
    courseH: 4,
    mortar: true,
    variance: 0.08,
  });

  // 1. Solid grounded stone/flagstone apron at y=0 across full footprint
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const row = Math.floor(z / 5);
      const sx = x + ((row & 1) * 2);
      const isJoint = z >= 3 && ((sx % 5 === 0) || (z % 5 === 0));
      if (isJoint) {
        const m = hash2(x, z, 11);
        g.set(x, 0, z, m < 0.28 ? MOSS_PAL[Math.floor(m * 10) % MOSS_PAL.length] : SILT_PAL[Math.floor(hash2(x, z, 13) * SILT_PAL.length)], m < 0.28 ? 'foliage' : 'soil');
      } else {
        const pool = z >= 19 ? STONE_MID : STONE_DARK;
        g.set(x, 0, z, pool[Math.floor(hash2(sx >> 2, z >> 2, 17) * pool.length)], 'stone');
      }
    }
  }

  // 2. Flush rear building wall backing (z=0..2, full width)
  for (let z = 0; z <= 2; z++) {
    for (let x = 0; x < W; x++) {
      for (let y = 1; y < H; y++) {
        if (y <= 7) {
          // Dressed stone foundation plinth
          const col = y === 7 ? STONE_LIGHT[Math.floor(hash2(x >> 2, 1, 23) * STONE_LIGHT.length)] : wallAshlar(x, y, z);
          g.set(x, y, z, col, 'ashlar');
        } else {
          // Lime-washed plaster upper facade with slight damp stain near plinth
          const stain = y <= 10 ? 0.5 : 0;
          const idx = Math.min(PLASTER_PAL.length - 1, Math.floor((hash2(x >> 2, y >> 2, 29) + stain) * 0.7 * PLASTER_PAL.length));
          g.set(x, y, z, PLASTER_PAL[idx], 'plaster');
        }
      }
    }
  }
  // Subtle projecting plinth water-table ledge at z=3, y=7
  for (let x = 0; x < W; x++) {
    const j = (x % 7 === 0) && x > 0 && x < W - 1;
    g.set(x, 7, 3, j ? MORTAR : STONE_LIGHT[x % STONE_LIGHT.length], j ? 'stone' : 'ashlar');
  }

  // 3. Dry cast-iron wall downspout stub & bracket above the empty barrel
  //    (strictly dry-shell hollow pipe opening)
  const pipeX = 14;
  for (let y = 21; y <= 27; y++) {
    for (let x = pipeX - 1; x <= pipeX + 1; x++) {
      for (let z = 3; z <= 5; z++) {
        const isCore = x === pipeX && z === 4;
        if (isCore) continue; // hollow dry interior
        g.set(x, y, z, IRON_PAL[(x + y) % IRON_PAL.length], 'iron');
      }
    }
  }
  // Angled dry spout shoe curving slightly forward toward barrel mouth
  for (let x = pipeX - 1; x <= pipeX + 1; x++) {
    g.set(x, 20, 4, IRON_PAL[1], 'forged_metal');
    g.set(x, 20, 5, IRON_PAL[2], 'forged_metal');
    g.set(x, 20, 6, IRON_PAL[0], 'forged_metal');
    if (x !== pipeX) {
      g.set(x, 21, 5, IRON_PAL[1], 'iron');
    }
  }
  g.clear(pipeX, 20, 5);
  // Wall mounting collar bracket with brass bolts
  for (let x = pipeX - 2; x <= pipeX + 2; x++) {
    g.set(x, 24, 3, IRON_PAL[0], 'forged_metal');
  }
  g.set(pipeX - 2, 24, 4, BRASS_PAL[0], 'brass');
  g.set(pipeX + 2, 24, 4, BRASS_PAL[0], 'brass');

  // 4. Stacked slate chock stand (y=1..5) supporting the barrel above ground
  const cx = 14;
  const cz = 14;
  for (let y = 1; y <= 4; y++) {
    for (let z = 7; z <= 21; z++) {
      // Two parallel cleaved slate pier stacks on left and right
      const onLeft = z >= 8 && z <= 20;
      if (!onLeft) continue;
      for (let x = 7; x <= 21; x++) {
        const inLeftPier = x >= 7 && x <= 11;
        const inRightPier = x >= 17 && x <= 21;
        if (!inLeftPier && !inRightPier) continue;
        // Slight staggered cleaved slate edge
        const skipCorner = (y === 1 && (z === 8 || z === 20)) || (y === 4 && (z === 8 || z === 20));
        if (skipCorner && (x === 7 || x === 21)) continue;
        const col = SLATE_PAL[Math.floor(hash2(x >> 1, y + (z >> 2), 37) * SLATE_PAL.length)];
        g.set(x, y, z, col, 'stone');
      }
    }
  }
  // Cross slate bridging slab under barrel base (y=4, x=11..17, z=10..18)
  for (let z = 10; z <= 18; z++) {
    for (let x = 11; x <= 17; x++) {
      const col = SLATE_PAL[(x + z) % SLATE_PAL.length];
      g.set(x, 4, z, col, 'ashlar');
    }
  }
  // Small timber chock shims wedged at front edge of slate piers
  for (const wx of [9, 19]) {
    g.set(wx, 5, 20, OAK_DARK[0], 'timber');
    g.set(wx, 5, 8, OAK_DARK[1], 'timber');
  }

  // 5. Coopered HOLLOW EMPTY dry-shell oak rain barrel (y=5..21)
  const hoopYs = new Set([6, 10, 16, 20]);
  for (let y = 5; y <= 21; y++) {
    // Classic barrel bilge curve: narrow at chime/base (7.1), bulging at mid-height (8.5)
    const t = (y - 13) / 8;
    const rOuter = 8.45 - 1.35 * t * t;
    const rInner = rOuter - 1.55;

    for (let z = cz - 9; z <= cz + 9; z++) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        if (z <= 3) continue; // keep flush clearance from rear wall
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > rOuter) continue;

        // Dry solid oak barrel floor at y=5..6 (NO water anywhere!)
        if (y === 5) {
          const plankCol = (x % 3 === 0) ? OAK_DARK[0] : OAK_MID[Math.floor(hash2(x >> 1, z >> 1, 41) * OAK_MID.length)];
          g.set(x, y, z, plankCol, 'timber');
          continue;
        }
        if (y === 6 && r <= rInner) {
          // Dry recessed inner bottom planks with subtle dust/silt tone
          const isDust = hash2(x, z, 43) < 0.16;
          const col = isDust ? SILT_PAL[1] : ((x % 3 === 0) ? OAK_INNER[1] : OAK_INNER[0]);
          g.set(x, y, z, col, isDust ? 'soil' : 'timber');
          continue;
        }

        // Hollow interior air cavity above y=6!
        if (r < rInner) continue;

        // Stave angle quantization for authentic vertical oak stave seams
        const angle = Math.atan2(dz, dx);
        const staveCount = 18;
        const staveFloat = ((angle + Math.PI) / (Math.PI * 2)) * staveCount;
        const staveIdx = Math.floor(staveFloat);
        const isStaveSeam = Math.abs(staveFloat - staveIdx - 0.5) > 0.44;
        const isOuterSkin = r > rOuter - 0.95;

        if (hoopYs.has(y) && isOuterSkin) {
          // Forged-iron cooper hoop with subtle rust flecks
          const rust = hash2(staveIdx, y, 53) < 0.22;
          const col = rust ? RUST_PAL[staveIdx % RUST_PAL.length] : IRON_PAL[(staveIdx + y) % IRON_PAL.length];
          g.set(x, y, z, col, 'forged_metal');
          // Riveted hoop lap joint on front-right
          if (staveIdx === 12 && y % 2 === 0) {
            g.set(x, y, z, BRASS_PAL[0], 'brass');
          }
        } else if (y === 21) {
          // Chime top rim endgrain
          const col = isStaveSeam ? OAK_DARK[0] : OAK_LIGHT[staveIdx % OAK_LIGHT.length];
          g.set(x, y, z, col, 'endgrain');
        } else if (!isOuterSkin) {
          // Dry dark oak inner wall visible when looking into empty barrel
          const col = isStaveSeam ? OAK_INNER[1] : OAK_INNER[staveIdx % OAK_INNER.length];
          g.set(x, y, z, col, 'timber');
        } else {
          // Outer oak stave wall
          const col = isStaveSeam
            ? OAK_DARK[0]
            : (y <= 7
              ? OAK_DARK[staveIdx % OAK_DARK.length]
              : (staveIdx % 3 === 0 ? OAK_LIGHT[staveIdx % OAK_LIGHT.length] : OAK_MID[staveIdx % OAK_MID.length]));
          g.set(x, y, z, col, 'timber');
        }
      }
    }
  }

  // 6. Capped dry brass/oak spigot bung on lower front of barrel
  g.set(cx, 8, cz + 8, OAK_DARK[0], 'timber');
  g.set(cx, 8, cz + 9, BRASS_PAL[0], 'brass');
  g.set(cx, 8, cz + 10, BRASS_PAL[1], 'brass');
  g.set(cx, 9, cz + 10, BRASS_PAL[0], 'brass'); // dry T-handle key

  // 7. Grounded pebbles, silt & crevice moss around slate chocks and wall base
  const mossSpots = [
    [6, 1, 8], [6, 1, 14], [6, 1, 19], [7, 1, 22],
    [22, 1, 9], [22, 1, 15], [22, 1, 20], [13, 1, 21],
    [15, 1, 21], [2, 1, 3], [25, 1, 3],
  ];
  for (let i = 0; i < mossSpots.length; i++) {
    const [mx, my, mz] = mossSpots[i];
    g.set(mx, my, mz, MOSS_PAL[i % MOSS_PAL.length], 'foliage');
  }
  const siltSpots = [[4, 1, 4], [5, 1, 5], [23, 1, 4], [24, 1, 6], [12, 1, 22]];
  for (let i = 0; i < siltSpots.length; i++) {
    const [sx, sy, sz] = siltSpots[i];
    g.set(sx, sy, sz, SILT_PAL[i % SILT_PAL.length], 'soil');
  }

  return finish(itemId, g, ctx, {
    entryId,
    spec,
    backAlignedZ: 0,
    flushBackFace: true,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
