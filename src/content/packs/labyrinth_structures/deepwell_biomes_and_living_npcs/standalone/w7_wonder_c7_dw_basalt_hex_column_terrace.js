/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/standalone/w7_wonder_c7_dw_basalt_hex_column_terrace.js
 * Wave S2W7B-W10 Seat 2 standalone micro-voxel deepwell wonder:
 * `c7_dw_basalt_hex_column_terrace` (Stepped Basalt Organ-Pipe Terrace).
 *
 * Tags: W-DRY
 * Ref palette: deepwellBiomesAndCamps.js (`c7_dw_basalt_hex_column_terrace`, floors 73-78).
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_basalt_hex_column_terrace';
export const VOXEL_SIZE = 0.05;

const W = 148;
const H = 144;
const D = 144;

export const atmosphereProfile = Object.freeze({
  biome: 'deepwell_basalt_terrace',
  mood: 'austere_prismatic_abyss',
  ambientTint: 0x2c3e52,
  keyLightWarmth: 0.28,
  hazeDensity: 0.25,
  dustMotes: true,
  emissiveAccentHex: 0x99e6ff,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'basalt_terrace_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 3.15 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 2.3 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 3.4 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'basalt_terrace_clue',
      kind: 'clue',
      socket: 'basalt_terrace_inspect',
      at: Object.freeze([0, 1.0, 2.3]),
    }),
  ]),
});

function hash2i(x, z, seed = 173) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 311) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function fbm2(x, z, scale, seed = 59) {
  const sx = x / scale;
  const sz = z / scale;
  const xi = Math.floor(sx);
  const zi = Math.floor(sz);
  const xf = smooth(sx - xi);
  const zf = smooth(sz - zi);
  const n00 = hash2i(xi, zi, seed);
  const n10 = hash2i(xi + 1, zi, seed);
  const n01 = hash2i(xi, zi + 1, seed);
  const n11 = hash2i(xi + 1, zi + 1, seed);
  const nx0 = n00 + (n10 - n00) * xf;
  const nx1 = n01 + (n11 - n01) * xf;
  return nx0 + (nx1 - nx0) * zf;
}

