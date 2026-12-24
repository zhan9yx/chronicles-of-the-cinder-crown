import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_manhole_ornate_city_seal';

const VOXEL_SIZE = 0.05;
const DIM_X = 24;
const DIM_Y = 4;
const DIM_Z = 24;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '城徽浮雕重型铸铁窨井盖',
  subGroup: 'drainage',
  worldRole: 'street_prop',
  voxelSizeMeters: VOXEL_SIZE,
  footprintM: Object.freeze([1.2, 0.2, 1.2]),
  zones: Object.freeze(['plaza', 'inner_city', 'commercial']),
  dryShell: true,
});

const STONE_LIGHT = 0xb2aa9c;
const STONE_WARM = 0x9f9685;
const STONE_MID = 0x898276;
const STONE_COOL = 0x706e69;
const STONE_MORTAR = 0x48453f;
const STONE_DAMP = 0x393834;

const IRON_DARK = 0x25282c;
const IRON_MID = 0x353a40;
const IRON_LIGHT = 0x4b5159;
const IRON_SHIMMER = 0x626973;
const IRON_RUST = 0x5c3e2a;

const BRASS_BRIGHT = 0xc9a354;
const BRASS_MID = 0xa3803c;
const BRASS_DARK = 0x785b2a;

const SILT_DARK = 0x2c2720;
const MOSS_DARK = 0x3a4d2a;
const MOSS_LIGHT = 0x566e3a;

const CX = 11.5;
const CZ = 11.5;

