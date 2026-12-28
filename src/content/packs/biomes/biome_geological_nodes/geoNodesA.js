/**
 * @file src/content/packs/biomes/biome_geological_nodes/geoNodesA.js
 * Shared deterministic micro-voxel geological helpers plus the first three
 * sub-biome geological wonders and harvestable mineral outcrops (VS = 0.04m):
 *   1. `geo_cinder_obsidian_fumarole_spire` (~3.2m x 3.0m x 3.8m)
 *   2. `geo_udk_biolum_quartz_geode_cluster` (~2.8m x 2.6m x 2.5m)
 *   3. `geo_karst_salt_terrace_stalagmite` (~3.2m x 3.0m x 3.6m, dry glazed pools)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only,
 * zero static water/oil/magma, zero matte_voxel, zero spaced middots, zero emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE_METERS = 0.04; // 25 voxels = 1.0 m

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function clampInt(v, lo, hi) {
  const n = Math.floor(v);
  return n < lo ? lo : n > hi ? hi : n;
}

export function hash2(x, z, seed = 17) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 31) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  const r = clampInt(Math.round(ar + (br - ar) * k), 0, 255);
  const g = clampInt(Math.round(ag + (bg - ag) * k), 0, 255);
  const bl = clampInt(Math.round(ab + (bb - ab) * k), 0, 255);
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

export function shadeHex(hex, factor) {
  const r = clampInt(Math.round(((hex >>> 16) & 255) * factor), 0, 255);
  const g = clampInt(Math.round(((hex >>> 8) & 255) * factor), 0, 255);
  const b = clampInt(Math.round((hex & 255) * factor), 0, 255);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export function pickPalette(palette, t) {
  const idx = clampInt(Math.floor(clamp(t, 0, 0.9999) * palette.length), 0, palette.length - 1);
  return palette[idx];
}

export function setSafe(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, typeof color === 'function' ? color(ix, iy, iz) : color, mat);
  }
}

/**
 * Draw a 6-connected tapered rock/stalagmite beam between two 3D points.
 */
export function drawTaperedRockBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(4, Math.ceil(len * (opts.density ?? 1.7)));
  const minY = opts.minY ?? 0;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const wobble = opts.wobbleAmp ? Math.sin(t * Math.PI * 3 + (opts.seed ?? 0)) * opts.wobbleAmp : 0;
    const cx = p0[0] + dx * t + wobble;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t - wobble * 0.6;
    const r = Math.max(opts.minR ?? 0.65, r0 + (r1 - r0) * Math.pow(t, opts.taperPow ?? 1.0));
    const ir = Math.ceil(r + 0.5);
    const sx = opts.scaleX ?? 1;
    const sy = opts.scaleY ?? 1;
    const sz = opts.scaleZ ?? 1;
    const rx = Math.max(0.7, r * sx);
    const ry = Math.max(0.7, r * sy);
    const rz = Math.max(0.7, r * sz);

    for (let oy = -Math.ceil(ry); oy <= Math.ceil(ry); oy += 1) {
      const wy = Math.round(cy + oy);
      if (wy < minY || wy >= g.dimY) continue;
      for (let oz = -Math.ceil(rz); oz <= Math.ceil(rz); oz += 1) {
        const wz = Math.round(cz + oz);
        if (wz < 0 || wz >= g.dimZ) continue;
        for (let ox = -Math.ceil(rx); ox <= Math.ceil(rx); ox += 1) {
          const wx = Math.round(cx + ox);
          if (wx < 0 || wx >= g.dimX) continue;
          const dist = (ox / rx) * (ox / rx) + (oy / ry) * (oy / ry) + (oz / rz) * (oz / rz);
          if (dist <= 1.0) {
            const mat = typeof matKey === 'function' ? matKey(wx, wy, wz, t) : matKey;
            const col = typeof colorFn === 'function' ? colorFn(wx, wy, wz, t) : colorFn;
            g.set(wx, wy, wz, col, mat);
          }
        }
      }
    }
    if (ir < 1) {
      setSafe(g, cx, cy, cz, typeof colorFn === 'function' ? colorFn(cx, cy, cz, t) : colorFn, typeof matKey === 'function' ? matKey(cx, cy, cz, t) : matKey);
    }
  }
}

/**
 * Draw a faceted hexagonal crystal spire with crisp longitudinal prism faces,
 * a bright ridge highlight, and a pyramidal 6-sided termination tip.
 * Guaranteed 6-connected when planted slightly inside its host rock.
 */
