import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_curb_drop_ramp_wagon';

export const spec = Object.freeze({
  id: entryId,
  nameZh: '马车降坡石砌路沿坡道',
  nameEn: 'Stone Wagon Drop-Curb Ramp',
  subGroup: 'curb_step',
  worldRole: 'street_prop',
  zones: Object.freeze(['commercial', 'artisan', 'harbor']),
  voxelSizeMeters: 0.05,
  footprintM: Object.freeze([2.4, 0.35, 1.4]),
});

const W = 48;
const H = 7;
const D = 28;

// Quantized granite/basalt ramp, sandstone cheek curb, iron rub-plate, brass rivet, silt & moss palettes
const GRANITE_LIGHT = [0x918c84, 0x9b958c, 0x858078, 0xa39d94];
const GRANITE_MID = [0x706c66, 0x78746d, 0x67635e];
const GRANITE_DARK = [0x4c4a46, 0x55524d, 0x42403d];
const BASALT_WING = [0x474c52, 0x50565c, 0x3d4248];
const MORTAR_DARK = 0x2c2a27;
const RUT_WORN = [0x585550, 0x615d57];
const IRON_PAL = [0x2f343a, 0x3a4048, 0x454c55];
const BRASS_PAL = [0xa6833e, 0xbd974a];
const SILT_PAL = [0x3b342b, 0x453d33, 0x2f2922];
const MOSS_PAL = [0x3d5430, 0x486138, 0x334728];

