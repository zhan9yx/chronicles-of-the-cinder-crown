/**
 * @file src/content/packs/subterranean/subterranean_crossings_and_chasm/sub_udk_fungal_mycelium_arch_bridge.js
 * Underdark Fungal Mycelium Arch Bridge (`underdark_mycelium_cavern` / `deepwell_mycelium`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, ~8.40m x 3.00m x 3.20m tall):
 * - Grounded mossy dark-basalt abutment outcrops with duff beds and sprouting glow-cap toes
 * - Organic arched span formed by 9 overlapping giant pleated shelf-fungi caps with concentric
 *   indigo-violet growth bands and luminous cyan-mint underside gills
 * - Interwoven cream fungal-stalk arch ribs and gnarled root struts keeping generous cavern
 *   clearance beneath the arch
 * - Walkable flattened cap-skin & basalt stepping-slate deck laced with glowing mycelium curb veins
 * - Double-braided glowing cyan-lilac mycelium balustrade cords between fluted spore-dome portals
 * - Curved fungal shepherd-crook lamp stalks suspending translucent lilac-cyan glass spore lanterns
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { UDK_PALETTE } from '../underdark_fungi_and_crystals/underdarkVoxelMesher.js';

export const entryId = 'sub_udk_fungal_mycelium_arch_bridge';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'underdark_mycelium_cavern';
export const ATLAS_BELT_ID = 'deepwell_mycelium';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'foliage',
  'soil',
  'glass',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 131) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 59) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * 6-connected line drawer guaranteeing zero diagonal disconnects under BFS pruning.
 */
function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.85) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0.1) {
      if (g.inBounds(px, py, pz)) {
        const col = typeof colorOrFn === 'function' ? colorOrFn(px, py, pz) : colorOrFn;
        g.set(px, py, pz, col, matKey);
      }
      return;
    }
    const r = Math.ceil(radius);
    const r2 = radius * radius + 0.35;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > r2) continue;
          const qx = px + dx;
          const qy = py + dy;
          const qz = pz + dz;
          if (!g.inBounds(qx, qy, qz)) continue;
          const col = typeof colorOrFn === 'function' ? colorOrFn(qx, qy, qz) : colorOrFn;
          g.set(qx, qy, qz, col, matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  const sx = ix;
  const sy = iy;
  const sz = iz;
  const dxAll = tx - sx;
  const dyAll = ty - sy;
  const dzAll = tz - sz;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dxAll), Math.abs(dyAll), Math.abs(dzAll))));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(sx + dxAll * t);
    const ny = Math.round(sy + dyAll * t);
    const nz = Math.round(sz + dzAll * t);
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

function drawPolyline6(g, pts, rStart, rEnd, colorOrFn, matKey) {
  const segCount = Math.max(1, pts.length - 1);
  for (let i = 0; i < pts.length - 1; i += 1) {
    const t = i / segCount;
    const r = rStart + (rEnd - rStart) * t;
    const a = pts[i];
    const b = pts[i + 1];
    drawLine6(g, a[0], a[1], a[2], b[0], b[1], b[2], colorOrFn, matKey, r);
  }
}

/**
 * Smooth arch deck elevation in voxels (8.40m span: dx in [-84, +83]).
 */
function deckTopY(dx) {
  const halfSpan = 84;
  if (Math.abs(dx) >= 66) {
    const ramp = clamp((halfSpan - Math.abs(dx)) / (halfSpan - 66), 0, 1);
    return Math.round(2 + ramp * 7);
  }
  const s = clamp(Math.abs(dx) / 66, 0, 1);
  return Math.round(9 + (1 - s * s) * 19); // y=9 at abutments, y=28 (1.40m) at crown
}

function archSoffitY(dx) {
  const s = clamp(Math.abs(dx) / 64, 0, 1);
  return Math.round(4 + (1 - s * s) * 17); // crown soffit at y=21 -> 1.05m daylight under arch
}

/**
 * Sculpt an overlapping pleated giant shelf-fungus bracket projecting outward along dirZ.
 */
