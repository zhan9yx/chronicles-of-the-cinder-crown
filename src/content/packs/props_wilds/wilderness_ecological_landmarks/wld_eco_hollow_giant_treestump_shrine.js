/**
 * @file src/content/packs/props_wilds/wilderness_ecological_landmarks/wld_eco_hollow_giant_treestump_shrine.js
 * Hollow Giant Treestump Wayfarer Shrine (`ancient_dense_pinewood` / `eastmere_woods`).
 *
 * Sculpted at VS = 0.05m (~6.2m x 5.8m x 4.6m tall) featuring:
 * - Lush mossy forest duff mound, woodland ferns, and stepping stones leading into the hollow
 * - Massive gnarled 7-root buttressed ancient cedar/pine stump with furrowed bark & exposed
 *   concentric growth-ring `endgrain` break rim
 * - Deeply carved walk-in hollow alcove opening toward +Z (plus rear glowing peephole knot)
 * - River-cobble stone hearth ring seated inside the hollow with glowing orange embers & coals
 * - Neatly stacked split dry firewood logs along the left alcove wall (`endgrain` faces)
 * - Carved wooden forest-spirit owl/stag-mask totem on mossy ashlar altar stone with teal eyes
 *   & woven shrine sash
 * - Ascending spirals of glowing cyan-green bioluminescent shelf-fungi terraces hugging the bark
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static water,
 * zero fallback-matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  clamp,
  drawBeam,
  drawCap,
  drawGroundPad,
  drawRockMound,
  hash2,
  hash3,
  mixHex,
  shadeHex,
} from '../monster_lairs_t1_t3/lairBuilders.js';

export const entryId = 'wld_eco_hollow_giant_treestump_shrine';
export const VOXEL_SIZE_METERS = 0.05;
export const PRIMARY_SUB_BIOME = 'ancient_dense_pinewood';

export const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'foliage',
  'stone',
  'ashlar',
  'soil',
  'thatch',
  'fabric',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 138;
  const dimY = 108;
  const dimZ = 130;
  const cx = 69;
  const cz = 65;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const barkColor = (x, y, z) => {
    const ang = Math.atan2(z - cz, x - cx);
    const furrow = Math.sin(ang * 22 + Math.sin(y * 0.09) * 1.4);
    const hLift = clamp(y / 84, 0, 1);
    const base = furrow > 0.35 ? 0x62452d : furrow < -0.45 ? 0x332216 : 0x4b3321;
    return shadeHex(mixHex(base, 0x56412f, hLift * 0.25), 0.94 + hash3(x, y, z, 1103) * 0.12);
  };
  const heartWood = (x, y, z) => {
    const r = Math.hypot(x - cx, z - cz);
    const ring = Math.sin(r * 1.55);
    const base = ring > 0.3 ? 0xc69862 : ring < -0.4 ? 0x8f663d : 0xad7f4e;
    return shadeHex(base, 0.96 + hash3(x, y, z, 1109) * 0.08);
  };
  const logEnd = paint('endgrain', 0xc89a64, { variance: 0.10 });
  const logBark = paint('timber', 0x523722, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.10 });
  const mossColor = (x, y, z) => {
    const n = hash3(x, y, z, 1117);
    if (n > 0.72) return 0x68923a;
    if (n > 0.35) return 0x48702d;
    return 0x2e4e1e;
  };
  const pineNeedle = (x, y, z) => {
    const n = hash3(x, y, z, 1123);
    return n > 0.65 ? 0x3f6e34 : n > 0.3 ? 0x2c5227 : 0x1e3b1c;
  };
  const forestDuff = paint('plaster', 0x433325, { plane: 'xz', variance: 0.11 });
  const riverStone = paint('ashlar', 0x5f615d, { plane: 'xy', courseH: 4, blockW: 6, mortar: false, variance: 0.12 });
  const shrineAshlar = paint('ashlar', 0x7b786e, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.09 });
  const twine = paint('thatch', 0xa48a58, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 });
  const sashCream = paint('silk', 0xcfc4ad, { variance: 0.08 });
  const sashRed = paint('silk', 0x99352b, { variance: 0.08 });
  const hearthCoal = (x, y, z) => {
    const d = Math.hypot(x - cx, z - (cz - 2));
    if (d < 3.0) return ((x + y + z) & 1) === 0 ? 0xffd25c : 0xff9a28;
    return ((x + z) & 1) === 0 ? 0xe05012 : 0xff7818;
  };
  const fungiGlow = (x, y, z, rim = 0) => {
    if (rim > 0.72) return 0x9cffea;
    return ((x + y + z) & 1) === 0 ? 0x38e8ca : 0x62f5dc;
  };
  const fungiCapTop = (x, y, z) => (hash3(x, y, z, 1151) > 0.5 ? 0x308f7b : 0x246b5c);

  const setSafe = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (g.inBounds(ix, iy, iz)) g.set(ix, iy, iz, col, mat);
  };

  // -------------------------------------------------------------------------
  // 1. Forest Duff Mound, Mossy Stepping Stones & Root Perimeter (y = 0..3)
  // -------------------------------------------------------------------------
  drawGroundPad(g, cx, cz, 58, 55, 1, forestDuff, 'soil', {
    edgeColorFn: mossColor,
    edgeMatKey: 'foliage',
    seed: 1163,
  });

  // Flat mossy forest stepping stones guiding wayfarers into the +Z doorway!
  const stepStones = [
    [cx - 3, cz + 46, 5, 4],
    [cx + 4, cz + 37, 5, 4],
    [cx - 2, cz + 28, 6, 4],
    [cx + 1, cz + 19, 6, 4],
  ];
  for (const [sx, sz, rx, rz] of stepStones) {
    g.ellipsoid(sx, 1, sz, rx, 1.4, rz, shrineAshlar, 'ashlar');
  }

  // -------------------------------------------------------------------------
  // 2. Massive Gnarled Ancient Hollow Tree-Stump & Sweeping 7 Buttress Roots
  // -------------------------------------------------------------------------
  const rimHeightAt = (ang) => {
    // Higher curving protective rear shelter rim (~4.2m..4.6m), lower front entrance
    const rearLift = -Math.sin(ang) * 10; // ang = -PI/2 (-Z rear) lifts upward!
    const jag = Math.sin(ang * 5.0 + 0.6) * 5.5 + Math.cos(ang * 9.0) * 3.0;
    return clamp(Math.round(70 + rearLift + jag), 56, 91);
  };

  // Build thick solid furrowed stump cylinder (hollow carved immediately after)
  const rootAngles = [0.45, 1.25, 2.05, 2.85, -2.55, -1.65, -0.65];
  for (let y = 0; y <= 92; y += 1) {
    for (let z = 10; z <= dimZ - 10; z += 1) {
      for (let x = 10; x <= dimX - 10; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const rimH = rimHeightAt(ang);
        if (y > rimH) continue;

        const r = Math.hypot(dx, dz);
        // Sweeping flare near ground (y = 0..34) reinforced along 7 buttress root lobes!
        const flareT = clamp((38 - y) / 38, 0, 1);
        let rootBoost = 0;
        for (const ra of rootAngles) {
          const da = Math.atan2(Math.sin(ang - ra), Math.cos(ang - ra));
          const lobe = Math.exp(-(da * da) / 0.14);
          rootBoost = Math.max(rootBoost, lobe * flareT * flareT * 20);
        }
        const outerR = 32 - clamp((y - 24) / 68, 0, 1) * 4.5 + flareT * 7.5 + rootBoost + Math.sin(ang * 14 + y * 0.08) * 1.1;
        const innerR = 23.5 + (y < 14 ? -(14 - y) * 0.25 : 0);

        if (r > outerR) continue;
        // Solid earthen floor inside stump at y = 0..1
        if (y > 1 && r < innerR) continue;

        const isCutTopRim = y >= rimH - 2;
        if (isCutTopRim) {
          // Exposed golden heartwood & concentric annual growth rings + moss cap chunks
          const isMossCap = y === rimH && r > innerR + 2.5 && hash2(x, z, 1181) > 0.38;
          setSafe(x, y, z, isMossCap ? mossColor(x, y, z) : heartWood(x, y, z), isMossCap ? 'foliage' : 'endgrain');
        } else if (r < innerR + 2.2 && y > 2) {
          // Warm interior heartwood lining
          setSafe(x, y, z, shadeHex(heartWood(x, y, z), 0.78), 'timber');
        } else {
          // Outer mossy bark transitioning deep green along damp root saddles
          const onMossSaddle = flareT > 0.45 && y < 22 && hash3(x, y, z, 1193) > 0.56;
          setSafe(x, y, z, onMossSaddle ? mossColor(x, y, z) : barkColor(x, y, z), onMossSaddle ? 'foliage' : 'timber');
        }
      }
    }
  }

  // Sweeping sculpted gnarled buttress root claws clutching out to ~6.0m diameter!
  for (let i = 0; i < rootAngles.length; i += 1) {
    const ra = rootAngles[i];
    // Slightly part front two roots wide so doorway path stays generously open
    const spreadR = i === 1 || i === 2 ? 56 : 58;
    const p0 = [cx + Math.cos(ra) * 28, 22, cz + Math.sin(ra) * 28];
    const p1 = [cx + Math.cos(ra) * 44, 11, cz + Math.sin(ra) * 44];
    const p2 = [cx + Math.cos(ra) * spreadR, 0, cz + Math.sin(ra) * spreadR];
    drawBeam(g, p0, p1, 6.2, 4.4, barkColor, 'timber', { knotAmp: 1.4, seed: 1201 + i });
    drawBeam(g, p1, p2, 4.2, 2.2, barkColor, 'timber');
    // Velvety moss cushions draping over upper buttress root spines
    for (let s = 0; s <= 7; s += 1) {
      const t = s / 7;
      const mx = p0[0] + (p2[0] - p0[0]) * t;
      const my = p0[1] + (p2[1] - p0[1]) * t + 3.2;
      const mz = p0[2] + (p2[2] - p0[2]) * t;
      if (hash2(i, s, 1213) > 0.30) {
        g.ellipsoid(mx, my, mz, 3.8 - t * 1.4, 1.8, 3.6 - t * 1.4, mossColor, 'foliage');
      }
    }
  }

  // Carve wide tall arched natural walk-in doorway opening facing +Z (cz + 16..50, y = 2..52)!
  for (let y = 2; y <= 52; y += 1) {
    const t = y / 52;
    const halfW = Math.round(t < 0.62 ? 17 : 17 * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.62) / 0.38, 2))));
    if (halfW <= 0) continue;
    g.clearBox(cx - halfW, y, cz + 14, cx + halfW, y, cz + 52);
  }
  // Carve cozy small rear-right window knot peephole so warm hearth light peeks outward!
  for (let dy = -5; dy <= 5; dy += 1) {
    const hw = Math.round(Math.sqrt(Math.max(0, 25 - dy * dy)));
    g.clearBox(cx + 12, 34 + dy, cz - 36, cx + 12 + hw, 34 + dy, cz - 14);
  }
  // Twisting mossy living root arch accent framing doorway jambs cleanly
  drawBeam(g, [cx - 21, 0, cz + 36], [cx - 19, 36, cz + 29], 3.2, 2.2, barkColor, 'timber');
  drawBeam(g, [cx + 21, 0, cz + 36], [cx + 19, 36, cz + 29], 3.2, 2.2, barkColor, 'timber');
  drawBeam(g, [cx - 19, 36, cz + 29], [cx, 54, cz + 28], 2.2, 1.8, barkColor, 'timber', { bendY: 3.5 });
  drawBeam(g, [cx + 19, 36, cz + 29], [cx, 54, cz + 28], 2.2, 1.8, barkColor, 'timber', { bendY: 3.5 });
  // Woven sage-and-vermilion wayfarer shrine ribbon tied around right entrance root jamb!
  drawCap(g, cx + 19, 28, cz + 29, 2.8, twine, 'thatch');
  drawBeam(g, [cx + 21, 28, cz + 31], [cx + 24, 16, cz + 33], 0.85, 0.7, sashRed, 'fabric', { bendY: -2.0 });
  drawBeam(g, [cx + 20, 28, cz + 31], [cx + 21, 18, cz + 34], 0.7, 0.6, sashCream, 'fabric', { bendY: -1.5 });

  // Living sprouting pine branch emerging from upper rear-left stump shoulder!
  drawBeam(g, [cx - 25, 56, cz - 15], [cx - 43, 74, cz - 23], 3.4, 1.5, barkColor, 'timber', { bendY: 4.0 });
  drawBeam(g, [cx - 33, 66, cz - 19], [cx - 28, 84, cz - 12], 1.9, 0.9, barkColor, 'timber');
  drawBeam(g, [cx - 37, 70, cz - 21], [cx - 48, 80, cz - 16], 1.5, 0.8, barkColor, 'timber');
  // Layered evergreen pine needle boughs (tiered irregular evergreen pads!)
  g.ellipsoid(cx - 45, 76, cz - 24, 10, 4.0, 8.5, pineNeedle, 'foliage');
  g.ellipsoid(cx - 48, 81, cz - 16, 7.5, 3.2, 7.0, (x, y, z) => shadeHex(pineNeedle(x, y, z), 1.12), 'foliage');
  g.ellipsoid(cx - 28, 85, cz - 12, 8.5, 3.8, 7.5, pineNeedle, 'foliage');
  g.ellipsoid(cx - 36, 82, cz - 21, 7.0, 3.2, 6.5, (x, y, z) => shadeHex(pineNeedle(x, y, z), 1.18), 'foliage');

  // -------------------------------------------------------------------------
  // 3. Stone Hearth Ring with Glowing Coals (Center of Hollow Alcove)
  // -------------------------------------------------------------------------
  const hx = cx;
  const hz = cz - 2;
  // Dark charcoal ash bed grounded inside hollow at y = 1..3
  drawCap(g, hx, 1, hz, 8.5, () => 0x1e1a1a, 'soil');
  drawCap(g, hx, 2, hz, 7.2, () => 0x2a2423, 'soil');
  // 11 rounded river-cobbles ringing the hearth snugly
  for (let i = 0; i < 11; i += 1) {
    const a = (i / 11) * Math.PI * 2;
    const rx = hx + Math.cos(a) * 8.2;
    const rz = hz + Math.sin(a) * 8.2;
    g.ellipsoid(rx, 3, rz, 2.7, 2.3, 2.7, riverStone, 'stone');
  }
  // Glowing orange-amber hearth coals & flickering flame tongues!
  g.ellipsoid(hx, 3, hz, 5.4, 2.4, 5.4, hearthCoal, 'emissive_rune');
  drawBeam(g, [hx - 1, 3, hz], [hx, 9, hz + 1], 1.8, 0.7, hearthCoal, 'emissive_rune');
  drawBeam(g, [hx + 2, 3, hz - 1], [hx + 1, 7, hz - 1], 1.4, 0.6, hearthCoal, 'emissive_rune');
  // Crossed half-burned hearth logs resting directly into coals
  drawBeam(g, [hx - 5, 3, hz - 3], [hx + 4, 5, hz + 3], 1.1, 1.0, () => 0x2d221c, 'timber');
  drawBeam(g, [hx + 5, 3, hz - 2], [hx - 4, 5, hz + 3], 1.0, 0.9, () => 0x2d221c, 'timber');

  // -------------------------------------------------------------------------
  // 4. Neatly Stacked Dry Firewood Logs (Left Interior Wall + Outer Reserve)
  // -------------------------------------------------------------------------
  const placeLog = (x0, y0, z0, lenX, rad) => {
    for (let dx = 0; dx <= lenX; dx += 1) {
      const isEnd = dx === 0 || dx === lenX;
      for (let dz = -rad; dz <= rad; dz += 1) {
        for (let dy = -rad; dy <= rad; dy += 1) {
          if (dy * dy + dz * dz > rad * rad + 0.35) continue;
          const vx = x0 + dx;
          const vy = y0 + dy;
          const vz = z0 + dz;
          setSafe(vx, vy, vz, isEnd ? logEnd(vx, vy, vz) : logBark(vx, vy, vz), isEnd ? 'endgrain' : 'timber');
        }
      }
    }
  };
  // Pyramid stack along left inner curved wall (tight row pitch = 2.6 so ZERO logs float!)
  const logBaseX = cx - 20;
  for (let row = 0; row < 3; row += 1) {
    const cnt = 4 - row;
    for (let k = 0; k < cnt; k += 1) {
      const lz = cz - 7 + row * 2 + k * 4.0;
      const ly = 3 + row * 2.7;
      placeLog(logBaseX, Math.round(ly), Math.round(lz), 9, 2);
    }
  }
  // Small mossy sitting-log seat on right-front hearth edge
  placeLog(cx + 9, 3, cz + 11, 10, 2);
  setSafe(cx + 14, 5, cz + 11, mossColor(cx + 14, 5, cz + 11), 'foliage');

  // -------------------------------------------------------------------------
  // 5. Carved Wooden Forest-Spirit Totem Shrine (Right-Rear Interior Wall)
  // -------------------------------------------------------------------------
  const tx = cx + 10;
  const tz = cz - 14;
  // Flat mossy ashlar stone altar pedestal grounded inside hollow
  g.box(tx - 5, 0, tz - 5, tx + 5, 6, tz + 5, shrineAshlar, 'ashlar');
  g.box(tx - 6, 6, tz - 6, tx + 6, 7, tz + 6, (x, y, z) => (hash2(x, z, 1231) > 0.65 ? mossColor(x, y, z) : shrineAshlar(x, y, z)), 'ashlar');
  // Carved timber spirit totem body & woven shrine sash
  g.box(tx - 3, 8, tz - 2, tx + 3, 22, tz + 2, barkColor, 'timber');
  g.box(tx - 4, 14, tz - 3, tx + 4, 17, tz + 3, (x, y, z) => (y === 14 ? sashRed(x, y, z) : sashCream(x, y, z)), 'fabric');
  // Pale carved owl/stag spirit mask face facing +Z right toward entrance!
  g.ellipsoid(tx, 25, tz + 1, 4.4, 4.8, 3.2, logEnd, 'endgrain');
  // Dark eye hollows with glowing soft cyan-teal spirit pupils
  g.box(tx - 2, 25, tz + 3, tx - 2, 26, tz + 4, () => 0x1a1e20, 'stone');
  g.box(tx + 2, 25, tz + 3, tx + 2, 26, tz + 4, () => 0x1a1e20, 'stone');
  setSafe(tx - 2, 25, tz + 4, 0x62f5dc, 'emissive_rune');
  setSafe(tx + 2, 25, tz + 4, 0x62f5dc, 'emissive_rune');
  // Carved wooden brow-beak / nose ridge
  setSafe(tx, 24, tz + 4, 0x7d5834, 'timber');
  // Branching stag antler crown atop spirit mask
  for (const side of [-1, 1]) {
    drawBeam(g, [tx + side * 3, 29, tz], [tx + side * 7, 36, tz - 1], 1.1, 0.55, () => 0x6b4b32, 'timber');
    drawBeam(g, [tx + side * 5, 33, tz - 1], [tx + side * 4, 38, tz + 1], 0.7, 0.4, () => 0x8f6642, 'timber');
  }
  // Tiny glowing spirit offering bead perched on altar corner
  setSafe(tx - 4, 8, tz + 4, 0x7fffe8, 'emissive_rune');

  // -------------------------------------------------------------------------
  // 6. Glowing Cyan-Green Shelf-Fungi Terrace Bands Spiraling Up Bark
  // -------------------------------------------------------------------------
  const shelfBand = (angCenter, yLevel, radiusCap, arcSpan) => {
    const steps = 64;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const ang = angCenter + (t - 0.5) * arcSpan;
      const baseR = 32 - clamp((yLevel - 24) / 68, 0, 1) * 4.5;
      const ext = Math.sin(t * Math.PI) * radiusCap;
      if (ext < 1.2) continue;
      // Weld firmly into bark wall without poking through inner hollow face (baseR - 4.8 .. baseR + ext)
      for (let rr = baseR - 4.8; rr <= baseR + ext; rr += 0.45) {
        const fx = cx + Math.cos(ang) * rr;
        const fz = cz + Math.sin(ang) * rr;
        const rimT = (rr - (baseR - 1)) / Math.max(1, ext + 1);
        setSafe(fx, yLevel, fz, fungiCapTop(fx, yLevel, fz), 'foliage');
        setSafe(fx, yLevel + 1, fz, rimT > 0.78 ? fungiGlow(fx, yLevel + 1, fz, rimT) : fungiCapTop(fx, yLevel + 1, fz), rimT > 0.78 ? 'emissive_rune' : 'foliage');
        if (rr >= baseR - 2.0) {
          setSafe(fx, yLevel - 1, fz, fungiGlow(fx, yLevel - 1, fz, rimT), 'emissive_rune');
        }
      }
    }
  };

  // Ascending overlapping glowing terrace bands wrapping left, rear, and right flanks (avoiding rear peephole!)
  shelfBand(2.9, 20, 8.5, 0.75);
  shelfBand(2.4, 30, 9.2, 0.82);
  shelfBand(3.2, 42, 7.6, 0.68);
  shelfBand(2.5, 52, 6.8, 0.65);

  shelfBand(-0.2, 22, 9.0, 0.78);
  shelfBand(0.4, 33, 8.2, 0.70);
  shelfBand(-0.5, 45, 7.4, 0.66);
  shelfBand(0.1, 55, 6.4, 0.58);

  shelfBand(-1.95, 24, 9.5, 0.78);
  shelfBand(-1.75, 44, 8.2, 0.72);
  shelfBand(-2.2, 52, 7.2, 0.62);
  shelfBand(-1.45, 60, 6.5, 0.60);

  // Small glowing cyan-green toadstools & fern clusters nestled between buttress roots
  const toadstoolSpots = [
    [cx - 38, cz + 26], [cx - 42, cz + 8], [cx + 38, cz + 24],
    [cx + 42, cz - 8], [cx - 30, cz - 38], [cx + 26, cz - 38],
  ];
  for (let i = 0; i < toadstoolSpots.length; i += 1) {
    const [sx, sz] = toadstoolSpots[i];
    // Woodland fern frond cluster
    for (let f = 0; f < 4; f += 1) {
      const a = (f / 4) * Math.PI * 2 + i * 0.7;
      drawBeam(g, [sx, 0, sz], [sx + Math.cos(a) * 6, 4 + (f % 2), sz + Math.sin(a) * 6], 1.1, 0.5, pineNeedle, 'foliage', { bendY: 2.0 });
    }
    // Tiny glowing mushroom stem + cap pair
    drawBeam(g, [sx + 2, 0, sz + 2], [sx + 2, 5, sz + 2], 0.7, 0.6, () => 0xbce6dd, 'foliage');
    drawCap(g, sx + 2, 5, sz + 2, 2.2, (x, y, z) => fungiGlow(x, y, z, 0.8), 'emissive_rune');
    drawBeam(g, [sx - 1, 0, sz + 3], [sx - 1, 3, sz + 3], 0.55, 0.55, () => 0xbce6dd, 'foliage');
    drawCap(g, sx - 1, 3, sz + 3, 1.5, (x, y, z) => fungiGlow(x, y, z, 0.8), 'emissive_rune');
  }

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  const prunedCount = g.pruneFloatingVoxels({ policy: 'ground' });
  const handle = buildCraftAssetHandle(entryId, g, { lodLevel: ctx.lodLevel ?? 0 });
  ctx.inspectGrid?.(g, 'root');
  handle.craftTier = 'v3_mastercraft';
  handle.object3D.name = entryId;
  handle.object3D.craftTier = 'v3_mastercraft';
  handle.object3D.userData.craftTier = 'v3_mastercraft';
  handle.object3D.userData.subBiomeId = PRIMARY_SUB_BIOME;
  handle.object3D.userData.prunedFloatingVoxels = prunedCount;
  handle.prunedFloatingVoxels = prunedCount;
  return handle;
}

export const build = buildVisual;
export const entry = Object.freeze({
  id: entryId,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  buildVisual,
  build,
});

export default buildVisual;
