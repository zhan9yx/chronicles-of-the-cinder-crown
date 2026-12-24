import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_gutter_grate_cast_iron_straight';
export const VOXEL_SIZE = 0.05;

const W = 40; // 2.00m
const H = 5;  // 0.25m
const D = 12; // 0.60m

export const spec = Object.freeze({
  id: entryId,
  nameZh: '直段铸铁排水明沟格栅',
  subGroup: 'drainage',
  worldRole: 'street_prop',
  zones: Object.freeze(['commercial', 'inner_city', 'market']),
  footprintM: Object.freeze([2.0, 0.25, 0.6]),
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([W, H, D]),
  dryShell: true,
});

function hash2(x, z, seed = 53) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const stoneCurb = paint('ashlar', 0x6c7278, { blockW: 10, blockD: 4, courseH: 2, variance: 0.06 });
const stoneDamp = paint('ashlar', 0x3b4046, { blockW: 8, blockD: 4, courseH: 2, variance: 0.05 });
const siltSoil = paint('plaster', 0x3f372d, { variance: 0.07 });
const sandGrit = paint('plaster', 0x6c6252, { variance: 0.05 });
const ironFrame = paint('metal', 0x2c3138, { variance: 0.06 });
const ironBar = paint('metal', 0x3e454e, { variance: 0.05 });
const ironRust = paint('metal', 0x513c31, { variance: 0.05 });
const brassRivet = paint('metal', 0x917343, { variance: 0.04 });
const mossColor = paint('plaster', 0x3a4d32, { variance: 0.07 });

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Strictly dry-shell recessed stone trough floor at y = 0 (ZERO static water)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const inTrough = z >= 3 && z <= 8;
      if (inTrough) {
        const h = hash2(x, z, 17);
        if (h > 0.68) {
          g.set(x, 0, z, siltSoil(x, 0, z), 'soil');
        } else if (h < 0.16) {
          g.set(x, 0, z, sandGrit(x, 0, z), 'sand');
        } else {
          g.set(x, 0, z, stoneDamp(x, 0, z), 'stone');
        }
      } else {
        g.set(x, 0, z, stoneCurb(x, 0, z), 'ashlar');
      }
    }
  }

  // Dry stone cheek walls along both edges (z = 0..2 and z = 9..11) creating recessed sump cavity
  for (let x = 0; x < W; x++) {
    const isJoint = x === 10 || x === 20 || x === 30;
    for (let y = 1; y <= 3; y++) {
      for (const z of [0, 1, 10, 11]) {
        const c = isJoint ? siltSoil(x, y, z) : stoneCurb(x, y, z);
        g.set(x, y, z, c, isJoint ? 'soil' : 'ashlar');
      }
    }
    // Lower damp inner ledge at z = 2 and z = 9 supporting iron bearing frame
    for (const z of [2, 9]) {
      g.set(x, 1, z, stoneDamp(x, 1, z), 'stone');
      g.set(x, 2, z, stoneDamp(x, 2, z), 'stone');
    }

    // Top stone curb coping at y = 4 with subtle outer chamfered joints
    for (const z of [0, 1, 10, 11]) {
      const isOuterEdge = z === 0 || z === 11;
      if (isOuterEdge && isJoint) continue; // recessed mortar chip on outer lip
      const col = isJoint ? siltSoil(x, 4, z) : stoneCurb(x, 4, z);
      g.set(x, 4, z, col, isJoint ? 'soil' : 'stone');
    }
  }

  // Small moss flecks and dry silt pockets tucked in curb crevices
  for (let x = 1; x < W - 1; x++) {
    for (const z of [1, 10]) {
      const h = hash2(x, z, 91);
      if (h > 0.87) {
        g.set(x, 4, z, mossColor(x, 4, z), 'foliage');
      }
    }
    const ch = hash2(x, 5, 61);
    if (ch > 0.88 && x > 2 && x < W - 3) {
      g.set(x, 1, 5, siltSoil(x, 1, 5), 'soil');
      if (ch > 0.94) g.set(x, 1, 6, sandGrit(x, 1, 6), 'sand');
    }
  }

  // Cast-iron bearing frame rails (z = 2 and z = 9) at y = 3..4 + end cross-rails + mid-flange
  for (let x = 0; x < W; x++) {
    for (const z of [2, 9]) {
      const isRust = hash2(x, z, 31) > 0.82;
      g.set(x, 3, z, isRust ? ironRust(x, 3, z) : ironFrame(x, 3, z), 'iron');
      g.set(x, 4, z, isRust ? ironRust(x, 4, z) : ironFrame(x, 4, z), 'forged_metal');
    }
  }

  // Riveted bosses along both cast-iron bearing rails
  for (const rx of [3, 9, 15, 24, 30, 36]) {
    for (const rz of [2, 9]) {
      g.set(rx, 4, rz, brassRivet(rx, 4, rz), 'brass');
    }
  }

  // Solid end cross-frame bars and center bolted splice plate between twin grate sections
  for (const fx of [0, 1, 19, 20, 38, 39]) {
    for (let z = 2; z <= 9; z++) {
      g.set(fx, 3, z, ironFrame(fx, 3, z), 'iron');
      g.set(fx, 4, z, ironBar(fx, 4, z), 'forged_metal');
    }
  }
  // Center splice plate rivets
  g.set(19, 4, 3, brassRivet(19, 4, 3), 'brass');
  g.set(20, 4, 8, brassRivet(20, 4, 8), 'brass');

  // Thin central longitudinal spine rib (z = 5) connecting grate bars cleanly
  for (let x = 2; x <= 37; x++) {
    g.set(x, 3, 5, ironFrame(x, 3, 5), 'iron');
  }

  // Crisp slotted transverse cast-iron grate bars spanning open trough (z = 3..8)
  // Open 2-voxel wide slots clearly expose the recessed dry stone/silt sump cavity below
  const barXs = [3, 6, 9, 12, 15, 17, 22, 24, 27, 30, 33, 36];
  for (const bx of barXs) {
    for (let z = 3; z <= 8; z++) {
      const wear = (z === 4 || z === 7) && hash2(bx, z, 23) > 0.65;
      g.set(bx, 3, z, ironFrame(bx, 3, z), 'iron');
      g.set(bx, 4, z, wear ? ironRust(bx, 4, z) : ironBar(bx, 4, z), wear ? 'iron' : 'forged_metal');
    }
  }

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