function inHex(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return az <= radius * 0.866 && (ax + az * 0.57735) <= radius * 1.1547;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // Palette from deepwellBiomesAndCamps.js `c7_dw_basalt_hex_column_terrace`
  const paintBasaltDark = paint('ashlar', 0x1e2126);
  const paintBasaltMid = paint('ashlar', 0x2c3036);
  const paintBasaltLight = paint('ashlar', 0x3d434c);
  const paintSlate = paint('ashlar', 0x4c545e);
  const paintCap = paint('ashlar', 0x6b7582);
  const paintRim = paint('ashlar', 0x8e9bab);
  const paintMoss = paint('thatch', 0x3b544c);
  const paintSilver = paint('glaze', 0x6bb8d9);
  const paintSilverBright = paint('glaze', 0x99e6ff);
  const paintSilverCore = paint('glaze', 0xc2f0ff);

  // 1. Grounded dark basalt talus apron (y = 0..4)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = (x - cx) / 64;
      const dz = (z - cz) / 62;
      const d = Math.hypot(dx, dz);
      const warp = fbm2(x, z, 15, 19) * 0.18 - 0.09;
      if (d + warp > 1.0) continue;
      const topY = Math.max(2, Math.round(4 - d * 2 + fbm2(x, z, 8, 41) * 1.6));
      for (let y = 0; y <= topY; y++) {
        const isMoss = y === topY && fbm2(x, z, 6, 83) > 0.62;
        g.set(x, y, z, isMoss ? paintMoss(x, y, z) : paintBasaltDark(x, y, z), isMoss ? 'moss' : 'basalt');
      }
    }
  }

  // 2. Stepped hexagonal basalt organ-pipe columns (solid interior + coherent facet shading <= 355K verts)
  const hexR = 9.5;
  const colStepX = hexR * 1.56;
  const colStepZ = hexR * 1.72;
  const basaltWallPalette = [0x1c1f24, 0x252930, 0x2f343c, 0x39404a, 0x454d58];
  const capFillPalette = [0x535c68, 0x626c7a, 0x6f7a88];
  const capRimCol = 0x9aa8b8;
  const bevelCol = 0x525b66;
  const mossCapCol = 0x3b544c;

  let rowIdx = 0;
  for (let rz = 16; rz <= D - 16; rz += colStepZ) {
    const zOffset = (rowIdx & 1) ? colStepX * 0.5 : 0;
    for (let rx = 18 + zOffset; rx <= W - 18; rx += colStepX) {
      const dxC = rx - cx;
      const dzC = rz - cz;
      const normDist = Math.hypot(dxC / 58, dzC / 56);
      if (normDist > 1.02) continue;

      // Asymmetric ridge crest rising toward rear-right
      const ridgeBias = (rx - cx) / 64 * 0.25 + (cz - rz) / 64 * 0.38;
      const rawH = 18 + Math.max(0, 1 - normDist * 0.85) * 74 + ridgeBias * 42;
      const jitter = (hash2i(Math.round(rx), Math.round(rz), 211) - 0.5) * 24;
      const stepH = Math.max(10, Math.min(H - 12, Math.round((rawH + jitter) / 7) * 7));

      const colToneIdx = Math.floor(hash2i(Math.round(rx), Math.round(rz), 127) * 3);
      const capTone = capFillPalette[Math.floor(hash2i(Math.round(rx), Math.round(rz), 43) * capFillPalette.length)];
      const hasMossPatch = hash2i(Math.round(rx), Math.round(rz), 97) > 0.72;
      const hasSilverVein = hash2i(Math.round(rx), Math.round(rz), 307) > 0.54 && stepH > 32;
      const veinSide = Math.round(hash2i(Math.round(rx), Math.round(rz), 353) * 3);

      const minX = Math.max(0, Math.floor(rx - hexR - 1));
      const maxX = Math.min(W - 1, Math.ceil(rx + hexR + 1));
      const minZ = Math.max(0, Math.floor(rz - hexR - 1));
      const maxZ = Math.min(D - 1, Math.ceil(rz + hexR + 1));

      for (let z = minZ; z <= maxZ; z++) {
        for (let x = minX; x <= maxX; x++) {
          const lx = x - rx;
          const lz = z - rz;
          // Tight solid hex fill eliminates invisible internal cavity faces and micro-slivers
          if (!inHex(lx, lz, hexR - 0.08)) continue;
          const isOuter = !inHex(lx, lz, hexR - 1.55);
          const facetBucket = Math.floor(((Math.atan2(lz, lx) + Math.PI) / (Math.PI * 2)) * 6) % 6;

          for (let y = 0; y <= stepH; y++) {
            if (y === stepH) {
              // Crisp frost-rimmed organ-pipe hex cap (clean greedy-friendly top surfaces)
              if (isOuter) {
                g.set(x, y, z, capRimCol, 'stone');
              } else if (hasMossPatch && fbm2(x, z, 5, 97) > 0.62) {
                g.set(x, y, z, mossCapCol, 'moss');
              } else {
                g.set(x, y, z, capTone, 'stone');
              }
            } else if (y === stepH - 1 && isOuter) {
              g.set(x, y, z, bevelCol, 'stone');
            } else if (hasSilverVein && isOuter && y >= 14 && y <= stepH - 4) {
              const seamMatch =
                (veinSide === 0 && Math.abs(lx) <= 1) ||
                (veinSide === 1 && Math.abs(lz) <= 1) ||
                (veinSide === 2 && Math.abs(lx - lz) <= 1);
              if (seamMatch && fbm2(x, y, 7, 613) > 0.46) {
                const vc = y > stepH - 18 ? 0xc2f0ff : (y > stepH - 36 ? 0x99e6ff : 0x6bb8d9);
                g.set(x, y, z, vc, 'crystal');
                continue;
              }
              const bandIdx = Math.min(
                basaltWallPalette.length - 1,
                Math.max(0, colToneIdx + (facetBucket & 1) + (Math.floor(y / 14) & 1))
              );
              g.set(x, y, z, basaltWallPalette[bandIdx], 'basalt');
            } else {
              // Solid column core + facet-coherent vertical shaft bands
              const bandIdx = isOuter
                ? Math.min(
                    basaltWallPalette.length - 1,
                    Math.max(0, colToneIdx + (facetBucket & 1) + (Math.floor(y / 14) & 1))
                  )
                : 0;
              g.set(x, y, z, basaltWallPalette[bandIdx], 'basalt');
            }
          }
        }
      }
    }
    rowIdx++;
  }

  // 3. Diagonal exposed veinsilver fracture filament threading across the upper terrace
  strand(
    g,
    [
      [Math.round(cx - 24), 46, Math.round(cz + 18)],
      [Math.round(cx - 4), 62, Math.round(cz + 2)],
      [Math.round(cx + 18), 78, Math.round(cz - 16)],
    ],
    0x99e6ff,
    1,
    'crystal'
  );

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['W-DRY', 'deepwell', 'basalt_hex_column_terrace']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
