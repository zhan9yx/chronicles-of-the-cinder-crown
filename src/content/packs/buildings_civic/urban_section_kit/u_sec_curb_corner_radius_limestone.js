import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_curb_corner_radius_limestone';

export const spec = Object.freeze({
  id: entryId,
  nameZh: '石灰岩弧形路沿转角',
  nameEn: 'Limestone Curved Radius Curb Corner',
  subGroup: 'curb_step',
  worldRole: 'street_prop',
  zones: Object.freeze(['inner_city', 'plaza', 'commercial']),
  voxelSizeMeters: 0.05,
  footprintM: Object.freeze([2.0, 0.35, 2.0]),
});

const W = 40;
const H = 7;
const D = 40;

// Quantized civic limestone, warm cream ashlar, dark slate inlay, gutter silt, moss & brass palettes
const LIME_LIGHT = [0xd8ccb4, 0xd0c2a7, 0xc7b89c, 0xdfd4be];
const LIME_MID = [0xbdae92, 0xb4a487, 0xaa9a7e];
const LIME_DARK = [0x8c7f68, 0x7f735e, 0x736854];
const MORTAR_WARM = 0x5c5345;
const SLATE_BAND = [0x4c545e, 0x57606b, 0x424a53];
const ROAD_COBBLE = [0x606266, 0x696c70, 0x56595d, 0x717478];
const SILT_PAL = [0x3c352d, 0x463e34, 0x312b24];
const MOSS_PAL = [0x445c34, 0x506a3d, 0x374c2a];
const BRASS_PAL = [0xb69044, 0xc8a152];
const IRON_PAL = [0x32373e, 0x3e444d];

