import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_downspout_stone_splashblock';
export const id = entryId;
export const nameZh = '墙脚铜落水管与青石散水盘';
export const subGroup = 'wall_drain';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  nameEn: 'Copper Downspout and Bluestone Splashblock',
  subGroup,
  worldRole: 'foundation_edge',
  zones: Object.freeze(['inner_city', 'commercial', 'civic', 'harbor']),
  voxelSizeMeters,
  footprintM: Object.freeze([1.0, 1.6, 1.0]),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 20;
const H = 32;
const D = 20;

// Quantized stone, bluestone, aged copper, verdigris patina, iron bracket, moss & damp silt palettes
const WALL_ASHLAR = [0x6e6a62, 0x76726a, 0x656159, 0x7f7b72];
const PLINTH_STONE = [0x4c4e52, 0x54575c, 0x43464b, 0x5c6066];
const BLUESTONE = [0x475059, 0x505a64, 0x3e4750, 0x5a6570, 0x353d45];
const BLUESTONE_DAMP = [0x2a3138, 0x2f373f, 0x252b31];
const MORTAR_DARK = 0x1e2023;
const COPPER_BASE = [0x9e5f3a, 0xad6b43, 0x8a5130, 0x754428];
const COPPER_PATINA = [0x4d7e73, 0x5c9184, 0x3e685e, 0x6ea396];
const IRON_BRACKET = [0x2b2f35, 0x363b42, 0x424851];
const BRASS_RIVET = [0xb08d42, 0xc7a354];
const MOSS_PAL = [0x3b522e, 0x486237, 0x304425];
const SILT_PAL = [0x332e28, 0x3d3730, 0x292520];
const COBBLE_PAL = [0x515356, 0x5a5c60, 0x46484b];

function hash3(x, y, z, seed = 19) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function copperColor(x, y, z) {
  const n = hash3(x, y >> 1, z, 61);
  const seamNear = (y === 8 || y === 9 || y === 17 || y === 18 || y === 26 || y === 27 || y === 30);
  const patinaChance = seamNear ? 0.58 : (y < 12 ? 0.42 : 0.28);
  if (n < patinaChance) {
    return COPPER_PATINA[Math.floor(hash3(x, y, z, 73) * COPPER_PATINA.length)];
  }
  return COPPER_BASE[Math.floor(hash3(x, y, z, 83) * COPPER_BASE.length)];
}

