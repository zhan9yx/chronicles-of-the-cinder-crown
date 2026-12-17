/**
 * c3_ca_inst_forged_bronze_carillon_horn — 铜砧锻造钟鸣号角 (Copperanvil Forged Bronze Carillon Horn)
 * Phase 3 Wave P3A27 (neon04) Part B portable dwarven brass instrument (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m handheld scale (VS = 0.007m, ~0.42m x 0.32m x 0.17m) with zero welded stand/base
 * - Dwarven twin-coiled octagonal forged-bronze horn tubing (metallic_forged) resting cleanly on
 *   its lower coil bow at Y = 0, with stitched saddle-leather grip wrap and hollowed mouthpiece
 * - Flared octagonal geometric horn bell genuinely hollowed deep into the throat via g.clear()
 *   and banded with riveted red-copper trim
 * - Raised red-copper dwarven anvil crest badge on the central coil brace and 3 graduated miniature
 *   bronze resonance carillon bells suspended from a side chime rack beneath the bell
 * - Top-level static AtomicSpec v1 item validated by readAtomicSpec without calling build()
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.007;
const W = 64;
const H = 50;
const D = 32;

const CX = 32;
const CZ = 16;

export const id = 'c3_ca_inst_forged_bronze_carillon_horn';
export const entryId = id;

// Exact positive world dimensions aligned to sculpted LOD0 bounds
const ITEM_SIZE_M = Object.freeze([0.42, 0.315, 0.161]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'horn',
      'brass',
      'copperanvil',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
    ]),
  }),
});

const PALETTE = Object.freeze({
  bronzeDeep: 0x5c3e16,
  bronzeDark: 0x855c24,
  bronzeMid: 0xb88435,
  bronzeBright: 0xdfb152,
  bronzeGlint: 0xf4d580,
  copperDeep: 0x7d361c,
  copperMid: 0xbe5830,
  copperBright: 0xe68152,
  ironDark: 0x2b3038,
  ironMid: 0x48515e,
  ironLight: 0x717d8c,
  leatherDeep: 0x381e12,
  leatherMid: 0x57301d,
  leatherWarm: 0x75442a,
  leatherLight: 0x915737,
});

function setSafe(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
  g.set(ix, iy, iz, color, mat);
}

function setBox(g, x0, y0, z0, x1, y1, z1, color, mat) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        g.set(x, y, z, color, mat);
      }
    }
  }
}

function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
  g.clear(ix, iy, iz);
}

function drawOctTubeSegment(g, cx, cy, cz, rad, colorFn, mat) {
  const ri = Math.ceil(rad);
  for (let dy = -ri; dy <= ri; dy++) {
    for (let dz = -ri; dz <= ri; dz++) {
      for (let dx = -ri; dx <= ri; dx++) {
        // Octagonal-faceted dwarven cross-section
        const d1 = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
        const d2 = (Math.abs(dx) + Math.abs(dy) + Math.abs(dz)) * 0.62;
        const d = Math.max(d1, d2);
        if (d <= rad) {
          const col = typeof colorFn === 'function' ? colorFn(dx, dy, dz, d) : colorFn;
          setSafe(g, cx + dx, cy + dy, cz + dz, col, mat);
        }
      }
    }
  }
}

function buildCarillonHornVoxels(lod) {
  const g = grid(W, H, D, VS);

  const loopCx = 23;
  const loopCy = 17;

  // 1. Twin-Coiled Octagonal Forged-Bronze Horn Tubing (grounded cleanly at Y = 0 on lower bow)
  // 1a. Outer Primary Coil (radius = 14.2, sweeps full 360 deg + merges into flared bell throat)
  const outerSteps = 128;
  for (let i = 0; i <= outerSteps; i++) {
    const t = i / outerSteps;
    const ang = Math.PI * 0.85 - t * Math.PI * 2.05; // clockwise from upper-left mouthpiece around bottom to upper-right bell
    const px = loopCx + Math.cos(ang) * 14.2;
    const py = loopCy + Math.sin(ang) * 14.0;
    const rad = 2.1 + t * 1.6; // widens smoothly from 2.1 vx to 3.7 vx

    // Lower front bow (t = 0.28..0.52) wrapped in stitched saddle-leather grip!
    const isLeatherGrip = t >= 0.30 && t <= 0.50;
    const isCopperCollar = (t >= 0.28 && t < 0.30) || (t > 0.50 && t <= 0.52) || (i % 24 === 0);

    if (isLeatherGrip) {
      drawOctTubeSegment(g, px, py, CZ, rad + 0.35, (dx, dy, dz) => {
        const stitch = ((Math.round(px) + Math.round(py) + dz) % 4) === 0;
        return stitch ? PALETTE.leatherDeep : dy > 0 ? PALETTE.leatherWarm : PALETTE.leatherMid;
      }, undefined);
    } else if (isCopperCollar) {
      drawOctTubeSegment(g, px, py, CZ, rad + 0.3, (dx, dy) => (dy > 0 ? PALETTE.copperBright : PALETTE.copperMid), 'metallic_forged');
    } else {
      drawOctTubeSegment(g, px, py, CZ, rad, (dx, dy, dz, d) => {
        if (dy > rad * 0.45) return PALETTE.bronzeBright;
        if (dy < -rad * 0.45) return PALETTE.bronzeDeep;
        return dz > 0 ? PALETTE.bronzeMid : PALETTE.bronzeDark;
      }, 'metallic_forged');
    }
  }

  // 1b. Secondary Inner Harmonic Coil (radius = 8.4, offset slightly rearward at CZ - 2)
  const innerSteps = 84;
  for (let i = 0; i <= innerSteps; i++) {
    const t = i / innerSteps;
    const ang = t * Math.PI * 2.0;
    const px = loopCx + Math.cos(ang) * 8.4;
    const py = loopCy + Math.sin(ang) * 8.2;
    const isBand = (i % 14) === 0;
    drawOctTubeSegment(g, px, py, CZ - 2, isBand ? 2.15 : 1.85, (dx, dy) => {
      if (isBand) return PALETTE.copperMid;
      return dy > 0 ? PALETTE.bronzeBright : PALETTE.bronzeDark;
    }, 'metallic_forged');
  }

  // 1c. Leadpipe & Hollowed Cupped Brass Mouthpiece (extending leftward X: 2..11, Y: 24..28)
  for (let x = 2; x <= 11; x++) {
    const t = (11 - x) / 9; // 0 at coil junction, 1 at flared mouthpiece rim
    const y = 24.5 + t * 2.5;
    const r = x <= 4 ? 2.6 - (x - 2) * 0.35 : 1.7;
    drawOctTubeSegment(g, x, y, CZ, r, (dx, dy) => (x <= 3 ? PALETTE.bronzeGlint : dy > 0 ? PALETTE.bronzeBright : PALETTE.bronzeMid), 'metallic_forged');
  }
  // Hollow mouthpiece cup via g.clear
  clearSafe(g, 2, 27, CZ);
  clearSafe(g, 3, 27, CZ);

  // 2. Central Forged Cross-Brace & Raised Red-Copper Dwarven Anvil Crest Badge (X: 16..30, Y: 12..22)
  setBox(g, 11, 16, CZ - 1, 35, 18, CZ + 1, PALETTE.ironMid, 'metallic_forged');
  setBox(g, 22, 6, CZ - 1, 24, 28, CZ + 1, PALETTE.ironDark, 'metallic_forged');
  // Octagonal forged-iron heraldic shield plaque centered inside the coils (X: 18..28, Y: 12..22, Z: CZ + 1..CZ + 2)
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 7) {
        const isRim = Math.abs(dx) + Math.abs(dy) >= 6 || Math.abs(dx) === 5 || Math.abs(dy) === 5;
        setSafe(g, loopCx + dx, loopCy + dy, CZ + 1, isRim ? PALETTE.bronzeBright : PALETTE.ironDark, 'metallic_forged');
        setSafe(g, loopCx + dx, loopCy + dy, CZ + 2, isRim ? PALETTE.bronzeMid : PALETTE.ironMid, 'metallic_forged');
      }
    }
  }
  // Raised Red-Copper Dwarven Anvil Silhouette on Plaque Face (Z = CZ + 3)
  // Anvil top horn & face (Y = loopCy + 1..2), narrow waist (Y = loopCy - 1..0), flared base feet (Y = loopCy - 3..-2)
  setBox(g, loopCx - 3, loopCy + 1, CZ + 3, loopCx + 3, loopCy + 2, CZ + 3, PALETTE.copperBright, 'metallic_forged');
  setSafe(g, loopCx - 4, loopCy + 2, CZ + 3, PALETTE.copperBright, 'metallic_forged');
  setBox(g, loopCx - 1, loopCy - 1, CZ + 3, loopCx + 1, loopCy, CZ + 3, PALETTE.copperMid, 'metallic_forged');
  setBox(g, loopCx - 3, loopCy - 3, CZ + 3, loopCx + 3, loopCy - 2, CZ + 3, PALETTE.copperDeep, 'metallic_forged');

  // 3. Flared Octagonal Geometric Bell with Genuine Deep Hollow Bore (g.clear, X: 35..60, Y: 19..45)
  // Curves gently upward from (35, 25) to flared octagonal mouth centered at (59, 32)
  const bellSteps = 60;
  const bellPath = [];
  for (let i = 0; i <= bellSteps; i++) {
    const t = i / bellSteps; // 0 = throat, 1 = wide flared octagonal mouth
    const bx = 35.0 + t * 24.0;
    const by = 25.0 + Math.pow(t, 1.25) * 7.5;
    // Exponential dwarven octagonal bell flare: 3.8 vx at throat -> 11.6 vx at octagonal rim
    const outerR = 3.8 + Math.pow(t, 1.85) * 7.8;
    const innerR = Math.max(1.8, outerR - 2.1);
    bellPath.push({ t, bx, by, outerR, innerR });

    const ri = Math.ceil(outerR);
    const isRimCollar = t >= 0.90;
    const isMidBand = t >= 0.50 && t <= 0.56;

    for (let dy = -ri; dy <= ri; dy++) {
      for (let dz = -ri; dz <= ri; dz++) {
        // Sharp octagonal geometric prism profile in Y-Z plane
        const oct = Math.max(Math.abs(dy), Math.abs(dz), (Math.abs(dy) + Math.abs(dz)) * 0.72);
        if (oct <= outerR) {
          const isFacetCorner = Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1.2 && oct >= outerR - 1.5;
          let col;
          if (isRimCollar) {
            col = isFacetCorner ? PALETTE.bronzeGlint : dy > 0 ? PALETTE.copperBright : PALETTE.copperMid;
          } else if (isMidBand) {
            col = dy > 0 ? PALETTE.copperBright : PALETTE.copperDeep;
          } else if (isFacetCorner) {
            col = PALETTE.bronzeGlint;
          } else if (dy > outerR * 0.35) {
            col = PALETTE.bronzeBright;
          } else if (dy < -outerR * 0.35) {
            col = PALETTE.bronzeDeep;
          } else {
            col = dz > 0 ? PALETTE.bronzeMid : PALETTE.bronzeDark;
          }
          setSafe(g, bx, by + dy, CZ + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // Genuine Deep Hollow Carving of the Octagonal Bell Interior via g.clear() (from mouth back to throat)
  for (let i = 4; i <= bellSteps; i++) {
    const { bx, by, innerR } = bellPath[i];
    const ri = Math.ceil(innerR);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const oct = Math.max(Math.abs(dy), Math.abs(dz), (Math.abs(dy) + Math.abs(dz)) * 0.72);
        if (oct <= innerR) {
          clearSafe(g, bx, by + dy, CZ + dz);
          if (i >= bellSteps - 3) {
            clearSafe(g, bx + 1, by + dy, CZ + dz);
          }
        }
      }
    }
  }

  // 4. Forged Side Carillon Rack & Three Graduated Miniature Bronze Resonance Bells (X: 37..55, Y: 5..18)
  // Forged iron & copper rack bar mounted beneath the flared horn bell
  setBox(g, 35, 16, CZ - 1, 54, 17, CZ + 1, PALETTE.ironMid, 'metallic_forged');
  // Support struts welding rack solidly to the horn coil & bell underside
  setBox(g, 36, 17, CZ - 1, 38, 22, CZ + 1, PALETTE.copperMid, 'metallic_forged');
  setBox(g, 50, 17, CZ - 1, 52, 23, CZ + 1, PALETTE.copperMid, 'metallic_forged');

  // Three graduated mini bronze resonance bells hanging from the rack (large, medium, small)
  const miniBells = [
    { x: 39, topY: 15, h: 9, rTop: 1.5, rBot: 3.1 },
    { x: 46, topY: 15, h: 8, rTop: 1.3, rBot: 2.7 },
    { x: 52, topY: 15, h: 7, rTop: 1.2, rBot: 2.3 },
  ];
  for (const b of miniBells) {
    // Suspension loop ring
    setSafe(g, b.x, b.topY, CZ, PALETTE.bronzeGlint, 'metallic_forged');
    // Bell dome & flared bronze skirt
    for (let step = 0; step < b.h; step++) {
      const y = b.topY - 1 - step;
      const u = step / Math.max(1, b.h - 1);
      const r = b.rTop + Math.pow(u, 1.5) * (b.rBot - b.rTop);
      const ri = Math.ceil(r);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dz);
          if (d <= r) {
            const isLip = step >= b.h - 2;
            const col = isLip
              ? PALETTE.copperBright
              : dx > 0
                ? PALETTE.bronzeBright
                : PALETTE.bronzeMid;
            setSafe(g, b.x + dx, y, CZ + dz, col, 'metallic_forged');
          }
        }
      }
      // Hollow underside of mini bell skirt via g.clear
      if (step >= b.h - 3) {
        for (let dz = -1; dz <= 1; dz++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (Math.hypot(dx, dz) <= r - 1.2) {
              clearSafe(g, b.x + dx, y, CZ + dz);
            }
          }
        }
      }
    }
    // Iron clapper bead peeking out beneath each mini bronze bell
    setSafe(g, b.x, b.topY - b.h, CZ, PALETTE.ironLight, 'metallic_forged');
  }

  return g;
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D?.buffers) return;
  let minY = Infinity;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
    const pos = handle.object3D.buffers[bi].positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const deltaY = Number.isFinite(minY) ? -minY : 0;
  if (Math.abs(deltaY) > 1e-6) {
    for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
      const buf = handle.object3D.buffers[bi];
      const pos = buf.positions;
      if (pos) {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += deltaY;
        }
      }
      if (buf.bounds) {
        buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
      }
    }
    if (handle.bounds) {
      handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = buildCarillonHornVoxels(lod);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    atomicSpec,
    groundOffsetY: 0,
  });

  alignBuffersGroundZero(handle);

  handle.atomicSpec = atomicSpec;
  handle.spec = spec;
  return handle;
}

export const spec = Object.freeze({
  id: 'c3_ca_inst_forged_bronze_carillon_horn',
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