export function drawCrystalSpire(g, base, tip, radius, opts = {}) {
  const bx = base[0];
  const by = base[1];
  const bz = base[2];
  const ax = tip[0] - bx;
  const ay = tip[1] - by;
  const az = tip[2] - bz;
  const len = Math.max(1, Math.hypot(ax, ay, az));
  const ux = ax / len;
  const uy = ay / len;
  const uz = az / len;

  // Build stable orthonormal basis (v, w) perpendicular to crystal axis u
  const refX = Math.abs(ux) < 0.8 ? 1 : 0;
  const refY = Math.abs(ux) < 0.8 ? 0 : 1;
  const refZ = 0;
  let vx = uy * refZ - uz * refY;
  let vy = uz * refX - ux * refZ;
  let vz = ux * refY - uy * refX;
  const vLen = Math.max(1e-5, Math.hypot(vx, vy, vz));
  vx /= vLen;
  vy /= vLen;
  vz /= vLen;
  const wx = uy * vz - uz * vy;
  const wy = uz * vx - ux * vz;
  const wz = ux * vy - uy * vx;

  const rot = opts.rot ?? 0;
  const cr = Math.cos(rot);
  const sr = Math.sin(rot);
  const sides = opts.sides ?? 6;
  const tipStart = opts.tipStart ?? 0.66;
  const pad = Math.ceil(radius + 2);
  const minX = clampInt(Math.floor(Math.min(bx, tip[0]) - pad), 0, g.dimX - 1);
  const maxX = clampInt(Math.ceil(Math.max(bx, tip[0]) + pad), 0, g.dimX - 1);
  const minY = clampInt(Math.floor(Math.min(by, tip[1]) - pad), 0, g.dimY - 1);
  const maxY = clampInt(Math.ceil(Math.max(by, tip[1]) + pad), 0, g.dimY - 1);
  const minZ = clampInt(Math.floor(Math.min(bz, tip[2]) - pad), 0, g.dimZ - 1);
  const maxZ = clampInt(Math.ceil(Math.max(bz, tip[2]) + pad), 0, g.dimZ - 1);

  const sectorAngle = (Math.PI * 2) / sides;
  const apothemScale = Math.cos(Math.PI / sides);

  // Collect spire voxels locally, guarantee a 6-connected axial stem from base to tip,
  // and commit only voxels 6-connected to the spire root (zero diagonal dust tips).
  const spireCells = new Map();
  const keyOf = (x, y, z) => (y * g.dimZ + z) * g.dimX + x;
  const addLocal = (x, y, z, color, mat) => {
    if (!g.inBounds(x, y, z)) return;
    spireCells.set(keyOf(x, y, z), { x, y, z, color, mat });
  };

  for (let y = minY; y <= maxY; y += 1) {
    for (let z = minZ; z <= maxZ; z += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const rx = x - bx;
        const ry = y - by;
        const rz = z - bz;
        const along = rx * ux + ry * uy + rz * uz;
        if (along < -1.0 || along > len + 0.4) continue;
        const t = clamp(along / len, 0, 1);
        const lv0 = rx * vx + ry * vy + rz * vz;
        const lw0 = rx * wx + ry * wy + rz * wz;
        const lv = lv0 * cr - lw0 * sr;
        const lw = lv0 * sr + lw0 * cr;

        // Sharp crystal prism taper transitioning into a steep pyramidal apex
        const rBase = t < tipStart
          ? radius * (1.0 - t * 0.08)
          : radius * (1.0 - tipStart * 0.08) * Math.max(0.0, 1.0 - (t - tipStart) / (1.0 - tipStart));
        const rCur = Math.max(t < 0.90 ? 0.85 : 0.58, rBase);

        const ang = Math.atan2(lw, lv);
        const normAng = ang < 0 ? ang + Math.PI * 2 : ang;
        const sector = Math.floor(normAng / sectorAngle);
        const localAng = normAng - (sector + 0.5) * sectorAngle;
        const polyDist = (Math.hypot(lv, lw) * Math.cos(localAng)) / apothemScale;
        if (polyDist > rCur) continue;

        const isOuterEdge = polyDist > rCur - 0.85;
        const isCore = polyDist < rCur * 0.52;
        const sample = opts.sampleFn(x, y, z, t, sector, isOuterEdge, isCore, polyDist / Math.max(0.5, rCur));
        if (sample) {
          addLocal(x, y, z, sample.color, sample.mat);
        }
      }
    }
  }

  // Ensure a continuous 6-connected axial stem from base to tip so tilted spires never split
  let sx = Math.round(bx);
  let sy = Math.round(by);
  let sz = Math.round(bz);
  const tx = Math.round(tip[0]);
  const ty = Math.round(tip[1]);
  const tz = Math.round(tip[2]);
  const seedKey = keyOf(sx, sy, sz);
  const pushAxis = (x, y, z) => {
    const k = keyOf(x, y, z);
    if (!spireCells.has(k)) {
      const t = clamp(((x - bx) * ux + (y - by) * uy + (z - bz) * uz) / len, 0, 1);
      const s = opts.sampleFn(x, y, z, t, 0, false, true, 0);
      if (s) addLocal(x, y, z, s.color, s.mat);
    }
  };
  pushAxis(sx, sy, sz);
  let guard = 0;
  while ((sx !== tx || sy !== ty || sz !== tz) && guard < 256) {
    guard += 1;
    const dx = Math.abs(tx - sx);
    const dy = Math.abs(ty - sy);
    const dz = Math.abs(tz - sz);
    if (dx >= dy && dx >= dz) sx += Math.sign(tx - sx);
    else if (dy >= dz) sy += Math.sign(ty - sy);
    else sz += Math.sign(tz - sz);
    pushAxis(sx, sy, sz);
  }

  // Commit only voxels 6-connected to the spire's root seed
  const syStride = g.dimZ * g.dimX;
  const szStride = g.dimX;
  const visited = new Set([seedKey]);
  const queue = [seedKey];
  while (queue.length > 0) {
    const cur = queue.pop();
    const cell = spireCells.get(cur);
    if (!cell) continue;
    g.set(cell.x, cell.y, cell.z, cell.color, cell.mat);
    const nbs = [
      cell.x > 0 ? cur - 1 : -1,
      cell.x + 1 < g.dimX ? cur + 1 : -1,
      cell.z > 0 ? cur - szStride : -1,
      cell.z + 1 < g.dimZ ? cur + szStride : -1,
      cell.y > 0 ? cur - syStride : -1,
      cell.y + 1 < g.dimY ? cur + syStride : -1,
    ];
    for (let i = 0; i < 6; i += 1) {
      const nk = nbs[i];
      if (nk >= 0 && spireCells.has(nk) && !visited.has(nk)) {
        visited.add(nk);
        queue.push(nk);
      }
    }
  }
}

/**
 * Draw a vertical or slightly canted hexagonal basalt column with optional flat/stepped cap.
 */
export function drawHexPrism(g, cx, cz, y0, y1, radius, colorFn, matKey, opts = {}) {
  const rot = opts.rot ?? 0;
  const leanX = opts.leanX ?? 0;
  const leanZ = opts.leanZ ?? 0;
  const topSlopeX = opts.topSlopeX ?? 0;
  const topSlopeZ = opts.topSlopeZ ?? 0;
  const height = Math.max(1, y1 - y0);
  const loY = Math.max(0, Math.floor(y0));
  const hiY = Math.min(g.dimY - 1, Math.ceil(y1 + Math.abs(topSlopeX) + Math.abs(topSlopeZ) + 1));

  for (let y = loY; y <= hiY; y += 1) {
    const t = clamp((y - y0) / height, 0, 1);
    const scx = cx + leanX * t;
    const scz = cz + leanZ * t;
    const ir = Math.ceil(radius + 1.5);
    for (let oz = -ir; oz <= ir; oz += 1) {
      for (let ox = -ir; ox <= ir; ox += 1) {
        const px = ox * Math.cos(rot) - oz * Math.sin(rot);
        const pz = ox * Math.sin(rot) + oz * Math.cos(rot);
        const ax = Math.abs(px);
        const az = Math.abs(pz);
        const hex = Math.max(ax * 0.8660254 + az * 0.5, az);
        if (hex > radius) continue;
        const maxLocalY = y1 + (px / Math.max(1, radius)) * topSlopeX + (pz / Math.max(1, radius)) * topSlopeZ;
        if (y > Math.round(maxLocalY)) continue;
        const wx = Math.round(scx + ox);
        const wz = Math.round(scz + oz);
        if (!g.inBounds(wx, y, wz)) continue;
        const isRim = hex > radius - 0.95;
        const isTop = y >= Math.round(maxLocalY) - 1;
        const res = colorFn(wx, y, wz, t, isTop, isRim, hex / Math.max(0.5, radius));
        if (res && typeof res === 'object') {
          g.set(wx, y, wz, res.color, res.mat);
        } else if (res !== null && res !== undefined) {
          g.set(wx, y, wz, res, typeof matKey === 'function' ? matKey(wx, y, wz, t, isTop, isRim) : matKey);
        }
      }
    }
  }
}

