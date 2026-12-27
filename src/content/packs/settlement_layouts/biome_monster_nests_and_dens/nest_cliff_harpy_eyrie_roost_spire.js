/**
 * @file src/content/packs/settlement_layouts/biome_monster_nests_and_dens/nest_cliff_harpy_eyrie_roost_spire.js
 * Terracotta Canyon Harpy Eyrie Roost Spire (`red_mesa` / `terracotta_canyon`, `T2_camp`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 4.80m x 6.40m x 4.80m tall):
 * - Jagged wind-carved stratified terracotta sandstone hoodoo cliff spire with talus scree apron,
 *   drifted ochre sand pockets, narrow waisted neck & flared overhanging mesa cap
 * - Monumental interwoven driftwood-and-feather aerial eyrie nest crowning the cap with
 *   jutting sun-bleached boughs, woven reed lining & multi-tone plumage tufts
 * - Three speckled glossy ivory giant eggs (`glaze`) nestled visibly inside the deep eyrie bowl
 * - Gleaming looted brass goblets (`brass`), forged-steel dagger blade & trinket shield rim
 * - Two wind-whipped tattered explorer banners (`fabric`) lashed onto crooked lances
 *   reaching exact 6.40m apex
 * - 6-connected 2-vox bone charms hanging cleanly beneath the cantilevered nest rim
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback untagged slots, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'nest_cliff_harpy_eyrie_roost_spire';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'terracotta_canyon';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const LAIR_TIER = 'T2_camp';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'timber',
  'thatch',
  'feather',
  'plaster',
  'glaze',
  'brass',
  'fabric',
  'forged_metal',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 89) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.9) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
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
          g.set(qx, qy, qz, typeof colorOrFn === 'function' ? colorOrFn(qx, qy, qz) : colorOrFn, matKey);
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

function buildGrid() {
  const dimX = 108;
  const dimY = 136;
  const dimZ = 108;
  const cx = 54;
  const cz = 54;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Stratified red-mesa terracotta sandstone palette
  const terracottaRock = (x, y, z) => {
    const warp = Math.sin(x * 0.08 + z * 0.07) * 2.2;
    const band = Math.floor((y + warp) / 4) % 6;
    const micro = (hash2(x >> 1, z >> 1, 311 + band) - 0.5) * 0.09;
    const colors = [0x8c3b28, 0xb15636, 0xc87446, 0x9c452d, 0xd49664, 0x773021];
    return shadeColorHex(colors[band], 1 + micro);
  };
  const capAshlar = (x, y, z) => shadeColorHex(terracottaRock(x, y, z), 1.06);
  const canyonSand = (x, y, z) => {
    const ripple = Math.sin(x * 0.25 + z * 0.14) * 0.5 + 0.5;
    return lerpColorHex(0xc98b55, 0xe4b57c, ripple);
  };
  const driftwoodCol = (x, y, z) => {
    const w = Math.sin(x * 0.35 + y * 0.22 + z * 0.3) * 0.5 + 0.5;
    return lerpColorHex(0x6e5c4b, 0x9d8a74, w);
  };
  const reedNest = (x, y, z) => {
    const w = Math.sin(x * 0.4 + z * 0.35 - y * 0.2) * 0.5 + 0.5;
    return lerpColorHex(0x886b3a, 0xb79758, w);
  };
  const harpyFeather = (x, y, z) => {
    const idx = Math.abs(Math.floor((x - cx) / 7) * 3 + Math.floor((z - cz) / 7)) % 4;
    if (idx === 0) return 0x3b353c; // Dark slate flight feather
    if (idx === 1) return 0xe3d6c2; // Cream belly down
    if (idx === 2) return 0xb54b2c; // Terracotta wing tip
    return 0x4b6a7a; // Canyon slate-blue sheen
  };
  const boneIvory = (x, y, z) => lerpColorHex(0xd4c7ad, 0xf0e7d2, Math.sin(x * 0.3 + y * 0.2) * 0.5 + 0.5);
  const speckledEgg = (x, y, z) => {
    const spot = hash2(x, y + z * 3, 331);
    if (spot > 0.78) return 0x7c4830;
    if (spot > 0.68) return 0xa86f49;
    return 0xf0e6d2;
  };
  const brassGold = paint('metal', 0xd6ab42, { variance: 0.08 });
  const steelCol = paint('metal', 0xb6c0cc, { variance: 0.07 });
  const cobaltBanner = (x, y, z) => (y % 5 === 0 ? 0xd9a845 : 0x265282);
  const crimsonBanner = (x, y, z) => (y % 4 === 0 ? 0xe0c07c : 0x8f2826);

  // ---------------------------------------------------------------------------
  // 1. Broad Terracotta Talus Scree Pedestal (4.80m x 4.80m exact footprint!)
  // ---------------------------------------------------------------------------
  const minX = cx - 48;
  const maxX = cx + 47;
  const minZ = cz - 48;
  const maxZ = cz + 47;

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nd = Math.hypot(dx / 45, dz / 45);
      const ang = Math.atan2(dz, dx);
      const crag = Math.sin(ang * 5.0 + 0.4) * 0.08 + Math.cos(ang * 9.0) * 0.05;
      const keepCardinal = (Math.abs(dx) >= 43 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 43 && Math.abs(dx) <= 7);
      if (!keepCardinal && nd > 1.0 + crag) continue;

      const h = Math.max(1, Math.round(14.0 * Math.pow(clamp(1 - nd * 0.85, 0, 1), 1.35) + Math.sin(dx * 0.16) * Math.cos(dz * 0.15) * 2.0));
      for (let y = 0; y <= h; y += 1) {
        if (y === h && nd > 0.42 && Math.sin(dx * 0.14 + dz * 0.12) > 0.05) {
          g.set(x, y, z, canyonSand(x, y, z), 'sand');
        } else {
          g.set(x, y, z, terracottaRock(x, y, z), 'stone');
        }
      }
    }
  }
  // Natural sculpted terracotta sandstone anchor toes pinning exact 4.80m x 4.80m bounds
  g.ellipsoid(minX + 3, 1, cz, 3.2, 1.6, 5.2, terracottaRock, 'stone');
  g.ellipsoid(maxX - 3, 1, cz, 3.2, 1.6, 5.2, terracottaRock, 'stone');
  g.ellipsoid(cx, 1, minZ + 3, 5.2, 1.6, 3.2, terracottaRock, 'stone');
  g.ellipsoid(cx, 1, maxZ - 3, 5.2, 1.6, 3.2, terracottaRock, 'stone');
  g.box(minX, 0, cz - 1, minX + 2, 1, cz + 1, terracottaRock, 'stone');
  g.box(maxX - 2, 0, cz - 1, maxX, 1, cz + 1, terracottaRock, 'stone');
  g.box(cx - 1, 0, minZ, cx + 1, 1, minZ + 2, terracottaRock, 'stone');
  g.box(cx - 1, 0, maxZ - 2, cx + 1, 1, maxZ, terracottaRock, 'stone');

  // Sculpted fallen red-mesa boulders & dry side talus rib shelf (+Z/-X)
  for (const [bx, bz, rx, ry, rz] of [
    [cx - 34, cz + 18, 9.5, 6.2, 8.2],
    [cx + 33, cz - 14, 9.0, 5.8, 7.8],
    [cx + 28, cz + 26, 7.2, 4.5, 6.5],
    [cx - 30, cz - 28, 8.0, 5.4, 7.2],
  ]) {
    g.ellipsoid(bx, 2, bz, rx, ry, rz, terracottaRock, 'stone');
    g.ellipsoid(bx, 0, bz, rx * 0.9, 2.0, rz * 0.9, terracottaRock, 'stone');
    g.ellipsoid(bx + 1, 2 + ry * 0.65, bz + 1, rx * 0.55, 1.3, rz * 0.5, canyonSand, 'sand');
  }

  // ---------------------------------------------------------------------------
  // 2. Jagged Wind-Carved Terracotta Hoodoo Crag Spire (y = 8..82)
  //    Narrow wind-scoured neck at y = 46..58 flaring sharply to wide mesa cap!
  // ---------------------------------------------------------------------------
  for (let y = 6; y <= 82; y += 1) {
    let baseR;
    if (y < 48) {
      const t = (y - 6) / 42;
      baseR = 29.0 * (1 - t * 0.45) + Math.sin(t * Math.PI * 2.5) * 1.8;
    } else if (y < 66) {
      const t = (y - 48) / 18;
      baseR = 16.0 + Math.sin(t * Math.PI * 0.5) * 4.5;
    } else {
      // Dramatic flared cantilevered mesa hoodoo table cap!
      const t = (y - 66) / 16;
      baseR = 20.5 + Math.pow(t, 0.72) * 14.5;
    }
    const shiftX = Math.sin(y * 0.065) * 2.6;
    const shiftZ = Math.cos(y * 0.058) * 1.8;
    const ri = Math.ceil(baseR + 5);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const ridgeFlute = Math.sin(ang * 5.0 + y * 0.05) * 2.2 + Math.cos(ang * 9.0) * 1.3;
        const d = Math.hypot(dx * 0.96, dz * 1.04);
        if (d > baseR + ridgeFlute) continue;
        // Soften cap strata with horizontal stepped ashlar ledges
        const isCapLedge = y >= 74 && d > baseR - 2.2;
        const wx = Math.round(cx + shiftX + dx);
        const wz = Math.round(cz + shiftZ + dz);
        g.set(wx, y, wz, isCapLedge ? capAshlar(wx, y, wz) : terracottaRock(wx, y, wz), isCapLedge ? 'ashlar' : 'stone');
      }
    }
  }
  // Dramatic side rock arch cleft buttress at base (+Z/+X) yielding honest 1.2m passage cleft!
  drawLine6(g, cx + 28, 0, cz + 28, cx + 16, 38, cz + 10, terracottaRock, 'stone', 4.0);
  drawLine6(g, cx - 22, 0, cz + 28, cx - 15, 28, cz + 12, terracottaRock, 'stone', 3.4);

  // ---------------------------------------------------------------------------
  // 3. Monumental Interwoven Driftwood & Feather Aerial Eyrie Nest (y = 79..103)
  // ---------------------------------------------------------------------------
  const nestCY = 82;
  const nestR = 31;
  // Dense woven reed & mud bowl base resting solidly across flared mesa cap
  for (let y = 78; y <= 98; y += 1) {
    const t = (y - 78) / 20;
    const outerR = 27.5 + t * 9.2 + Math.sin(t * Math.PI) * 2.4;
    const innerR = y <= 84 ? 0 : (t - 0.16) * 26.5;
    for (let z = cz - 42; z <= cz + 42; z += 1) {
      for (let x = cx - 42; x <= cx + 42; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const weave = Math.sin(ang * 14.0 + y * 0.45) * 2.2;
        const d = Math.hypot(dx, dz);
        if (d > outerR + weave || d < innerR) continue;
        // Slightly lower front (+Z) notch so eggs & goblets peek out dramatically!
        if (y > 92 && dz > 16 && Math.abs(dx) < 16) continue;
        const isFeather = (y >= 88 && hash2(x >> 1, z >> 1, 353) > 0.72) || (y >= 95 && d > outerR - 3.5);
        const isBark = d > outerR - 3.2 && Math.sin(ang * 9.0 - y * 0.5) > 0.15;
        if (isFeather) g.set(x, y, z, harpyFeather(x, y, z), 'feather');
        else if (isBark) g.set(x, y, z, driftwoodCol(x, y, z), 'timber');
        else g.set(x, y, z, reedNest(x, y, z), 'thatch');
      }
    }
  }
  // Dramatic jutting sun-bleached driftwood boughs woven tangentially around nest rim!
  for (let k = 0; k < 20; k += 1) {
    const ang = (k / 20) * Math.PI * 2 + hash2(k, 1, 367) * 0.2;
    const r0 = 20 + (k % 3) * 3;
    const r1 = 39 + (k % 2) * 5;
    const y0 = 80 + (k % 4) * 3;
    const y1 = 91 + (k % 5) * 3;
    drawLine6(
      g,
      cx + Math.cos(ang - 0.35) * r0,
      y0,
      cz + Math.sin(ang - 0.35) * r0,
      cx + Math.cos(ang + 0.38) * r1,
      y1,
      cz + Math.sin(ang + 0.38) * r1,
      driftwoodCol,
      'timber',
      1.35
    );
    // Feather tufts snagged along outer driftwood tips (2 vox thick!)
    if (k % 2 === 0) {
      drawLine6(
        g,
        cx + Math.cos(ang + 0.28) * (r1 - 4),
        y1 - 1,
        cz + Math.sin(ang + 0.28) * (r1 - 4),
        cx + Math.cos(ang + 0.35) * (r1 - 2),
        y1 - 5,
        cz + Math.sin(ang + 0.35) * (r1 - 2),
        harpyFeather,
        'feather',
        1.1
      );
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Three Speckled Glossy Ivory Giant Eggs (`glaze`) Inside Eyrie Bowl
  // ---------------------------------------------------------------------------
  const eggs = [
    [cx - 8, 91, cz + 2, 5.2, 6.8, 5.0],
    [cx + 8, 92, cz - 1, 5.5, 7.2, 5.2],
    [cx + 1, 90, cz + 9, 4.8, 6.4, 4.6],
  ];
  for (const [ex, ey, ez, rx, ry, rz] of eggs) {
    // Taper upper half slightly for crisp ovoid egg silhouette!
    for (let y = Math.floor(ey - ry); y <= Math.ceil(ey + ry); y += 1) {
      const ty = (y - ey) / ry;
      const taper = 1.0 - ty * 0.22;
      const rr = Math.sqrt(Math.max(0, 1 - ty * ty));
      const hrx = rx * rr * taper;
      const hrz = rz * rr * taper;
      for (let z = Math.floor(ez - hrz); z <= Math.ceil(ez + hrz); z += 1) {
        for (let x = Math.floor(ex - hrx); x <= Math.ceil(ex + hrx); x += 1) {
          if (Math.hypot((x - ex) / Math.max(0.5, hrx), (z - ez) / Math.max(0.5, hrz)) <= 1.0) {
            g.set(x, y, z, speckledEgg(x, y, z), 'glaze');
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Gleaming Looted Brass Goblets, Shield Rim & Steel Dagger
  // ---------------------------------------------------------------------------
  const stampGoblet = (gx, gy, gz, tipped = false) => {
    if (!tipped) {
      g.ellipsoid(gx, gy, gz, 2.2, 0.9, 2.2, brassGold, 'brass');
      g.box(gx - 1, gy + 1, gz - 1, gx + 1, gy + 3, gz + 1, brassGold, 'brass');
      g.ellipsoid(gx, gy + 5, gz, 2.6, 2.2, 2.6, brassGold, 'brass');
      g.clearBox(gx - 1, gy + 6, gz - 1, gx + 1, gy + 7, gz + 1);
    } else {
      drawLine6(g, gx - 2, gy + 2, gz, gx + 3, gy + 2, gz + 2, brassGold, 'brass', 1.45);
      g.ellipsoid(gx + 3, gy + 2, gz + 2, 2.2, 2.0, 2.2, brassGold, 'brass');
    }
  };
  stampGoblet(cx - 16, 91, cz + 18, false);
  stampGoblet(cx + 18, 92, cz + 14, true);
  // Half-buried looted brass-rimmed shield & steel blade tucked near front lip
  g.ellipsoid(cx - 12, 92, cz + 21, 5.2, 5.2, 1.4, brassGold, 'brass');
  g.ellipsoid(cx - 12, 92, cz + 20.5, 3.6, 3.6, 1.5, cobaltBanner, 'fabric');
  drawLine6(g, cx + 10, 91, cz + 20, cx + 22, 96, cz + 22, steelCol, 'forged_metal', 0.95);
  g.box(cx + 8, 90, cz + 19, cx + 11, 93, cz + 21, brassGold, 'brass');

  // ---------------------------------------------------------------------------
  // 6. Tattered Explorer Banners Rising to Exact 6.40m Peak (y = 127!)
  // ---------------------------------------------------------------------------
  // Main tall expedition lance on rear-west nest rim
  const lx1 = cx - 20;
  const lz1 = cz - 14;
  drawLine6(g, lx1, 82, lz1, lx1 - 3, 126, lz1 + 2, driftwoodCol, 'timber', 1.15);
  g.box(lx1 - 4, 125, lz1 + 1, lx1 - 2, 127, lz1 + 3, brassGold, 'brass'); // Exact y = 127 (6.40m)!
  // Wind-whipped tattered cobalt pennant (2 vox thick so LOD1 survives cleanly!)
  for (let u = 0; u <= 22; u += 1) {
    const waveZ = Math.round(Math.sin(u * 0.34) * 3.0);
    const heightSpan = Math.round(13 * (1 - u * 0.025));
    const tornEdge = (u > 14 && (u % 3 === 0)) ? 3 : 0;
    for (let v = tornEdge; v < heightSpan; v += 1) {
      const py = 123 - v;
      const px = lx1 - 3 + u;
      const pz = lz1 + 2 + waveZ;
      g.set(px, py, pz, cobaltBanner(px, py, pz), 'fabric');
      g.set(px, py, pz + 1, cobaltBanner(px, py, pz + 1), 'fabric');
    }
  }

  // Secondary shorter crimson pennant leaning outward from east rim
  const lx2 = cx + 22;
  const lz2 = cz - 8;
  drawLine6(g, lx2, 82, lz2, lx2 + 7, 117, lz2 + 5, driftwoodCol, 'timber', 1.05);
  g.box(lx2 + 6, 116, lz2 + 4, lx2 + 8, 118, lz2 + 6, brassGold, 'brass');
  for (let u = 0; u <= 16; u += 1) {
    const waveX = Math.round(Math.sin(u * 0.38) * 2.2);
    const heightSpan = Math.round(10 * (1 - u * 0.03));
    const tornEdge = (u > 10 && (u % 2 === 0)) ? 2 : 0;
    for (let v = tornEdge; v < heightSpan; v += 1) {
      const py = 114 - v;
      const pz = lz2 + 5 + u;
      const px = lx2 + 7 + waveX;
      g.set(px, py, pz, crimsonBanner(px, py, pz), 'fabric');
      g.set(px + 1, py, pz, crimsonBanner(px + 1, py, pz), 'fabric');
    }
  }

  // ---------------------------------------------------------------------------
  // 7. 6-Connected Tapered Bone Rib Charms Hanging Beneath Cantilevered Nest Rim
  // ---------------------------------------------------------------------------
  for (let k = 0; k < 8; k += 1) {
    const ang = (k / 8) * Math.PI * 2 + 0.35;
    const ax = Math.round(cx + Math.cos(ang) * (nestR - 2));
    const az = Math.round(cz + Math.sin(ang) * (nestR - 2));
    const drop = 9 + (k % 3) * 3;
    drawLine6(g, cx + Math.cos(ang) * (nestR - 8), nestCY, cz + Math.sin(ang) * (nestR - 8), ax, nestCY - 1, az, driftwoodCol, 'timber', 1.1);
    drawLine6(g, ax, nestCY, az, ax, nestCY - drop, az, boneIvory, 'plaster', 0.85);
    g.box(ax - 1, nestCY - 4, az - 1, ax + 1, nestCY - 3, az + 1, driftwoodCol, 'timber');
    g.box(ax - 1, nestCY - drop - 3, az - 1, ax + 1, nestCY - drop, az + 1, harpyFeather, 'feather');
  }

  return g;
}

/**
 * Walkable SurfaceSpan metadata describing the scree talus ledge, side cleft, and elevated eyrie floor.
 */
export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_talus_apron`,
      minX: -1.8,
      maxX: 1.8,
      minZ: 1.1,
      maxZ: 2.2,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'sand',
    }),
    Object.freeze({
      id: `span_${entryId}_base_cleft`,
      minX: -0.65,
      maxX: 0.65,
      minZ: 0.45,
      maxZ: 1.35,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_eyrie_bowl`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -1.0,
      maxZ: 0.9,
      topY: 4.3,
      bottomY: 3.9,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'thatch',
    }),
  ]);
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
  handle.forbidStaticWater = true;
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
      handle.object3D.userData.polityId = POLITY_ID;
      handle.object3D.userData.lairTier = LAIR_TIER;
      handle.object3D.userData.forbidStaticWater = true;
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
  name: '赤峡鹰身人悬岩巢柱',
  nameEn: 'Cliff Harpy Eyrie Roost Spire',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  lairTier: LAIR_TIER,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
