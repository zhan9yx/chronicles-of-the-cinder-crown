import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;
const TWO_PI = Math.PI * 2;

export const entryId = 'surf_coastal_shingle_driftwood_wet_sand';

export const spec = Object.freeze({
  id: entryId,
  title: 'Coastal Graded Shingle Pebbles, Ripple Sand & Driftwood',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'wilderness_biome',
  subZone: 'coastal_shore',
  seamlessMode: 'tile_xz',
  zone: 'wilderness',
  biome: 'coastal_harbor',
  roadGrade: 'none',
  datumY: 6,
  roughnessRange: Object.freeze([0.46, 0.94]),
  wetnessZones: Object.freeze(['damp_sand_hollow', 'dry_sand']),
  grassAllowedMask: 'sparse_dune_edge',
  pbrBakeReady: true,
});

function wrap(n, m) {
  return ((n % m) + m) % m;
}

function hash2(ix, iz, seed = 211) {
  let h = (Math.imul(ix | 0, 374761393) + Math.imul(iz | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Strictly periodic smooth value noise on a torus of period (px, pz)
function periodicValueNoise(x, z, freqX, freqZ, seed) {
  const ux = (wrap(x, W) / W) * freqX;
  const uz = (wrap(z, D) / D) * freqZ;
  const ix = Math.floor(ux);
  const iz = Math.floor(uz);
  const fx = ux - ix;
  const fz = uz - iz;
  const sx = fx * fx * (3 - 2 * fx);
  const sz = fz * fz * (3 - 2 * fz);
  const x0 = wrap(ix, freqX);
  const x1 = wrap(ix + 1, freqX);
  const z0 = wrap(iz, freqZ);
  const z1 = wrap(iz + 1, freqZ);
  const n00 = hash2(x0, z0, seed);
  const n10 = hash2(x1, z0, seed);
  const n01 = hash2(x0, z1, seed);
  const n11 = hash2(x1, z1, seed);
  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sz;
}

function pSin(x, z, fx, fz, phase = 0) {
  return Math.sin((TWO_PI * (fx * x + fz * z)) / W + phase);
}

function pCos(x, z, fx, fz, phase = 0) {
  return Math.cos((TWO_PI * (fx * x + fz * z)) / W + phase);
}

// Strictly periodic balanced coastal swale field (period 80 on X and Z).
// Uses freq >= 2 harmonics so damp hollows distribute evenly instead of
// placing one giant dark wet slab on one border opposite pale dry sand.
function swaleField(x, z) {
  const wx = x + 3.4 * pSin(x, z, 1, 2, 0.45) + 2.1 * pCos(x, z, -2, 1, 1.35);
  const wz = z + 3.2 * pCos(x, z, 2, -1, 0.90) + 2.0 * pSin(x, z, 1, 2, 2.15);
  let v = 0;
  v += 0.34 * pSin(wx, wz, 2, 0, 0.55);
  v += 0.30 * pCos(wx, wz, 0, 2, 1.75);
  v += 0.24 * pSin(wx, wz, 2, -2, 2.50);
  v += 0.16 * pCos(wx, wz, 3, 1, 0.40);
  v += 0.14 * pSin(wx, wz, -1, 3, 1.25);
  v += 0.18 * (periodicValueNoise(x, z, 4, 4, 173) - 0.5);
  return v;
}

// Strictly periodic wind-ripple field (integer wave cycles on 80x80 torus)
function windRipple(x, z) {
  const warp = 2.4 * pSin(x, z, 2, 1, 1.1) + 1.2 * pCos(x, z, -1, 2, 0.65);
  const phase = (TWO_PI * (x * 2 + z * 4 + warp)) / W;
  return Math.sin(phase) * 0.56 + Math.sin(phase * 2.0 + 0.45) * 0.16;
}

const WARM_SAND_PALETTE = [
  0xcab48e, 0xd1bc97, 0xc2ab84, 0xd8c49f, 0xbba37c,
  0xddc9a6, 0xc7b089, 0xb49c75,
];
const MID_SAND_PALETTE = [
  0xa99676, 0xb29f7f, 0x9f8d6e, 0xbba887, 0x968567,
  0xae9b7b,
];
const DAMP_SAND_PALETTE = [
  0x786852, 0x827159, 0x8b7960, 0x6f604b, 0x928065,
  0x7d6c55, 0x87765d,
];
const SUBSURFACE_PALETTE = [
  0x665845, 0x6e5f4a, 0x5f5240, 0x74644e,
];
const PEBBLE_PALETTES = [
  [0x5c656d, 0x6c767f, 0x4f575e, 0x7b858e], // sea slate
  [0x917d65, 0xa08b72, 0x806e58, 0xb09a7f], // ochre sandstone
  [0xc6c0b4, 0xd4cec2, 0xb4aea2, 0xded9cd], // pale quartz
  [0x805e51, 0x906c5d, 0x6f5045, 0x9d7768], // weathered granite
  [0x44494e, 0x50565c, 0x393e43, 0x5e646a], // smooth basalt
  [0x737668, 0x828676, 0x636659, 0x909483], // olive cobble
];
const SHELL_GRIT_PALETTE = [
  0xe4dccb, 0xdad0bd, 0xebe4d6, 0xcfc2ae, 0xe0d5c1,
];
const DRIFTWOOD_PALETTE = [
  0x9a8f80, 0xaaa090, 0x8a8072, 0xbab0a0, 0x7a7164, 0xb0a696,
];
const DRIFTWOOD_ENDGRAIN = [0x827564, 0x756858, 0x8f8270];

function pickSandColor(palette, x, z, macro, seed) {
  const n = periodicValueNoise(x, z, 8, 8, seed) * 0.55 + macro * 0.45;
  const idx = Math.max(0, Math.min(palette.length - 1, Math.floor(n * palette.length)));
  return palette[idx];
}

// Smooth periodic edge distance factor (0 at tile border, 1 well inside).
// Keeps extreme dark wet dips away from the raw 1-voxel cut while remaining
// 100% periodic and avoiding any rigid square framing.
function innerWeight(x, z) {
  const wx = 0.5 - 0.5 * Math.cos((TWO_PI * x) / W);
  const wz = 0.5 - 0.5 * Math.cos((TWO_PI * z) / D);
  return Math.pow(wx * wz, 0.25);
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);
  const topY = new Int16Array(W * D);
  const zoneMap = new Uint8Array(W * D); // 0=damp hollow, 1=transition, 2=warm ripple sand

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const rawSw = swaleField(x, z);
      const rip = windRipple(x, z);
      const macroTone = periodicValueNoise(x, z, 6, 6, 311);
      const fineNoise = periodicValueNoise(x, z, 16, 16, 353);
      const inner = innerWeight(x, z);

      // Modulate swale contrast gently so borders stay balanced mid/warm sand
      // while inner pockets retain rich damp-to-dry coastal relief.
      const sw = rawSw * (0.42 + 0.58 * inner);

      let hFloat;
      let zone;
      if (sw < -0.22) {
        const depthT = Math.min(1, (-0.22 - sw) / 0.58);
        hFloat = 5.2 - depthT * 0.90 + rip * 0.20;
        zone = 0;
      } else if (sw < 0.16) {
        const t = (sw + 0.22) / 0.38;
        hFloat = 5.2 + t * 0.90 + rip * 0.36;
        zone = 1;
      } else {
        const liftT = Math.min(1, (sw - 0.16) / 0.78);
        hFloat = 6.1 + liftT * 0.90 + rip * 0.48;
        zone = 2;
      }

      const yTop = Math.max(4, Math.min(7, Math.round(hFloat)));
      const idx = z * W + x;
      topY[idx] = yTop;
      zoneMap[idx] = zone;

      for (let y = 0; y <= yTop; y++) {
        let col;
        const mat = 'sand';
        if (y < yTop - 1) {
          const bh = hash2(wrap(x, W), wrap(z, D), 307 + y * 13);
          col = SUBSURFACE_PALETTE[Math.floor(bh * SUBSURFACE_PALETTE.length)];
        } else if (zone === 0) {
          // Damp dark littoral sand hollows (strictly dry darker sand, zero static water)
          const dampT = Math.max(0, Math.min(1, (sw + 0.62) / 0.42));
          if (dampT > 0.65 && fineNoise > 0.44) {
            col = pickSandColor(MID_SAND_PALETTE, x, z, macroTone, 419);
          } else {
            col = pickSandColor(DAMP_SAND_PALETTE, x, z, macroTone, 421);
          }
        } else if (zone === 1) {
          // Graded transition strandline blending damp hollow into dry beach sand
          const th = hash2(wrap(x, W), wrap(z, D), 431);
          if (th < 0.14) {
            col = SHELL_GRIT_PALETTE[Math.floor(hash2(wrap(x, W), wrap(z, D), 439) * SHELL_GRIT_PALETTE.length)];
          } else if (sw < -0.05 && fineNoise < 0.52) {
            col = pickSandColor(DAMP_SAND_PALETTE, x, z, macroTone, 443);
          } else if (sw > 0.05 && fineNoise > 0.50) {
            col = pickSandColor(WARM_SAND_PALETTE, x, z, macroTone, 449);
          } else {
            col = pickSandColor(MID_SAND_PALETTE, x, z, macroTone, 457);
          }
        } else {
          // Wind-rippled warm beach sand with periodic crest highlights
          const wh = hash2(wrap(x, W), wrap(z, D), 461);
          if (rip > 0.28 && fineNoise > 0.30) {
            const idxCrest = Math.min(WARM_SAND_PALETTE.length - 1, 3 + Math.floor(macroTone * 4));
            col = WARM_SAND_PALETTE[idxCrest];
          } else if (wh < 0.05) {
            col = SHELL_GRIT_PALETTE[Math.floor(hash2(wrap(x, W), wrap(z, D), 467) * SHELL_GRIT_PALETTE.length)];
          } else if (rip < -0.32 && macroTone < 0.45) {
            col = pickSandColor(MID_SAND_PALETTE, x, z, macroTone, 479);
          } else {
            col = pickSandColor(WARM_SAND_PALETTE, x, z, macroTone, 487);
          }
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Scatter multi-tone smooth graded shingle pebbles (wrapped strictly modulo W/D)
  // Higher density and slightly larger rounded cobbles along the transition strandline
  const numPebbles = 150;
  for (let i = 0; i < numPebbles; i++) {
    const cx = Math.floor(hash2(i, 1, 613) * W);
    const cz = Math.floor(hash2(i, 2, 617) * D);
    const cZone = zoneMap[cz * W + cx];
    if (cZone === 2 && hash2(i, 3, 619) > 0.26) continue;

    // Keep raised 2x2 cobbles away from the 1-voxel cut edge so 1x1 edges stay crisp
    const nearEdge = cx <= 1 || cx >= W - 2 || cz <= 1 || cz >= D - 2;
    const pal = PEBBLE_PALETTES[Math.floor(hash2(i, 4, 631) * PEBBLE_PALETTES.length)];
    const big = !nearEdge && cZone === 1 && hash2(i, 5, 641) < 0.40;
    const rx = big ? 2 : (!nearEdge && hash2(i, 6, 643) < 0.35 ? 2 : 1);
    const rz = big ? 2 : (!nearEdge && hash2(i, 7, 647) < 0.35 ? 2 : 1);
    const bump = (!nearEdge && cZone !== 2 && hash2(i, 8, 653) < 0.48) ? 1 : 0;

    for (let dz = -rz + 1; dz <= rz - 1; dz++) {
      for (let dx = -rx + 1; dx <= rx - 1; dx++) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1 && hash2(i + dx, dz, 659) < 0.45) continue;
        const px = wrap(cx + dx, W);
        const pz = wrap(cz + dz, D);
        const baseTop = topY[pz * W + px];
        const py = Math.min(8, baseTop + (dx === 0 && dz === 0 ? bump : 0));
        const shade = (dx <= 0 && dz <= 0) ? pal[1] : (dx > 0 || dz > 0) ? pal[2] : pal[0];
        const finalCol = hash2(px, pz, 661) < 0.22 ? pal[3] : shade;
        for (let y = baseTop; y <= py; y++) {
          g.set(px, y, pz, finalCol, 'stone');
        }
        if (py > baseTop) topY[pz * W + px] = py;
      }
    }
  }

  // Shell grit pockets tucked near the strandline (strictly wrapped modulo W/D)
  for (let i = 0; i < 42; i++) {
    const sx = Math.floor(hash2(i, 11, 727) * W);
    const sz = Math.floor(hash2(i, 12, 733) * D);
    if (zoneMap[sz * W + sx] === 0 && hash2(i, 13, 739) < 0.7) continue;
    const n = 2 + Math.floor(hash2(i, 14, 743) * 4);
    for (let k = 0; k < n; k++) {
      const px = wrap(sx + Math.round((hash2(i, k + 20, 751) - 0.5) * 4), W);
      const pz = wrap(sz + Math.round((hash2(i, k + 30, 757) - 0.5) * 4), D);
      const py = topY[pz * W + px];
      const col = SHELL_GRIT_PALETTE[Math.floor(hash2(px, pz, 761) * SHELL_GRIT_PALETTE.length)];
      g.set(px, py, pz, col, 'sand');
    }
  }

  // Partially buried bleached driftwood logs & splinters tucked cleanly inside the tile
  // (every voxel stays >= 5 voxels inside W/D boundaries so no log is severed at a seam)
  const driftPieces = [
    { x0: 14, z0: 20, len: 16, angle: 0.42, thick: true },
    { x0: 48, z0: 16, len: 14, angle: 0.62, thick: true },
    { x0: 24, z0: 56, len: 18, angle: -0.24, thick: true },
    { x0: 50, z0: 48, len: 15, angle: 0.36, thick: true },
    { x0: 36, z0: 36, len: 11, angle: -0.78, thick: false },
  ];

  for (let dIdx = 0; dIdx < driftPieces.length; dIdx++) {
    const p = driftPieces[dIdx];
    const cosA = Math.cos(p.angle);
    const sinA = Math.sin(p.angle);
    for (let s = 0; s < p.len; s++) {
      const t = s / Math.max(1, p.len - 1);
      const curve = Math.sin(t * Math.PI) * 1.1;
      const fx = p.x0 + cosA * s - sinA * curve;
      const fz = p.z0 + sinA * s + cosA * curve;
      const halfW = p.thick && t > 0.10 && t < 0.88 ? 1 : 0;
      const isEnd = s === 0 || s === p.len - 1;

      for (let w = -halfW; w <= halfW; w++) {
        const px = Math.max(4, Math.min(W - 5, Math.round(fx - sinA * w)));
        const pz = Math.max(4, Math.min(D - 5, Math.round(fz + cosA * w)));
        const baseTop = topY[pz * W + px];
        const archLift = (t > 0.12 && t < 0.88) ? (w === 0 && p.thick ? 2 : 1) : 1;
        const wy = Math.min(9, baseTop + archLift);
        const grainIdx = (s + Math.abs(w) * 2 + dIdx) % DRIFTWOOD_PALETTE.length;
        const col = isEnd
          ? DRIFTWOOD_ENDGRAIN[dIdx % DRIFTWOOD_ENDGRAIN.length]
          : (w === 0 ? DRIFTWOOD_PALETTE[grainIdx] : DRIFTWOOD_PALETTE[(grainIdx + 4) % DRIFTWOOD_PALETTE.length]);
        const mat = isEnd ? 'endgrain' : 'timber';
        for (let y = baseTop; y <= wy; y++) {
          g.set(px, y, pz, col, mat);
        }
        topY[pz * W + px] = wy;
      }
    }

    // Small companion driftwood splinter tucked safely inside the tile
    const spX = Math.max(5, Math.min(W - 8, Math.round(p.x0 + cosA * (p.len + 2))));
    const spZ = Math.max(5, Math.min(D - 8, Math.round(p.z0 + sinA * (p.len + 2))));
    for (let k = 0; k < 3; k++) {
      const px = Math.max(4, Math.min(W - 5, spX + k));
      const pz = Math.max(4, Math.min(D - 5, spZ + (dIdx % 2 === 0 ? Math.floor(k * 0.5) : -Math.floor(k * 0.5))));
      const baseTop = topY[pz * W + px];
      const wy = Math.min(8, baseTop + 1);
      const col = DRIFTWOOD_PALETTE[(dIdx + k) % DRIFTWOOD_PALETTE.length];
      g.set(px, baseTop, pz, col, 'timber');
      if (k === 1) g.set(px, wy, pz, col, 'timber');
    }
  }

  // Solid-column safety pass (grounded at y = 0, zero holes, zero hollow undersides)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      let ty = -1;
      for (let y = H - 1; y >= 0; y--) {
        if (g.get(x, y, z) !== 0) {
          if (ty === -1) ty = y;
        } else if (ty !== -1) {
          g.set(x, y, z, SUBSURFACE_PALETTE[0], 'sand');
        }
      }
    }
  }

  g.pruneFloatingVoxels();

  return finish(id, g, ctx, {
    entryId,
    spec,
    surfaceZoneSpec,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