/**
 * Grounded rounded rock base apron for crisp y = 0 contact at both LOD0 & LOD1.
 */
export function drawGroundedApron(g, cx, cz, rx, rz, maxH, sampleFn, opts = {}) {
  const seed = opts.seed ?? 101;
  const x0 = clampInt(Math.floor(cx - rx - 3), 0, g.dimX - 1);
  const x1 = clampInt(Math.ceil(cx + rx + 3), 0, g.dimX - 1);
  const z0 = clampInt(Math.floor(cz - rz - 3), 0, g.dimZ - 1);
  const z1 = clampInt(Math.ceil(cz + rz + 3), 0, g.dimZ - 1);

  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0
        + Math.sin(ang * (opts.lobeA ?? 3) + seed * 0.1) * (opts.lobeAmp ?? 0.12)
        + Math.cos(ang * (opts.lobeB ?? 5) - seed * 0.2) * (opts.lobeAmp2 ?? 0.07);
      const r2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (r2 > 1.0) continue;
      const edge = clamp(1 - r2, 0, 1);
      // Guarantee >= 2 vox solid base layer near edges so LOD1 minY === 0 survives cleanly
      const h = Math.max(1, Math.round(edge * maxH + (Math.sin(x * 0.22 + z * 0.19 + seed) * 0.9 * edge)));
      for (let y = 0; y <= h; y += 1) {
        if (!g.inBounds(x, y, z)) continue;
        const s = sampleFn(x, y, z, y === h, edge, Math.sqrt(r2));
        if (s) g.set(x, y, z, s.color, s.mat);
      }
    }
  }
}

/**
 * Shared handle builder guaranteeing pruneFloatingVoxels({ policy: 'ground' }),
 * exact inspectGrid wiring, craftTier metadata, and dryShell flags.
 */
export function buildGeoHandle(id, g, ctx = {}, extra = {}) {
  const pruned = g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx, {
    category: 'biome_wonder',
    dryShell: true,
    forbidStaticWater: true,
    fluidContainers: [],
    fluidSources: [],
    prunedFloatingVoxels: pruned,
    ...extra,
  });
  h.object3D.userData.dryShell = true;
  h.object3D.userData.forbidStaticWater = true;
  h.object3D.userData.prunedFloatingVoxels = pruned;
  if (extra.subBiomeId) {
    h.object3D.userData.subBiomeId = extra.subBiomeId;
  }
  return h;
}

// ============================================================================
// 1. geo_cinder_obsidian_fumarole_spire (~3.2m x 3.0m x 3.8m)
//    Target sub-biome: cinder_charred_thicket
// ============================================================================
export const ID_FUMAROLE = 'geo_cinder_obsidian_fumarole_spire';