function drawGiantShelfFan(g, cxPos, yBase, zAnchor, dirZ, radiusX, radiusZ, thickMax, capFn, gillFn, stalkFn, rimGlowHex, maxZEdge, minZEdge) {
  const irX = Math.ceil(radiusX);
  const irZ = Math.ceil(radiusZ);
  for (let dz = -2; dz <= irZ; dz += 1) {
    const wz = Math.round(zAnchor + dirZ * dz);
    if (wz < minZEdge || wz > maxZEdge) continue;
    for (let dx = -irX; dx <= irX; dx += 1) {
      const nx = dx / radiusX;
      const nz = Math.max(0, dz) / radiusZ;
      const dist = Math.hypot(nx, nz);
      if (dist > 1.02) continue;
      // Subtle radial scalloped margin characteristic of giant polypore shelves
      const angle = Math.atan2(nz, nx);
      const scallop = 0.92 + Math.sin(angle * 7 + cxPos * 0.13) * 0.08;
      if (dist > scallop) continue;

      const wx = Math.round(cxPos + dx);
      if (!g.inBounds(wx, yBase, wz)) continue;
      const thick = Math.max(2, Math.round(thickMax * (1 - dist * 0.65)));
      // Slight gentle downward droop toward rim
      const droop = dist > 0.65 ? -1 : 0;
      const yBottom = Math.max(3, yBase + droop);
      const yTop = yBottom + thick;

      // Glowing pleated underside gills clearly visible from below and 3/4 view
      const gillWave = Math.sin(angle * 22);
      const isGillGlow = gillWave > 0.22 || (dist > 0.84 && (Math.round(angle * 8) & 1) === 0);
      g.set(
        wx,
        yBottom,
        wz,
        isGillGlow ? gillFn(wx, yBottom, wz, dist) : stalkFn(wx, yBottom, wz),
        isGillGlow ? 'emissive_rune' : 'plaster'
      );

      for (let y = yBottom + 1; y <= yTop; y += 1) {
        if (y === yTop) {
          const isRim = dist > scallop - 0.10;
          g.set(
            wx,
            y,
            wz,
            isRim ? lerpColorHex(0x4fd4c0, 0x9b5be8, (Math.sin(angle * 5) * 0.5 + 0.5) * 0.65) : capFn(wx, y, wz, dist),
            isRim && (Math.round(angle * 10) & 1) === 0 ? 'emissive_rune' : 'timber'
          );
        } else if (dist > scallop - 0.08 && y === yBottom + 1) {
          g.set(wx, y, wz, rimGlowHex, 'emissive_rune');
        } else if (y === yBottom + 1 && dist < 0.72) {
          g.set(wx, y, wz, stalkFn(wx, y, wz), 'plaster');
        } else {
          g.set(wx, y, wz, capFn(wx, y, wz, dist), 'timber');
        }
      }
    }
  }
}

/**
 * Sculpt a small grounded underdark glow-cap mushroom tucked beside an abutment.
 */
function drawGlowClusterMushroom(g, bx, bz, stemH, capR, leanX, leanZ, isLilac, stemFn, capFn, gillFn) {
  const tx = bx + leanX;
  const ty = 1 + stemH;
  const tz = bz + leanZ;
  drawLine6(g, bx, 0, bz, bx, 2, bz, stemFn, 'plaster', Math.max(1.0, capR * 0.34));
  drawLine6(g, bx, 2, bz, tx, ty, tz, stemFn, 'plaster', Math.max(0.85, capR * 0.28));

  const domeH = Math.max(3, Math.round(capR * 0.62));
  const ir = Math.ceil(capR);
  for (let dy = 0; dy <= domeH; dy += 1) {
    const t = dy / domeH;
    const lr = capR * Math.sqrt(Math.max(0.12, 1 - t * t * 0.85));
    const lir = Math.ceil(lr);
    for (let dz = -lir; dz <= lir; dz += 1) {
      for (let dx = -lir; dx <= lir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > lr) continue;
        const wx = Math.round(tx + dx);
        const wy = Math.round(ty + dy);
        const wz = Math.round(tz + dz);
        if (!g.inBounds(wx, wy, wz)) continue;
        if (dy === 0) {
          const glow = isLilac
            ? lerpColorHex(UDK_PALETTE.glowVioletBright, UDK_PALETTE.glowAquaMint, (d / Math.max(1, capR)) * 0.45)
            : gillFn(wx, wy, wz, d / Math.max(1, capR));
          g.set(wx, wy, wz, glow, 'emissive_rune');
        } else {
          const spot = dy === domeH || (t > 0.42 && hash2(wx, wz, 223) > 0.86);
          const col = spot
            ? (isLilac ? 0xd0a6ff : UDK_PALETTE.glowAquaMint)
            : capFn(wx, wy, wz, d / Math.max(1, capR));
          g.set(wx, wy, wz, col, spot ? 'emissive_rune' : 'timber');
        }
      }
    }
  }
}