function hash2(a, b, seed = 41) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, spec.voxelSizeMeters);

  // 1. Solid grounded sub-base at y = 0 across the entire footprint
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const c = GRANITE_DARK[Math.floor(hash2(x >> 2, z >> 2, 13) * GRANITE_DARK.length)];
      g.set(x, 0, z, c, 'stone');
    }
  }

  // 2. Central masonry wagon ramp (x = 9..38) sloping from sidewalk (z = 0..5, y = 5)
  //    down to street gutter apron (z = 22..27, y = 1)
  for (let z = 0; z < D; z++) {
    for (let x = 9; x <= 38; x++) {
      let topY;
      if (z <= 5) {
        topY = 5;
      } else if (z >= 22) {
        topY = 1;
      } else {
        const t = (z - 5) / 17;
        topY = Math.round(5 - t * 4);
      }

      // Twin worn wagon-wheel ruts aligned along typical axle gauge
      const inLeftRut = x >= 15 && x <= 18 && z >= 6 && z <= 21;
      const inRightRut = x >= 29 && x <= 32 && z >= 6 && z <= 21;
      const inRut = inLeftRut || inRightRut;

      // Transverse anti-slip corduroy stone ribs on the slope outside the ruts
      const isRib = !inRut && z >= 7 && z <= 20 && (z % 3 === 0);
      const col = Math.floor(x / 6);
      const isJointX = x % 6 === 0;
      const isJointZ = z % 3 === 0;

      for (let y = 1; y <= topY; y++) {
        if (y === topY) {
          if (z >= 22) {
            // Gutter apron paving
            const isGutterSlot = z === 22 || z === 23;
            if (isGutterSlot && (isJointX || hash2(x, z, 67) < 0.35)) {
              const moss = hash2(x, z, 71) < 0.25;
              g.set(x, y, z, moss ? MOSS_PAL[0] : SILT_PAL[Math.floor(hash2(x, z, 73) * SILT_PAL.length)], moss ? 'foliage' : 'soil');
            } else {
              const c = GRANITE_DARK[Math.floor(hash2(col, z >> 1, 79) * GRANITE_DARK.length)];
              g.set(x, y, z, c, 'stone');
            }
          } else if (inRut) {
            const c = RUT_WORN[Math.floor(hash2(x, z >> 1, 83) * RUT_WORN.length)];
            g.set(x, y, z, c, 'ashlar');
          } else if (isJointX) {
            const moss = z >= 18 && hash2(x, z, 89) < 0.25;
            g.set(x, y, z, moss ? MOSS_PAL[1] : MORTAR_DARK, moss ? 'foliage' : 'stone');
          } else if (isRib) {
            g.set(x, y, z, GRANITE_LIGHT[Math.min(3, Math.floor(hash2(col, z, 97) * GRANITE_LIGHT.length))], 'ashlar');
          } else if (isJointZ && z > 5) {
            g.set(x, y, z, MORTAR_DARK, 'stone');
          } else {
            const c = GRANITE_LIGHT[Math.floor(hash2(col, Math.floor(z / 3), 101) * GRANITE_LIGHT.length)];
            g.set(x, y, z, c, 'ashlar');
          }
        } else {
          const c = GRANITE_MID[Math.floor(hash2(x >> 2, y + (z >> 2), 107) * GRANITE_MID.length)];
          g.set(x, y, z, c, 'stone');
        }
      }
    }
  }

  // 3. Flanking raised sidewalk wings & sloped basalt cheek curbs (x = 0..8 and x = 39..47)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const leftWing = x <= 8;
      const rightWing = x >= 39;
      if (!leftWing && !rightWing) continue;

      const isInnerCheek = x === 8 || x === 39;
      const isOuterEnd = x === 0 || x === 47;
      const isStreetCurb = z >= 19 && z <= 22;
      const isGutter = z >= 23;

      if (isGutter) {
        const bx = Math.floor(x / 4);
        const joint = (x % 4 === 0) || (z % 4 === 0);
        if (joint && z === 23 && hash2(x, z, 131) < 0.45) {
          g.set(x, 0, z, MOSS_PAL[Math.floor(hash2(x, z, 137) * MOSS_PAL.length)], 'foliage');
        } else if (z === 23) {
          g.set(x, 0, z, SILT_PAL[Math.floor(hash2(x, z, 139) * SILT_PAL.length)], 'soil');
        } else {
          g.set(x, 1, z, GRANITE_DARK[Math.floor(hash2(bx, z >> 1, 149) * GRANITE_DARK.length)], 'stone');
        }
        continue;
      }

      if (isStreetCurb) {
        // Raised bullnose curb edge along flanking wings
        for (let y = 1; y <= 5; y++) {
          if (y === 5 && z === 22) continue;
          const joint = (x % 5 === 0) && y <= 4;
          const c = joint
            ? MORTAR_DARK
            : BASALT_WING[Math.floor(hash2(Math.floor(x / 5), y, 151) * BASALT_WING.length)];
          g.set(x, y, z, c, joint ? 'stone' : 'ashlar');
        }
      } else {
        // Raised sidewalk decking on wing (z = 0..18)
        for (let y = 1; y <= 4; y++) {
          g.set(x, y, z, GRANITE_MID[Math.floor(hash2(x >> 2, z >> 2, 163 + y) * GRANITE_MID.length)], 'stone');
        }
        const row = Math.floor(z / 5);
        const isSlabJoint = (z % 5 === 0) || (x % 4 === 0);
        g.set(
          x,
          5,
          z,
          isSlabJoint ? MORTAR_DARK : GRANITE_LIGHT[Math.floor(hash2(x >> 2, row, 173) * GRANITE_LIGHT.length)],
          isSlabJoint ? 'stone' : 'ashlar'
        );
      }

      // Elevated dressed cheek guard wall bordering the wagon ramp opening (x=7..8 and x=39..40)
      if ((x === 7 || x === 8 || x === 39 || x === 40) && z <= 18) {
        let cheekTop = 6;
        if (z >= 15) cheekTop = 5;
        if (isInnerCheek && z === 18) cheekTop = 4;
        for (let y = 5; y <= cheekTop; y++) {
          const c = BASALT_WING[(x + y + (z >> 2)) % BASALT_WING.length];
          g.set(x, y, z, c, 'ashlar');
        }
      }

      // Iron corner wheel-deflector strips protecting the ramp cheek edges
      if (isInnerCheek && z >= 13 && z <= 21) {
        const yMax = z <= 15 ? 4 : z <= 18 ? 3 : 2;
        for (let y = 1; y <= yMax; y++) {
          g.set(x, y, z, IRON_PAL[(y + z) % IRON_PAL.length], y === yMax ? 'forged_metal' : 'iron');
        }
      }

      // Subtle brass anchor bolt on outer wing coping edge
      if (isOuterEnd && z === 19) {
        g.set(x, 5, z, BRASS_PAL[0], 'brass');
      }
    }
  }

  // 4. Forged iron tie bolts / rivets on cheek guard plates
  g.set(8, 3, 14, BRASS_PAL[1], 'brass');
  g.set(8, 2, 18, BRASS_PAL[0], 'brass');
  g.set(39, 3, 14, BRASS_PAL[1], 'brass');
  g.set(39, 2, 18, BRASS_PAL[0], 'brass');

  // 5. Damp silt & moss pockets tucked neatly into both cheek-gutter corners
  const mossSpots = [
    [9, 1, 22], [10, 1, 22], [37, 1, 22], [38, 1, 22],
    [8, 1, 23], [39, 1, 23], [6, 1, 23], [41, 1, 23],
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