export function buildCinderObsidianFumaroleSpire(ctx = {}) {
  const dimX = 92;
  const dimY = 104;
  const dimZ = 86;
  const cx = 46;
  const cz = 43;
  const matKeys = ['stone', 'ashlar', 'soil', 'sand', 'glaze', 'emissive_rune'];
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: matKeys,
  });

  const basaltPal = [0x1c1e24, 0x262933, 0x333844, 0x434856];
  const ashlarRimPal = [0x424650, 0x555964, 0x696d77];
  const ashSoilPal = [0x332d2a, 0x443c37, 0x564c45, 0x695d54];
  const sulfurCrustPal = [0xb09644, 0xc9ab48, 0xd9bf5c, 0x9c8b5e];
  const obsidianPal = [0x111524, 0x1a2136, 0x283452, 0x3f527a];
  const emberPal = [0xaa220c, 0xd84610, 0xf57e18, 0xffb834, 0xffe47c];

  // Grounded volcanic scoria/basalt apron with ash drifts
  drawGroundedApron(g, cx, cz, 38, 35, 11, (x, y, z, isTop, edge, radN) => {
    const patch = hash2(Math.floor(x / 3), Math.floor(z / 3), 211);
    if (y <= 1) return { color: basaltPal[0], mat: 'stone' };
    if (isTop && radN > 0.45 && patch > 0.52) {
      return { color: pickPalette(ashSoilPal, patch), mat: 'soil' };
    }
    if (isTop && edge > 0.35 && patch > 0.68) {
      return { color: pickPalette(sulfurCrustPal, 0.3 + patch * 0.4), mat: 'sand' };
    }
    const band = clampInt(Math.floor(y * 0.35 + patch * 1.4), 0, basaltPal.length - 1);
    return { color: basaltPal[band], mat: 'stone' };
  }, { lobeA: 5, lobeB: 7, lobeAmp: 0.14, lobeAmp2: 0.08, seed: 19 });

  // Main jagged volcanic basalt fumarole cone with 3 deep fissure cracks & glowing recessed throat
  const maxConeY = 93;
  const fissureAngles = [1.45, -2.55, -0.78]; // Front (+Z), rear-left (-X/-Z), rear-right (+X/-Z)
  for (let y = 0; y <= maxConeY; y += 1) {
    const t = y / maxConeY;
    // Slight lean and dramatic flared volcanic buttress profile
    const leanX = Math.sin(t * Math.PI * 0.85) * 2.4;
    const leanZ = -t * 1.8;
    const baseRX = 29.0 * Math.pow(1 - t * 0.68, 0.88) + (t < 0.25 ? (0.25 - t) * 20 : 0);
    const baseRZ = 26.5 * Math.pow(1 - t * 0.66, 0.88) + (t < 0.25 ? (0.25 - t) * 18 : 0);
    // Asymmetric jagged crater lip height profile
    const lipBase = 76;

    const irX = Math.ceil(baseRX + 7);
    const irZ = Math.ceil(baseRZ + 7);
    for (let oz = -irZ; oz <= irZ; oz += 1) {
      for (let ox = -irX; ox <= irX; ox += 1) {
        const ang = Math.atan2(oz, ox);
        // Sculpted basalt buttress ribs (6 main cooling ridges + secondary fluting)
        const rib = Math.cos(ang * 6 + t * 0.6) * 0.14 + Math.sin(ang * 11 - t * 1.1) * 0.06;
        const strata = Math.sin(Math.floor(y / 6) * 1.4 + ang * 2) * 0.03;
        const outerR = 1.0 + rib + strata;
        const dNorm = Math.hypot(ox / baseRX, oz / baseRZ) / outerR;
        if (dNorm > 1.0) continue;

        // Asymmetric shattered chimney crown rim height
        const rimWave = Math.sin(ang * 3 + 0.8) * 6.5 + Math.cos(ang * 5 - 0.5) * 5.0 + Math.sin(ang * 8) * 2.5;
        const localTop = Math.round(lipBase + rimWave);
        if (y > localTop) continue;

        // Recessed fumarole caldera throat plunging deep down to y = 50
        const throatNorm = 0.56 - (1 - t) * 0.18;
        const inThroat = y >= 50 && dNorm < throatNorm;

        // Check vertical volcanic vent fissure cracks cutting the outer wall using true wrapped angle delta!
        let minFissureDist = 99;
        for (let fi = 0; fi < fissureAngles.length; fi += 1) {
          const fAng = fissureAngles[fi] + Math.sin(y * 0.10 + fi * 2.1) * 0.10;
          const da = Math.abs(Math.atan2(Math.sin(ang - fAng), Math.cos(ang - fAng)));
          const arcSpan = fi === 0 ? 0.14 : 0.11;
          const fTop = fi === 0 ? 78 : 66;
          const fBot = fi === 0 ? 12 : 18;
          if (y >= fBot && y <= fTop && da < arcSpan) {
            minFissureDist = Math.min(minFissureDist, da / arcSpan);
          }
        }

        const wx = cx + Math.round(leanX) + ox;
        const wz = cz + Math.round(leanZ) + oz;
        if (!g.inBounds(wx, y, wz)) continue;

        // Open deep throat cavity above y = 58
        if (inThroat && y > 58) continue;

        // Glowing ember-amber throat floor (strictly emissive_rune solid crust, zero fluid magma!)
        if (inThroat && y <= 58) {
          const heat = clamp(1.0 - dNorm / Math.max(0.15, throatNorm), 0.18, 1.0);
          const pulse = hash2(Math.floor(wx / 2), Math.floor(wz / 2), 307);
          g.set(wx, y, wz, pickPalette(emberPal, clamp(heat * 0.85 + pulse * 0.25, 0, 0.99)), 'emissive_rune');
          continue;
        }

        // Recessed glowing inner fissures inside split basalt ribs
        if (minFissureDist < 1.0 && dNorm > 0.42) {
          if (dNorm > 0.82) continue; // Carve deep 2-4 vox recess notch into the cone wall!
          const heat = clamp(1.0 - minFissureDist * 0.72 + (1 - t) * 0.18, 0.2, 1.0);
          g.set(wx, y, wz, pickPalette(emberPal, heat * 0.92), 'emissive_rune');
          continue;
        }

        // Obsidian conchoidal glass bands along cool outer fracture ribs
        const isObsidianRib = rib > 0.105 && dNorm > 0.80 && y > 18 && y < localTop - 3;
        const isSulfurLip = y >= localTop - 5 && dNorm <= throatNorm + 0.28 && hash2(Math.floor(wx / 2), Math.floor(wz / 2), 401) > 0.20;
        const isAshLedge = dNorm > 0.86 && (Math.floor(y) % 10 === 0 || (y >= localTop - 2 && dNorm > throatNorm + 0.28));
        const qBlock = hash2(Math.floor((wx + wz) / 3), Math.floor(y / 4), 251);

        if (isSulfurLip) {
          g.set(wx, y, wz, pickPalette(sulfurCrustPal, 0.25 + qBlock * 0.7), 'sand');
        } else if (isObsidianRib) {
          const edgeSheen = dNorm > 0.91 ? 0.86 : 0.30 + qBlock * 0.45;
          g.set(wx, y, wz, pickPalette(obsidianPal, edgeSheen), 'glaze');
        } else if (isAshLedge) {
          g.set(wx, y, wz, pickPalette(ashSoilPal, 0.35 + qBlock * 0.55), 'soil');
        } else if (y >= localTop - 6 && dNorm > 0.72) {
          g.set(wx, y, wz, pickPalette(ashlarRimPal, qBlock), 'ashlar');
        } else {
          const shadeT = clamp(0.18 + t * 0.55 + rib * 1.4 + (qBlock - 0.5) * 0.25, 0, 0.99);
          g.set(wx, y, wz, pickPalette(basaltPal, shadeT), 'stone');
        }
      }
    }
  }

  // Deep internal ember throat glow lining the inner upper caldera wall (visible on 3/4 & top-down!)
  for (let y = 58; y <= 70; y += 1) {
    const t = y / maxConeY;
    const leanX = Math.sin(t * Math.PI * 0.85) * 2.4;
    const leanZ = -t * 1.8;
    const radX = (29.0 * Math.pow(1 - t * 0.68, 0.88)) * (0.54 - (1 - t) * 0.16);
    const radZ = (26.5 * Math.pow(1 - t * 0.66, 0.88)) * (0.54 - (1 - t) * 0.16);
    for (let a = 0; a < 48; a += 1) {
      const ang = (a / 48) * Math.PI * 2;
      const crack = Math.sin(ang * 5 + y * 0.25);
      if (y > 64 && crack < 0.22) continue;
      const px = Math.round(cx + leanX + Math.cos(ang) * radX);
      const pz = Math.round(cz + leanZ + Math.sin(ang) * radZ);
      // Only place ember lining where it attaches directly to solid basalt wall or ember below
      if (!g.isSolid(px, y - 1, pz) && !g.isSolid(px + 1, y, pz) && !g.isSolid(px - 1, y, pz) && !g.isSolid(px, y, pz + 1) && !g.isSolid(px, y, pz - 1)) {
        continue;
      }
      const heat = clamp(1.0 - (y - 58) / 13, 0.20, 0.95);
      setSafe(g, px, y, pz, pickPalette(emberPal, heat), 'emissive_rune');
    }
  }

  // Razor-sharp fractured volcanic obsidian glass blades bursting diagonally from flanks & rim
  const obsidianBlades = [
    [[cx - 12, 54, cz + 7], [cx - 21, 86, cz + 14], 4.4, 0.4],
    [[cx + 11, 56, cz - 8], [cx + 22, 91, cz - 14], 4.2, -0.3],
    [[cx + 14, 24, cz + 13], [cx + 28, 52, cz + 23], 4.5, 0.2],
    [[cx - 15, 22, cz - 12], [cx - 29, 49, cz - 20], 4.2, 0.5],
    [[cx + 2, 60, cz - 12], [cx + 5, 94, cz - 18], 4.1, 0.1],
    [[cx - 18, 12, cz + 16], [cx - 31, 33, cz + 24], 4.0, -0.4],
  ];
  for (let i = 0; i < obsidianBlades.length; i += 1) {
    const [bPt, tPt, rad, rot] = obsidianBlades[i];
    drawCrystalSpire(g, bPt, tPt, rad, {
      sides: 6,
      rot,
      tipStart: 0.58,
      sampleFn: (x, y, z, t, sector, isEdge, isCore) => ({
        color: pickPalette(obsidianPal, clamp((sector % 2 === 0 ? 0.25 : 0.58) + (isEdge ? 0.30 : 0) + t * 0.18, 0, 0.99)),
        mat: isCore && t < 0.25 ? 'stone' : 'glaze',
      }),
    });
  }

  // Twin parasitic mini-fumarole vent chimneys anchored solidly on apron
  const vents = [
    { x: cx + 22, z: cz + 12, h: 36, r: 9.5, sulfurTop: true },
    { x: cx - 23, z: cz - 6, h: 30, r: 8.5, sulfurTop: true },
  ];
  for (let vi = 0; vi < vents.length; vi += 1) {
    const v = vents[vi];
    for (let y = 0; y <= v.h; y += 1) {
      const vt = y / v.h;
      const rr = v.r * (1.0 - vt * 0.45);
      const ir = Math.ceil(rr + 1);
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          const d = Math.hypot(ox, oz) / rr;
          if (d > 1.0 + Math.sin(Math.atan2(oz, ox) * 5) * 0.12) continue;
          const wx = Math.round(v.x + ox);
          const wz = Math.round(v.z + oz);
          if (!g.inBounds(wx, y, wz)) continue;
          if (y > v.h - 6 && d < 0.48) continue;
          if (y >= v.h - 8 && y <= v.h - 6 && d < 0.48) {
            g.set(wx, y, wz, pickPalette(emberPal, 0.72 - d * 0.3), 'emissive_rune');
          } else if (v.sulfurTop && y >= v.h - 2 && d < 0.85) {
            g.set(wx, y, wz, pickPalette(sulfurCrustPal, 0.4 + d * 0.4), 'sand');
          } else {
            const q = hash2(Math.floor(wx / 2), Math.floor(y / 3), 509 + vi);
            g.set(wx, y, wz, pickPalette(basaltPal, clamp(0.18 + vt * 0.5 + (q - 0.5) * 0.2, 0, 0.99)), 'stone');
          }
        }
      }
    }
  }

  // Stepped low hexagonal basalt anchor columns erupting at perimeter for extra volcanic authenticity
  const perimeterHex = [
    [cx + 12, cz + 25, 0, 14, 4.4],
    [cx - 8, cz + 26, 0, 11, 4.0],
    [cx + 27, cz - 14, 0, 16, 4.6],
    [cx - 25, cz + 14, 0, 13, 4.2],
  ];
  for (let i = 0; i < perimeterHex.length; i += 1) {
    const [hx, hz, y0, y1, hr] = perimeterHex[i];
    drawHexPrism(g, hx, hz, y0, y1, hr, (wx, wy, wz, t, isTop, isRim) => {
      if (isTop && hash2(Math.floor(wx / 2), Math.floor(wz / 2), 613 + i) > 0.45) {
        return { color: pickPalette(ashSoilPal, 0.65), mat: 'soil' };
      }
      return { color: pickPalette(basaltPal, clamp(0.15 + t * 0.5 + (isRim ? 0.16 : 0), 0, 0.99)), mat: isRim ? 'ashlar' : 'stone' };
    }, 'stone', { rot: i * 0.45 });
  }

  return buildGeoHandle(ID_FUMAROLE, g, ctx, {
    subBiomeId: 'cinder_charred_thicket',
  });
}

