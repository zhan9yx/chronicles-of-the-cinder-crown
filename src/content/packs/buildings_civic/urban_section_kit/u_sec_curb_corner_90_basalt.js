import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_curb_corner_90_basalt';

export const spec = Object.freeze({
  id: entryId,
  nameZh: '玄武岩直角路沿转角',
  nameEn: 'Basalt 90-Degree Curb Corner',
  subGroup: 'curb_step',
  worldRole: 'street_prop',
  zones: Object.freeze(['commercial', 'inner_city', 'harbor']),
  voxelSizeMeters: 0.05,
  footprintM: Object.freeze([1.5, 0.35, 1.5]),
});

const W = 30;
const H = 7;
const D = 30;

// Quantized volcanic basalt, granite mortar, iron guard, brass bolt, damp silt & moss palettes
const BASALT_LIGHT = [0x4c5157, 0x545960, 0x5c6268, 0x646a71];
const BASALT_MID = [0x3d4247, 0x43484e, 0x494f55];
const BASALT_DARK = [0x2a2e33, 0x31363b, 0x373c42];
const MORTAR_DARK = 0x1e2125;
const SLAB_TOP = [0x585d63, 0x5f646b, 0x4f545a, 0x676d73];
const SILT_PAL = [0x342f29, 0x3d3730, 0x2a2621];
const MOSS_PAL = [0x3c5230, 0x475f38, 0x324528];
const IRON_PAL = [0x2c3036, 0x363b42, 0x424851];
const BRASS_PAL = [0x9f7f3c, 0xb89448];