export function build(idArg = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);
  const ashlarPaint = paint('ashlar', 0x706c64, {
    blockW: 6,
    blockD: 4,
    courseH: 4,
    mortar: true,
    variance: 0.08,
  });

  // 1. Solid grounded street base & cobblestone flank (y = 0)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const joint = (x % 4 === 0) || (z % 4 === 0);
      if (joint) {
        const mh = hash3(x, 0, z, 11);
        g.set(x, 0, z, mh < 0.35 ? MOSS_PAL[0] : SILT_PAL[Math.floor(mh * SILT_PAL.length)], mh < 0.35 ? 'foliage' : 'soil');
      } else {
        const c = COBBLE_PAL[Math.floor(hash3(x >> 2, 0, z >> 2, 23) * COBBLE_PAL.length)];
        g.set(x, 0, z, c, 'stone');
      }
    }
  }

  // Slight raised cobble paving flanking the splashblock
  for (let z = 4; z < D - 1; z++) {
    for (let x = 1; x < W - 1; x++) {
      if (x >= 4 && x <= 15 && z <= 18) continue; // splashblock footprint
      const row = Math.floor(z / 4);
      const sx = x + ((row & 1) * 2);
      const isJoint = (sx % 4 === 0) || (z % 4 === 0);
      if (isJoint) continue;
      if (hash3(sx >> 2, 1, row, 31) > 0.25) {
        const c = COBBLE_PAL[Math.floor(hash3(sx >> 2, 2, row, 37) * COBBLE_PAL.length)];
        g.set(x, 1, z, c, 'stone');
      }
    }
  }

  // 2. Back-aligned masonry wall stub (flush at z = 0, spans z = 0..2)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const isPlinth = y <= 6;
      const maxZ = isPlinth ? 3 : 2;
      for (let z = 0; z <= maxZ; z++) {
        // Keep exact rear plane z=0 flat and solid for flush facade placement
        const course = Math.floor(y / 4);
        const sx = x + ((course & 1) * 3);
        const isMortar = (y % 4 === 0) || (sx % 6 === 0);
        if (isPlinth) {
          // Chamfered plinth top ledge at y=6, z=3
          if (y === 6 && z === 3) {
            if (x % 6 === 0) {
              g.set(x, y, z, MORTAR_DARK, 'stone');
            } else {
              g.set(x, y, z, PLINTH_STONE[3], 'ashlar');
            }
          } else if (isMortar && z === maxZ) {
            const moss = y <= 3 && hash3(x, y, z, 41) < 0.45;
            g.set(x, y, z, moss ? MOSS_PAL[1] : MORTAR_DARK, moss ? 'foliage' : 'stone');
          } else {
            const shade = PLINTH_STONE[Math.floor(hash3(sx >> 2, course, z, 43) * PLINTH_STONE.length)];
            g.set(x, y, z, y <= 1 ? BLUESTONE_DAMP[0] : shade, 'ashlar');
          }
        } else {
          if (isMortar && z === 2) {
            g.set(x, y, z, MORTAR_DARK, 'stone');
          } else if (z === 2) {
            g.set(x, y, z, ashlarPaint(x, y, z), 'ashlar');
          } else {
            const c = WALL_ASHLAR[Math.floor(hash3(sx >> 2, course, z, 47) * WALL_ASHLAR.length)];
            g.set(x, y, z, c, 'ashlar');
          }
        }
      }
    }
  }

  // 3. Carved bluestone splashblock basin (x = 4..15, z = 4..18, y = 1..4)
  for (let z = 4; z <= 18; z++) {
    for (let x = 4; x <= 15; x++) {
      // Taper slightly narrower at front runoff apron (z = 16..18)
      if (z >= 17 && (x === 4 || x === 15)) continue;
      if (z === 18 && (x === 5 || x === 14)) continue;

      const isSideCurb = x === 4 || x === 5 || x === 14 || x === 15;
      const isBackCurb = z === 4;
      const isChannel = x >= 6 && x <= 13 && z >= 5 && z <= 18;

      // Solid foundation beneath basin
      g.set(x, 1, z, BLUESTONE[2], 'ashlar');

      if (isBackCurb) {
        const hTop = z === 4 && (x === 4 || x === 15) ? 4 : 3;
        for (let y = 2; y <= hTop; y++) {
          const c = BLUESTONE[Math.floor(hash3(x, y, z, 97) * 4)];
          g.set(x, y, z, c, 'ashlar');
        }
      } else if (isSideCurb && z <= 16) {
        // Curb slopes down gently from y=4 at rear to y=2 at mouth
        const curbTop = z <= 10 ? 4 : (z <= 14 ? 3 : 2);
        const isOuterFace = x === 4 || x === 15;
        for (let y = 2; y <= curbTop; y++) {
          if (isOuterFace && y === 4 && z > 8) continue; // chamfered bevel step
          const joint = z % 5 === 0;
          const c = joint
            ? MORTAR_DARK
            : BLUESTONE[Math.floor(hash3(x, y, Math.floor(z / 5), 101) * 4)];
          g.set(x, y, z, c, joint ? 'stone' : 'ashlar');
        }
      } else if (isChannel) {
        // Dry concave stone trough floor (dark damp slate & silt, zero water)
        const centerDist = Math.abs(x - 9.5);
        const floorY = z <= 8 ? 2 : 1;
        for (let y = 1; y <= floorY; y++) {
          if (y === floorY && centerDist < 2.2) {
            const sh = hash3(x, y, z, 107);
            if (sh < 0.48) {
              g.set(x, y, z, BLUESTONE_DAMP[Math.floor(sh * BLUESTONE_DAMP.length * 2) % BLUESTONE_DAMP.length], 'stone');
            } else if (sh < 0.78) {
              g.set(x, y, z, SILT_PAL[Math.floor(hash3(x, z, y, 109) * SILT_PAL.length)], 'soil');
            } else {
              g.set(x, y, z, BLUESTONE[4], 'ashlar');
            }
          } else {
            g.set(x, y, z, BLUESTONE[Math.floor(hash3(x, y, z, 113) * 4)], 'ashlar');
          }
        }
        // Subtle runoff ripple ribs carved into the stone trough
        if (z === 7 || z === 11 || z === 15) {
          if (x >= 7 && x <= 12) {
            g.set(x, floorY, z, BLUESTONE[4], 'ashlar');
          }
        }
      }
    }
  }

  // Scattered dry pebbles & silt fan at the front mouth of the splashblock (z = 17..19)
  const pebbleCoords = [[7, 1, 18], [10, 1, 19], [12, 1, 18], [8, 1, 19], [9, 1, 17]];
  for (let i = 0; i < pebbleCoords.length; i++) {
    const [px, py, pz] = pebbleCoords[i];
    g.set(px, py, pz, i % 2 === 0 ? BLUESTONE_DAMP[1] : SILT_PAL[1], i % 2 === 0 ? 'stone' : 'soil');
  }

  // 4. Vertical octagonal copper downspout (x = 8..11, z = 4..7, y = 9..31)
  for (let y = 9; y <= 31; y++) {
    for (let z = 4; z <= 7; z++) {
      for (let x = 8; x <= 11; x++) {
        // Chamfer corners for octagonal pipe profile
        if ((x === 8 || x === 11) && (z === 4 || z === 7)) continue;
        // Hollow core inside top opening at y=31 for crisp visual depth
        if (y === 31 && x >= 9 && x <= 10 && z >= 5 && z <= 6) continue;
        const c = copperColor(x, y, z);
        g.set(x, y, z, c, 'metal');
      }
    }
  }

  // Flared upper hopper collar ring at y = 29..30
  for (let y = 29; y <= 30; y++) {
    for (let z = 3; z <= 8; z++) {
      for (let x = 7; x <= 12; x++) {
        if (y === 29 && ((x === 7 || x === 12) && (z === 3 || z === 8))) continue;
        if (x >= 9 && x <= 10 && z >= 5 && z <= 6 && y === 30) continue;
        const isEdge = x === 7 || x === 12 || z === 3 || z === 8;
        if (!isEdge) continue;
        g.set(x, y, z, y === 30 ? COPPER_PATINA[1] : COPPER_BASE[0], 'metal');
      }
    }
  }

  // Curved gooseneck spout shoe elbow (y = 5..9, bending forward to z = 9..10)
  const elbowLayers = [
    { y: 8, z0: 4, z1: 8 },
    { y: 7, z0: 5, z1: 9 },
    { y: 6, z0: 6, z1: 10 },
    { y: 5, z0: 7, z1: 10 },
  ];
  for (const layer of elbowLayers) {
    for (let z = layer.z0; z <= layer.z1; z++) {
      for (let x = 8; x <= 11; x++) {
        if ((x === 8 || x === 11) && (z === layer.z0 || z === layer.z1)) continue;
        // Open lower spout mouth facing forward-down
        if (layer.y === 5 && x >= 9 && x <= 10 && z === 9) continue;
        g.set(x, layer.y, z, copperColor(x, layer.y, z), 'metal');
      }
    }
  }
  // Copper lip reinforcement rim at spout mouth
  g.set(8, 5, 10, COPPER_PATINA[2], 'metal');
  g.set(9, 5, 10, COPPER_BASE[1], 'metal');
  g.set(10, 5, 10, COPPER_BASE[1], 'metal');
  g.set(11, 5, 10, COPPER_PATINA[2], 'metal');

  // 5. Forged-iron wall brackets, strap bands & brass bolt heads
  const bracketYs = [10, 18, 26];
  for (const by of bracketYs) {
    // Wrap strap around pipe
    for (let x = 7; x <= 12; x++) {
      for (let z = 3; z <= 8; z++) {
        const isRing = (z === 8 && x >= 8 && x <= 11) || ((x === 7 || x === 12) && z >= 4 && z <= 7);
        if (isRing) {
          g.set(x, by, z, IRON_BRACKET[(x + z + by) % IRON_BRACKET.length], 'forged_metal');
        }
      }
    }
    // Wall flange ears pinned to facade at z = 3
    for (const ex of [6, 7, 12, 13]) {
      g.set(ex, by, 3, IRON_BRACKET[0], 'iron');
      if (by === 18 || by === 26) {
        g.set(ex, by, 2, IRON_BRACKET[1], 'iron');
      }
    }
    // Brass anchor rivet heads
    g.set(6, by, 3, BRASS_RIVET[0], 'brass');
    g.set(13, by, 3, BRASS_RIVET[1], 'brass');
    g.set(9, by, 8, BRASS_RIVET[0], 'brass');
    g.set(10, by, 8, BRASS_RIVET[1], 'brass');
  }

  // 6. Moss cushions creeping along splashblock base seam and plinth toe
  const mossSpots = [
    [3, 1, 5], [3, 1, 8], [3, 2, 4], [4, 2, 3], [5, 1, 3], [15, 2, 3],
    [16, 1, 6], [16, 1, 9], [16, 1, 13], [3, 1, 12], [3, 1, 14],
    [6, 2, 4], [13, 2, 4], [12, 2, 5], [7, 2, 6], [4, 3, 7],
    [15, 3, 6], [2, 1, 4], [17, 1, 4], [5, 1, 17], [14, 1, 16],
  ];
  for (let i = 0; i < mossSpots.length; i++) {
    const [mx, my, mz] = mossSpots[i];
    g.set(mx, my, mz, MOSS_PAL[i % MOSS_PAL.length], 'foliage');
  }

  return finish(idArg, g, ctx, {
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