/**
 * Suspend a translucent lilac-cyan spore lantern bulb from a curved fungal hook.
 */
function drawSporeLantern(g, lx, yHook, lz, stemFn, capFn, glassFn, glowFn) {
  const capTopY = yHook - 4;
  // Thick 6-connected mycelial vine stem dropping from crook
  drawLine6(g, lx, yHook, lz, lx, capTopY, lz, stemFn, 'plaster', 0.75);

  // Small ribbed mushroom-cap hood crowning the spore lantern
  g.ellipsoid(lx, capTopY - 1, lz, 3.0, 1.9, 3.0, (x, y, z) => capFn(x, y, z, 0.55), 'timber');
  g.box(lx - 2, capTopY - 2, lz - 2, lx + 2, capTopY - 2, lz + 2, (x, y, z) => capFn(x, y, z, 0.85), 'timber');

  // Translucent cyan-lilac glass bulb wrapping glowing spore core (y = capTopY-9 .. capTopY-3)
  const midY = capTopY - 6;
  g.ellipsoid(lx, midY, lz, 2.5, 3.1, 2.5, glassFn, 'glass');
  g.ellipsoid(lx, midY, lz, 1.4, 2.0, 1.4, glowFn, 'emissive_rune');

  // 4 thin cream mycelium rib struts gripping the glass bulb
  for (const [ox, oz] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
    drawLine6(g, lx + ox, capTopY - 2, lz + oz, lx + ox, capTopY - 9, lz + oz, stemFn, 'plaster', 0.45);
  }
  // Fungal rootlet base cradle cup
  g.box(lx - 2, capTopY - 9, lz - 2, lx + 2, capTopY - 9, lz + 2, stemFn, 'plaster');
  g.set(lx, capTopY - 10, lz, UDK_PALETTE.glowAquaMint, 'emissive_rune');
}