// ============================================================================
// 2. geo_udk_biolum_quartz_geode_cluster (~2.8m x 2.6m x 2.5m)
//    Target sub-biome: underdark_mycelium_cavern
// ============================================================================
export const ID_GEODE = 'geo_udk_biolum_quartz_geode_cluster';

export function buildUdkBiolumQuartzGeodeCluster(ctx = {}) {
  const dimX = 82;
  const dimY = 74;
  const dimZ = 78;
  const cx = 41;
  const cz = 39;
  const matKeys = ['stone', 'ashlar', 'soil', 'glaze', 'glass', 'emissive_rune'];
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: matKeys,
  });

  const cavernRockPal = [0x1c1f28, 0x262b36, 0x323846, 0x414859];
  const agateBandPal = [0x595f75, 0x7a809c, 0xa8b0c9, 0xd8dce8];
  const dampSiltPal = [0x262933, 0x333744, 0x414656];
  const cyanQuartzPal = [0x1b7c96, 0x35b3cc, 0x67e4f5, 0xb8fcff];
  const violetQuartzPal = [0x4b2b8a, 0x7746bf, 0xa97af2, 0xe1c4ff];
  const cyanGlowPal = [0x23c6e8, 0x5aefff, 0x9cfaff, 0xdffeff];
  const violetGlowPal = [0x8c42e8, 0xb972ff, 0xdcaeff, 0xf2dcff];

  // Dark cavern scree ground pad
  drawGroundedApron(g, cx, cz, 33, 30, 7, (x, y, z, isTop, edge) => {
    const q = hash2(Math.floor(x / 3), Math.floor(z / 3), 701);
    if (y <= 1) return { color: cavernRockPal[0], mat: 'stone' };
    if (isTop && q > 0.55) return { color: pickPalette(dampSiltPal, q), mat: 'soil' };
    return { color: pickPalette(cavernRockPal, clamp(0.18 + edge * 0.35 + (q - 0.5) * 0.2, 0, 0.99)), mat: 'stone' };
  }, { lobeA: 4, lobeB: 6, lobeAmp: 0.13, seed: 73 });

  // Main cracked hollow cavern basalt boulder shell tilted open toward +Z front-3/4!
  const bCx = cx - 2;
  const bCy = 26;
  const bCz = cz - 2;
  const outerRX = 28.5;
  const outerRY = 27.5;
  const outerRZ = 26.5;

  // Opening direction vector: front-right-slightly-up for maximum contact sheet readability
  const openDX = 0.28;
  const openDY = 0.30;
  const openDZ = 0.91;

  for (let y = 0; y <= 62; y += 1) {
    for (let z = 6; z < dimZ - 6; z += 1) {
      for (let x = 6; x < dimX - 6; x += 1) {
        const dx = x - bCx;
        const dy = y - bCy;
        const dz = z - bCz;
        const nx = dx / outerRX;
        const ny = dy / outerRY;
        const nz = dz / outerRZ;
        // Faceted angular rock shell perturbation (quantized planes -> cleaved basalt feel!)
        const facet =
          Math.sin(Math.atan2(dz, dx) * 5 + 0.4) * 0.08 +
          Math.cos(Math.atan2(dy, Math.hypot(dx, dz)) * 4 - 0.3) * 0.07;
        const rOut = Math.hypot(nx, ny, nz) / (1.0 + facet);
        if (rOut > 1.0) continue;

        // Plane slicing away the cracked-open front mouth of the geode boulder
        const dLen = Math.max(1e-4, Math.hypot(dx, dy, dz));
        const dotOpen = (dx * openDX + dy * openDY + dz * openDZ) / dLen;
        const jaggedEdge = Math.sin(Math.atan2(dy, dx) * 6) * 0.11 + Math.cos(Math.atan2(dz, dx) * 4) * 0.06;
        if (dotOpen > 0.32 + jaggedEdge && rOut > 0.38) continue;

        // Secondary narrow side crack fissure on -X/+Y flank showing a peek of glowing quartz
        const sideDot = (dx * -0.82 + dy * 0.46 + dz * 0.33) / dLen;
        if (sideDot > 0.80 && rOut > 0.68) continue;

        // Hollow inner geode cavern cavity
        const rIn = rOut / 0.72;
        if (rIn < 1.0 && dotOpen > -0.22) continue;

        if (!g.inBounds(x, y, z)) continue;

        // Multi-band concentric agate/chalcedony mineral rind exposed along the cracked lip!
        const isCutFace = dotOpen > 0.16 + jaggedEdge && rOut > 0.66;
        const isInnerWall = rIn < 1.12;
        const q = hash2(Math.floor((x + z) / 3), Math.floor(y / 3), 733);

        if (isCutFace || isInnerWall) {
          const bandT = clamp((rOut - 0.68) / 0.32, 0, 1);
          if (bandT < 0.32) {
            g.set(x, y, z, pickPalette(violetQuartzPal, 0.22 + q * 0.35), 'glaze');
          } else if (bandT < 0.68) {
            g.set(x, y, z, pickPalette(agateBandPal, 0.55 + bandT * 0.4), 'ashlar');
          } else {
            g.set(x, y, z, pickPalette(agateBandPal, 0.15 + q * 0.3), 'ashlar');
          }
        } else if (y <= 1) {
          g.set(x, y, z, cavernRockPal[0], 'stone');
        } else {
          // Subtle mineral cleavage striations on rear dark basalt shell for 360-degree craft
          const rearRib = Math.sin(Math.floor(y / 5) * 1.3 + Math.floor(x / 6) * 0.9) * 0.16;
          const isRearVein = dz < -10 && Math.abs((x - bCx) * 0.55 + (y - 30) * 0.85) < 1.7 && rOut > 0.88;
          if (isRearVein) {
            g.set(x, y, z, pickPalette(violetQuartzPal, 0.25 + q * 0.35), 'glaze');
          } else {
            const planeShade = clamp(0.18 + (ny + 1) * 0.34 + facet * 1.4 + rearRib + (q - 0.5) * 0.22, 0, 0.99);
            g.set(x, y, z, pickPalette(cavernRockPal, planeShade), planeShade > 0.68 ? 'ashlar' : 'stone');
          }
        }
      }
    }
  }

  // Grounded smaller split daughter geode outcrop welded at front-left base (+Z/-X)
  const dCx = cx + 19;
  const dCz = cz + 14;
  for (let y = 0; y <= 21; y += 1) {
    for (let z = dCz - 13; z <= dCz + 13; z += 1) {
      for (let x = dCx - 13; x <= dCx + 13; x += 1) {
        const nx = (x - dCx) / 11.5;
        const ny = (y - 9) / 12.0;
        const nz = (z - dCz) / 11.0;
        const r = Math.hypot(nx, ny, nz);
        if (r > 1.0 + Math.sin(Math.atan2(nz, nx) * 4) * 0.1) continue;
        if (nx * -0.3 + ny * 0.6 + nz * 0.75 > 0.42 && r > 0.45) continue;
        if (!g.inBounds(x, y, z)) continue;
        g.set(x, y, z, pickPalette(cavernRockPal, clamp(0.2 + (ny + 1) * 0.32, 0, 0.99)), 'stone');
      }
    }
  }

  // Helper to paint a bioluminescent quartz crystal with glass/glaze faceted shaft & emissive core/tip
  const makeQuartzSampler = (isViolet) => {
    const bodyPal = isViolet ? violetQuartzPal : cyanQuartzPal;
    const glowPal = isViolet ? violetGlowPal : cyanGlowPal;
    return (x, y, z, t, sector, isEdge, isCore) => {
      if (isCore && t > 0.25 && t < 0.94) {
        return { color: pickPalette(glowPal, clamp(0.35 + t * 0.55, 0, 0.99)), mat: 'emissive_rune' };
      }
      if (t > 0.72) {
        return { color: pickPalette(glowPal, clamp(0.50 + (t - 0.72) * 1.6, 0, 0.99)), mat: 'emissive_rune' };
      }
      const facetShade = clamp((sector % 2 === 0 ? 0.32 : 0.62) + (isEdge ? 0.22 : 0) + t * 0.15, 0, 0.99);
      return {
        color: pickPalette(bodyPal, facetShade),
        mat: sector % 2 === 0 && t > 0.28 ? 'glass' : 'glaze',
      };
    };
  };

  // Hero cluster of faceted cyan & violet hexagonal quartz spires bursting from the hollow geode heart!
  const crystalSpecs = [
    // [base, tip, radius, isViolet, rot]
    // Dominant central-left cyan crystal hero spires
    [[bCx - 5, 18, bCz - 2], [bCx - 8, 58, bCz + 17], 4.8, false, 0.2],
    [[bCx - 1, 15, bCz + 2], [bCx + 7, 47, bCz + 24], 4.1, false, 0.7],
    [[bCx - 10, 21, bCz - 1], [bCx - 19, 45, bCz + 14], 3.4, false, 1.1],
    [[bCx - 2, 13, bCz + 6], [bCx - 11, 30, bCz + 23], 3.1, false, 0.5],
    [[bCx + 4, 14, bCz + 3], [bCx + 15, 29, bCz + 21], 3.0, false, 0.9],
    // Secondary dominant violet crystal spires crowning upper-right interior
    [[bCx + 5, 22, bCz - 4], [bCx + 16, 63, bCz + 11], 4.6, true, 0.4],
    [[bCx + 1, 25, bCz - 6], [bCx + 3, 62, bCz + 4], 3.9, true, 1.3],
    [[bCx + 10, 19, bCz + 1], [bCx + 24, 42, bCz + 13], 3.5, true, 0.6],
    [[bCx - 9, 26, bCz - 5], [bCx - 18, 52, bCz + 2], 3.2, true, 0.1],
    [[bCx + 8, 28, bCz - 6], [bCx + 19, 50, bCz - 1], 2.9, true, 1.5],
    // Deep lower inner crystal lining teeth (dense sparkling cluster!)
    [[bCx - 6, 12, bCz + 2], [bCx - 2, 22, bCz + 19], 2.5, true, 0.8],
    [[bCx + 2, 12, bCz - 1], [bCx + 10, 24, bCz + 15], 2.4, false, 0.3],
    [[bCx - 12, 16, bCz + 2], [bCx - 22, 29, bCz + 10], 2.4, true, 1.2],
    // Peek-through crystal spire erupting from -X side fracture crack!
    [[bCx - 11, 29, bCz + 3], [bCx - 29, 44, bCz + 9], 3.0, false, 0.4],
    // Small rear-flank violet crystal cluster bursting through cleavage vein (rich 360 read!)
    [[bCx + 6, 26, bCz - 16], [bCx + 14, 38, bCz - 26], 2.7, true, 0.5],
    [[bCx - 5, 22, bCz - 18], [bCx - 10, 32, bCz - 25], 2.4, false, 1.1],
    // Daughter boulder front-right crystal cluster
    [[dCx - 2, 7, dCz - 1], [dCx - 6, 28, dCz + 10], 3.2, false, 0.25],
    [[dCx + 2, 7, dCz - 2], [dCx + 9, 24, dCz + 8], 2.7, true, 0.9],
    [[dCx + 1, 6, dCz + 2], [dCx + 1, 18, dCz + 13], 2.3, false, 1.4],
  ];

  for (const [bPt, tPt, rad, isViolet, rot] of crystalSpecs) {
    drawCrystalSpire(g, bPt, tPt, rad, {
      sides: 6,
      rot,
      tipStart: 0.64,
      sampleFn: makeQuartzSampler(isViolet),
    });
  }

  // Subtle glowing inner crystal bed crust where main spires root into the floor of the geode cavity
  for (let z = bCz - 6; z <= bCz + 12; z += 1) {
    for (let x = bCx - 13; x <= bCx + 13; x += 1) {
      const dist = Math.hypot((x - bCx) / 13, (z - (bCz + 2)) / 10);
      if (dist > 0.95) continue;
      const isV = x > bCx + 1;
      const col = isV ? violetQuartzPal[1] : cyanQuartzPal[1];
      setSafe(g, x, 11, z, col, 'glaze');
      setSafe(g, x, 12, z, isV ? violetGlowPal[0] : cyanGlowPal[0], hash2(x, z, 821) > 0.55 ? 'emissive_rune' : 'glass');
    }
  }

  return buildGeoHandle(ID_GEODE, g, ctx, {
    subBiomeId: 'underdark_mycelium_cavern',
  });
}