function hash2(a, b, seed = 17) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, spec.voxelSizeMeters);
  const basaltWall = paint('ashlar', 0x444a50, {
    blockW: 8,
    blockD: 8,
    courseH: 3,
    mortar: true,
    variance: 0.08,
  });

  // 1. Solid grounded street & gutter sub-base (y = 0) across full footprint
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const gutterEdge = x >= 22 || z >= 22;
      if (gutterEdge) {
        const bx = Math.floor(x / 5);
        const bz = Math.floor(z / 5);
        const isJoint = x % 5 === 0 || z % 5 === 0;
        const c = isJoint
          ? MORTAR_DARK
          : BASALT_DARK[Math.floor(hash2(bx, bz, 31) * BASALT_DARK.length)];
        g.set(x, 0, z, c, isJoint ? 'stone' : 'ashlar');
      } else {
        const c = BASALT_DARK[Math.floor(hash2(x >> 2, z >> 2, 11) * BASALT_DARK.length)];
        g.set(x, 0, z, c, 'stone');
      }
    }
  }

  // 2. Street cobblestone apron on outer +X and +Z gutter flanks (y = 1)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const onStreetX = x >= 24;
      const onStreetZ = z >= 24;
      if (!onStreetX && !onStreetZ) continue;
      // Leave a recessed gutter channel right beside the curb toe (x=22..23 or z=22..23)
      const row = Math.floor(z / 4);
      const sx = x + ((row & 1) * 2);
      const bx = Math.floor(sx / 4);
      const bz = Math.floor(z / 4);
      const joint = (sx % 4 === 0) || (z % 4 === 0);
      if (joint) {
        const mossChance = hash2(x, z, 77);
        if ((x === 24 || z === 24) && mossChance < 0.24) {
          g.set(x, 0, z, MOSS_PAL[Math.floor(hash2(x, z, 83) * MOSS_PAL.length)], 'foliage');
        } else {
          g.set(x, 0, z, SILT_PAL[Math.floor(hash2(x, z, 89) * SILT_PAL.length)], 'soil');
        }
        continue;
      }
      const shade = BASALT_MID[Math.floor(hash2(bx, bz, 43) * BASALT_MID.length)];
      g.set(x, 1, z, shade, 'stone');
    }
  }

  // 3. Dry recessed gutter channel with damp silt & sparse crevice moss (x=22..23 or z=22..23)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const inGutterX = x >= 22 && x <= 23 && z <= 23;
      const inGutterZ = z >= 22 && z <= 23 && x <= 23;
      if (!inGutterX && !inGutterZ) continue;
      const h = hash2(x, z, 105);
      if (h < 0.22 && (x === 22 || z === 22)) {
        g.set(x, 0, z, MOSS_PAL[Math.floor(hash2(x, z, 109) * MOSS_PAL.length)], 'foliage');
      } else if (h < 0.72) {
        g.set(x, 0, z, SILT_PAL[Math.floor(hash2(x, z, 113) * SILT_PAL.length)], 'soil');
      } else {
        g.set(x, 0, z, BASALT_DARK[0], 'stone');
      }
    }
  }

  // 4. Sidewalk foundation & staggered basalt flagstones (x = 0..17, z = 0..17)
  for (let z = 0; z <= 17; z++) {
    for (let x = 0; x <= 17; x++) {
      for (let y = 1; y <= 3; y++) {
        const c = BASALT_MID[Math.floor(hash2(x >> 2, z >> 2, 13 + y * 5) * BASALT_MID.length)];
        g.set(x, y, z, c, 'stone');
      }
      const row = Math.floor(z / 6);
      const sx = x + ((row & 1) * 4);
      const col = Math.floor(sx / 8);
      const isJoint = (z % 6 === 0) || (sx % 8 === 0);
      if (isJoint) {
        const m = hash2(x, z, 131);
        if (m < 0.2) {
          g.set(x, 4, z, MOSS_PAL[Math.floor(hash2(x, z, 137) * MOSS_PAL.length)], 'foliage');
        } else if (m < 0.55) {
          g.set(x, 4, z, SILT_PAL[Math.floor(hash2(x, z, 139) * SILT_PAL.length)], 'soil');
        } else {
          g.set(x, 4, z, MORTAR_DARK, 'stone');
        }
      } else {
        const slab = SLAB_TOP[Math.floor(hash2(col, row, 149) * SLAB_TOP.length)];
        g.set(x, 4, z, slab, 'ashlar');
      }
    }
  }

  // 5. Heavy chamfered L-shaped basalt curb blocks (x=18..21 along z=0..21, z=18..21 along x=0..21)
  for (let z = 0; z <= 21; z++) {
    for (let x = 0; x <= 21; x++) {
      const onCurbX = x >= 18 && x <= 21;
      const onCurbZ = z >= 18 && z <= 21;
      if (!onCurbX && !onCurbZ) continue;

      const isOuterEdge = x === 21 || z === 21;
      const isInnerCorner = x === 18 && z === 18;
      // Individual dressed curb block joints every 7 voxels
      const jointX = onCurbZ && !onCurbX && (x % 7 === 0);
      const jointZ = onCurbX && !onCurbZ && (z % 7 === 0);
      const isJoint = jointX || jointZ || (x === 17 && z === 18);

      const blockIdx = onCurbX && !onCurbZ ? Math.floor(z / 7) : Math.floor(x / 7);
      const blockTone = BASALT_LIGHT[Math.floor(hash2(blockIdx, onCurbX ? 1 : 2, 163) * BASALT_LIGHT.length)];

      for (let y = 1; y <= 5; y++) {
        // Chamfered bullnose top edge along outer street faces
        if (y === 5 && isOuterEdge) continue;
        // Subtle street-wear chip along a couple of exposed outer curb voxels
        if (y === 5 && ((x === 20 && z === 9) || (z === 20 && x === 11))) continue;

        let c = y <= 1 ? BASALT_DARK[Math.floor(hash2(x, z, 173) * BASALT_DARK.length)] : blockTone;
        if (isJoint && y >= 1 && y <= 4) {
          c = MORTAR_DARK;
        } else if (y === 5) {
          // Sunlit worn top crown of the basalt curb
          c = BASALT_LIGHT[Math.min(BASALT_LIGHT.length - 1, Math.floor(hash2(blockIdx, 3, 179) * BASALT_LIGHT.length))];
        } else if (y === 4 && isOuterEdge) {
          // Subtle bevel face highlight
          c = basaltWall(x, y, z);
        }
        g.set(x, y, z, c, isJoint ? 'stone' : 'ashlar');
      }

      // Inner curb seam silt/moss accent at sidewalk joint
      if (isInnerCorner) {
        g.set(x, 4, z, SILT_PAL[0], 'soil');
      }
    }
  }

  // 6. Heavy dressed corner guard quoin stone (x=18..20, z=18..20, rising to y=6)
  //    flush inside the y=5 bullnose chamfer with forged-iron rub-strap & brass rivets below
  for (let z = 18; z <= 21; z++) {
    for (let x = 18; x <= 21; x++) {
      // Keep y=6 strictly inside the y=5 chamfered footprint (zero overhang)
      const dist = (x - 18) + (z - 18);
      if (x < 21 && z < 21 && dist <= 3) {
        const capTone = dist === 3 ? BASALT_MID[2] : BASALT_LIGHT[3];
        g.set(x, 6, z, capTone, 'ashlar');
      }
      // Subtle iron rub-guard band around the exposed 90-degree corner at y=2..4
      if ((x === 21 && z >= 19 && z <= 21) || (z === 21 && x >= 19 && x <= 21)) {
        for (let y = 2; y <= 3; y++) {
          const ironTone = IRON_PAL[(x + z + y) % IRON_PAL.length];
          g.set(x, y, z, ironTone, y === 3 ? 'forged_metal' : 'iron');
        }
      }
    }
  }
  // Brass corner anchor studs on the iron rub-guard
  g.set(21, 3, 21, BRASS_PAL[1], 'brass');
  g.set(21, 2, 19, BRASS_PAL[0], 'brass');
  g.set(19, 2, 21, BRASS_PAL[0], 'brass');

  // 7. Recessed dry stormwater scupper notch along +Z curb face (x=9..12)
  for (let x = 9; x <= 12; x++) {
    g.clear(x, 2, 21);
    g.clear(x, 3, 21);
    g.set(x, 1, 21, SILT_PAL[0], 'soil');
    g.set(x, 1, 20, SILT_PAL[1], 'soil');
  }
  // Iron vertical grate bars across the scupper opening
  g.set(10, 2, 21, IRON_PAL[0], 'iron');
  g.set(10, 3, 21, IRON_PAL[1], 'iron');
  g.set(12, 2, 21, IRON_PAL[0], 'iron');
  g.set(12, 3, 21, IRON_PAL[1], 'iron');

  // 8. Additional crevice moss clusters along curb-gutter junction
  const mossSpots = [
    [22, 1, 4], [22, 1, 14], [22, 1, 15], [4, 1, 22], [13, 1, 22], [14, 1, 22], [22, 1, 22],
  ];
  for (let i = 0; i < mossSpots.length; i++) {
    const [mx, my, mz] = mossSpots[i];
    g.set(mx, my, mz, MOSS_PAL[i % MOSS_PAL.length], 'foliage');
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
