/**
 * @file src/content/packs/settlement_layouts/regional_bridges_and_ruins/brg_emeraldbough_living_root_bridge.js
 * Emeraldbough Living Root Footbridge (`silverwoods` / `ancient_dense_pinewood`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, ~8.60m x 3.20m x 3.40m tall):
 * - Grounded mossy limestone abutment embankments with spreading gnarled oak buttress roots
 * - Graceful arched bridge span woven from 4 parallel braided living-oak structural ribs
 *   plus cross-woven aerial root tendrils underneath leaving daylight clearance under the arch
 * - Walkable mossy limestone stepping-stone deck with recessed duff joints and root curbs
 * - Double-helix braided living-root balustrades with figure-8 interwoven lattice rails
 * - Twin curved shepherd-crook living-oak lamp posts holding emerald-glass trail lanterns
 * - Sprouting fern crests, dew-moss cushions, and bark-furrowed timber shading
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static water,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'brg_emeraldbough_living_root_bridge';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'ancient_dense_pinewood';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';

export const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'stone',
  'ashlar',
  'foliage',
  'soil',
  'brass',
  'iron',
  'glass',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 43) {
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
 * Smooth arch deck top surface elevation in voxels along X offset from center.
 */
function deckTopY(dx) {
  const halfSpan = 85;
  const u = clamp(Math.abs(dx) / halfSpan, 0, 1);
  // Flat abutment aprons beyond |dx| = 66, graceful parabolic rise over center span
  if (Math.abs(dx) >= 72) {
    const ramp = clamp((halfSpan - Math.abs(dx)) / (halfSpan - 72), 0, 1);
    return Math.round(2 + ramp * 6);
  }
  const s = clamp(Math.abs(dx) / 72, 0, 1);
  const arch = (1 - s * s);
  return Math.round(8 + arch * 22); // y=8 at abutments, y=30 (1.50m) at crown
}

function archSoffitY(dx) {
  const s = clamp(Math.abs(dx) / 68, 0, 1);
  return Math.round(4 + (1 - s * s) * 20); // crown soffit at y=24 -> ~1.20m clear air gap under arch
}

function drawEmeraldLantern(g, lx, yHook, lz, brassFn, ironFn, glassFn, glowFn) {
  // Beefy 6-connected chain drop anchored straight inside curved oak shepherd-crook
  const capTopY = yHook - 5;
  drawLine6(g, lx, yHook, lz, lx, capTopY, lz, ironFn, 'iron', 0.65);

  // Leaf-ribbed brass upper hood dome
  g.ellipsoid(lx, capTopY - 1, lz, 3.0, 2.0, 3.0, brassFn, 'brass');
  g.box(lx - 3, capTopY - 2, lz - 3, lx + 3, capTopY - 2, lz + 3, brassFn, 'brass');
  // Four pointed brass eaves tabs
  for (const [ox, oz] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) {
    g.set(lx + ox + Math.sign(ox), capTopY - 2, lz + oz + Math.sign(oz), shadeColorHex(0xc9a554, 1.08), 'brass');
  }

  const botY = capTopY - 12;
  // 4 forged-iron corner cage posts spanning cap to base cup (2-vox thick at corners for LOD1 clarity)
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    drawLine6(g, lx + ox, capTopY - 2, lz + oz, lx + ox, botY, lz + oz, ironFn, 'iron', 0.5);
  }

  // Faceted emerald glass enclosure panes seated between corner posts
  for (let y = botY + 1; y <= capTopY - 3; y += 1) {
    for (let d = -1; d <= 1; d += 1) {
      g.set(lx + d, y, lz + 2, glassFn(lx + d, y, lz + 2), 'glass');
      g.set(lx + d, y, lz - 2, glassFn(lx + d, y, lz - 2), 'glass');
      g.set(lx + 2, y, lz + d, glassFn(lx + 2, y, lz + d), 'glass');
      g.set(lx - 2, y, lz + d, glassFn(lx - 2, y, lz + d), 'glass');
    }
  }

  // Luminous emerald-lime trail crystal heart seated solidly on bottom cup
  g.box(lx - 1, botY + 1, lz - 1, lx + 1, capTopY - 3, lz + 1, glowFn, 'emissive_rune');

  // Brass bottom filigree cup + finial point
  g.box(lx - 3, botY, lz - 3, lx + 3, botY, lz + 3, brassFn, 'brass');
  g.box(lx - 2, botY - 1, lz - 2, lx + 2, botY - 1, lz + 2, ironFn, 'iron');
  drawLine6(g, lx, botY - 1, lz, lx, botY - 3, lz, brassFn, 'brass', 0.55);
}