function buildGrid() {
  const dimX = 176;
  const dimY = 72;
  const dimZ = 68;
  const cx = 88;
  const cz = 34;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4 .. 171] (168 vox = 8.40m), y: [0 .. 63] (64 vox = 3.20m), z: [4 .. 63] (60 vox = 3.00m)
  const X_MIN = cx - 84;
  const X_MAX = cx + 83;
  const Z_MIN = cz - 30;
  const Z_MAX = cz + 29;
  const Y_MAX = 63;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Cohesive Underdark mycelium palette painters (zero confetti noise)
  const basaltXY = paint('ashlar', UDK_PALETTE.basaltBase, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.09 });
  const basaltZY = paint('ashlar', UDK_PALETTE.basaltDeep, { plane: 'zy', courseH: 5, blockW: 9, mortar: true, variance: 0.09 });
  const basaltSlabXZ = paint('ashlar', UDK_PALETTE.slateWet, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.08 });
  const stemCream = (x, y, z) => {
    const fluting = Math.sin(x * 0.45 + z * 0.45) * 0.5 + 0.5;
    const hT = clamp(y / 56, 0, 1);
    return lerpColorHex(UDK_PALETTE.stemTaupe, UDK_PALETTE.stemIvory, fluting * 0.55 + hT * 0.45);
  };
  const endRing = paint('endgrain', 0x9c7b6a, { variance: 0.08 });
  const myceliumDuff = paint('plaster', 0x262030, { plane: 'xz', variance: 0.09 });

  const shelfCapFn = (x, y, z, dist = 0.5) => {
    const ring = Math.sin(dist * 18.0) * 0.5 + 0.5;
    const base = dist < 0.38
      ? lerpColorHex(0x211938, 0x452459, dist / 0.38)
      : lerpColorHex(0x452459, 0x733a6e, (dist - 0.38) / 0.62);
    return lerpColorHex(base, 0x8a4834, ring * 0.24);
  };
  const gillCyanFn = (x, y, z, dist = 0.5) => {
    const pulse = Math.sin(x * 0.35 + z * 0.35) * 0.5 + 0.5;
    return dist > 0.72
      ? lerpColorHex(0x289fb0, 0x5ae0c8, pulse * 0.68)
      : lerpColorHex(0x165e6d, 0x2ec2cc, dist * 0.8 + pulse * 0.2);
  };
  const cordGlowFn = (x, y, z) => {
    const wave = Math.sin(x * 0.2 + y * 0.28 + z * 0.2) * 0.5 + 0.5;
    // Rich moody bioluminescent teal-cyan to amethyst-lilac (no pastel blowout)
    return lerpColorHex(0x26b4c8, 0x9b4ee0, wave);
  };
  const sporeGlassFn = (x, y, z) => ((x + y + z) & 1) === 0 ? 0x9eeeff : 0xb288f0;
  const sporeCoreFn = (x, y, z) => {
    const c = Math.sin(y * 0.6 + x * 0.3) * 0.5 + 0.5;
    return c > 0.55 ? 0xd2fff2 : 0x7ef2d4;
  };
  const cavernMossFn = (x, y, z) => {
    const w = Math.sin(x * 0.21 + y * 0.15) + Math.cos(z * 0.24 - y * 0.14);
    if (w > 0.85) return UDK_PALETTE.glowAquaMint;
    if (w > 0.15) return 0x2c8c8a;
    if (w > -0.65) return 0x226373;
    return 0x1a4254;
  };

  // ---------------------------------------------------------------------------
  // 1. Grounded Mossy Dark-Basalt Abutments (exact 8.40m x 3.00m footprint)
  // ---------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    const xInner = side < 0 ? cx - 60 : cx + 60;
    const xOuter = side < 0 ? X_MIN : X_MAX;
    const x0 = Math.min(xInner, xOuter);
    const x1 = Math.max(xInner, xOuter);

    for (let z = Z_MIN; z <= Z_MAX; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dzAbs = Math.abs(z - (cz - 0.5));
        const edgeX = Math.abs(x - xOuter);
        if (edgeX < 4 && dzAbs > 22 - (4 - edgeX) * 2) continue;

        const dx = x - cx;
        const topH = deckTopY(dx);
        const rimDrop = dzAbs > 20 ? Math.max(0, Math.round((dzAbs - 20) * 0.5)) : 0;
        const h = Math.max(1, topH - rimDrop);

        for (let y = 0; y <= h; y += 1) {
          if (y === 0) {
            g.set(x, y, z, myceliumDuff(x, y, z), 'soil');
          } else if (y === h && dzAbs >= 19) {
            const isMoss = hash2(x, z, 19) > 0.28;
            g.set(x, y, z, isMoss ? cavernMossFn(x, y, z) : myceliumDuff(x, y, z), isMoss ? 'foliage' : 'soil');
          } else if (y >= h - 1 && dzAbs <= 18) {
            g.set(x, y, z, basaltSlabXZ(x, y, z), 'ashlar');
          } else if (Math.abs(x - xInner) <= 2) {
            g.set(x, y, z, basaltZY(x, y, z), 'stone');
          } else {
            g.set(x, y, z, y <= 2 ? myceliumDuff(x, y, z) : basaltXY(x, y, z), y <= 2 ? 'soil' : 'stone');
          }
        }
      }
    }

    // Solid 2-vox grounded extreme edges for exact LOD0/LOD1 parity (zero shrinkage)
    const exA = side < 0 ? X_MIN : X_MAX - 1;
    for (let z = cz - 14; z <= cz + 13; z += 1) {
      g.box(exA, 0, z, exA + 1, 1, z, (x, y, zz) => (y === 0 ? myceliumDuff(x, y, zz) : basaltSlabXZ(x, y, zz)), 'soil');
      g.set(exA, 1, z, basaltSlabXZ(exA, 1, z), 'ashlar');
      g.set(exA + 1, 1, z, basaltSlabXZ(exA + 1, 1, z), 'ashlar');
    }
    const zBaseX0 = side < 0 ? cx - 72 : cx + 62;
    const zBaseX1 = zBaseX0 + 10;
    for (let x = zBaseX0; x <= zBaseX1; x += 1) {
      g.box(x, 0, Z_MIN, x, 1, Z_MIN + 1, basaltXY, 'stone');
      g.box(x, 0, Z_MAX - 1, x, 1, Z_MAX, basaltXY, 'stone');
    }

    // Sculpted mossy basalt abutment shoulder boulders + glowing companion fungi clusters
    for (const sz of [-1, 1]) {
      const bz = cz + sz * 24;
      g.ellipsoid(cx + side * 64, 2, bz, 5.2, 3.6, 4.4, basaltXY, 'stone');
      g.ellipsoid(cx + side * 64, 5, bz, 4.0, 1.3, 3.2, cavernMossFn, 'foliage');

      // Companion small glow-mushrooms clinging to outer embankment toes
      drawGlowClusterMushroom(
        g,
        cx + side * 72,
        clamp(cz + sz * 24, Z_MIN + 4, Z_MAX - 4),
        7,
        4.2,
        side * 1.4,
        sz * 1.0,
        sz > 0,
        stemCream,
        shelfCapFn,
        gillCyanFn
      );
      drawGlowClusterMushroom(
        g,
        cx + side * 76,
        clamp(cz + sz * 19, Z_MIN + 4, Z_MAX - 4),
        5,
        2.8,
        side * 0.8,
        sz * 0.6,
        sz < 0,
        stemCream,
        shelfCapFn,
        gillCyanFn
      );
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Interwoven Cream Fungal-Stalk Load Ribs & Arch Undercarriage
  // ---------------------------------------------------------------------------
  const ribZOffsets = [-18, -7, 7, 18];
  for (let ri = 0; ri < ribZOffsets.length; ri += 1) {
    const rz = cz + ribZOffsets[ri];
    const pts = [];
    const segs = 26;
    for (let i = 0; i <= segs; i += 1) {
      const t = i / segs;
      const dx = -64 + t * 128;
      const swayZ = Math.sin(t * Math.PI * 4 + ri * 1.5) * 1.4;
      const y = archSoffitY(dx) + 2 + Math.cos(t * Math.PI * 3 + ri) * 0.6;
      pts.push([cx + dx, y, rz + swayZ]);
    }
    const rad = Math.abs(ribZOffsets[ri]) > 12 ? 2.4 : 1.9;
    drawPolyline6(g, pts, rad, rad, ri % 2 === 0 ? stemCream : (x, y, z) => shelfCapFn(x, y, z, 0.35), ri % 2 === 0 ? 'plaster' : 'timber');
  }

  // Transverse stalk cross-ribs & diagonal braided mycelium struts
  for (let dx = -56; dx <= 56; dx += 12) {
    const sy = deckTopY(dx) - 2;
    drawLine6(g, cx + dx, sy, cz - 20, cx + dx, sy, cz + 20, stemCream, 'plaster', 1.45);
    if (dx <= 44) {
      const yA = archSoffitY(dx) + 1;
      const yB = archSoffitY(dx + 12) + 1;
      drawLine6(g, cx + dx, yA, cz - 18, cx + dx + 12, yB, cz + 18, (x, y, z) => shelfCapFn(x, y, z, 0.45), 'timber', 0.95);
      drawLine6(g, cx + dx, yA, cz + 18, cx + dx + 12, yB, cz - 18, stemCream, 'plaster', 0.95);
    }
    // Delicate glowing mycelium vine loops drooping slightly beneath outer arch ribs
    if (Math.abs(dx) <= 36 && Math.abs(dx) % 24 === 0) {
      for (const sz of [-1, 1]) {
        const y0 = archSoffitY(dx) + 1;
        const dropLen = 5 + Math.round(hash2(dx, sz, 91) * 4);
        drawPolyline6(g, [
          [cx + dx, y0, cz + sz * 18],
          [cx + dx + 2, Math.max(5, y0 - dropLen * 0.5), cz + sz * 19],
          [cx + dx, Math.max(4, y0 - dropLen), cz + sz * 17.5],
        ], 0.85, 0.6, cordGlowFn, 'emissive_rune');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Overlapping Giant Shelf-Fungi Caps Forming the Iconic Arched Bridge Body
  // ---------------------------------------------------------------------------
  const shelfCenters = [-54, -40, -26, -13, 0, 13, 26, 40, 54];
  for (let i = 0; i < shelfCenters.length; i += 1) {
    const dx = shelfCenters[i];
    const yD = deckTopY(dx) - 4;
    const isCrown = dx === 0;
    const radX = isCrown ? 15 : 12 + (i % 2) * 2;
    const radZ = isCrown ? 14 : 11 + ((i + 1) % 2) * 2;
    const thick = isCrown ? 5 : 4;
    for (const sz of [-1, 1]) {
      drawGiantShelfFan(
        g,
        cx + dx,
        yD,
        cz + sz * 15,
        sz,
        radX,
        radZ,
        thick,
        shelfCapFn,
        gillCyanFn,
        stemCream,
        sz > 0 ? 0x3ec8bc : 0x9b5be8,
        Z_MAX,
        Z_MIN
      );
    }
    // Lower tiered secondary shelf-fungus bracket beneath alternating bays for rich layered silhouette
    if (i % 2 === 1) {
      for (const sz of [-1, 1]) {
        drawGiantShelfFan(
          g,
          cx + dx,
          Math.max(4, archSoffitY(dx) - 1),
          cz + sz * 14,
          sz,
          10.0,
          9.0,
          3,
          (x, y, z, d) => shadeColorHex(shelfCapFn(x, y, z, d), 0.85),
          (x, y, z, d) => lerpColorHex(0x8838c8, 0x26b0c0, d),
          stemCream,
          0x26b0c0,
          Z_MAX,
          Z_MIN
        );
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Walkable Flattened Cap-Skin & Basalt Stepping-Slate Deck
  // ---------------------------------------------------------------------------
  for (let dx = -66; dx <= 66; dx += 1) {
    const x = cx + dx;
    const yTop = deckTopY(dx);
    const yBot = Math.max(2, yTop - 3);

    for (let z = cz - 18; z <= cz + 17; z += 1) {
      const dz = Math.abs(z - (cz - 0.5));
      g.set(x, yBot, z, stemCream(x, yBot, z), 'plaster');
      g.set(x, yTop - 1, z, myceliumDuff(x, yTop - 1, z), 'soil');

      const row = Math.floor((z - cz + 36) / 7);
      const sx = x + (row & 1) * 4;
      const lx = ((sx % 9) + 9) % 9;
      const lz = (z - cz + 36) % 7;
      const isSeam = lx === 0 || lz === 0;

      if (dz >= 15.5) {
        // Luminous cyan-lilac mycelium vein inlay along curb inner edges
        const isVein = dz >= 16.5 && ((x + (dz > 17 ? 1 : 0)) % 3 !== 0);
        if (isVein) {
          g.set(x, yTop, z, cordGlowFn(x, yTop, z), 'emissive_rune');
        } else {
          g.set(x, yTop, z, shelfCapFn(x, yTop, z, 0.72), 'timber');
        }
      } else if (isSeam) {
        const useMoss = hash2(x, z, 151) > 0.42;
        g.set(x, yTop, z, useMoss ? cavernMossFn(x, yTop, z) : myceliumDuff(x, yTop, z), useMoss ? 'foliage' : 'soil');
      } else {
        // Alternate flattened pale fungal shelf-treads & wet dark basalt flagstones
        const slabIdx = Math.floor((sx + 100) / 9) + row * 7;
        const isFungalCapSlab = (slabIdx & 3) === 0;
        if (isFungalCapSlab) {
          g.set(x, yTop, z, shadeColorHex(shelfCapFn(x, yTop, z, 0.48), 1.05), 'timber');
        } else {
          const v = 0.90 + hash2(Math.floor((sx + 100) / 9), row, 83) * 0.16;
          g.set(x, yTop, z, shadeColorHex(basaltSlabXZ(x, yTop, z), v), 'ashlar');
        }
      }
    }

    // Thick pleated organic shelf-rim fascia edging the deck sides
    for (const sz of [-1, 1]) {
      const ez = cz + (sz > 0 ? 18 : -19);
      for (let y = yTop - 2; y <= yTop + 1; y += 1) {
        g.set(x, y, ez, shelfCapFn(x, y, ez, 0.65), 'timber');
        g.set(x, y, ez + sz, y === yTop - 1 ? gillCyanFn(x, y, ez + sz, 0.85) : shelfCapFn(x, y, ez + sz, 0.85), y === yTop - 1 ? 'emissive_rune' : 'timber');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Four Fluted Spore-Dome Portal Stalks & Hanging Lilac-Cyan Spore Lanterns
  // ---------------------------------------------------------------------------
  const portals = [
    { side: -1, sz: -1, topY: 46, lantern: false },
    { side: -1, sz: 1, topY: 59, lantern: true },
    { side: 1, sz: -1, topY: 46, lantern: false },
    { side: 1, sz: 1, topY: 59, lantern: true },
  ];

  for (const p of portals) {
    const bx = cx + p.side * 58;
    const bz = cz + p.sz * 21;
    const pts = [];
    const steps = 14;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const y = 2 + t * (p.topY - 2);
      const swayX = Math.sin(t * Math.PI * 1.1) * (-p.side * 3.5);
      const swayZ = Math.sin(t * Math.PI) * (-p.sz * 1.2);
      pts.push([bx + swayX, y, clamp(bz + swayZ, Z_MIN + 3, Z_MAX - 3)]);
    }
    drawPolyline6(g, pts, 3.3, 1.85, stemCream, 'plaster');

    // Spreading fungal root toes wrapping down into basalt abutment at y=0
    for (let k = 0; k < 4; k += 1) {
      const ang = (k / 4) * Math.PI * 2 + 0.4;
      const rx = clamp(bx + Math.cos(ang) * 9, X_MIN + 2, X_MAX - 2);
      const rz = clamp(bz + Math.sin(ang) * 6, Z_MIN + 2, Z_MAX - 2);
      drawPolyline6(g, [
        [bx, 15, bz],
        [(bx + rx) * 0.5, 7, (bz + rz) * 0.5],
        [rx, 1, rz],
      ], 1.8, 0.95, stemCream, 'plaster');
    }

    // Concentric endgrain growth-ring scar boss facing outward near mid-stalk
    const scarPt = pts[4];
    g.box(
      Math.round(scarPt[0]) - 1,
      Math.round(scarPt[1]) - 1,
      clamp(Math.round(scarPt[2] + p.sz * 2), Z_MIN, Z_MAX),
      Math.round(scarPt[0]) + 1,
      Math.round(scarPt[1]) + 1,
      clamp(Math.round(scarPt[2] + p.sz * 2), Z_MIN, Z_MAX),
      endRing,
      'endgrain'
    );

    const tip = pts[pts.length - 1];
    if (!p.lantern) {
      // Decorative miniature pleated violet cap crowning -Z rear portal stalk
      const tx = Math.round(tip[0]);
      const ty = Math.round(tip[1]);
      const tz = Math.round(tip[2]);
      g.ellipsoid(tx, ty + 2, tz, 4.6, 2.2, 4.2, (x, y, z) => (y <= ty + 1 ? gillCyanFn(x, y, z, 0.75) : shelfCapFn(x, y, z, 0.55)), 'timber');
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (Math.hypot(dx, dz) <= 3.5) {
            g.set(tx + dx, ty + 1, tz + dz, gillCyanFn(tx + dx, ty + 1, tz + dz, 0.7), 'emissive_rune');
          }
        }
      }
      g.box(tx - 1, ty + 4, tz - 1, tx + 1, ty + 5, tz + 1, UDK_PALETTE.glowAquaMint, 'emissive_rune');
    } else {
      // Curved shepherd-crook arch rising cleanly to exact Y_MAX = 63 (3.20m!)
      const hookX = Math.round(tip[0] - p.side * 8);
      const hookY = 58;
      const hookZ = Math.round(tip[2] - p.sz * 2);
      drawPolyline6(g, [
        [tip[0], tip[1] - 3, tip[2]],
        [tip[0] - p.side * 2, Y_MAX - 1, tip[2]],
        [tip[0] - p.side * 6, Y_MAX - 2, hookZ],
        [hookX, hookY, hookZ],
      ], 1.55, 0.95, stemCream, 'plaster');

      // Double-thick top cap crest on crook elbow so LOD1 holds exact 3.20m height!
      g.box(
        Math.round(tip[0] - p.side * 3) - 1,
        Y_MAX - 2,
        Math.round(tip[2]) - 1,
        Math.round(tip[0] - p.side * 3) + 1,
        Y_MAX,
        Math.round(tip[2]) + 1,
        cavernMossFn,
        'foliage'
      );
      g.set(Math.round(tip[0] - p.side * 3), Y_MAX, Math.round(tip[2]), UDK_PALETTE.glowAquaMint, 'emissive_rune');
      g.set(Math.round(tip[0] - p.side * 3) + 1, Y_MAX, Math.round(tip[2]), UDK_PALETTE.glowAquaMint, 'emissive_rune');

      drawSporeLantern(g, hookX, hookY, hookZ, stemCream, shelfCapFn, sporeGlassFn, sporeCoreFn);
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Glowing Cyan-Lilac Mycelium Balustrade Cords & Stalk Stanchions
  // ---------------------------------------------------------------------------
  for (const sz of [-1, 1]) {
    const railZ = cz + (sz > 0 ? 19 : -20);
    const upperGlow = [];
    const midGlow = [];
    const darkRail = [];
    const segs = 32;
    for (let i = 0; i <= segs; i += 1) {
      const t = i / segs;
      const dx = -56 + t * 112;
      const yD = deckTopY(dx);
      const wA = Math.sin(t * Math.PI * 6) * 1.4;
      const wB = Math.sin(t * Math.PI * 6 + Math.PI) * 1.4;
      upperGlow.push([cx + dx, yD + 16 + wA * 0.45, railZ]);
      midGlow.push([cx + dx, yD + 9 + wB * 0.45, railZ]);
      darkRail.push([cx + dx, yD + 16, railZ]);
    }
    // Thick dark-plum woven vine backbone anchoring handrail continuously for LOD1
    drawPolyline6(g, darkRail, 1.2, 1.2, (x, y, z) => shelfCapFn(x, y, z, 0.52), 'timber');
    drawPolyline6(g, upperGlow, 0.55, 0.55, cordGlowFn, 'emissive_rune');
    drawPolyline6(g, midGlow, 0.5, 0.5, (x, y, z) => lerpColorHex(0x8c46d4, 0x28aec0, Math.sin(x * 0.18) * 0.5 + 0.5), 'emissive_rune');

    // Vertical curved fungal stanchions & airy crossed mycelium strands every 12 vox
    for (let dx = -48; dx <= 48; dx += 12) {
      const yD = deckTopY(dx);
      drawPolyline6(g, [
        [cx + dx, yD - 2, railZ],
        [cx + dx, yD + 8, railZ],
        [cx + dx, yD + 17, railZ],
      ], 1.35, 1.05, stemCream, 'plaster');

      if (dx <= 36) {
        const yNext = deckTopY(dx + 12);
        // Thin dark vine support paired with delicate glowing mycelium cord
        drawLine6(g, cx + dx, yD + 3, railZ, cx + dx + 12, yNext + 15, railZ, (x, y, z) => ((x + y) % 3 === 0 ? cordGlowFn(x, y, z) : shelfCapFn(x, y, z, 0.65)), 'timber', 0.45);
        drawLine6(g, cx + dx + 12, yNext + 3, railZ, cx + dx, yD + 15, railZ, (x, y, z) => lerpColorHex(0x28b8c8, 0x9b4ee0, 0.5), 'emissive_rune', 0.35);
      }

      // Crown keystone glow-bulb medallion at midspan
      if (dx === 0) {
        const kz = clamp(railZ + sz * 2, Z_MIN, Z_MAX);
        g.box(cx - 2, yD + 14, kz - sz, cx + 2, yD + 18, kz, stemCream, 'plaster');
        g.box(cx - 1, yD + 15, kz, cx + 1, yD + 17, kz, 0x5ae0c8, 'emissive_rune');
      } else if (Math.abs(dx) === 24) {
        // Hanging trailing cavern moss frond
        const drop = 5 + Math.round(hash2(dx, sz, 307) * 3);
        for (let d = 0; d <= drop; d += 1) {
          const mz = clamp(railZ + sz * 2, Z_MIN, Z_MAX);
          g.set(cx + dx, yD - d, mz, cavernMossFn(cx + dx, yD - d, mz), 'foliage');
          g.set(cx + dx + 1, yD - d, mz, cavernMossFn(cx + dx + 1, yD - d, mz), 'foliage');
        }
      }
    }
  }

  return g;
}

/**
 * Walkable segmented SurfaceSpan descriptors matching the arched shelf-fungi deck.
 */
export function buildSurfaceSpans() {
  const spans = [];
  const segEdges = [-4.2, -3.3, -2.2, -1.1, 0.0, 1.1, 2.2, 3.3, 4.2];
  for (let i = 0; i < segEdges.length - 1; i += 1) {
    const x0 = segEdges[i];
    const x1 = segEdges[i + 1];
    const midDxVox = ((x0 + x1) * 0.5) / VOXEL_SIZE_METERS;
    const topY = +(deckTopY(midDxVox) * VOXEL_SIZE_METERS + VOXEL_SIZE_METERS).toFixed(4);
    spans.push(Object.freeze({
      id: `span_${entryId}_${i}`,
      minX: x0,
      maxX: x1,
      minZ: -0.9,
      maxZ: 0.9,
      topY,
      bottomY: +(Math.max(0, topY - 0.35)).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: Math.abs(midDxVox) > 62 ? 'ashlar' : 'timber',
    }));
  }
  return Object.freeze(spans);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = buildGrid();
  const pruneReport = g.pruneFloatingVoxels({ policy: 'ground' });
  const prunedCount = typeof pruneReport === 'number' ? pruneReport : (pruneReport?.pruned ?? 0);
  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.surfaceSpans = SURFACE_SPANS;
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
      handle.object3D.userData.polityId = POLITY_ID;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.surfaceSpans = SURFACE_SPANS;
    }
  }
  return handle;
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '幽暗菌丝拱桥',
  nameEn: 'Underdark Fungal Mycelium Arch Bridge',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
