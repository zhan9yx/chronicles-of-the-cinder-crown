/**
 * @file src/content/packs/settlement_layouts/ancient_overworld_ruins/ruin_highland_standing_stone_dolmen.js
 * Highland Prehistoric Standing-Stone Altar Dolmen (`white_horn_foothills` / `highland_windswept_larch`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 6.20m x 5.00m x 4.60m tall):
 * - Mossy alpine scree boulder cairn with peat humus, cushion moss, lichen-dappled granite cobbles,
 *   stepped sanctuary approach flagstones & wind-packed leeward snow drift aprons anchored at y = 0
 * - Three massive tapered prehistoric granite orthostat uprights framing a wide walkable portal
 * - Monumental tilted cantilevered granite capstone slab resting solidly atop the three uprights
 *   with asymmetric wind-swept snow pockets nestled into weathered hollows up to exact 4.60m
 * - Low central dressed-granite altar stone & flanking boundary menhir stones
 * - 2-vox-deep glowing pale-cyan leyline spirals (`emissive_rune`) carved across orthostat faces,
 *   capstone brow, rear backstone sanctuary face & altar top (surviving LOD1 downsample cleanly!)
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
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'ruin_highland_standing_stone_dolmen';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'highland_windswept_larch';
export const ATLAS_BELT_ID = 'white_horn_foothills';
export const POLITY_ID = 'neutral_astral_monastic_order';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'soil',
  'foliage',
  'snow',
  'emissive_rune',
  'brass',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 83) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 97) {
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
 * Evaluate distance to a carved Archimedean leyline spiral in local (u, v) coords.
 * Returns true if inside a crisp ~2-voxel-wide spiral rune groove.
 */
function inLeylineSpiral(u, v, maxR = 8.5, turns = 2.0, bandW = 1.15) {
  const r = Math.hypot(u, v);
  if (r > maxR + bandW) return false;
  if (r < 1.35) return true; // Luminous central leyline node!
  const ang = Math.atan2(v, u); // [-PI, PI]
  const normAng = (ang + Math.PI) / (Math.PI * 2); // [0, 1)
  const pitch = maxR / turns;
  const mod = (((r / pitch) - normAng) % 1 + 1) % 1;
  const distToRidge = Math.min(mod, 1 - mod) * pitch;
  return distToRidge <= bandW;
}

