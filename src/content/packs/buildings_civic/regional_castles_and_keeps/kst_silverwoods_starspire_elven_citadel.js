/**
 * @file src/content/packs/buildings_civic/regional_castles_and_keeps/kst_silverwoods_starspire_elven_citadel.js
 * Silverwoods Starspire Elven Citadel (`whispering_forest`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (6.60m W x 7.60m H x 6.40m D -> 132 x 152 x 128 vox):
 * - Root-cradled mossy granite terrace embraced by sweeping pale-birch buttress roots
 * - Curving fluted ivory-limestone central citadel tower laced with cantilevered emerald
 *   leafy balconies, helical living ivy garlands, and glowing emerald-gold star-lanterns
 * - Graceful twin flanking turrets joined by elevated curved sky-bridges
 * - Sweeping concave gilded-emerald pointed spire roofs crowned with brass ribs and a
 *   blazing emerald-gold star-orb & crescent apex reaching 7.60m
 * - Tall pointed ogival archway portal (1.40m unobstructed clear width x 2.10m clear height)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawHangingBanner,
  drawLancetWindow,
  drawLine6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishCastleHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './castle_helpers.js';

export const entryId = 'kst_silverwoods_starspire_elven_citadel';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const CANONICAL_SUB_BIOME_ID = 'birch_sunlit_grove';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const DOOR_CLEAR_WIDTH_M = 1.4; // 28 vox unobstructed pointed arch (X = 56..83)
export const DOOR_CLEAR_HEIGHT_M = 2.1; // 42 vox clear height (Y = 6..47)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'brass',
  'iron',
  'glass',
  'fabric',
  'silk',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawConcaveEmeraldSpire(g, cx, cz, yBase, height, baseR, flareR, tileFn, brassFn, silkFn = null, flagDir = 1) {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / height;
    // Graceful elven concave sweep flaring outward at eaves
    const r = Math.max(0.9, baseR * Math.pow(1 - t, 1.42) + (t < 0.22 ? flareR * Math.pow((0.22 - t) / 0.22, 1.6) : 0));
    const y = yBase + dy;
    const ir = Math.ceil(r + 1.0);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        if (d < r - 2.4 && dy < height - 5) continue;
        const px = cx + dx;
        const pz = cz + dz;
        if (!g.inBounds(px, y, pz)) continue;
        const ang = Math.atan2(dz, dx);
        const ribPos = ((ang + Math.PI) / (Math.PI / 3)) % 1;
        const isRib = (ribPos < 0.12 || ribPos > 0.88) && d > r - 1.6 && t < 0.92;
        if (isRib) {
          g.set(px, y, pz, brassFn(px, y, pz), 'brass');
        } else {
          const band = (dy % 5 === 0) ? 0.87 : 1.0;
          g.set(px, y, pz, shadeColorHex(tileFn(px, y, pz), band), 'tile');
        }
      }
    }
  }
  // Flared gilded eave ring
  fillCylinder(g, cx, cz, yBase, yBase + 1, baseR + flareR * 0.92, brassFn, 'brass', baseR - 2.0);
  if (silkFn) {
    const fy = yBase + height;
    fillBox(g, cx, fy, cz, cx + 1, fy + 6, cz + 1, brassFn, 'brass');
    for (let i = 0; i < 10; i += 1) {
      const px = cx + flagDir * (1 + i);
      const wz = cz + Math.round(Math.sin(i * 0.5) * 1.0);
      const halfH = i < 4 ? 1 : 0;
      fillBox(g, px, fy + 3 - halfH, wz, px, fy + 4 + halfH, wz + 1, i === 0 ? brassFn : silkFn, i === 0 ? 'brass' : 'silk');
    }
  }
}

function drawHangingStarLantern(g, lx, yMount, lz, chainLen, ironFn, brassFn, glowFn) {
  const capY = yMount - Math.max(2, chainLen);
  const botY = capY - 5;
  // 2x2xN 6-connected chain embedded +2 vox upward into bracket arm for guaranteed LOD1 retention
  fillBox(g, lx, capY, lz, lx + 1, yMount + 2, lz + 1, ironFn, 'iron');
  fillBox(g, lx - 1, capY, lz - 1, lx + 2, capY + 1, lz + 2, brassFn, 'brass');
  fillBox(g, lx, botY + 1, lz, lx + 1, capY - 1, lz + 1, glowFn, 'emissive_rune');
  for (const [ox, oz] of [[-1, -1], [2, -1], [-1, 2], [2, 2]]) {
    fillBox(g, lx + ox, botY + 1, lz + oz, lx + ox, capY - 1, lz + oz, brassFn, 'brass');
  }
  fillBox(g, lx - 1, botY, lz - 1, lx + 2, botY, lz + 2, brassFn, 'brass');
}

function buildGrid() {
  // Exact occupied bounds target: X = 4..135 (132 = 6.60m), Y = 0..151 (152 = 7.60m), Z = 4..131 (128 = 6.40m)
  const g = new VoxelCraftGrid(140, 160, 136, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 135;
  const zMin = 4;
  const zMax = 131;
  const cx = 70;
  const cz = 68;
  const tcz = 62;

  // Silverwoods ivory moonstone, pale silver-birch & gilded-emerald painters
  const forestStoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x7e8a80,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x4d5a4f,
    variation: 0.08,
    seed: 3109,
  });
  const forestStoneXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x778279,
      plane: 'xy',
      courseH: 6,
      blockW: 12,
      mortarHex: 0x48544a,
      variation: 0.08,
      seed: 3119,
    }),
    y, 0, 18, 0.80, 1.04
  );
  const ivoryAshlarXY = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0xe6e4da,
      plane: 'xy',
      courseH: 6,
      blockW: 11,
      mortarHex: 0xbcc0b3,
      variation: 0.05,
      seed: 3121,
    }),
    y, 6, 102, 0.90, 1.04
  );
  const ivoryAshlarXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe2e2d8,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0xb7bcb0,
    variation: 0.05,
    seed: 3137,
  });
  const pearlPlaster = paint('plaster', 0xf0efe6, { plane: 'xy', variance: 0.04 });
  const birchBark = (x, y, z) => {
    const base = lerpColorHex(0xd4d0c4, 0xeae6dc, hash2(x >> 2, y >> 2, 3163));
    const lenticel = (y % 7 === 0) && hash2(x >> 1, y, 3167) > 0.62;
    return lenticel ? 0x625f58 : base;
  };
  const emeraldTile = (x, y, z) => {
    const h = hash2(x >> 2, (y >> 2) + (z >> 2), 3169);
    const col = h < 0.36 ? 0x1a5943 : h < 0.72 ? 0x267958 : 0x3a9a6e;
    const gleam = (Math.floor(x / 3 + z / 3) % 4 === 0) ? 1.08 : 0.94;
    return shadeColorHex(col, gleam);
  };
  const elvenGold = (x, y, z) => lerpColorHex(0xc49c42, 0xf2dc82, (Math.sin((x + y + z) * 0.24) * 0.5 + 0.5) * 0.75 + 0.18);
  const silverIron = paint('metal', 0x5c6670, { variance: 0.05 });
  const jadeGlass = (x, y, z) => lerpColorHex(0x64b898, 0xbef2dc, hash2(x >> 1, y >> 1, 3181));
  const starGlow = (x, y, z) => lerpColorHex(0x6cf2b4, 0xfff3a8, hash3(x >> 1, y >> 1, z >> 1, 3187));
  const concordFabric = (x, y, z) => shadeColorHex(0x1f5a44, hash3(x >> 2, y >> 2, z >> 2, 3191) > 0.5 ? 1.09 : 0.90);
  const silkAccent = makeToneNoise(0x2d8b63, 0x5cb88a, 3203, 1);
  const emeraldLeaf = makeToneNoise(0x205934, 0x4b9952, 3209, 1);
  const blossomLeaf = (x, y, z) => hash3(x >> 1, y >> 1, z >> 1, 3217) > 0.48 ? 0xe6f2e8 : 0x9de6be;

  // 1) Root-cradled sculpted mossy forest terrace (Y = 0..5)
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = (x - cx) / 65.5;
      const dz = (z - cz) / 63.5;
      const ang = Math.atan2(dz, dx);
      const petal = 0.92 + 0.08 * Math.cos(ang * 6);
      if (Math.hypot(dx, dz) > petal && !((x >= cx - 22 && x <= cx + 22 && z >= zMax - 16))) continue;
      fillBox(g, x, 0, z, x, 4, z, forestStoneXY, 'stone');
      fillBox(g, x, 5, z, x, 5, z, forestStoneXZ, 'stone');
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, forestStoneXY, 'stone');
  // Integrate cardinal terrace landings cleanly into petal plinth so zero nubs appear detached
  fillBox(g, cx - 8, 0, zMin, cx + 8, 5, zMin + 12, forestStoneXY, 'stone');
  fillBox(g, cx - 8, 5, zMin, cx + 8, 5, zMin + 12, forestStoneXZ, 'stone');
  fillBox(g, xMin, 0, cz - 8, xMin + 12, 5, cz + 8, forestStoneXY, 'stone');
  fillBox(g, xMin, 5, cz - 8, xMin + 12, 5, cz + 8, forestStoneXZ, 'stone');
  fillBox(g, xMax - 12, 0, cz - 8, xMax, 5, cz + 8, forestStoneXY, 'stone');
  fillBox(g, xMax - 12, 5, cz - 8, xMax, 5, cz + 8, forestStoneXZ, 'stone');

  // Sweeping curved ivory entrance steps leading straight into ogival portal
  for (let s = 0; s < 3; s += 1) {
    fillBox(g, cx - 22 + s * 2, s * 2, zMax - s * 3 - 2, cx + 22 - s * 2, s * 2 + 1, zMax - s * 3, ivoryAshlarXZ, 'ashlar');
  }
  // Organic mossy edge cushions and pastel woodland blossoms on plinth terrace
  for (const [fx, fz, r] of [[24, 108, 6], [116, 108, 6], [18, 58, 5], [122, 66, 5], [32, 18, 6], [108, 18, 6]]) {
    fillEllipsoid(g, fx, 6, fz, r, 2.8, r, emeraldLeaf, 'foliage');
    for (let i = 0; i < 4; i += 1) {
      fillBox(g, fx + (i - 1.5) * 2, 8, fz + ((i % 2) * 2 - 1), fx + (i - 1.5) * 2 + 1, 9, fz + ((i % 2) * 2), blossomLeaf, 'foliage');
    }
  }

  // 2) Graceful Central Curving Ivory Starspire Tower (cx = 70, tcz = 62, Y = 5..98)
  const towerR = (y) => {
    if (y < 24) return 32 - (y - 5) * 0.36;
    if (y < 52) return 25 - (y - 24) * 0.21;
    if (y < 76) return 19 + Math.sin(((y - 52) / 24) * Math.PI) * 1.4;
    return 19 + (y - 76) * 0.14;
  };
  for (let y = 5; y <= 98; y += 1) {
    const r = towerR(y);
    const ir = Math.ceil(r + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r || (d < r - 4.4 && y > 6)) continue;
        const ang = Math.atan2(dz, dx);
        const fluted = Math.abs(Math.sin(ang * 6)) < 0.12;
        const px = cx + dx;
        const pz = tcz + dz;
        if (!g.inBounds(px, y, pz)) continue;
        if (y % 24 === 0 && d > r - 1.2) {
          g.set(px, y, pz, elvenGold(px, y, pz), 'brass');
        } else {
          const mat = fluted ? 'plaster' : 'ashlar';
          g.set(px, y, pz, fluted ? pearlPlaster(px, y, pz) : ivoryAshlarXY(px, y, pz), mat);
        }
      }
    }
  }
  // Solid interior tower floors
  fillCylinder(g, cx, tcz, 5, 5, 29, ivoryAshlarXZ, 'ashlar');
  fillCylinder(g, cx, tcz, 48, 49, 20, birchBark, 'timber');
  fillCylinder(g, cx, tcz, 78, 79, 20, birchBark, 'timber');

  // Sweeping pale-birch organic root buttresses hugging the base of central tower
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + 0.52;
    // Skip direct center-front entrance line
    if (Math.sin(a) > 0.85) continue;
    const xStart = cx + Math.cos(a) * 20;
    const zStart = tcz + Math.sin(a) * 20;
    const xEnd = cx + Math.cos(a) * 44;
    const zEnd = tcz + Math.sin(a) * 44;
    drawLine6(g, xStart, 34, zStart, (xStart + xEnd) * 0.5, 16, (zStart + zEnd) * 0.5, birchBark, 'timber', 2.4);
    drawLine6(g, (xStart + xEnd) * 0.5, 16, (zStart + zEnd) * 0.5, xEnd, 5, zEnd, birchBark, 'timber', 2.6);
  }

  // Helical living emerald vine garland spiraling cleanly up central tower (strictly 6-connected)
  for (let s = 0; s <= 150; s += 1) {
    const t = s / 150;
    const y = 12 + t * 62;
    const a = t * Math.PI * 3.0 + 0.8;
    const r = towerR(y) + 0.8;
    const vx = Math.round(cx + Math.cos(a) * r);
    const vz = Math.round(tcz + Math.sin(a) * r);
    // Keep front portal completely clear!
    if (vz > tcz + 14 && y < 49 && vx > 52 && vx < 88) continue;
    fillEllipsoid(g, vx, y, vz, 1.8, 1.5, 1.8, emeraldLeaf, 'foliage');
    if (s % 12 === 0) {
      fillBox(g, vx, y + 1, vz, vx + 1, y + 2, vz + 1, blossomLeaf, 'foliage');
    }
  }

  // Cantilevered Emerald Leafy Balconies at Y = 48 & Y = 78
  for (const [by, balR, hasLanterns] of [[48, 28, true], [78, 26, true]]) {
    fillCylinder(g, cx, tcz, by - 2, by, balR, ivoryAshlarXZ, 'ashlar', 17);
    fillCylinder(g, cx, tcz, by + 1, by + 1, balR + 0.4, elvenGold, 'brass', balR - 2.0);
    // Pierced birch railing balustrade & carved stanchions
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      if (by === 48 && Math.sin(a) > 0.78) continue;
      const px = Math.round(cx + Math.cos(a) * (balR - 0.8));
      const pz = Math.round(tcz + Math.sin(a) * (balR - 0.8));
      fillBox(g, px - 1, by, pz - 1, px + 1, by + 8, pz + 1, birchBark, 'timber');
      // Lush emerald leafy balcony cushions cascading over rim
      fillEllipsoid(g, px, by + 1, pz, 3.8, 2.2, 3.8, emeraldLeaf, 'foliage');
      fillBox(g, px, by - 3, pz, px + 1, by, pz + 1, emeraldLeaf, 'foliage');
      // Hanging emerald-gold star-lanterns anchored with 2-vox thick bracket arms (0 LOD1 prune!)
      if (hasLanterns && i % 3 === 0) {
        const lx = Math.round(cx + Math.cos(a) * (balR + 2.2));
        const lz = Math.round(tcz + Math.sin(a) * (balR + 2.2));
        drawBeam6(g, px, by + 4, pz, lx, by + 4, lz, elvenGold, 'brass', 2, 2, 2);
        drawHangingStarLantern(g, lx, by + 4, lz, 2, silverIron, elvenGold, starGlow);
      }
    }
    // Lower & upper curved handrails kept 3.2 vox thick (100% 6-connected under LOD1 downsample(2)!)
    fillCylinder(g, cx, tcz, by + 7, by + 8, balR, birchBark, 'timber', balR - 3.2);
    // Support intermediate baluster posts at the 4 diagonal quadrants (guaranteed 0 floating corners)
    for (const da of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
      const qx = Math.round(cx + Math.cos(da) * (balR - 1.2));
      const qz = Math.round(tcz + Math.sin(da) * (balR - 1.2));
      fillBox(g, qx - 1, by, qz - 1, qx + 1, by + 8, qz + 1, birchBark, 'timber');
    }
  }

  // Central Soaring Concave Gilded-Emerald Spire Roof (Y = 98..141) + Apex Star-Orb at Y = 151 (7.60m!)
  drawConcaveEmeraldSpire(g, cx, tcz, 98, 41, 25.0, 4.5, emeraldTile, elvenGold, null, 1);
  // Open brass crown housing blazing emerald-gold star-orb pinned cleanly at Y = 151!
  fillCylinder(g, cx, tcz, 137, 139, 4.2, elvenGold, 'brass');
  fillEllipsoid(g, cx, 143, tcz, 3.2, 3.6, 3.2, starGlow, 'emissive_rune');
  // Four gilded crescent/star finial arms hugging orb cleanly (strictly 6-connected)
  drawBeam6(g, cx - 5, 143, tcz, cx + 4, 143, tcz, elvenGold, 'brass', 1, 1, 1);
  drawBeam6(g, cx, 139, tcz, cx, 150, tcz, elvenGold, 'brass', 1, 1, 1);
  fillBox(g, cx - 1, 148, tcz - 1, cx + 1, 151, tcz + 1, elvenGold, 'brass');

  // 3) Asymmetric Twin Flanking Turrets joined by curved ivory sky-bridges
  const sideTurrets = [
    { tx: 30, tz: 74, r: 12, yTop: 72, spireH: 34, bridgeY: 42, dir: -1 },
    { tx: 108, tz: 52, r: 13, yTop: 84, spireH: 36, bridgeY: 46, dir: 1 },
  ];
  for (const st of sideTurrets) {
    // Graceful curving shaft with flared base
    for (let y = 5; y <= st.yTop; y += 1) {
      const r = y < 18 ? st.r + (18 - y) * 0.25 : st.r;
      fillCylinder(g, st.tx, st.tz, y, y, r, ivoryAshlarXY, 'ashlar', Math.max(0, r - 3.8));
    }
    fillCylinder(g, st.tx, st.tz, st.yTop - 1, st.yTop + 1, st.r + 3.0, ivoryAshlarXZ, 'ashlar', st.r - 2.0);
    // Leafy balcony rim wrap
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const fx = Math.round(st.tx + Math.cos(a) * (st.r + 1.8));
      const fz = Math.round(st.tz + Math.sin(a) * (st.r + 1.8));
      fillEllipsoid(g, fx, st.yTop + 1, fz, 2.8, 1.8, 2.8, emeraldLeaf, 'foliage');
    }
    // Curved pale-birch & ivory sky-bridge connecting side turret cleanly to main tower
    for (let s = 0; s <= 24; s += 1) {
      const t = s / 24;
      const bx = Math.round(st.tx + (cx - st.tx) * t);
      const bz = Math.round(st.tz + (tcz - st.tz) * t);
      const by = Math.round(st.bridgeY + Math.sin(t * Math.PI) * 5);
      fillBox(g, bx - 3, by, bz - 3, bx + 3, by + 2, bz + 3, ivoryAshlarXZ, 'ashlar');
      fillBox(g, bx - 3, by + 3, bz - 3, bx + 3, by + 6, bz - 2, birchBark, 'timber');
      fillBox(g, bx - 3, by + 3, bz + 2, bx + 3, by + 6, bz + 3, birchBark, 'timber');
    }
    // Concave gilded-emerald turret spire + pennant
    drawConcaveEmeraldSpire(g, st.tx, st.tz, st.yTop + 2, st.spireH, st.r + 2.8, 3.4, emeraldTile, elvenGold, silkAccent, st.dir);
    // Glowing lancet eyes around turret
    drawLancetWindow(g, st.tx, 52, 66, st.tz + st.r, 'z', 1, 2, ivoryAshlarXY, elvenGold, jadeGlass, starGlow);
    drawLancetWindow(g, st.tz, 24, 38, st.tx + st.dir * st.r, 'x', st.dir, 2, ivoryAshlarXY, elvenGold, jadeGlass, starGlow);
  }

  // 4) Central Glowing Emerald-Gold Lancet Windows (front upper, side, rear apse)
  drawLancetWindow(g, cx, 56, 74, tcz + 19, 'z', 1, 4, ivoryAshlarXY, elvenGold, jadeGlass, starGlow);
  drawLancetWindow(g, cx, 56, 74, tcz - 19, 'z', -1, 4, ivoryAshlarXY, elvenGold, jadeGlass, starGlow);
  drawLancetWindow(g, cx, 24, 42, tcz - 27, 'z', -1, 4, ivoryAshlarXY, elvenGold, jadeGlass, starGlow);
  drawLancetWindow(g, tcz, 56, 72, cx - 19, 'x', -1, 3, ivoryAshlarXY, elvenGold, jadeGlass, starGlow);
  drawLancetWindow(g, tcz, 56, 72, cx + 19, 'x', 1, 3, ivoryAshlarXY, elvenGold, jadeGlass, starGlow);

  // 5) Sculpted Projecting Ogival Pointed Archway Pavilion (X = 46..94, Z = 86..110; clear portal X = 56..83 = 1.40m x Y = 6..47 = 2.10m!)
  fillBox(g, 46, 5, 86, 94, 56, 110, ivoryAshlarXY, 'ashlar');
  // Slender pale-birch engaged colonnette ribs & arched side windows eliminating flat boxy sides
  for (const czRib of [90, 99, 108]) {
    fillBox(g, 45, 5, czRib - 1, 47, 56, czRib + 1, birchBark, 'timber');
    fillBox(g, 93, 5, czRib - 1, 95, 56, czRib + 1, birchBark, 'timber');
  }
  drawLancetWindow(g, 99, 20, 40, 46, 'x', -1, 3, ivoryAshlarXY, elvenGold, jadeGlass, starGlow);
  drawLancetWindow(g, 99, 20, 40, 94, 'x', 1, 3, ivoryAshlarXY, elvenGold, jadeGlass, starGlow);
  // Overhanging flared emerald-tile gable spire-hood crowning portal pavilion
  for (let dy = 0; dy <= 16; dy += 1) {
    const half = Math.max(2, Math.round(25 * Math.pow(1 - dy / 17, 1.15)));
    fillBox(g, cx - half, 55 + dy, 85, cx + half, 55 + dy, 112, emeraldTile, 'tile');
    fillBox(g, cx - half, 55 + dy, 111, cx - half + 1, 55 + dy, 112, elvenGold, 'brass');
    fillBox(g, cx + half - 1, 55 + dy, 111, cx + half, 55 + dy, 112, elvenGold, 'brass');
  }
  fillBox(g, cx - 1, 71, 109, cx + 1, 76, 111, elvenGold, 'brass');
  fillBox(g, cx - 1, 74, 109, cx + 1, 77, 111, starGlow, 'emissive_rune');

  // Carve HONEST unobstructed portal straight through front pavilion into central tower rotunda!
  g.clearBox(56, 6, 66, 83, 47, 126);
  // Pointed ogival vault curve rising ABOVE Y = 47 clear line!
  for (let dy = 0; dy <= 8; dy += 1) {
    const span = Math.max(1, Math.round(13.5 * Math.pow(1 - dy / 9, 0.8)));
    g.clearBox(cx - span, 48 + dy, 80, cx + span, 48 + dy, 116);
  }
  // Sculpted brass pointed arch ribs placed strictly OUTSIDE X = 56..83 for Y <= 47!
  for (let y = 6; y <= 55; y += 1) {
    const span = y <= 47 ? 15 : Math.max(1, Math.round(14 * Math.pow(1 - (y - 47) / 9.5, 0.8)));
    fillBox(g, cx - span - 2, y, 109, cx - span, y, 112, elvenGold, 'brass');
    fillBox(g, cx + span, y, 109, cx + span + 2, y, 112, elvenGold, 'brass');
  }
  // Final safety carve guaranteeing 0 blocked cells inside X = 56..83, Y = 6..47
  g.clearBox(56, 6, 84, 83, 47, 118);
  // Solid ground floor threshold running smoothly through portal
  fillBox(g, 52, 0, 56, 88, 5, 118, ivoryAshlarXZ, 'ashlar');
  // Twin glowing carved star-lantern pillars flanking portal cheeks
  for (const px of [47, 93]) {
    fillBox(g, px - 1, 6, 112, px + 1, 24, 114, birchBark, 'timber');
    fillBox(g, px - 2, 24, 111, px + 2, 25, 115, elvenGold, 'brass');
    fillBox(g, px - 1, 26, 112, px + 1, 31, 114, starGlow, 'emissive_rune');
    fillBox(g, px - 2, 32, 111, px + 2, 33, 115, elvenGold, 'brass');
    fillBox(g, px, 34, 113, px + 1, 35, 114, emeraldLeaf, 'foliage');
  }
  // Leafy garland draped across portal gable strictly ABOVE Y = 49
  for (let dx = -20; dx <= 20; dx += 2) {
    const gy = 55 + Math.round(Math.cos(dx * 0.12) * 3);
    fillEllipsoid(g, cx + dx, gy, 112, 2.0, 1.5, 1.5, emeraldLeaf, 'foliage');
  }

  // 6) Hanging Concord Emerald Banners seated on wide flanking cheeks strictly outside arch!
  drawHangingBanner(g, 49, 48, 110, 'z', 1, 3, 24, concordFabric, elvenGold, elvenGold, 'fabric');
  drawHangingBanner(g, 91, 48, 110, 'z', 1, 3, 24, concordFabric, elvenGold, elvenGold, 'fabric');
  drawHangingBanner(g, cx, 46, 33, 'z', -1, 4, 24, concordFabric, elvenGold, elvenGold, 'fabric');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_mossy_terrace`,
      minX: -3.2,
      maxX: 3.2,
      minZ: -3.1,
      maxZ: 3.1,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_ogival_portal_passage`,
      minX: -0.7,
      maxX: 0.7,
      minZ: 0.8,
      maxZ: 2.9,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_emerald_balcony_lower`,
      minX: -1.35,
      maxX: 1.35,
      minZ: -1.6,
      maxZ: 0.9,
      topY: 2.45,
      bottomY: 2.35,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_star_balcony_upper`,
      minX: -1.25,
      maxX: 1.25,
      minZ: -1.5,
      maxZ: 0.8,
      topY: 3.95,
      bottomY: 3.85,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishCastleHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.09,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '银林星尖精灵要塞',
  nameEn: 'Silverwoods Starspire Elven Citadel',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
