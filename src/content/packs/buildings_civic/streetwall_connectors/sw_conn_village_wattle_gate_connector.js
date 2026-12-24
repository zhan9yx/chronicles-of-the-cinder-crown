/**
 * @file sw_conn_village_wattle_gate_connector.js
 * Village Wattle Gate Connector (6.5m x 4.5m x 2.6m at 0.0625m voxel scale).
 * Strictly dry-shell streetwall connector: rustic wattle-and-daub / woven hazel fence wings,
 * timber-framed lychgate with thick layered thatch roof eave, walkable pedestrian opening
 * (2.375m wide x 3.0m clear height), low timber picket gate swung open cleanly to one side,
 * and mossy cobble threshold.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'sw_conn_village_wattle_gate_connector';
export const name = 'Village Wattle Gate Connector';
export const nameZh = '村镇木栅门与茅檐衔接墙';
export const subGroup = 'village_wall';
export const voxelSizeMeters = 0.0625;

const GW = 104;
const GH = 74;
const GD = 42;

const hash2 = (a, b, seed = 23) => {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const STONE_PLINTH = [0x827d73, 0x746f66, 0x908a7f, 0x676259];
const COBBLE_PAL = [0x858077, 0x76726a, 0x928d83, 0x69655d, 0x7e7a72];
const MORTAR_DARK = 0x3b3832;
const MOSS_PAL = [0x4c6b36, 0x58783e, 0x3f5b2d, 0x648448];
const DAUB_PAL = [0xd4c7ad, 0xc9bb9f, 0xdfd3ba, 0xbdae92];
const WATTLE_PAL = [0x8c6d48, 0x7c5f3d, 0x9b7a52, 0x6d5234];
const OAK_PAL = [0x5e432a, 0x4f3822, 0x6b4d31, 0x432f1c];
const PICKET_PAL = [0x7e5f3d, 0x705334, 0x8d6b45, 0x62482c];
const THATCH_PAL = [0xb39356, 0xa2834b, 0xc4a464, 0x8f7340, 0x9b7e48];
const THATCH_RIDGE = [0x6e5e38, 0x5e5030, 0x7c6a40];
const IRON_PAL = [0x34393e, 0x41464d, 0x2a2e32];

const oakBeamPaint = paint('timber', 0x5a4028, { plane: 'xy', plankW: 4, plankLen: 24, mortar: false, variance: 0.07 });
const daubPaint = paint('plaster', 0xd0c2a7, { plane: 'xy', variance: 0.06 });
const thatchPaint = paint('thatch', 0xab8c50, { plane: 'xz', courseH: 4, blockW: 5, variance: 0.09 });

function buildWattleWing(g, x0, x1) {
  // Base stone plinth (y = 0..10, z = 18..24)
  for (let y = 0; y <= 10; y++) {
    for (let x = x0; x <= x1; x++) {
      const zMin = y < 3 ? 17 : 18;
      const zMax = y < 3 ? 25 : 24;
      for (let z = zMin; z <= zMax; z++) {
        const course = Math.floor(y / 4);
        const sx = x + (course & 1) * 4;
        const seam = (y % 4 === 0) || (sx % 8 === 0);
        const c = seam ? MORTAR_DARK : STONE_PLINTH[Math.floor(hash2(Math.floor(sx / 8), course, 11) * STONE_PLINTH.length)];
        g.set(x, y, z, c, 'stone');
      }
    }
  }

  // Timber sill beam (y = 11..12, z = 18..24)
  for (let x = x0; x <= x1; x++) {
    for (let y = 11; y <= 12; y++) {
      for (let z = 18; z <= 24; z++) {
        g.set(x, y, z, oakBeamPaint(x, y, z), 'timber');
      }
    }
  }

  // Lime-daubed wattle wall panel (y = 13..24, z = 19..23)
  for (let x = x0; x <= x1; x++) {
    for (let y = 13; y <= 24; y++) {
      for (let z = 19; z <= 23; z++) {
        g.set(x, y, z, daubPaint(x, y, z), 'plaster');
      }
    }
  }

  // Horizontal mid oak rail (y = 25..26, z = 18..24)
  for (let x = x0; x <= x1; x++) {
    for (let y = 25; y <= 26; y++) {
      for (let z = 18; z <= 24; z++) {
        g.set(x, y, z, oakBeamPaint(x, y, z), 'timber');
      }
    }
  }

  // Woven hazel wattle hurdle fence atop the daub wall (y = 27..35)
  for (let x = x0; x <= x1; x++) {
    const isStake = ((x - x0) % 5 === 0);
    for (let y = 27; y <= 35; y++) {
      if (isStake) {
        for (let z = 20; z <= 22; z++) {
          g.set(x, y, z, OAK_PAL[(x + y) % OAK_PAL.length], 'timber');
        }
      } else {
        // Alternating woven horizontal hazel rods
        const row = Math.floor((y - 27) / 2);
        const weave = (Math.floor((x - x0) / 5) + row) % 2;
        const zOff = weave === 0 ? 20 : 22;
        const c = WATTLE_PAL[(row + x) % WATTLE_PAL.length];
        g.set(x, y, 21, c, 'timber');
        g.set(x, y, zOff, c, 'timber');
      }
    }
  }

  // End vertical oak framing post on wing outer edge
  const outerX = x0 === 0 ? 0 : x1 - 2;
  for (let y = 0; y <= 37; y++) {
    for (let x = outerX; x <= outerX + 2; x++) {
      for (let z = 18; z <= 24; z++) {
        g.set(x, y, z, OAK_PAL[(x + y + z) % OAK_PAL.length], 'timber');
      }
    }
  }

  // Small protective timber weather cap rail along top of wing (y = 36..37)
  for (let x = x0; x <= x1; x++) {
    for (let z = 18; z <= 24; z++) {
      g.set(x, 36, z, OAK_PAL[2], 'timber');
    }
    for (let z = 19; z <= 23; z++) {
      g.set(x, 37, z, THATCH_PAL[(x + z) % THATCH_PAL.length], 'thatch');
    }
  }

  // Base moss tufts hugging plinth seam
  for (let x = x0 + 2; x <= x1 - 2; x += 4) {
    if (hash2(x, 1, 88) > 0.45) {
      g.set(x, 1, 25, MOSS_PAL[x % MOSS_PAL.length], 'foliage');
      g.set(x, 1, 17, MOSS_PAL[(x + 1) % MOSS_PAL.length], 'foliage');
    }
  }
}

function buildGatePost(g, x0, x1, z0, z1) {
  // Stone plinth pad
  for (let y = 0; y <= 6; y++) {
    for (let x = x0 - 1; x <= x1 + 1; x++) {
      for (let z = z0 - 1; z <= z1 + 1; z++) {
        g.set(x, y, z, STONE_PLINTH[(x + y + z) % STONE_PLINTH.length], 'stone');
      }
    }
  }
  // Heavy solid oak post rising to roof tie-beam (y=7..53)
  for (let y = 7; y <= 53; y++) {
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        g.set(x, y, z, oakBeamPaint(x, y, z), 'timber');
      }
    }
  }
  // Iron base collar
  for (let x = x0; x <= x1; x++) {
    g.set(x, 9, z0, IRON_PAL[0], 'iron');
    g.set(x, 9, z1, IRON_PAL[0], 'iron');
  }
  for (let z = z0; z <= z1; z++) {
    g.set(x0, 9, z, IRON_PAL[1], 'iron');
    g.set(x1, 9, z, IRON_PAL[1], 'iron');
  }
}

function buildOpenPicketGate(g) {
  // Hinged at inside edge of left gate post (x=32, z=22), swung cleanly open outward
  // along +Z (z=22..37) so the full 2.375m pedestrian opening stays completely clear.
  const gx = 32;
  const zStart = 22;
  const zEnd = 37;

  // Forged iron strap hinges connecting gate to post at y=8 and y=18
  for (const hy of [8, 18]) {
    for (let z = 20; z <= 25; z++) {
      g.set(gx, hy, z, IRON_PAL[1], 'iron');
      g.set(gx + 1, hy, z, IRON_PAL[0], 'iron');
    }
  }

  // Horizontal upper & lower rails (y=7..8, y=17..18)
  for (let z = zStart; z <= zEnd; z++) {
    for (const ry of [7, 8, 17, 18]) {
      g.set(gx, ry, z, OAK_PAL[1], 'timber');
      g.set(gx + 1, ry, z, OAK_PAL[0], 'timber');
    }
  }

  // Vertical pointed pickets
  for (let z = zStart + 1; z <= zEnd; z += 3) {
    for (let y = 5; y <= 22; y++) {
      g.set(gx, y, z, PICKET_PAL[(z + y) % PICKET_PAL.length], 'timber');
      g.set(gx + 1, y, z, PICKET_PAL[(z + y + 1) % PICKET_PAL.length], 'timber');
    }
    // Pointed top tip
    g.set(gx, 23, z, PICKET_PAL[2], 'timber');
  }

  // Diagonal brace tying bottom hinge corner to top latch rail
  for (let i = 0; i <= 10; i++) {
    const z = zStart + 1 + Math.round((i / 10) * 12);
    const y = 8 + i;
    g.set(gx + 1, y, z, OAK_PAL[2], 'timber');
  }
}

export function build(opts = {}) {
  const ctx = opts && typeof opts === 'object' ? opts : {};
  const g = grid(GW, GH, GD, voxelSizeMeters);

  // 1. Mossy cobble threshold spanning the gateway opening (x=26..75, z=10..32, y=0..1)
  for (let x = 26; x <= 75; x++) {
    for (let z = 10; z <= 32; z++) {
      const bx = Math.floor(x / 4);
      const bz = Math.floor(z / 4);
      const isMortar = (x % 4 === 0) || (z % 4 === 0);
      const cobbleCol = COBBLE_PAL[Math.floor(hash2(bx, bz, 301) * COBBLE_PAL.length)];
      g.set(x, 0, z, cobbleCol, 'stone');
      if (isMortar) {
        const edgeMoss = (z <= 13 || z >= 29 || x <= 32 || x >= 69) && hash2(x, z, 313) > 0.42;
        g.set(x, 1, z, edgeMoss ? MOSS_PAL[(x + z) % MOSS_PAL.length] : MORTAR_DARK, edgeMoss ? 'foliage' : 'stone');
      } else {
        g.set(x, 1, z, cobbleCol, 'stone');
      }
    }
  }

  // 2. Left & right wattle-and-daub wing walls
  buildWattleWing(g, 0, 27);
  buildWattleWing(g, 74, 103);

  // 3. Heavy oak lychgate posts framing the walkable opening (clear width: x=32..69 = 38 voxels = 2.375m)
  buildGatePost(g, 28, 31, 18, 24);
  buildGatePost(g, 70, 73, 18, 24);

  // 4. Overhead oak tie-beam lintel (bottom at y=50 -> clear height above y=1 threshold = 49 voxels = 3.06m)
  for (let x = 23; x <= 78; x++) {
    for (let y = 50; y <= 53; y++) {
      for (let z = 17; z <= 25; z++) {
        g.set(x, y, z, oakBeamPaint(x, y, z), 'timber');
      }
    }
  }

  // Short corner knee braces high up beside posts (keep middle wide & >=2.6m clear)
  for (let i = 0; i < 6; i++) {
    // Left inner brace
    for (let z = 19; z <= 23; z++) {
      g.set(32 + i, 44 + i, z, OAK_PAL[2], 'timber');
      g.set(32 + i, 45 + i, z, OAK_PAL[1], 'timber');
    }
    // Right inner brace
    for (let z = 19; z <= 23; z++) {
      g.set(69 - i, 44 + i, z, OAK_PAL[2], 'timber');
      g.set(69 - i, 45 + i, z, OAK_PAL[1], 'timber');
    }
  }

  // 5. Timber gable framing supporting pitched thatch roof (z=18..24, y=54..66)
  for (let y = 54; y <= 65; y++) {
    const t = (y - 54) / 11;
    const zHalf = Math.max(1, Math.round(9 * (1 - t)));
    const zMin = 21 - zHalf;
    const zMax = 21 + zHalf;
    for (const gx of [29, 30, 71, 72]) {
      g.set(gx, y, zMin, OAK_PAL[1], 'timber');
      g.set(gx, y, zMax, OAK_PAL[1], 'timber');
      if (y === 59) {
        for (let z = zMin; z <= zMax; z++) g.set(gx, y, z, OAK_PAL[0], 'timber');
      }
    }
    // Central king post connecting tie-beam up to ridge
    for (const gx of [29, 30, 71, 72]) {
      g.set(gx, y, 21, OAK_PAL[2], 'timber');
    }
  }

  // Timber ridge beam (x=21..80, y=64..66, z=20..22)
  for (let x = 21; x <= 80; x++) {
    for (let z = 20; z <= 22; z++) {
      g.set(x, 65, z, OAK_PAL[1], 'timber');
      g.set(x, 64, z, OAK_PAL[0], 'timber');
    }
  }

  // Eave fascia purlins (x=22..79, z=11 and z=31, y=51..52)
  for (let x = 22; x <= 79; x++) {
    for (const pz of [11, 31]) {
      g.set(x, 51, pz, OAK_PAL[0], 'timber');
      g.set(x, 52, pz, OAK_PAL[1], 'timber');
    }
  }

  // Diagonal gable rafters tying the ridge beam solidly down to the eave purlins
  for (const rx of [29, 30, 44, 58, 71, 72]) {
    for (let z = 11; z <= 31; z++) {
      const dist = Math.abs(z - 21);
      const ry = Math.round(64 - (dist / 10) * 13);
      g.set(rx, ry, z, OAK_PAL[1], 'timber');
      g.set(rx, ry + 1, z, OAK_PAL[0], 'timber');
    }
  }

  // 6. Thick layered thatch roof sloping cleanly front (+Z) and back (-Z)
  // Every thatch voxel overlaps vertically with its neighbor so there are zero floating wisps.
  const zCenter = 21;
  for (let x = 20; x <= 81; x++) {
    for (let z = 8; z <= 34; z++) {
      const dist = Math.abs(z - zCenter);
      const t = dist / 13;
      const baseH = Math.round(66 - t * 17); // 66 at ridge -> 49 at eave
      const stepTier = Math.floor(dist / 3) % 2;
      const thick = 4 + (dist < 4 ? 1 : 0);
      for (let dy = 0; dy < thick; dy++) {
        const y = baseH + dy;
        if (y >= GH) continue;
        const isRidge = dist <= 1 && dy >= thick - 2;
        const col = isRidge
          ? THATCH_RIDGE[(x + z) % THATCH_RIDGE.length]
          : (dy === thick - 1 && stepTier === 1
            ? THATCH_PAL[3]
            : thatchPaint(x, y, z));
        g.set(x, y, z, col, 'thatch');
      }
      // Occasional moss patches on sunlit upper thatch slope
      if (dist >= 3 && dist <= 9 && hash2(x, z, 811) > 0.94) {
        const my = baseH + thick;
        if (my < GH) {
          g.set(x, my - 1, z, MOSS_PAL[(x + z) % MOSS_PAL.length], 'foliage');
        }
      }
    }
  }

  // Wooden saddle cross-pins along the thatch ridge crest
  for (let x = 26; x <= 75; x += 8) {
    for (let z = 19; z <= 23; z++) {
      const y = 70 - Math.floor(Math.abs(z - 21) * 0.5);
      if (y < GH) g.set(x, y, z, OAK_PAL[2], 'timber');
    }
  }

  // 7. Low timber picket gate swung cleanly open to one side
  buildOpenPicketGate(g);

  return finish(id, g, ctx, {
    entryId: id,
    subGroup,
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = Object.freeze({
  id,
  name,
  nameZh,
  category: 'building',
  subGroup,
  voxelSizeMeters,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
});

export default entry;