function buildGrid() {
  const dimX = 180;
  const dimY = 76;
  const dimZ = 72;
  const cx = 90;
  const cz = 36;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Living oak bark, mossy limestone, forest soil, brass, iron, emerald glass, and trail glow painters
  const oakBark = (x, y, z) => {
    const furrow = Math.sin(z * 0.42 + Math.sin(x * 0.14) * 1.6) * 0.5 + 0.5;
    const damp = clamp(y / 38, 0, 1);
    const base = lerpColorHex(0x3f2e1f, 0x6b4e34, furrow * 0.65 + damp * 0.35);
    if (y <= 14 && hash3(x >> 1, y >> 1, z >> 1, 17) > 0.78) {
      return lerpColorHex(base, 0x455a2f, 0.42);
    }
    return base;
  };
  const rootAccentBark = (x, y, z) => {
    const twist = Math.sin(x * 0.25 + y * 0.28 + z * 0.25) * 0.5 + 0.5;
    return lerpColorHex(0x4c3723, 0x7d5d3f, twist);
  };
  const heartEndgrain = paint('endgrain', 0x8f6b44, { variance: 0.08 });
  const mossyLimestoneXZ = paint('ashlar', 0x9fa392, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.08 });
  const roughStoneXY = paint('ashlar', 0x6f7368, { plane: 'xy', courseH: 4, blockW: 8, mortar: true, variance: 0.09 });
  const roughStoneZY = paint('ashlar', 0x676b60, { plane: 'zy', courseH: 4, blockW: 8, mortar: true, variance: 0.09 });
  const forestSoil = paint('plaster', 0x463827, { plane: 'xz', variance: 0.09 });
  const agedBrass = paint('metal', 0xc8a34f, { variance: 0.07 });
  const darkIron = paint('metal', 0x353d38, { variance: 0.07 });

  const leafMoss = (x, y, z) => {
    const w = Math.sin(x * 0.19 + y * 0.13) + Math.cos(z * 0.22 - y * 0.17);
    if (w > 0.9) return 0x7cb868;
    if (w > 0.15) return 0x4d8a46;
    if (w > -0.7) return 0x346431;
    return 0x264825;
  };
  const emeraldGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0x5be8b0 : 0x32bd8a;
  const emeraldGlow = (x, y, z) => {
    const core = Math.sin(y * 0.65 + x * 0.35 + z * 0.35) * 0.5 + 0.5;
    if (core > 0.72) return 0xd2ffe6;
    if (core > 0.34) return 0x68f5a8;
    return 0x28cc7b;
  };

  // ---------------------------------------------------------------------------
  // 1. Grounded Mossy Limestone & Forest Soil Embankment Abutments (exact 8.60m x 3.20m)
  // ---------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    const xInner = side < 0 ? cx - 64 : cx + 64;
    const xOuter = side < 0 ? cx - 86 : cx + 85;
    const x0 = Math.min(xInner, xOuter);
    const x1 = Math.max(xInner, xOuter);

    for (let z = cz - 32; z <= cz + 31; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const edgeX = Math.abs(x - (side < 0 ? cx - 86 : cx + 85));
        const edgeZ = 31 - Math.abs(z - (cz - 0.5));
        const dzAbs = Math.abs(z - cz);
        // Sculpt rounded organic bank outline while touching exact outer bounds at middle
        const outerFade = edgeX < 4 && dzAbs > 24 - (4 - edgeX) * 2;
        if (outerFade) continue;
        if (edgeZ < 3 && Math.abs(x - cx) > 78 && hash2(x, z, 31 + side) > 0.52) continue;

        const dx = x - cx;
        const maxH = deckTopY(dx);
        const bankRim = dzAbs > 22 ? Math.max(0, maxH - Math.round((dzAbs - 22) * 0.45)) : maxH;
        const hTop = Math.max(1, bankRim);

        for (let y = 0; y <= hTop; y += 1) {
          if (y === 0) {
            g.set(x, y, z, forestSoil(x, y, z), 'soil');
          } else if (y === hTop && dzAbs >= 21) {
            g.set(x, y, z, hash2(x, z, 41) > 0.35 ? leafMoss(x, y, z) : forestSoil(x, y, z), hash2(x, z, 41) > 0.35 ? 'foliage' : 'soil');
          } else if (dzAbs >= 26 && y <= 4) {
            g.set(x, y, z, roughStoneXY(x, y, z), 'stone');
          } else if (y >= hTop - 1 && dzAbs <= 20) {
            g.set(x, y, z, mossyLimestoneXZ(x, y, z), 'ashlar');
          } else if (Math.abs(x - xInner) <= 2) {
            g.set(x, y, z, roughStoneZY(x, y, z), 'stone');
          } else {
            g.set(x, y, z, y < 3 ? forestSoil(x, y, z) : roughStoneXY(x, y, z), y < 3 ? 'soil' : 'stone');
          }
        }
      }
    }

    // Ensure exact grounding footprint corners along x = cx - 86 / cx + 85 and z = cz - 32 / cz + 31
    for (let z = cz - 18; z <= cz + 18; z += 1) {
      g.set(side < 0 ? cx - 86 : cx + 85, 0, z, forestSoil(side * 86, 0, z), 'soil');
      g.set(side < 0 ? cx - 86 : cx + 85, 1, z, mossyLimestoneXZ(side * 86, 1, z), 'ashlar');
    }
    for (let x = side < 0 ? cx - 76 : cx + 64; x <= (side < 0 ? cx - 64 : cx + 76); x += 1) {
      g.set(x, 0, cz - 32, roughStoneXY(x, 0, cz - 32), 'stone');
      g.set(x, 0, cz + 31, roughStoneXY(x, 0, cz + 31), 'stone');
    }

    // Organic boulder toes anchoring each embankment edge
    for (const sz of [-1, 1]) {
      g.ellipsoid(cx + side * 66, 2, cz + sz * 26, 6.2, 3.8, 5.2, (x, y, z) => (
        y >= 4 ? leafMoss(x, y, z) : roughStoneXY(x, y, z)
      ), 'stone');
      g.ellipsoid(cx + side * 66, 5, cz + sz * 26, 4.5, 1.4, 3.6, leafMoss, 'foliage');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Twin Colossal Gnarled Living-Oak Buttress Anchor Trunks (framing entryways)
  // ---------------------------------------------------------------------------
  const postConfigs = [
    { side: -1, sz: -1, topY: 50, hasLantern: false },
    { side: -1, sz: 1, topY: 66, hasLantern: true },
    { side: 1, sz: -1, topY: 50, hasLantern: false },
    { side: 1, sz: 1, topY: 66, hasLantern: true },
  ];

  for (const cfg of postConfigs) {
    const baseX = cx + cfg.side * 60;
    const baseZ = cz + cfg.sz * 24;
    const trunkPts = [];
    const steps = 14;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const y = 1 + t * (cfg.topY - 1);
      // Graceful inward lean & gentle organic twist
      const swayX = Math.sin(t * Math.PI * 1.15) * (-cfg.side * 3.8);
      const swayZ = Math.sin(t * Math.PI) * (-cfg.sz * 1.4);
      trunkPts.push([baseX + swayX, y, baseZ + swayZ]);
    }
    drawPolyline6(g, trunkPts, 3.8, 1.9, oakBark, 'timber');

    // Spreading root buttress toes gripping down straight into y = 0 soil & bank
    for (let k = 0; k < 4; k += 1) {
      const ang = (k / 4) * Math.PI * 2 + (cfg.side < 0 ? 0.35 : -0.35);
      const reachX = baseX + Math.cos(ang) * (cfg.side * Math.cos(ang) < 0 ? 14 : 10);
      const reachZ = clamp(baseZ + Math.sin(ang) * 7.5, cz - 31, cz + 30);
      drawPolyline6(g, [
        [baseX, 16, baseZ],
        [(baseX + reachX) * 0.5, 8, (baseZ + reachZ) * 0.5],
        [reachX, 1, reachZ],
      ], 2.2, 1.1, rootAccentBark, 'timber');
    }

    // Small sculpted bough crown & moss shelf on the -Z rear guide posts
    if (!cfg.hasLantern) {
      const tip = trunkPts[trunkPts.length - 1];
      g.ellipsoid(tip[0], tip[1] + 2, tip[2], 3.2, 2.2, 3.2, leafMoss, 'foliage');
      g.ellipsoid(tip[0] - cfg.side * 3, tip[1] + 4, tip[2] - cfg.sz * 1.5, 2.6, 1.8, 2.6, leafMoss, 'foliage');
      // Subtle warm bark-cut endgrain scar embedded solidly on outer shoulder of trunk
      const midPt = trunkPts[4];
      const scarX = Math.round(midPt[0] + cfg.side * 2);
      const scarY = Math.round(midPt[1]);
      const scarZ = Math.round(midPt[2]);
      g.box(Math.round(midPt[0]), scarY - 1, scarZ - 1, scarX + cfg.side, scarY + 1, scarZ + 1, heartEndgrain, 'endgrain');
    } else {
      // Sweeping shepherd-crook arch hanging a glowing emerald-glass trail lantern cleanly at y=67 (3.40m max!)
      const top = trunkPts[trunkPts.length - 1];
      const hookX = top[0] - cfg.side * 8;
      const hookY = 63;
      const hookZ = top[2] - cfg.sz * 1.5;
      drawPolyline6(g, [
        [top[0], top[1] - 3, top[2]],
        [top[0] - cfg.side * 2.5, 67, top[2]],
        [top[0] - cfg.side * 6.0, 66, hookZ],
        [hookX, hookY, hookZ],
      ], 1.7, 1.0, rootAccentBark, 'timber');

      // Decorative leaf tuft crowning the crook elbow
      g.ellipsoid(top[0] - cfg.side * 1.5, 66, top[2] + cfg.sz * 1.2, 2.8, 1.8, 2.6, leafMoss, 'foliage');
      g.ellipsoid(top[0] + cfg.side * 2.0, 63, top[2] + cfg.sz * 1.8, 2.1, 1.5, 2.0, leafMoss, 'foliage');

      // Twin emerald trail lanterns suspended firmly inside the crook
      drawEmeraldLantern(g, Math.round(hookX), Math.round(hookY), Math.round(hookZ), agedBrass, darkIron, emeraldGlass, emeraldGlow);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Arched Braided Living-Root Load Ribs & Underside Tendril Lattice
  // ---------------------------------------------------------------------------
  const ribZOffsets = [-21, -9, 9, 21];
  for (let ri = 0; ri < ribZOffsets.length; ri += 1) {
    const rz = cz + ribZOffsets[ri];
    const pts = [];
    const segs = 28;
    for (let i = 0; i <= segs; i += 1) {
      const t = i / segs;
      const dx = -68 + t * 136;
      const weaveZ = Math.sin(t * Math.PI * 5 + ri * 1.7) * (Math.abs(ribZOffsets[ri]) > 15 ? 1.4 : 2.1);
      const y = archSoffitY(dx) + 2 + Math.cos(t * Math.PI * 4 + ri) * 0.8;
      pts.push([cx + dx, y, rz + weaveZ]);
    }
    const rad = Math.abs(ribZOffsets[ri]) > 15 ? 2.4 : 2.0;
    drawPolyline6(g, pts, rad, rad, ri % 2 === 0 ? oakBark : rootAccentBark, 'timber');

    // Companion secondary twisted vine root spiraling around outer load ribs
    if (Math.abs(ribZOffsets[ri]) > 15) {
      const vinePts = [];
      for (let i = 0; i <= segs; i += 1) {
        const t = i / segs;
        const dx = -68 + t * 136;
        const theta = t * Math.PI * 6 + ri * 2.1;
        const vy = archSoffitY(dx) + 2.2 + Math.sin(theta) * 2.2;
        const vz = rz + Math.cos(theta) * 2.1;
        vinePts.push([cx + dx, vy, vz]);
      }
      drawPolyline6(g, vinePts, 1.35, 1.35, rootAccentBark, 'timber');
    }
  }

  // Transverse interwoven cross-root sleepers under the stepping-stone deck
  for (let dx = -64; dx <= 64; dx += 8) {
    const sy = deckTopY(dx) - 2;
    drawLine6(g, cx + dx, sy, cz - 23, cx + dx, sy, cz + 23, oakBark, 'timber', 1.45);
    // Short graceful hanging aerial roots beneath the arch outer ribs (staying well above y = 0!)
    if (Math.abs(dx) <= 44 && Math.abs(dx) % 16 === 0) {
      for (const sz of [-1, 1]) {
        const dropLen = 4 + Math.round(hash2(dx, sz, 73) * 5);
        const startY = archSoffitY(dx) + 1;
        const endY = Math.max(4, startY - dropLen);
        drawPolyline6(g, [
          [cx + dx, startY, cz + sz * 21],
          [cx + dx + sz * 1.4, (startY + endY) * 0.5, cz + sz * 22],
          [cx + dx + sz * 0.6, endY, cz + sz * 20.5],
        ], 0.9, 0.55, rootAccentBark, 'timber');
      }
    }
  }

  // Diagonal X-brace root struts weaving under deck between inner & outer load ribs
  for (let dx = -56; dx <= 40; dx += 16) {
    const yA = archSoffitY(dx) + 1;
    const yB = archSoffitY(dx + 16) + 1;
    drawLine6(g, cx + dx, yA, cz - 20, cx + dx + 16, yB, cz + 20, rootAccentBark, 'timber', 1.0);
    drawLine6(g, cx + dx, yA, cz + 20, cx + dx + 16, yB, cz - 20, oakBark, 'timber', 1.0);
  }

  // ---------------------------------------------------------------------------
  // 4. Walkable Mossy Limestone Stepping-Stone Deck & Root Curbs
  // ---------------------------------------------------------------------------
  for (let dx = -70; dx <= 70; dx += 1) {
    const x = cx + dx;
    const yTop = deckTopY(dx);
    const yBot = Math.max(2, yTop - 3);

    // Continuous solid deck backing bed (soil/timber) so zero holes exist between stepping stones
    for (let z = cz - 20; z <= cz + 20; z += 1) {
      g.set(x, yBot, z, oakBark(x, yBot, z), 'timber');
      g.set(x, yTop - 1, z, forestSoil(x, yTop - 1, z), 'soil');

      // Running-bond mossy limestone stepping stones across walkable top layer
      const row = Math.floor((z - cz + 40) / 8);
      const stoneX = x + (row & 1) * 5;
      const col = Math.floor((stoneX + 100) / 10);
      const lx = ((stoneX % 10) + 10) % 10;
      const lz = ((z - cz + 40) % 8);
      const isMortar = lx === 0 || lz === 0;
      const slabHash = hash2(col, row, 101);

      if (isMortar) {
        const isMoss = hash2(x, z, 109) > 0.36;
        g.set(x, yTop, z, isMoss ? leafMoss(x, yTop, z) : forestSoil(x, yTop, z), isMoss ? 'foliage' : 'soil');
      } else if (Math.abs(z - cz) <= 18) {
        const stoneCol = shadeColorHex(mossyLimestoneXZ(x, yTop, z), 0.90 + slabHash * 0.16);
        g.set(x, yTop, z, stoneCol, 'ashlar');
      } else {
        // Raised mossy stone curb shoulder
        g.set(x, yTop, z, roughStoneXZOrMoss(x, yTop, z, mossyLimestoneXZ, leafMoss), hash2(x, z, 127) > 0.55 ? 'foliage' : 'stone');
      }
    }

    // Thickened living-root fascia beams hugging both deck edges (y = yTop-2 .. yTop+1)
    for (const sz of [-1, 1]) {
      const ez = cz + sz * 21;
      for (let y = yTop - 2; y <= yTop + 1; y += 1) {
        g.set(x, y, ez, oakBark(x, y, ez), 'timber');
        g.set(x, y, ez + sz, rootAccentBark(x, y, ez + sz), 'timber');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Braided Double-Helix Living-Root Balustrades & Sprouting Fern Accents
  // ---------------------------------------------------------------------------
  for (const sz of [-1, 1]) {
    const railBaseZ = cz + sz * 22;
    const upperPts = [];
    const midPts = [];
    const segs = 32;
    for (let i = 0; i <= segs; i += 1) {
      const t = i / segs;
      const dx = -60 + t * 120;
      const baseDeck = deckTopY(dx);
      // Graceful double-helix weave between upper & mid rails
      const waveA = Math.sin(t * Math.PI * 6) * 1.8;
      const waveB = Math.sin(t * Math.PI * 6 + Math.PI) * 1.8;
      upperPts.push([cx + dx, baseDeck + 17 + waveA * 0.55, railBaseZ + sz * 0.6 + waveA * 0.4]);
      midPts.push([cx + dx, baseDeck + 9 + waveB * 0.6, railBaseZ + waveB * 0.5]);
    }
    drawPolyline6(g, upperPts, 1.45, 1.45, oakBark, 'timber');
    drawPolyline6(g, midPts, 1.15, 1.15, rootAccentBark, 'timber');

    // Vertical curved living-root balusters & diagonal figure-8 lattice ribs every 12 vox
    for (let dx = -54; dx <= 54; dx += 12) {
      const yD = deckTopY(dx);
      drawPolyline6(g, [
        [cx + dx, yD - 1, railBaseZ],
        [cx + dx + 1.2 * sz, yD + 8, railBaseZ + sz * 1.1],
        [cx + dx, yD + 17, railBaseZ + sz * 0.6],
      ], 1.35, 1.05, oakBark, 'timber');

      // Diagonal weaving cross-tendrils between balusters
      if (dx <= 42) {
        const yNext = deckTopY(dx + 12);
        drawLine6(g, cx + dx, yD + 2, railBaseZ, cx + dx + 12, yNext + 16, railBaseZ + sz * 0.5, rootAccentBark, 'timber', 0.8);
        drawLine6(g, cx + dx + 12, yNext + 2, railBaseZ, cx + dx, yD + 16, railBaseZ + sz * 0.5, oakBark, 'timber', 0.8);
      }

      // Small lush emerald leaf sprigs sprouting naturally at alternate rail joints
      if (Math.abs(dx) % 24 === 6 || dx === 0) {
        g.ellipsoid(cx + dx, yD + 19, railBaseZ + sz * 1.5, 2.5, 1.8, 2.2, leafMoss, 'foliage');
        if (dx === 0) {
          // Crown keystone moss & subtle brass waymarker stud facing outward
          g.box(cx - 2, yD + 15, railBaseZ + sz * 1, cx + 2, yD + 18, railBaseZ + sz * 2, agedBrass, 'brass');
          g.set(cx, yD + 16, railBaseZ + sz * 2, emeraldGlow(cx, yD + 16, railBaseZ + sz * 2), 'emissive_rune');
        }
      }
    }

    // Lush trailing moss curtains draping gracefully along outer deck edge
    for (let dx = -48; dx <= 48; dx += 12) {
      const yD = deckTopY(dx);
      const drop = 4 + Math.round(hash2(dx, sz, 151) * 5);
      for (let d = 0; d <= drop; d += 1) {
        g.set(cx + dx, yD - d, cz + sz * 23, leafMoss(cx + dx, yD - d, cz + sz * 23), 'foliage');
        if (d < drop - 1) {
          g.set(cx + dx + 1, yD - d, cz + sz * 23, leafMoss(cx + dx + 1, yD - d, cz + sz * 23), 'foliage');
        }
      }
    }
  }

  return g;
}

function roughStoneXZOrMoss(x, y, z, stoneFn, mossFn) {
  return hash2(x, z, 127) > 0.55 ? mossFn(x, y, z) : stoneFn(x, y, z);
}

/**
 * Walkable segmented SurfaceSpan descriptors matching the arched stepping-stone deck.
 */
export function buildSurfaceSpans() {
  const spans = [];
  const segEdges = [-4.3, -3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5, 4.3];
  for (let i = 0; i < segEdges.length - 1; i += 1) {
    const x0 = segEdges[i];
    const x1 = segEdges[i + 1];
    const midDxVox = ((x0 + x1) * 0.5) / VOXEL_SIZE_METERS;
    const topY = +(deckTopY(midDxVox) * VOXEL_SIZE_METERS + VOXEL_SIZE_METERS).toFixed(4);
    spans.push(Object.freeze({
      id: `span_${entryId}_${i}`,
      minX: x0,
      maxX: x1,
      minZ: -1.0,
      maxZ: 1.0,
      topY,
      bottomY: +(Math.max(0, topY - 0.35)).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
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
    heightGroundShade: 0.12,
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
  name: '翡翠枝活根古桥',
  nameEn: 'Emeraldbough Living Root Bridge',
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