// ============================================================================
// 3. geo_karst_salt_terrace_stalagmite (~3.2m x 3.0m x 3.6m)
//    Target sub-biome: deepwell_salt_karst_darkriver
//    Strictly dry glazed travertine mineral pools (forbidStaticWater: true)
// ============================================================================
export const ID_KARST = 'geo_karst_salt_terrace_stalagmite';

export function buildKarstSaltTerraceStalagmite(ctx = {}) {
  const dimX = 92;
  const dimY = 100;
  const dimZ = 88;
  const cx = 44;
  const cz = 41;
  const matKeys = ['stone', 'ashlar', 'plaster', 'sand', 'glaze'];
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: matKeys,
  });

  const karstBasePal = [0x4c4740, 0x60584e, 0x73695b, 0x877c6b];
  const travertinePal = [0xae9a80, 0xc3b298, 0xd6c9b4, 0xe8dfd0];
  const saltIvoryPal = [0xe4dfd5, 0xeee9df, 0xf3f0e9, 0xd4cebf];
  const saltSandPal = [0xd4cbb8, 0xe0d8c6, 0xc4b7a0];
  // Strictly DRY ceramic-like pale turquoise-mineral salt glaze (ZERO static water!)
  const dryGlazePal = [0x589894, 0x72b0ab, 0x97cac5, 0xc3e0dc];

  // Grounded karst limestone floor pad
  drawGroundedApron(g, cx + 1, cz + 2, 39, 36, 5, (x, y, z, isTop, edge) => {
    const q = hash2(Math.floor(x / 3), Math.floor(z / 3), 853);
    if (y <= 1) return { color: karstBasePal[0], mat: 'stone' };
    if (isTop && q > 0.52) return { color: pickPalette(saltSandPal, q), mat: 'sand' };
    return { color: pickPalette(karstBasePal, clamp(0.2 + edge * 0.45, 0, 0.99)), mat: 'stone' };
  }, { lobeA: 3, lobeB: 5, lobeAmp: 0.10, seed: 41 });

  // Helper: carve a Pamukkale-style dry stepped travertine rimstone terrace pool!
  // Features overhanging scalloped ivory calcium rim wall, vertical fluted curtain beneath,
  // and dry pale glazed mineral floor inside (ZERO static water!).
  function stampDryTravertinePool(pcx, pcz, rx, rz, wallBot, wallTop, floorY, seed = 0) {
    const irx = Math.ceil(rx + 4);
    const irz = Math.ceil(rz + 4);
    for (let z = pcz - irz; z <= pcz + irz; z += 1) {
      for (let x = pcx - irx; x <= pcx + irx; x += 1) {
        if (x < 0 || x >= dimX || z < 0 || z >= dimZ) continue;
        const dx = (x - pcx) / rx;
        const dz = (z - pcz) / rz;
        const ang = Math.atan2(dz, dx);
        const scallop = 1.0 + Math.sin(ang * 5 + seed) * 0.08 + Math.cos(ang * 9 - seed * 0.7) * 0.04;
        const rN = Math.hypot(dx, dz) / scallop;
        if (rN > 1.08) continue;

        // Vertical beaded stalactite dripstone fluting along outer rimstone wall
        const flute = Math.sin(ang * 22 + seed) > 0.15 ? 0.04 : -0.02;
        const isLip = rN >= 0.80 && rN <= 1.04 + flute;
        const isOverhangZone = rN >= 0.86;
        const isBasinFloor = rN < 0.84;

        // Fill solid limestone foundation under basin
        if (isBasinFloor) {
          for (let y = 0; y <= floorY; y += 1) {
            if (y === floorY) {
              const ringT = clamp(rN / 0.84, 0, 1);
              // Inner salt-crust ring transitioning into dry glazed pale mineral floor
              if (ringT > 0.78) {
                g.set(x, y, z, pickPalette(saltIvoryPal, 0.4 + ringT * 0.5), 'plaster');
              } else {
                const glT = clamp(0.18 + ringT * 0.65 + hash2(Math.floor(x / 3), Math.floor(z / 3), 911 + seed) * 0.18, 0, 0.99);
                g.set(x, y, z, pickPalette(dryGlazePal, glT), 'glaze');
              }
            } else if (y <= 1) {
              g.set(x, y, z, karstBasePal[0], 'stone');
            } else {
              g.set(x, y, z, pickPalette(travertinePal, clamp(y / Math.max(1, floorY), 0, 0.95)), 'ashlar');
            }
          }
          // Carve basin interior strictly AIR above floorY (zero water!)
          for (let y = floorY + 1; y <= wallTop + 2; y += 1) {
            if (g.inBounds(x, y, z)) g.clear(x, y, z);
          }
        }

        // Raised scalloped overhanging travertine rimstone dam wall
        if (isLip) {
          for (let y = wallBot; y <= wallTop; y += 1) {
            const ht = (y - wallBot) / Math.max(1, wallTop - wallBot);
            // Overhanging rim lip projects outward at top 3 voxels for crisp shadow relief!
            if (isOverhangZone && ht < 0.68 && rN > 0.96 + flute * 0.8) continue;
            const col = y >= wallTop - 1
              ? pickPalette(saltIvoryPal, 0.55 + hash2(Math.floor(x / 2), Math.floor(z / 2), 929) * 0.4)
              : pickPalette(travertinePal, clamp(0.2 + ht * 0.65 + (flute > 0 ? 0.12 : -0.08), 0, 0.99));
            g.set(x, y, z, col, y >= wallTop - 2 ? 'plaster' : 'ashlar');
          }
        }
      }
    }
  }

  // Five cascading dry travertine mineral pools stepping gracefully downward from tall spire!
  stampDryTravertinePool(cx - 2, cz - 2, 23, 20, 0, 30, 26, 0.4);
  stampDryTravertinePool(cx + 10, cz + 12, 18, 15, 0, 23, 19, 1.8);
  stampDryTravertinePool(cx - 14, cz + 13, 16, 14, 0, 19, 15, 2.7);
  stampDryTravertinePool(cx + 1, cz + 22, 14, 12, 0, 14, 10, 4.1);
  stampDryTravertinePool(cx + 19, cz - 5, 13, 12, 0, 16, 12, 5.2);

  // Towering fluted mineral-salt & travertine stalagmite cluster anchored in upper pool back-center!
  const spires = [
    { x: cx - 6, z: cz - 10, rBase: 11.5, h: 89, fluted: true },
    { x: cx + 6, z: cz - 13, rBase: 8.4, h: 68, fluted: true },
    { x: cx - 16, z: cz - 6, rBase: 6.8, h: 52, fluted: true },
    { x: cx + 14, z: cz - 8, rBase: 5.5, h: 42, fluted: false },
    { x: cx - 3, z: cz + 1, rBase: 4.8, h: 47, fluted: false },
    { x: cx - 18, z: cz + 13, rBase: 3.6, h: 28, fluted: false },
    { x: cx + 18, z: cz + 12, rBase: 3.2, h: 24, fluted: false },
  ];

  for (let si = 0; si < spires.length; si += 1) {
    const sp = spires[si];
    for (let y = 0; y <= sp.h; y += 1) {
      const t = y / sp.h;
      // Dripstone tiered accretion bulges (horizontal annular growth rings!)
      const dripRing = Math.sin(t * Math.PI * (sp.h > 60 ? 9 : 6)) * 0.08;
      const baseFlare = t < 0.28 ? Math.pow(1 - t / 0.28, 1.5) * 0.32 : 0;
      const rr = Math.max(0.8, sp.rBase * (1.0 - Math.pow(t, 1.18) * 0.88 + dripRing + baseFlare));
      const ir = Math.ceil(rr + 2.5);
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          const ang = Math.atan2(oz, ox);
          const flute = sp.fluted ? Math.cos(ang * 7 + si) * 0.14 + Math.sin(ang * 13) * 0.05 : Math.cos(ang * 5) * 0.08;
          const dNorm = Math.hypot(ox, oz) / (rr * (1.0 + flute));
          if (dNorm > 1.0) continue;
          const wx = Math.round(sp.x + ox);
          const wz = Math.round(sp.z + oz);
          if (!g.inBounds(wx, y, wz)) continue;
          const q = hash2(Math.floor(wx / 2), Math.floor(y / 4), 971 + si);
          if (t > 0.72 || (dNorm > 0.78 && dripRing > 0.02)) {
            g.set(wx, y, wz, pickPalette(saltIvoryPal, clamp(0.42 + t * 0.48 + (q - 0.5) * 0.15, 0, 0.99)), 'plaster');
          } else if (t > 0.18) {
            g.set(wx, y, wz, pickPalette(travertinePal, clamp(0.25 + t * 0.58 + (flute > 0 ? 0.12 : -0.06), 0, 0.99)), 'ashlar');
          } else {
            g.set(wx, y, wz, pickPalette(karstBasePal, clamp(0.45 + t * 1.4, 0, 0.99)), 'stone');
          }
        }
      }
    }
  }

  // Dry crystalline salt-crust shelf accents anchored into solid travertine rims (zero floating!)
  const spillways = [
    [cx + 3, cz + 14, 24, 19],
    [cx - 8, cz + 14, 24, 15],
    [cx + 1, cz + 21, 18, 11],
  ];
  for (const [sx, sz, yTop, yBot] of spillways) {
    let prevZ = sz;
    for (let y = yTop; y >= yBot; y -= 1) {
      const w = y === yTop ? 2 : 1;
      const zCur = Math.round(sz + (yTop - y) * 0.22);
      const zLo = Math.min(prevZ, zCur);
      const zHi = Math.max(prevZ, zCur);
      for (let z = zLo; z <= zHi; z += 1) {
        for (let ox = -w; ox <= w; ox += 1) {
          setSafe(g, sx + ox, y, z, pickPalette(saltIvoryPal, 0.65 + (y % 2) * 0.22), 'plaster');
        }
      }
      prevZ = zCur;
    }
    // Guarantee spillway base column connects solidly down to floor (y = 0..yBot)
    for (let y = 0; y < yBot; y += 1) {
      setSafe(g, sx, y, prevZ, pickPalette(travertinePal, 0.45), 'ashlar');
    }
  }

  return buildGeoHandle(ID_KARST, g, ctx, {
    subBiomeId: 'deepwell_salt_karst_darkriver',
  });
}