function hash2(a, b, seed = 23) {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const ashlarPaint = paint('ashlar', STONE_MID, { plane: 'xz', blockW: 12, blockD: 12, mortar: true });

  // 1. Solid grounded stone foundation & dry sump base at y = 0 (minY === 0)
  for (let z = 0; z < DIM_Z; z += 1) {
    for (let x = 0; x < DIM_X; x += 1) {
      const r = Math.hypot(x - CX, z - CZ);
      const h = hash2(x, z, 11);
      if (r <= 7.2) {
        g.set(x, 0, z, h < 0.5 ? SILT_DARK : IRON_DARK, h < 0.5 ? 'soil' : 'stone');
      } else {
        g.set(x, 0, z, h < 0.45 ? STONE_DAMP : STONE_COOL, 'stone');
      }
    }
  }

  // 2. Square-to-octagonal dressed stone surround collar (y = 1..3)
  for (let z = 0; z < DIM_Z; z += 1) {
    for (let x = 0; x < DIM_X; x += 1) {
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - CZ);
      const r = Math.hypot(dx, dz);
      const distOuter = Math.min(x, DIM_X - 1 - x, z, DIM_Z - 1 - z);
      const isJoint = (x === 11 || x === 12 || z === 11 || z === 12) && r >= 8.5;

      if (r >= 7.8) {
        // Solid stone bed at y = 1
        g.set(x, 1, z, isJoint ? STONE_MORTAR : STONE_COOL, 'ashlar');
        // Raised stone collar at y = 2
        if (r >= 8.5) {
          g.set(x, 2, z, isJoint ? STONE_MORTAR : ashlarPaint(x, 2, z), 'ashlar');
        } else {
          // Cast-iron seating flange around the manhole rim
          g.set(x, 2, z, IRON_DARK, 'iron');
        }
        // Octagonal chamfered curb ring at y = 3
        const octDist = Math.max(dx, dz, (dx + dz) * 0.72);
        if (r >= 8.8 && distOuter >= 1 && octDist <= 10.6) {
          const h = hash2(x, z, 53);
          const col = isJoint ? STONE_MORTAR : (h < 0.35 ? STONE_WARM : (h < 0.78 ? STONE_LIGHT : STONE_MID));
          g.set(x, 3, z, col, 'ashlar');
        }
      } else {
        // Dry inner iron backing plate beneath the ornate cover
        g.set(x, 1, z, IRON_DARK, 'iron');
        g.set(x, 2, z, r > 6.8 ? IRON_DARK : IRON_MID, 'iron');
      }
    }
  }

  // 3. Heavy circular cast-iron manhole cover with concentric rings & city-seal relief (y = 3)
  for (let z = 0; z < DIM_Z; z += 1) {
    for (let x = 0; x < DIM_X; x += 1) {
      const rx = x - CX;
      const rz = z - CZ;
      const r = Math.hypot(rx, rz);
      if (r > 8.2) continue;

      const h = hash2(x, z, 79);
      const isPryNotch = Math.abs(rz) <= 0.6 && r >= 6.8 && r <= 8.2;

      if (isPryNotch) {
        // Recessed pry-bar notch pockets at West/East edges
        g.set(x, 2, z, IRON_DARK, 'iron');
        continue;
      }

      if (r >= 7.1) {
        // Heavy outer rim ring with subtle rust & machined sheen
        const rimCol = h < 0.14 ? IRON_RUST : (h < 0.55 ? IRON_LIGHT : IRON_MID);
        g.set(x, 3, z, rimCol, 'forged_metal');
      } else if (r >= 4.9 && r <= 5.7) {
        // Middle concentric raised ring with forged rivet bosses
        const angle = Math.atan2(rz, rx);
        const mod = Math.abs(((angle + Math.PI) / (Math.PI / 4)) % 1 - 0.5);
        g.set(x, 3, z, mod > 0.35 ? IRON_SHIMMER : IRON_LIGHT, 'forged_metal');
      } else if (r > 5.7 && r < 7.1) {
        // Radial sunburst / structural ribs connecting rings
        const onCardinal = Math.abs(rx) <= 0.6 || Math.abs(rz) <= 0.6;
        const onDiag = Math.abs(Math.abs(rx) - Math.abs(rz)) <= 0.7;
        if (onCardinal || onDiag) {
          g.set(x, 3, z, IRON_LIGHT, 'forged_metal');
        } else {
          g.set(x, 2, z, h < 0.25 ? IRON_RUST : IRON_DARK, 'iron');
        }
      } else if (r > 3.6 && r < 4.9) {
        // Recessed moat ring framing the city-seal emblem
        const onSpoke = Math.abs(rx) <= 0.55 || Math.abs(rz) <= 0.55;
        if (onSpoke) {
          g.set(x, 3, z, IRON_MID, 'iron');
        } else {
          g.set(x, 2, z, IRON_DARK, 'iron');
        }
      } else {
        // Central city-seal emblem: inlaid brass crown over sunburst disk
        const isSunburstRing = r >= 2.8 && r <= 3.6;
        const isCrownBand = rz >= 0.4 && rz <= 1.6 && Math.abs(rx) <= 2.4;
        const isCrownSpike = rz >= -1.6 && rz <= 0.5 && (
          Math.abs(rx) <= 0.6 ||
          Math.abs(Math.abs(rx) - 1.9) <= 0.55
        );
        const isCenterGem = r <= 1.0 && rz <= 0.6 && rz >= -0.6;

        if (isCrownBand || isCrownSpike) {
          g.set(x, 3, z, isCenterGem ? BRASS_BRIGHT : (h < 0.3 ? BRASS_DARK : BRASS_BRIGHT), 'brass');
        } else if (isSunburstRing) {
          const angle = Math.atan2(rz, rx);
          const ray = Math.floor(((angle + Math.PI) / (Math.PI / 6)));
          g.set(x, 3, z, (ray & 1) === 0 ? BRASS_MID : IRON_MID, (ray & 1) === 0 ? 'brass' : 'iron');
        } else {
          g.set(x, 3, z, h < 0.3 ? IRON_DARK : IRON_MID, 'iron');
        }
      }
    }
  }

  // Subtle brass corner pin studs in outer stone collar
  const pins = [
    [2, 2], [21, 2], [2, 21], [21, 21],
  ];
  for (const [px, pz] of pins) {
    g.set(px, 2, pz, BRASS_DARK, 'brass');
  }

  // Tiny moss tufts tucked into outer stone corner crevices
  g.set(0, 2, 1, MOSS_DARK, 'foliage');
  g.set(1, 2, 0, MOSS_LIGHT, 'foliage');
  g.set(23, 2, 22, MOSS_DARK, 'foliage');
  g.set(22, 2, 23, MOSS_LIGHT, 'foliage');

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