function buildGrid() {
  const dimX = 136;
  const dimY = 100;
  const dimZ = 112;
  const cx = 68;
  const cz = 56;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Cool blue-grey alpine granite with yellow-green crustose lichen, cushion moss, snow & pale cyan leyline glow
  const graniteRaw = (x, y, z) => {
    const strata = Math.sin(y * 0.16 + Math.sin(x * 0.08 + z * 0.07) * 1.4) * 0.5 + 0.5;
    const mica = hash3(x >> 1, y >> 1, z >> 1, 701);
    const base = lerpColorHex(0x525a64, 0x7a838e, strata * 0.65 + mica * 0.35);
    // Subtle highland crustose lichen speckles on exposed rock flanks
    if (y > 14 && y < 74 && hash2(x >> 2, z >> 2, 709) > 0.84 && strata > 0.55) {
      return lerpColorHex(base, 0x9aa368, 0.36);
    }
    return base;
  };
  const altarAshlarXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x7e8791,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x454d56,
    variation: 0.08,
    seed: 719,
  });
  const peatSoil = paint('plaster', 0x3f362c, { plane: 'xz', variance: 0.09 });
  const alpineMoss = (x, y, z) => {
    const w = Math.sin(x * 0.22 + z * 0.18) + Math.cos(y * 0.24 - z * 0.16);
    if (w > 0.75) return 0x6f964e;
    if (w > 0.0) return 0x4b7038;
    return 0x344f28;
  };
  const snowDrift = (x, y, z) => {
    const spark = Math.sin(x * 0.2 + z * 0.18) * 0.5 + 0.5;
    return lerpColorHex(0xc8dae8, 0xe8f3fb, spark * 0.75 + 0.2);
  };
  const paleCyanRune = (x, y, z) => {
    const pulse = Math.sin(x * 0.3 + y * 0.32 + z * 0.28) * 0.5 + 0.5;
    if (pulse > 0.72) return 0xb8fcff;
    if (pulse > 0.34) return 0x5ef0ff;
    return 0x1fbcd8;
  };
  const ancientBrass = paint('metal', 0xb39148, { variance: 0.08 });

  // ---------------------------------------------------------------------------
  // 1. Mossy Alpine Scree Cairn, Boulders & Wind-Swept Snow Aprons (6.20m x 5.00m)
  // ---------------------------------------------------------------------------
  const minX = cx - 62;
  const maxX = cx + 61;
  const minZ = cz - 50;
  const maxZ = cz + 49;

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nd = Math.hypot(dx / 56, dz / 44);
      const ang = Math.atan2(dz, dx);
      const edgeJitter = Math.sin(ang * 5.0) * 0.08 + Math.cos(ang * 9.0) * 0.05;
      const keepCardinal = (Math.abs(dx) >= 57 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 45 && Math.abs(dx) <= 7);
      if (!keepCardinal && nd > 1.0 + edgeJitter) continue;

      const cairnH = Math.max(1, Math.round(9.5 * Math.pow(clamp(1 - nd * 0.85, 0, 1), 1.45) + Math.sin(dx * 0.14) * Math.cos(dz * 0.16) * 1.4));
      // Wind-swept snow drifts pool naturally on sheltered northwest (-X, -Z) slope pockets!
      const isSnowPocket = dx < 12 && dz < 8 && nd > 0.32 && nd < 0.92 && Math.sin(dx * 0.12 - dz * 0.15) > 0.05;

      for (let y = 0; y <= cairnH; y += 1) {
        if (y === 0) {
          g.set(x, y, z, nd < 0.72 ? graniteRaw(x, y, z) : peatSoil(x, y, z), nd < 0.72 ? 'stone' : 'soil');
        } else if (y === cairnH) {
          if (isSnowPocket) {
            g.set(x, y, z, snowDrift(x, y, z), 'snow');
          } else if (nd > 0.56 && hash2(x, z, 733) > 0.36) {
            g.set(x, y, z, alpineMoss(x, y, z), 'foliage');
          } else if (Math.abs(dx) <= 18 && dz >= 14 && dz <= 36) {
            g.set(x, y, z, altarAshlarXZ(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, graniteRaw(x, y, z), 'stone');
          }
        } else {
          g.set(x, y, z, graniteRaw(x, y, z), 'stone');
        }
      }
    }
  }

  // Natural rounded mossy scree anchor boulders blending exact 6.20m x 5.00m footprint (2 vox thick!)
  for (const [bx, bz, wx, wz] of [
    [minX + 5, cz, 5.5, 7.2],
    [maxX - 5, cz, 5.5, 7.2],
    [cx, minZ + 5, 8.2, 5.5],
    [cx, maxZ - 5, 8.2, 5.5],
  ]) {
    g.ellipsoid(bx, 1, bz, wx, 2.2, wz, graniteRaw, 'stone');
    g.ellipsoid(bx, 0, bz, wx * 0.92, 1.4, wz * 0.92, graniteRaw, 'stone');
    g.ellipsoid(bx, 2, bz, wx * 0.65, 1.1, wz * 0.65, alpineMoss, 'foliage');
  }
  // Pin exact cardinal bounds flush at y = 0..1 with tucked stone toes
  g.box(minX, 0, cz - 2, minX + 3, 1, cz + 2, graniteRaw, 'stone');
  g.box(maxX - 3, 0, cz - 2, maxX, 1, cz + 2, graniteRaw, 'stone');
  g.box(cx - 2, 0, minZ, cx + 2, 1, minZ + 3, graniteRaw, 'stone');
  g.box(cx - 2, 0, maxZ - 3, cx + 2, 1, maxZ, graniteRaw, 'stone');

  // Sculpted alpine scree boulders ringing the base of the trilithon
  const boulders = [
    [cx - 42, 3, cz + 14, 9.5, 5.5, 7.2, true],
    [cx + 40, 3, cz + 18, 8.8, 5.0, 6.8, false],
    [cx - 38, 4, cz - 24, 10.2, 6.2, 8.0, true],
    [cx + 34, 4, cz - 26, 8.2, 5.2, 7.4, true],
    [cx - 18, 2, cz + 30, 6.5, 3.8, 5.2, false],
    [cx + 22, 2, cz + 32, 6.0, 3.4, 5.0, false],
  ];
  for (const [bx, by, bz, wx, wy, wz, hasSnow] of boulders) {
    g.ellipsoid(bx, by, bz, wx, wy, wz, graniteRaw, 'stone');
    g.ellipsoid(bx, 0, bz, wx * 0.9, 2.0, wz * 0.9, graniteRaw, 'stone');
    g.ellipsoid(
      bx - (hasSnow ? 1.5 : 0),
      by + wy * 0.72,
      bz - (hasSnow ? 1.0 : 0),
      wx * 0.65,
      1.6,
      wz * 0.6,
      hasSnow ? snowDrift : alpineMoss,
      hasSnow ? 'snow' : 'foliage'
    );
  }

  // Front sanctuary mossy flagstone approach slabs (+Z)
  for (let i = 0; i < 4; i += 1) {
    const fz = cz + 16 + i * 8;
    const fx = cx + (i % 2 === 0 ? -1 : 1);
    const fy = Math.round(9 - i * 1.5);
    g.box(fx - 9, 0, fz - 3, fx + 9, fy, fz + 3, altarAshlarXZ, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 2. Three Massive Tapered Prehistoric Granite Orthostat Uprights
  //    (Embedded deep into scree cairn y = 4..74, framing a clear central portal!)
  // ---------------------------------------------------------------------------
  const stampOrthostat = (opts) => {
    const { baseX, baseZ, halfW, halfD, y0, y1, leanX, leanZ, spiralFace } = opts;
    for (let y = y0; y <= y1; y += 1) {
      const t = (y - y0) / (y1 - y0);
      // Natural monolithic granite taper + slight belly bulge near lower third
      const taper = 1.0 - t * 0.24 + Math.sin(t * Math.PI) * 0.08;
      const hw = halfW * taper;
      const hd = halfD * taper;
      const ox = baseX + leanX * t;
      const oz = baseZ + leanZ * t;
      const iw = Math.ceil(hw + 1.5);
      const id = Math.ceil(hd + 1.5);

      for (let dz = -id; dz <= id; dz += 1) {
        for (let dx = -iw; dx <= iw; dx += 1) {
          // Chiseled polygonal rock cross-section (not a stiff sharp box!)
          const superDist = Math.pow(Math.abs(dx) / Math.max(1, hw), 2.8) + Math.pow(Math.abs(dz) / Math.max(1, hd), 2.8);
          const facetJag = Math.sin(y * 0.21 + Math.atan2(dz, dx) * 4.0) * 0.08;
          if (superDist > 1.0 + facetJag) continue;
          const wx = Math.round(ox + dx);
          const wz = Math.round(oz + dz);
          if (!g.inBounds(wx, y, wz)) continue;
          g.set(wx, y, wz, graniteRaw(wx, y, wz), superDist > 0.85 && y % 8 < 2 ? 'ashlar' : 'stone');
        }
      }

      // Carve 2-VOX-DEEP glowing pale-cyan leyline spirals into exposed front (+Z) face (LOD1-clean turn pitch!)
      if (spiralFace === 'front' && y >= y0 + 18 && y <= y0 + 50) {
        const spY = y0 + 34;
        const maxZAtRow = Math.round(oz + hd);
        for (let dx = -Math.floor(hw - 1); dx <= Math.floor(hw - 1); dx += 1) {
          if (inLeylineSpiral(dx, y - spY, 8.2, 1.45, 1.35)) {
            const wx = Math.round(ox + dx);
            for (let depth = 0; depth <= 2; depth += 1) {
              const rz = maxZAtRow - depth;
              if (g.inBounds(wx, y, rz) && g.get(wx, y, rz) !== 0) {
                g.set(wx, y, rz, paleCyanRune(wx, y, rz), 'emissive_rune');
              }
            }
          }
        }
      }
      // Subtle vertical pale-cyan rune seam down the rear backstone's inner sanctuary face (+Z)
      if (spiralFace === 'inner_back' && y >= y0 + 22 && y <= y0 + 54) {
        const spY = y0 + 38;
        const innerZ = Math.round(oz + hd);
        for (let dx = -11; dx <= 11; dx += 1) {
          const hitMain = inLeylineSpiral(dx, y - spY, 9.6, 1.65, 1.4);
          const hitStem = Math.abs(dx) <= 1 && y < spY - 8;
          if (hitMain || hitStem) {
            const wx = Math.round(ox + dx);
            for (let depth = 0; depth <= 2; depth += 1) {
              const rz = innerZ - depth;
              if (g.inBounds(wx, y, rz) && g.get(wx, y, rz) !== 0) {
                g.set(wx, y, rz, paleCyanRune(wx, y, rz), 'emissive_rune');
              }
            }
          }
        }
      }
    }
  };

  // West towering orthostat (taller to cradle the tilted capstone's high west wing!)
  stampOrthostat({
    baseX: cx - 32,
    baseZ: cz + 8,
    halfW: 10.5,
    halfD: 9.0,
    y0: 4,
    y1: 74,
    leanX: 4.5,
    leanZ: -1.5,
    spiralFace: 'front',
  });
  // East orthostat (shorter so capstone slopes dramatically ~11° eastward!)
  stampOrthostat({
    baseX: cx + 32,
    baseZ: cz + 6,
    halfW: 10.0,
    halfD: 8.8,
    y0: 4,
    y1: 63,
    leanX: -3.5,
    leanZ: -1.5,
    spiralFace: 'front',
  });
  // Massive rear backstone anchoring the entire dolmen chamber cleanly
  stampOrthostat({
    baseX: cx - 2,
    baseZ: cz - 24,
    halfW: 19.5,
    halfD: 8.2,
    y0: 4,
    y1: 68,
    leanX: 1.5,
    leanZ: 3.5,
    spiralFace: 'inner_back',
  });

  // ---------------------------------------------------------------------------
  // 3. Monumental Tilted Granite Capstone Slab (y = 54..91 -> exact 4.60m!)
  //    Sloped ~11° down toward +X and pitched gently forward, overhanging all piers!
  // ---------------------------------------------------------------------------
  const capPivotX = cx - 2;
  const capPivotY = 72;
  const capPivotZ = cz - 2;
  const roll = 0.19; // High on west (-X), lower on east (+X)
  const pitch = 0.08; // Gentle forward lean

  for (let z = cz - 40; z <= cz + 36; z += 1) {
    for (let x = cx - 56; x <= cx + 52; x += 1) {
      // Transform into capstone-local frame
      const dx = x - capPivotX;
      const dz = z - capPivotZ;
      const rawPlane = Math.hypot(dx / 52, dz / 35);
      const ang = Math.atan2(dz, dx);
      // Organic rugged boulder-slab silhouette with ancient glacial fracture notches
      const slabEdge = 1.0 + Math.sin(ang * 3.0 + 0.5) * 0.08 + Math.cos(ang * 7.0) * 0.05;
      if (rawPlane > slabEdge) continue;

      const tiltY = capPivotY - dx * Math.tan(roll) + dz * Math.tan(pitch);
      const domeBump = (1 - Math.pow(rawPlane / slabEdge, 2.2)) * 9.5;
      const microRidge = Math.sin(x * 0.11 + z * 0.09) * 1.4;
      const yBot = Math.round(tiltY - 7.5 + Math.pow(rawPlane, 2) * 2.5);
      const yTop = Math.min(91, Math.round(tiltY + 4.5 + domeBump + microRidge));
      if (yTop < yBot) continue;

      // Wind-swept snow pockets tucked naturally into shallow upper hollows & high western crest
      const pocketNoise = Math.sin(x * 0.14 - z * 0.16) + Math.cos(x * 0.08 + z * 0.12) + (hash2(x >> 1, z >> 1, 743) - 0.5) * 0.36;
      const hasSnow = (yTop >= 82 && pocketNoise > -0.1) || (dx < -6 && dz < 12 && pocketNoise > 0.45);

      for (let y = yBot; y <= yTop; y += 1) {
        if (!g.inBounds(x, y, z)) continue;
        const isSnowCap = hasSnow && y >= yTop - 1 && rawPlane < 0.85;
        // Continuous sinuous 2-vox-deep glowing pale-cyan leyline wave etched around front brow of capstone
        const isFrontEdge = rawPlane > slabEdge - 0.10 && dz > 10;
        const waveY = yBot + 5.2 + Math.sin(dx * 0.22) * 1.9;
        const onCapstoneSpiral = isFrontEdge && Math.abs(dx) < 38 && Math.abs(y - waveY) <= 1.25;
        if (onCapstoneSpiral) {
          g.set(x, y, z, paleCyanRune(x, y, z), 'emissive_rune');
        } else if (isSnowCap) {
          g.set(x, y, z, snowDrift(x, y, z), 'snow');
        } else if (y === yTop && !hasSnow && rawPlane > 0.62 && hash2(x, z, 757) > 0.52) {
          g.set(x, y, z, alpineMoss(x, y, z), 'foliage');
        } else {
          g.set(x, y, z, graniteRaw(x, y, z), isFrontEdge && y % 6 < 2 ? 'ashlar' : 'stone');
        }
      }
    }
  }

  // Ensure exact west capstone crest reaches y = 91 (4.60m) with a natural granite ridge boss
  g.ellipsoid(cx - 26, 87, cz - 4, 8.5, 4.0, 6.5, graniteRaw, 'stone');
  g.ellipsoid(cx - 28, 90, cz - 6, 5.5, 1.5, 4.5, snowDrift, 'snow');
  // Firmly weld granite packing wedges so capstone & all 3 orthostats meet solidly
  g.ellipsoid(cx - 28, 72, cz + 6, 10.5, 4.2, 8.8, graniteRaw, 'stone');
  g.ellipsoid(cx + 28, 63, cz + 4, 9.8, 4.0, 8.2, graniteRaw, 'stone');
  g.ellipsoid(cx - 2, 68, cz - 20, 14.0, 4.5, 8.5, graniteRaw, 'stone');

  // ---------------------------------------------------------------------------
  // 4. Low Central Altar Stone (with glowing cyan spiral top) & Satellite Menhirs
  // ---------------------------------------------------------------------------
  const altCX = cx;
  const altCZ = cz + 2;
  g.box(altCX - 13, 4, altCZ - 8, altCX + 13, 12, altCZ + 8, graniteRaw, 'stone');
  g.box(altCX - 15, 13, altCZ - 9, altCX + 15, 17, altCZ + 9, altarAshlarXZ, 'ashlar');
  // Carve 2-vox-deep glowing pale-cyan concentric leyline spiral directly on altar top surface!
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      if (inLeylineSpiral(dx * 0.72, dz, 5.6, 1.75, 0.9)) {
        g.set(altCX + dx, 17, altCZ + dz, paleCyanRune(altCX + dx, 17, altCZ + dz), 'emissive_rune');
        g.set(altCX + dx, 16, altCZ + dz, paleCyanRune(altCX + dx, 16, altCZ + dz), 'emissive_rune');
      }
    }
  }
  // Tiny weathered brass offering dish resting on corner of altar slab (dry, zero static fluid)
  g.ellipsoid(altCX + 9, 18, altCZ + 4, 2.8, 1.1, 2.8, ancientBrass, 'brass');
  g.clearBox(altCX + 8, 18, altCZ + 3, altCX + 10, 19, altCZ + 5);

  // Two small tilted satellite menhir standing stones embedded in outer scree ring
  const menhirs = [
    { x: cx - 48, z: cz + 24, topY: 34, leanX: -3.5 },
    { x: cx + 46, z: cz - 14, topY: 31, leanX: 3.0 },
  ];
  for (const m of menhirs) {
    for (let y = 1; y <= m.topY; y += 1) {
      const t = y / m.topY;
      const hw = 4.6 * (1 - t * 0.35);
      const hd = 3.2 * (1 - t * 0.3);
      const ox = Math.round(m.x + m.leanX * t);
      g.box(Math.round(ox - hw), y, Math.round(m.z - hd), Math.round(ox + hw), y, Math.round(m.z + hd), graniteRaw, 'stone');
      if (y >= 10 && y <= 24) {
        const rz = Math.round(m.z + hd);
        g.set(ox, y, rz, paleCyanRune(ox, y, rz), 'emissive_rune');
        g.set(ox, y, rz - 1, paleCyanRune(ox, y, rz - 1), 'emissive_rune');
      }
    }
  }

  return g;
}

/**
 * Walkable SurfaceSpan metadata describing the approach flagstones, sanctuary floor, and altar slab.
 */
export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_approach_stones`,
      minX: -1.0,
      maxX: 1.0,
      minZ: 0.9,
      maxZ: 2.3,
      topY: 0.45,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_sanctuary_floor`,
      minX: -1.4,
      maxX: 1.4,
      minZ: -0.9,
      maxZ: 1.0,
      topY: 0.45,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_altar_top`,
      minX: -0.75,
      maxX: 0.75,
      minZ: -0.35,
      maxZ: 0.55,
      topY: 0.9,
      bottomY: 0.65,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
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
  name: '高地立石灵脉支石墓',
  nameEn: 'Highland Standing Stone Dolmen',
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
