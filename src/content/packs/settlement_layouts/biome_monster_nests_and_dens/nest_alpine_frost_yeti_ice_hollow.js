/**
 * @file src/content/packs/settlement_layouts/biome_monster_nests_and_dens/nest_alpine_frost_yeti_ice_hollow.js
 * Alpine Frost Yeti Ice Hollow (`snow_divide` / `alpine_snowpeak`, `T3_stronghold`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 5.80m x 4.80m x 5.20m tall):
 * - Snow-buried granite & translucent-glaze glacier ice-arch cave mound (`stone`, `ice`,
 *   `glaze`, `snow`) with faceted glacial cheek ribs & wind-drifted north/west snow cornice
 * - Deep wide walk-in cavern hollow (`doorClearWidthM = 2.10m`) lined with frosted fur pelt
 *   bedding & jagged glacier interior strata
 * - Rows of sculpted serrated icicle teeth hanging from cave brow and rising from lower jambs
 * - Radiant pale-cyan `emissive_rune` ice-crystal hearth shard cluster centered inside the
 *   cavern sightline framed by dark granite hearth cobbles (ZERO static water!)
 * - Towering curved ivory mammoth rib trophies & horned skull crest framing the ice arch
 * - Frozen explorer sled wreckage wedged into the front-left snowdrift (curved ash runners,
 *   snapped cargo slats, iron straps, frost-dusted canvas pack & brass lantern cage)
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

export const entryId = 'nest_alpine_frost_yeti_ice_hollow';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'alpine_snowpeak';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const LAIR_TIER = 'T3_stronghold';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'snow',
  'ice',
  'glaze',
  'emissive_rune',
  'plaster',
  'timber',
  'iron',
  'fur',
  'fabric',
  'brass',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 109) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 113) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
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

function drawCurvedRib(g, pts, boneFn, wrapCol) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const steps = 16;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const r = a[3] + (b[3] - a[3]) * t;
      const isWrap = i === 0 && s > 7 && s < 11;
      g.ellipsoid(x, y, z, r, r * 0.92, r * 1.15, isWrap ? wrapCol : boneFn, isWrap ? 'fur' : 'plaster');
    }
  }
}

function drawIcicle(g, x, yStart, z, len, dirY, baseR, iceFn, glazeFn) {
  for (let i = 0; i <= len; i += 1) {
    const t = i / Math.max(1, len);
    const r = Math.max(0.85, baseR * (1 - t * 0.72));
    const y = yStart + i * dirY;
    const mat = t > 0.45 ? 'glaze' : 'ice';
    const col = t > 0.45 ? glazeFn : iceFn;
    g.ellipsoid(x, y, z, r, 1.0, r, col, mat);
  }
}

function drawCrystalShard(g, bx, by, bz, tx, ty, tz, baseR, runeFn, iceFn) {
  const steps = Math.max(6, Math.ceil(Math.hypot(tx - bx, ty - by, tz - bz)));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const r = Math.max(1.0, baseR * (t < 0.7 ? 1.0 - t * 0.18 : (1 - t) / 0.3 * 0.85 + 0.25));
    const px = bx + (tx - bx) * t;
    const py = by + (ty - by) * t;
    const pz = bz + (tz - bz) * t;
    // Luminous cyan core with outer faceted translucent ice sheath
    g.ellipsoid(px, py, pz, r, r, r, t > 0.82 ? iceFn : runeFn, t > 0.82 ? 'glaze' : 'emissive_rune');
  }
}

function buildGrid() {
  const dimX = 128;
  const dimY = 104;
  const dimZ = 116;
  const cx = 64;
  const cz = 58;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Glacial alpine palette: cool slate granite, crisp alpine snowdrifts, deep cerulean glacier ice,
  // bright translucent-glaze aqua facets, pale-cyan hearth crystal & frosted expedition timber
  const alpineGranite = (x, y, z) => {
    const strata = Math.sin(y * 0.18 + x * 0.08 + z * 0.07) * 0.5 + 0.5;
    const mica = hash3(x >> 1, y >> 1, z >> 1, 503);
    return lerpColorHex(0x46515e, 0x6c7a89, strata * 0.65 + mica * 0.35);
  };
  const deepCavernIce = (x, y, z) => {
    const wave = Math.sin(y * 0.14 + x * 0.09 - z * 0.08) * 0.5 + 0.5;
    return lerpColorHex(0x286796, 0x52a6d4, wave);
  };
  const glacierIce = (x, y, z) => {
    const facet = Math.sin(x * 0.16 + y * 0.21 + z * 0.13) * 0.5 + 0.5;
    return lerpColorHex(0x3b86bc, 0x7fd2ef, facet);
  };
  const glacierGlaze = (x, y, z) => {
    const sheen = Math.sin(x * 0.24 - y * 0.2 + z * 0.2) * 0.5 + 0.5;
    return lerpColorHex(0x9ce7fa, 0xdcf8ff, sheen);
  };
  const snowCol = (x, y, z) => {
    const drift = Math.sin(x * 0.16 + z * 0.15) * 0.5 + 0.5;
    return lerpColorHex(0xcbe0ef, 0xeef7fc, drift * 0.72 + 0.2);
  };
  const hearthCyan = (x, y, z) => {
    const pulse = Math.sin(x * 0.3 + y * 0.28 + z * 0.26) * 0.5 + 0.5;
    if (pulse > 0.7) return 0xcffeff;
    if (pulse > 0.35) return 0x66f2ff;
    return 0x1fc4e6;
  };
  const boneIvory = (x, y, z) => lerpColorHex(0xcad0d6, 0xeaf0f4, Math.sin(x * 0.24 + y * 0.2) * 0.5 + 0.5);
  const ashWood = (x, y, z) => lerpColorHex(0x524438, 0x7a6652, Math.sin(x * 0.38 + z * 0.3) * 0.5 + 0.5);
  const ironCol = paint('metal', 0x3b434d, { variance: 0.08 });
  const brassCol = paint('metal', 0xb6954c, { variance: 0.08 });
  const yetiFur = (x, y, z) => lerpColorHex(0xadb9c4, 0xdce4ea, Math.sin(x * 0.4 + z * 0.35) * 0.5 + 0.5);
  const packCanvas = (x, y, z) => ((x + y) % 5 === 0 ? 0x2d5375 : 0x7a332b);

  // ---------------------------------------------------------------------------
  // 1. Frozen Granite & Snowbank Floor Base (5.80m x 5.20m exact footprint!)
  // ---------------------------------------------------------------------------
  const minX = cx - 58;
  const maxX = cx + 57;
  const minZ = cz - 52;
  const maxZ = cz + 51;

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nd = Math.hypot(dx / 55, dz / 49);
      const ang = Math.atan2(dz, dx);
      const edge = Math.sin(ang * 5.0 + 0.2) * 0.06 + Math.cos(ang * 8.0) * 0.04;
      const keepCardinal = (Math.abs(dx) >= 53 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 47 && Math.abs(dx) <= 7);
      if (!keepCardinal && nd > 1.0 + edge) continue;

      const h = Math.max(1, Math.round(5.8 * Math.pow(clamp(1 - nd * 0.85, 0, 1), 1.35) + Math.sin(dx * 0.14) * Math.cos(dz * 0.15) * 1.1));
      for (let y = 0; y <= h; y += 1) {
        if (y === 0) {
          g.set(x, y, z, nd < 0.72 ? alpineGranite(x, y, z) : snowCol(x, y, z), nd < 0.72 ? 'stone' : 'snow');
        } else if (y === h) {
          const isIcePatch = dz > 6 && Math.abs(dx) < 26 && Math.sin(dx * 0.18 + dz * 0.14) > -0.15;
          if (isIcePatch) g.set(x, y, z, glacierIce(x, y, z), 'ice');
          else if (nd < 0.5 && dz < 16) g.set(x, y, z, deepCavernIce(x, y, z), 'ice');
          else g.set(x, y, z, snowCol(x, y, z), 'snow');
        } else {
          g.set(x, y, z, alpineGranite(x, y, z), 'stone');
        }
      }
    }
  }
  // Exact 5.80m x 5.20m cardinal ice-crusted granite anchor boulders (2 vox thick!)
  g.box(minX, 0, cz - 3, minX + 4, 1, cz + 3, alpineGranite, 'stone');
  g.box(maxX - 4, 0, cz - 3, maxX, 1, cz + 3, alpineGranite, 'stone');
  g.box(cx - 3, 0, minZ, cx + 3, 1, minZ + 4, alpineGranite, 'stone');
  g.box(cx - 3, 0, maxZ - 4, cx + 3, 1, maxZ, alpineGranite, 'stone');

  // ---------------------------------------------------------------------------
  // 2. Snow-Buried Granite & Faceted Glacier Ice-Arch Cave Shell (y = 0..95 -> 4.80m!)
  // ---------------------------------------------------------------------------
  const caveCZ = cz - 10;
  for (let z = cz - 49; z <= cz + 26; z += 1) {
    for (let x = cx - 50; x <= cx + 50; x += 1) {
      const dx = x - cx;
      const dz = z - caveCZ;
      const radial = Math.hypot(dx / 47, dz / 38);
      const jag = Math.sin(dx * 0.12 - dz * 0.09) * 0.08 + Math.cos(dz * 0.16 + dx * 0.07) * 0.05;
      if (radial > 1.0 + jag) continue;
      const domeTop = Math.min(
        89,
        Math.round(83 * Math.pow(clamp(1 - Math.pow(radial / (1.0 + jag), 1.9), 0, 1), 0.7) + Math.sin(dx * 0.18 + dz * 0.1) * 3.0)
      );
      if (domeTop < 5) continue;

      for (let y = 4; y <= domeTop; y += 1) {
        const isGlacierLayer = (y >= 26 && y <= 64 && Math.abs(dx) > 12) || (dz > 12 && y >= 40);
        const isSnowCap = y >= domeTop - 4 && (dz < 14 || y >= 58);
        if (isSnowCap) {
          g.set(x, y, z, snowCol(x, y, z), 'snow');
        } else if (isGlacierLayer) {
          const isFacet = Math.abs(Math.sin(x * 0.2 + y * 0.16)) > 0.74;
          g.set(x, y, z, isFacet ? glacierGlaze(x, y, z) : glacierIce(x, y, z), isFacet ? 'glaze' : 'ice');
        } else {
          g.set(x, y, z, alpineGranite(x, y, z), 'stone');
        }
      }
    }
  }

  // Towering jagged translucent-glaze glacier ice fins bursting seamlessly from shoulders & crown
  const iceFins = [
    [cx - 32, 34, cz + 4, cx - 22, 82, cz - 4, 8.5],
    [cx + 30, 32, cz + 2, cx + 18, 79, cz - 6, 8.2],
    [cx - 8, 52, cz - 14, cx - 10, 94, cz - 10, 11.5],
    [cx + 10, 52, cz - 14, cx + 13, 86, cz - 12, 9.5],
    [cx - 38, 12, cz - 18, cx - 42, 54, cz - 20, 6.5],
    [cx + 38, 10, cz - 20, cx + 40, 48, cz - 22, 6.2],
    [cx - 16, 16, cz - 34, cx - 20, 60, cz - 32, 8.2],
    [cx + 16, 14, cz - 34, cx + 20, 56, cz - 32, 7.8],
  ];
  for (const [x0, y0, z0, x1, y1, z1, r0] of iceFins) {
    const steps = 18;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const r = Math.max(1.5, r0 * (1 - t * 0.78));
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      const pz = z0 + (z1 - z0) * t;
      g.ellipsoid(px, py, pz, r, r * 0.95, r * 0.9, t > 0.52 ? glacierGlaze : glacierIce, t > 0.52 ? 'glaze' : 'ice');
    }
  }
  // Natural tapering alpine summit snow-ridge & jagged glacier crest (exact y = 95 -> 4.80m!)
  g.ellipsoid(cx - 8, 84, cz - 10, 14.0, 7.2, 11.0, snowCol, 'snow');
  g.ellipsoid(cx - 10, 90, cz - 10, 7.2, 4.4, 6.5, snowCol, 'snow');
  g.ellipsoid(cx - 10, 93, cz - 10, 2.8, 2.4, 2.8, glacierGlaze, 'glaze');
  g.clearBox(0, 96, 0, dimX - 1, dimY - 1, dimZ - 1);

  // Carve wide deep glacier ice arch cave opening (+Z, keeping thick solid rear wall!)
  for (let z = caveCZ - 10; z <= cz + 28; z += 1) {
    const tDepth = clamp((cz + 22 - z) / 32, 0, 1);
    const hw = 21 - tDepth * 5.0;
    const crown = 56 - tDepth * 14;
    for (let y = 6; y <= Math.ceil(crown); y += 1) {
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
        const dx = (x - cx) / hw;
        const dy = Math.max(0, y - 24) / Math.max(10, crown - 24);
        if (y <= 24 || dx * dx + dy * dy <= 1.0) {
          g.clear(x, y, z);
        }
      }
    }
  }
  // Line exposed cave arch rim with sparkling translucent-glaze & ice bevel teeth!
  const archZ = cz + 17;
  for (let a = 0; a <= 16; a += 1) {
    const ang = (a / 16) * Math.PI;
    const ax = cx + Math.cos(ang) * 22.0;
    const ay = 24 + Math.sin(ang) * 33.0;
    g.ellipsoid(ax, ay, archZ, 4.2, 3.6, 5.2, a % 2 === 0 ? glacierGlaze : glacierIce, a % 2 === 0 ? 'glaze' : 'ice');
  }
  // Frost-encrusted yeti fur pelt sleeping mound inside rear of cave
  g.ellipsoid(cx + 6, 7.5, caveCZ - 8, 9.5, 2.5, 10.5, yetiFur, 'fur');
  g.ellipsoid(cx - 5, 7.0, caveCZ - 12, 7.0, 2.0, 7.2, yetiFur, 'fur');

  // ---------------------------------------------------------------------------
  // 3. Serrated Icicle Teeth Lining Arch Brow & Flanking Jamb Stalagmites
  // ---------------------------------------------------------------------------
  const upperIcicles = [
    [-16, 48, 17, 13, 2.1],
    [-10, 54, 17, 15, 2.3],
    [-3, 57, 18, 12, 2.0],
    [4, 57, 18, 16, 2.4],
    [11, 53, 17, 11, 1.9],
    [17, 46, 17, 12, 2.0],
    [-8, 49, 8, 10, 1.8],
    [8, 49, 8, 11, 1.8],
  ];
  for (const [ox, oy, oz, len, r] of upperIcicles) {
    drawIcicle(g, cx + ox, oy, cz + oz, len, -1, r, glacierIce, glacierGlaze);
  }
  // Upward-jutting serrated ice teeth flanking the cavern threshold
  for (const [ox, oz, len, r] of [
    [-22, 18, 14, 2.5],
    [-18, 22, 9, 1.9],
    [22, 18, 15, 2.6],
    [18, 22, 10, 2.0],
  ]) {
    drawIcicle(g, cx + ox, 5, cz + oz, len, 1, r, glacierIce, glacierGlaze);
  }

  // ---------------------------------------------------------------------------
  // 4. Pale-Cyan `emissive_rune` Ice-Crystal Hearth Shard Cluster (inside mouth!)
  // ---------------------------------------------------------------------------
  const hx = cx - 2;
  const hz = cz + 6;
  // Ringed frost-dusted granite hearth cobbles
  for (let k = 0; k < 8; k += 1) {
    const ang = (k / 8) * Math.PI * 2;
    g.ellipsoid(hx + Math.cos(ang) * 7.8, 5.8, hz + Math.sin(ang) * 7.2, 2.5, 2.2, 2.4, alpineGranite, 'stone');
  }
  g.ellipsoid(hx, 6.2, hz, 6.2, 2.2, 5.8, deepCavernIce, 'ice');
  // Monumental glowing central crystal hearth spire + angled satellite prism shards
  drawCrystalShard(g, hx, 6, hz, hx + 1, 31, hz - 1, 3.6, hearthCyan, glacierGlaze);
  drawCrystalShard(g, hx - 3, 6, hz + 1, hx - 8, 22, hz + 4, 2.4, hearthCyan, glacierGlaze);
  drawCrystalShard(g, hx + 3, 6, hz + 1, hx + 9, 20, hz + 3, 2.3, hearthCyan, glacierGlaze);
  drawCrystalShard(g, hx + 1, 6, hz - 3, hx - 2, 19, hz - 8, 2.1, hearthCyan, glacierGlaze);

  // ---------------------------------------------------------------------------
  // 5. Mammoth Rib Trophies & Horned Skull Crest Framing Ice Arch
  // ---------------------------------------------------------------------------
  const leftRib = [
    [cx - 32, 6, cz + 25, 2.9],
    [cx - 35, 25, cz + 24, 2.6],
    [cx - 30, 46, cz + 22, 2.3],
    [cx - 19, 63, cz + 21, 1.9],
    [cx - 5, 70, cz + 20, 1.4],
  ];
  const rightRib = leftRib.map(([x, y, z, r]) => [cx - (x - cx), y, z, r]);
  drawCurvedRib(g, leftRib, boneIvory, yetiFur);
  drawCurvedRib(g, rightRib, boneIvory, yetiFur);
  // Fierce frost-rimed horned mammoth skull embedded at arch crown
  g.ellipsoid(cx, 67, cz + 20, 4.8, 4.4, 5.0, boneIvory, 'plaster');
  g.box(cx - 5, 68, cz + 22, cx + 5, 70, cz + 25, boneIvory, 'plaster');
  g.box(cx - 4, 65, cz + 23, cx - 2, 67, cz + 25, 0x1e252e, 'stone');
  g.box(cx + 2, 65, cz + 23, cx + 4, 67, cz + 25, 0x1e252e, 'stone');
  drawLine6(g, cx, 66, cz + 23, cx, 59, cz + 27, boneIvory, 'plaster', 2.2);
  g.box(cx - 1, 59, cz + 26, cx + 1, 60, cz + 28, 0x1e252e, 'stone');
  for (const s of [-1, 1]) {
    drawCurvedRib(g, [
      [cx + s * 4.5, 69, cz + 20, 1.8],
      [cx + s * 12, 72, cz + 21, 1.35],
      [cx + s * 18, 79, cz + 23, 0.95],
    ], boneIvory, yetiFur);
  }
  g.box(cx - 5, 62, archZ - 2, cx + 5, 68, cz + 20, alpineGranite, 'stone');

  // ---------------------------------------------------------------------------
  // 6. Frozen Explorer Sled Wreckage Wedged in Front-Left Snowdrift (-X, +Z)
  // ---------------------------------------------------------------------------
  const sx = cx - 32;
  const sz = cz + 33;
  // Twin curved wooden runners jutting up out of sculpted snowdrift
  for (const dzOff of [-4, 4]) {
    drawLine6(g, sx - 12, 4, sz + dzOff, sx + 9, 9, sz + dzOff - 2, ashWood, 'timber', 1.15);
    // Upturned front sled runner curl
    drawLine6(g, sx + 9, 9, sz + dzOff - 2, sx + 14, 15, sz + dzOff - 3, ashWood, 'timber', 1.0);
    drawLine6(g, sx + 14, 15, sz + dzOff - 3, sx + 12, 18, sz + dzOff - 3, ironCol, 'iron', 0.85);
    // Ground support struts down to y = 0..4
    g.box(sx - 10, 0, sz + dzOff - 1, sx - 8, 5, sz + dzOff + 1, ashWood, 'timber');
    g.box(sx + 2, 0, sz + dzOff - 2, sx + 4, 8, sz + dzOff, ashWood, 'timber');
  }
  // Crossbar cargo slats (one snapped jutting sideways!)
  for (let i = 0; i < 4; i += 1) {
    const px = sx - 8 + i * 5;
    const py = 5 + i * 1.4;
    drawLine6(g, px, py, sz - 5, px, py, sz + 4, ashWood, 'timber', 0.9);
  }
  drawLine6(g, sx - 2, 8, sz + 2, sx - 8, 17, sz + 7, ashWood, 'timber', 0.95);
  // Frost-crusted canvas supply pack & iron brace straps
  g.ellipsoid(sx - 4, 9.5, sz - 1, 5.2, 3.6, 4.4, packCanvas, 'fabric');
  g.ellipsoid(sx - 4, 12.2, sz - 1, 4.4, 1.5, 3.6, snowCol, 'snow');
  g.box(sx - 2, 7, sz - 3, sx, 12, sz + 1, ironCol, 'iron');
  // Small dented brass explorer lantern cage half-buried in a natural snowdrift mound
  g.ellipsoid(sx + 7.5, 4.5, sz + 5.5, 5.2, 4.5, 5.0, snowCol, 'snow');
  g.box(sx + 6, 8, sz + 4, sx + 9, 13, sz + 7, brassCol, 'brass');
  g.clearBox(sx + 7, 9, sz + 5, sx + 8, 12, sz + 6);
  g.set(sx + 7, 10, sz + 5, hearthCyan, 'emissive_rune');

  // Flanking snowdrift mound partially burying sled stern
  g.ellipsoid(sx - 10, 4, sz - 2, 9.5, 4.8, 8.2, snowCol, 'snow');
  g.ellipsoid(cx + 34, 4, cz + 30, 10.5, 5.2, 8.5, snowCol, 'snow');
  g.ellipsoid(cx + 36, 9, cz + 31, 4.2, 6.2, 4.0, glacierIce, 'ice');

  return g;
}

/**
 * Walkable SurfaceSpan metadata describing the icy apron, cave threshold, and inner hollow floor.
 */
export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_snow_forecourt`,
      minX: -1.4,
      maxX: 1.6,
      minZ: 0.95,
      maxZ: 2.3,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'snow',
    }),
    Object.freeze({
      id: `span_${entryId}_ice_threshold`,
      minX: -1.05,
      maxX: 1.05,
      minZ: 0.35,
      maxZ: 0.95,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ice',
    }),
    Object.freeze({
      id: `span_${entryId}_hollow_floor`,
      minX: -0.95,
      maxX: 0.95,
      minZ: -1.35,
      maxZ: 0.35,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ice',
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
  name: '雪峰冰魔晶窟',
  nameEn: 'Alpine Frost Yeti Ice Hollow',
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
