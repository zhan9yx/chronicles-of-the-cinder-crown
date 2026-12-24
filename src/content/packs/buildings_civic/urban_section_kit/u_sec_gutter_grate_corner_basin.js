import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_gutter_grate_corner_basin';
export const VOXEL_SIZE = 0.05;

const W = 20; // 1.00m
const H = 7;  // 0.35m
const D = 20; // 1.00m

export const spec = Object.freeze({
  id: entryId,
  nameZh: '转角雨水集水井铸铁箅',
  subGroup: 'drainage',
  worldRole: 'street_prop',
  zones: Object.freeze(['commercial', 'plaza', 'harbor']),
  footprintM: Object.freeze([1.0, 0.35, 1.0]),
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([W, H, D]),
  dryShell: true,
});

function hash2(x, z, seed = 67) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const stoneRim = paint('ashlar', 0x6b7178, { blockW: 6, blockD: 6, courseH: 2, variance: 0.06 });
const stoneSump = paint('ashlar', 0x353a40, { blockW: 5, blockD: 5, courseH: 2, variance: 0.05 });
const siltSoil = paint('plaster', 0x3e362b, { variance: 0.07 });
const sandGrit = paint('plaster', 0x6e6454, { variance: 0.06 });
const ironFrame = paint('metal', 0x2b3036, { variance: 0.06 });
const ironBar = paint('metal', 0x414852, { variance: 0.05 });
const ironRust = paint('metal', 0x503b30, { variance: 0.05 });
const brassRivet = paint('metal', 0x987846, { variance: 0.04 });
const mossColor = paint('plaster', 0x3a4d32, { variance: 0.07 });

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Strictly dry-shell catch-basin floor at y = 0 (ZERO static water)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      // Slightly chamfer outer street corner at (-X, -Z) and back corner at (+X, +Z)
      if (x === 0 && z === 0) continue;
      const inSump = x >= 4 && x <= 15 && z >= 4 && z <= 15;
      if (inSump) {
        const h = hash2(x, z, 19);
        if (h > 0.62) {
          g.set(x, 0, z, siltSoil(x, 0, z), 'soil');
        } else if (h < 0.18) {
          g.set(x, 0, z, sandGrit(x, 0, z), 'sand');
        } else {
          g.set(x, 0, z, stoneSump(x, 0, z), 'stone');
        }
      } else {
        g.set(x, 0, z, stoneRim(x, 0, z), 'ashlar');
      }
    }
  }

  // Scattered dry silt and pebble debris inside the sump bottom (y = 1)
  for (let z = 5; z <= 14; z++) {
    for (let x = 5; x <= 14; x++) {
      const h = hash2(x, z, 83);
      if (h > 0.88) {
        g.set(x, 1, z, siltSoil(x, 1, z), 'soil');
      } else if (h < 0.08) {
        g.set(x, 1, z, sandGrit(x, 1, z), 'sand');
      }
    }
  }

  // Dressed stone catch-basin walls enclosing the hollow sump pit (y = 1..5)
  for (let y = 1; y <= 5; y++) {
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        if (x === 0 && z === 0) continue;
        const inSump = x >= 4 && x <= 15 && z >= 4 && z <= 15;
        if (inSump) continue;

        // Carve two perpendicular dry gutter inlet notches on -X (x=0..3) and -Z (z=0..3)
        // so straight gutter grates join flush into this corner catch basin
        const inWestInlet = x <= 3 && z >= 8 && z <= 11 && y >= 2 && y <= 4;
        const inNorthInlet = z <= 3 && x >= 8 && x <= 11 && y >= 2 && y <= 4;
        if (inWestInlet || inNorthInlet) {
          if (y === 2 && (z === 8 || z === 11 || x === 8 || x === 11)) {
            g.set(x, y, z, stoneSump(x, y, z), 'stone');
          }
          continue;
        }

        const isInnerWall = x === 3 || x === 16 || z === 3 || z === 16;
        const isCourseLine = y === 3 && !isInnerWall;
        const col = isInnerWall
          ? stoneSump(x, y, z)
          : (isCourseLine ? stoneSump(x, y, z) : stoneRim(x, y, z));
        g.set(x, y, z, col, isInnerWall || isCourseLine ? 'stone' : 'ashlar');
      }
    }
  }

  // Chamfered stone coping rim around the top perimeter (y = 6), slightly taller on +X/+Z corner apron
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      if ((x === 0 || x === W - 1) && (z === 0 || z === D - 1)) continue;
      const inFrame = x >= 3 && x <= 16 && z >= 3 && z <= 16;
      if (inFrame) continue;
      const isMortar = (x === 9 || x === 10 || z === 9 || z === 10);
      const col = isMortar ? siltSoil(x, 6, z) : stoneRim(x, 6, z);
      g.set(x, 6, z, col, isMortar ? 'soil' : 'stone');
    }
  }

  // Moss flecks tucked along the damp stone coping seams
  for (let z = 1; z < D - 1; z++) {
    for (let x = 1; x < W - 1; x++) {
      if (x >= 3 && x <= 16 && z >= 3 && z <= 16) continue;
      if ((x === 2 || z === 2 || x === 17 || z === 17) && hash2(x, z, 41) > 0.85) {
        g.set(x, 6, z, mossColor(x, 6, z), 'foliage');
      }
    }
  }

  // Recessed heavy cast-iron square basin frame seated at y = 5..6 (x=3..16, z=3..16)
  for (let z = 3; z <= 16; z++) {
    for (let x = 3; x <= 16; x++) {
      const onOuter = x === 3 || x === 16 || z === 3 || z === 16;
      if (!onOuter) continue;
      const isRust = hash2(x, z, 29) > 0.80;
      g.set(x, 5, z, isRust ? ironRust(x, 5, z) : ironFrame(x, 5, z), 'iron');
      g.set(x, 6, z, isRust ? ironRust(x, 6, z) : ironBar(x, 6, z), 'forged_metal');
    }
  }

  // Corner and mid-edge brass rivets around the iron basin frame
  const rivets = [
    [3, 6, 3], [16, 6, 3], [3, 6, 16], [16, 6, 16],
    [9, 6, 3], [10, 6, 16], [3, 6, 10], [16, 6, 9],
  ];
  for (const [rx, ry, rz] of rivets) {
    g.set(rx, ry, rz, brassRivet(rx, ry, rz), 'brass');
  }

  // Crisp slotted cast-iron basin grate bars (y = 5..6) spanning x=4..15, z=4..15
  // Central locking crossbar & lift-hole boss at center (x=9..10, z=9..10)
  for (let x = 4; x <= 15; x++) {
    for (const z of [9, 10]) {
      g.set(x, 5, z, ironFrame(x, 5, z), 'iron');
    }
  }
  for (const bx of [5, 8, 11, 14]) {
    for (let z = 4; z <= 15; z++) {
      const isWear = hash2(bx, z, 37) > 0.72;
      g.set(bx, 5, z, ironFrame(bx, 5, z), 'iron');
      g.set(bx, 6, z, isWear ? ironRust(bx, 6, z) : ironBar(bx, 6, z), isWear ? 'iron' : 'forged_metal');
    }
  }

  // Cross-brace ribs at y = 6 framing the central inspection boss
  for (let x = 4; x <= 15; x++) {
    if (x >= 9 && x <= 10) continue; // small center lift slot
    g.set(x, 6, 9, ironBar(x, 6, 9), 'forged_metal');
  }
  // Central square cast-iron collar boss rivets seated solidly on the cross-brace shoulders
  g.set(8, 6, 9, brassRivet(8, 6, 9), 'brass');
  g.set(11, 6, 9, brassRivet(11, 6, 9), 'brass');

  return finish(id, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