function hash2(a, b, seed = 29) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, spec.voxelSizeMeters);
  const limeTex = paint('ashlar', 0xc9ba9e, {
    blockW: 8,
    blockD: 8,
    courseH: 3,
    mortar: true,
    variance: 0.07,
  });

  // Quarter-circle corner centered at (0, 0)
  const R_INNER = 25.5;
  const R_CURB = 31.0;
  const R_GUTTER = 33.5;

  // 1. Grounded base slab (y = 0) across full footprint
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const r = Math.hypot(x + 0.5, z + 0.5);
      if (r <= R_CURB) {
        g.set(x, 0, z, LIME_DARK[Math.floor(hash2(x >> 2, z >> 2, 19) * LIME_DARK.length)], 'stone');
      } else if (r <= R_GUTTER) {
        const h = hash2(x, z, 23);
        if (h < 0.24) {
          g.set(x, 0, z, MOSS_PAL[Math.floor(hash2(x, z, 37) * MOSS_PAL.length)], 'foliage');
        } else if (h < 0.78) {
          g.set(x, 0, z, SILT_PAL[Math.floor(hash2(x, z, 41) * SILT_PAL.length)], 'soil');
        } else {
          g.set(x, 0, z, ROAD_COBBLE[0], 'stone');
        }
      } else {
        const bx = Math.floor(x / 4);
        const bz = Math.floor(z / 4);
        const joint = (x % 4 === 0) || (z % 4 === 0);
        g.set(x, 0, z, joint ? SILT_PAL[1] : ROAD_COBBLE[Math.floor(hash2(bx, bz, 53) * ROAD_COBBLE.length)], joint ? 'soil' : 'stone');
      }
    }
  }

  // 2. Street cobblestone fan outside the curved gutter (y = 1)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const r = Math.hypot(x + 0.5, z + 0.5);
      if (r <= R_GUTTER) continue;
      const angle = Math.atan2(z + 0.5, x + 0.5);
      const sector = Math.floor(angle / 0.14);
      const ring = Math.floor(r / 3.5);
      const isRadialJoint = Math.abs((angle / 0.14) - Math.round(angle / 0.14)) < 0.08;
      const isRingJoint = Math.abs((r / 3.5) - Math.round(r / 3.5)) < 0.12;
      if (isRadialJoint || isRingJoint) {
        if (r < R_GUTTER + 2.0 && hash2(x, z, 71) < 0.3) {
          g.set(x, 0, z, MOSS_PAL[Math.floor(hash2(x, z, 73) * MOSS_PAL.length)], 'foliage');
        }
        continue;
      }
      const c = ROAD_COBBLE[Math.floor(hash2(sector, ring, 79) * ROAD_COBBLE.length)];
      g.set(x, 1, z, c, 'stone');
    }
  }

  // 3. Radial sidewalk apron inside the curved curb (y = 1..4)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const r = Math.hypot(x + 0.5, z + 0.5);
      if (r > R_INNER) continue;

      for (let y = 1; y <= 3; y++) {
        g.set(x, y, z, LIME_MID[Math.floor(hash2(x >> 3, z >> 3, 101 + y * 7) * LIME_MID.length)], 'stone');
      }

      // Decorative contrasting slate inlay band following the curve
      const inSlateBand = r >= 18.5 && r <= 20.5;
      const row = Math.floor(z / 5);
      const sx = x + ((row & 1) * 3);
      const isFlagJoint = (z % 5 === 0) || (sx % 6 === 0);

      if (inSlateBand) {
        const angle = Math.atan2(z + 0.5, x + 0.5);
        const seg = Math.floor(angle / 0.18);
        const isSegJoint = Math.abs((angle / 0.18) - Math.round(angle / 0.18)) < 0.06;
        g.set(
          x,
          4,
          z,
          isSegJoint ? MORTAR_WARM : SLATE_BAND[Math.floor(hash2(seg, 1, 113) * SLATE_BAND.length)],
          isSegJoint ? 'stone' : 'tile'
        );
      } else if (isFlagJoint) {
        const h = hash2(x, z, 127);
        if (h < 0.16 && r > 12) {
          g.set(x, 4, z, MOSS_PAL[Math.floor(hash2(x, z, 131) * MOSS_PAL.length)], 'foliage');
        } else {
          g.set(x, 4, z, MORTAR_WARM, 'stone');
        }
      } else {
        const bx = Math.floor(sx / 6);
        const c = LIME_LIGHT[Math.floor(hash2(bx, row, 137) * LIME_LIGHT.length)];
        g.set(x, 4, z, c, 'ashlar');
      }
    }
  }

  // 4. Curved radial limestone curb blocks (R_INNER < r <= R_CURB) with chamfered bullnose edge
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const r = Math.hypot(x + 0.5, z + 0.5);
      if (r <= R_INNER || r > R_CURB) continue;

      const angle = Math.atan2(z + 0.5, x + 0.5);
      const voussoirCount = 6;
      const u = (angle / (Math.PI * 0.5)) * voussoirCount;
      const vIdx = Math.floor(u);
      const vFrac = u - vIdx;
      const isRadialJoint = vFrac < 0.06 || vFrac > 0.94;
      const isOuterLip = r > R_CURB - 1.1;

      const blockTone = LIME_LIGHT[Math.floor(hash2(vIdx, 5, 167) * LIME_LIGHT.length)];
      for (let y = 1; y <= 5; y++) {
        if (y === 5 && isOuterLip) continue;
        // Occasional weathering chip on outer curve face
        if (y === 5 && r > R_CURB - 2.0 && hash2(x, z, 179) < 0.04) continue;

        let c = y <= 1 ? LIME_DARK[Math.floor(hash2(x, z, 181) * LIME_DARK.length)] : blockTone;
        if (isRadialJoint && y <= 4) {
          c = MORTAR_WARM;
        } else if (y === 5) {
          c = limeTex(x, y, z);
        }
        g.set(x, y, z, c, isRadialJoint ? 'stone' : 'ashlar');
      }
    }
  }

  // 5. Raised civic corner keystone coping crown along the center arc (y = 6)
  //    gives refined vertical silhouette and matches 0.35m height envelope
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const r = Math.hypot(x + 0.5, z + 0.5);
      const angle = Math.atan2(z + 0.5, x + 0.5);
      if (r >= R_INNER + 0.8 && r <= R_CURB - 2.0 && angle >= 0.42 && angle <= 1.15) {
        const capTone = (angle > 0.72 && angle < 0.85) ? LIME_LIGHT[3] : LIME_LIGHT[0];
        g.set(x, 6, z, capTone, 'ashlar');
      }
    }
  }

  // 6. Civic brass survey markers & wrought-iron curb tie-staples spanning key joints
  const brassMarkers = [
    [22, 6, 17],
    [17, 6, 22],
    [20, 6, 20],
  ];
  for (const [bx, by, bz] of brassMarkers) {
    g.set(bx, by, bz, BRASS_PAL[1], 'brass');
  }

  // Forged iron tie-clamps bridging inner joint seams on the curb top
  for (const a of [Math.PI / 6, Math.PI / 3]) {
    const ix = Math.round(Math.cos(a) * (R_INNER + 1.4));
    const iz = Math.round(Math.sin(a) * (R_INNER + 1.4));
    g.set(ix, 5, iz, IRON_PAL[0], 'forged_metal');
    g.set(ix, 5, iz + 1, IRON_PAL[1], 'iron');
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
