/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4b_dc_twin_arch_rivergate.js
 * Phase 4 Part A Mastercraft Architecture Module:
 * `c9_cap_dc_twin_arch_rivergate` (Twin-Arch Grand Rivergate / 双拱大运河水门)
 *
 * Monumental twin-arch canal watergate straddling a recessed dual-channel masonry waterway
 * (`minY = -1.09375m`, `groundOffsetY = 0`) with central pointed cutwater pier, raised iron
 * sluice portcullises, twin copper-spired watchtowers, four-sided stepped buttresses and
 * bankside loading arcades, cantilevered cargo cranes, customs pediments, `waterLayout` v2
 * canal pools, and a walkable 2-story interior connecting BOTH 1F bankside guardrooms to
 * the full-span 2F cross-river winch & dispatch hall via twin solid switchback stone
 * staircases (`rise = 2, run = 4, width = 14`, walkable in both LOD0 and LOD1).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_cap_dc_twin_arch_rivergate';
export const id = entryId;

const VS = 0.0625; // 1/16 m unified standard (2x2 tiled subgrids at 0.0625m)
const LAYOUT_UNIT_M = VS * 1.25; // layout coordinate unit scaled 1.25x into 0.0625m subgrids
const SCALE = LAYOUT_UNIT_M / VS; // 1.25
const GRADE = 14;
const MIN_Y = -(GRADE * LAYOUT_UNIT_M); // -1.09375 m

const W = 240;
const H = 220;
const D = 160;

const A = 20;
const B = 220;
const C = 28;
const D_WALL = 132;
const MID_X = 120;
const MID_Z = 80;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 74; // +4.6875 m (60 voxels = 30 steps of rise=2)
const PLATE = 128;

// Canal geometry (zero baked water voxels; clean recessed masonry waterway)
const CANAL_MIN_X = 64;
const CANAL_MAX_X = 176;
const PIER_HALF_W = 8; // Central cutwater pier: gx = 112..128
const WEST_ARCH_CX = 88;
const EAST_ARCH_CX = 152;
const ARCH_CLEAR_R = 23;
const CANAL_BED_Y = 3;
const QUAY_RIM_Y = 18;
const WATER_LEVEL_Y = 11;

// Semantic material mapping: docs/architecture_research/semantic_material_table.json
// stone_ashlar_canal -> foundation/stone/stoneAlt/trim/darkStone/joint,
// stone_moss_waterline -> mossStone, timber_oak_sluice -> woodOak/woodDark,
// metal_forged_iron -> iron, metal_patinated_copper -> copper, metal_gilded_crest -> gold,
// roof_slate_capital -> slate
const PALETTE = Object.freeze({
  foundation: 0x5c5b58,
  stone: 0xb9b09f,
  stoneAlt: 0xa79e8d,
  trim: 0xd6cdb9,
  darkStone: 0x726d65,
  mossStone: 0x626b5c,
  joint: 0x867f73,
  woodOak: 0x7c5432,
  woodDark: 0x4f3520,
  iron: 0x2e3136,
  copper: 0x4b8779,
  gold: 0xc99c3c,
  slate: 0x4b5563,
  lamp: 0xffd17a,
});

function createPaintLookup(isLod0) {
  if (!isLod0) return null;
  return new Map([
    [PALETTE.foundation, paint('ashlar', PALETTE.foundation)], // stone_ashlar_foundation
    [PALETTE.stone, paint('ashlar', PALETTE.stone)], // stone_ashlar_canal
    [PALETTE.stoneAlt, paint('ashlar', PALETTE.stoneAlt)], // stone_ashlar_alt
    [PALETTE.trim, paint('plaster', PALETTE.trim)], // stone_trim_dressed
    [PALETTE.darkStone, paint('ashlar', PALETTE.darkStone)], // stone_ashlar_dark
    [PALETTE.mossStone, paint('ashlar', PALETTE.mossStone)], // stone_moss_waterline
    [PALETTE.joint, paint('ashlar', PALETTE.joint)], // stone_mortar_joint
    [PALETTE.woodOak, paint('timber', PALETTE.woodOak)], // timber_oak_sluice
    [PALETTE.woodDark, paint('endgrain', PALETTE.woodDark)], // timber_dark_beam
    [PALETTE.iron, paint('metal', PALETTE.iron)], // metal_forged_iron
    [PALETTE.copper, paint('metal', PALETTE.copper)], // metal_patinated_copper
    [PALETTE.gold, paint('metal', PALETTE.gold)], // metal_gilded_crest
    [PALETTE.slate, paint('tile', PALETTE.slate)], // roof_slate_capital
  ]);
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
});

const waterBasin = Object.freeze({
  bedY: +((CANAL_BED_Y - GRADE) * LAYOUT_UNIT_M).toFixed(4),
  rimY: +((QUAY_RIM_Y - GRADE) * LAYOUT_UNIT_M).toFixed(4),
  reservedWaterLevelY: +((WATER_LEVEL_Y - GRADE) * LAYOUT_UNIT_M).toFixed(4),
  minZ: +((8 - MID_Z) * LAYOUT_UNIT_M).toFixed(4),
  maxZ: +((152 - MID_Z) * LAYOUT_UNIT_M).toFixed(4),
  westChannel: Object.freeze({
    centerX: +((WEST_ARCH_CX - MID_X) * LAYOUT_UNIT_M).toFixed(4),
    minX: +((CANAL_MIN_X - MID_X) * LAYOUT_UNIT_M).toFixed(4),
    maxX: +((MID_X - PIER_HALF_W - MID_X) * LAYOUT_UNIT_M).toFixed(4),
    archSpringY: +((42 - GRADE) * LAYOUT_UNIT_M).toFixed(4),
    archCrownY: +((65 - GRADE) * LAYOUT_UNIT_M).toFixed(4),
  }),
  eastChannel: Object.freeze({
    centerX: +((EAST_ARCH_CX - MID_X) * LAYOUT_UNIT_M).toFixed(4),
    minX: +((MID_X + PIER_HALF_W - MID_X) * LAYOUT_UNIT_M).toFixed(4),
    maxX: +((CANAL_MAX_X - MID_X) * LAYOUT_UNIT_M).toFixed(4),
    archSpringY: +((42 - GRADE) * LAYOUT_UNIT_M).toFixed(4),
    archCrownY: +((65 - GRADE) * LAYOUT_UNIT_M).toFixed(4),
  }),
  cutwaterPier: Object.freeze({
    centerX: 0,
    halfWidthMeters: +(PIER_HALF_W * LAYOUT_UNIT_M).toFixed(4),
    upstreamTipZ: +((14 - MID_Z) * LAYOUT_UNIT_M).toFixed(4),
    downstreamTipZ: +((146 - MID_Z) * LAYOUT_UNIT_M).toFixed(4),
  }),
  hasBakedWaterVoxels: false,
});



export const spec = Object.freeze({
  id: entryId,
  shortName: 'twin_arch_rivergate',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin,
});

export const fluidContainer = Object.freeze([
  Object.freeze({
    id: 'west_canal_arch_channel',
    kind: 'dry_masonry_canal_channel',
    hasBakedWaterVoxels: false,
    bedYMeters: waterBasin.bedY,
    rimYMeters: waterBasin.rimY,
    reservedWaterLevelY: waterBasin.reservedWaterLevelY,
    centerX: waterBasin.westChannel.centerX,
    minX: waterBasin.westChannel.minX,
    maxX: waterBasin.westChannel.maxX,
    minZ: waterBasin.minZ,
    maxZ: waterBasin.maxZ,
  }),
  Object.freeze({
    id: 'east_canal_arch_channel',
    kind: 'dry_masonry_canal_channel',
    hasBakedWaterVoxels: false,
    bedYMeters: waterBasin.bedY,
    rimYMeters: waterBasin.rimY,
    reservedWaterLevelY: waterBasin.reservedWaterLevelY,
    centerX: waterBasin.eastChannel.centerX,
    minX: waterBasin.eastChannel.minX,
    maxX: waterBasin.eastChannel.maxX,
    minZ: waterBasin.minZ,
    maxZ: waterBasin.maxZ,
  }),
]);

export const fluidSource = Object.freeze([
  Object.freeze({
    id: 'north_canal_inflow_west',
    kind: 'canal_sluice_inflow',
    targetContainerId: 'west_canal_arch_channel',
    positionMeters: Object.freeze([waterBasin.westChannel.centerX, waterBasin.reservedWaterLevelY, waterBasin.minZ]),
    flowDirection: Object.freeze([0, 0, 1]),
  }),
  Object.freeze({
    id: 'north_canal_inflow_east',
    kind: 'canal_sluice_inflow',
    targetContainerId: 'east_canal_arch_channel',
    positionMeters: Object.freeze([waterBasin.eastChannel.centerX, waterBasin.reservedWaterLevelY, waterBasin.minZ]),
    flowDirection: Object.freeze([0, 0, 1]),
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  fluidContainer,
  fluidSource,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * LAYOUT_UNIT_M).toFixed(4),
    +((PLATE - FLOOR2_Y) * LAYOUT_UNIT_M).toFixed(4),
  ]),
  door: Object.freeze({
    x: +((38 - MID_X) * LAYOUT_UNIT_M).toFixed(4),
    y: 0,
    z: +((D_WALL - MID_Z) * LAYOUT_UNIT_M).toFixed(4),
    widthMeters: +(16 * LAYOUT_UNIT_M).toFixed(4),
    heightMeters: +(32 * LAYOUT_UNIT_M).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_bank_inspection_quay',
      name: '西岸验货码头与值守室',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * LAYOUT_UNIT_M).toFixed(3),
        maxX: +((CANAL_MIN_X - 4 - MID_X) * LAYOUT_UNIT_M).toFixed(3),
        minZ: +((C + 5 - MID_Z) * LAYOUT_UNIT_M).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * LAYOUT_UNIT_M).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'east_bank_sluice_guardroom',
      name: '东岸水门值守与计税室',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((CANAL_MAX_X + 4 - MID_X) * LAYOUT_UNIT_M).toFixed(3),
        maxX: +((B - 5 - MID_X) * LAYOUT_UNIT_M).toFixed(3),
        minZ: +((C + 5 - MID_Z) * LAYOUT_UNIT_M).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * LAYOUT_UNIT_M).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'upper_winch_dispatch_hall',
      name: '二层跨河水闸绞盘与漕运调度大厅',
      story: 2,
      floorY: +((FLOOR2_Y - FLOOR1_Y) * LAYOUT_UNIT_M).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * LAYOUT_UNIT_M).toFixed(3),
        maxX: +((B - 5 - MID_X) * LAYOUT_UNIT_M).toFixed(3),
        minZ: +((C + 5 - MID_Z) * LAYOUT_UNIT_M).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * LAYOUT_UNIT_M).toFixed(3),
      }),
    }),
  ]),
});

function shiftHandleY(h, dy) {
  if (!dy) return h;
  for (const buf of h.object3D.buffers ?? []) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) pos[i] += dy;
  }
  h.bounds.min.y = +(h.bounds.min.y + dy).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y + dy).toFixed(5);
  h.object3D.bounds = h.bounds;
  return h;
}

function measureTileBounds(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { empty: maxX < minX, minX, maxX, minY, maxY, minZ, maxZ };
}

function makeTiledScaledGrid(isLod0) {
  const SW = Math.round(W * SCALE); // 300
  const SH = Math.round(H * SCALE); // 275
  const SD = Math.round(D * SCALE); // 200
  const SX = 150;
  const SY = 138;
  const tiles = [
    { ox: 0, oy: 0, w: SX, h: SY, g: grid(SX, SY, SD, VS) },
    { ox: SX, oy: 0, w: SW - SX, h: SY, g: grid(SW - SX, SY, SD, VS) },
    { ox: 0, oy: SY, w: SX, h: SH - SY, g: grid(SX, SH - SY, SD, VS) },
    { ox: SX, oy: SY, w: SW - SX, h: SH - SY, g: grid(SW - SX, SH - SY, SD, VS) },
  ];
  const paintMap = createPaintLookup(isLod0);
  const resolveShader = (col) => {
    if (typeof col === 'function') return col;
    if (paintMap && paintMap.has(col)) return paintMap.get(col);
    return col;
  };
  const mapSpan = (a, b, lim) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const s0 = Math.max(0, Math.floor(lo * SCALE));
    const s1 = Math.min(lim - 1, Math.floor((hi + 1) * SCALE) - 1);
    return [s0, s1];
  };
  const fillScaledBox = (sx0, sy0, sz0, sx1, sy1, sz1, col, mat) => {
    if (sx0 > sx1 || sy0 > sy1 || sz0 > sz1) return;
    const shader = resolveShader(col);
    const isFn = typeof shader === 'function';
    for (let ti = 0; ti < tiles.length; ti++) {
      const t = tiles[ti];
      const x0 = Math.max(sx0, t.ox);
      const x1 = Math.min(sx1, t.ox + t.w - 1);
      if (x0 > x1) continue;
      const y0 = Math.max(sy0, t.oy);
      const y1 = Math.min(sy1, t.oy + t.h - 1);
      if (y0 > y1) continue;
      const tg = t.g;
      for (let sy = y0; sy <= y1; sy++) {
        const ly = sy - t.oy;
        for (let sz = sz0; sz <= sz1; sz++) {
          for (let sx = x0; sx <= x1; sx++) {
            const c = isFn ? shader(sx, sy, sz) : shader;
            if (mat) tg.set(sx - t.ox, ly, sz, c, mat);
            else tg.set(sx - t.ox, ly, sz, c);
          }
        }
      }
    }
  };
  const clearScaledBox = (sx0, sy0, sz0, sx1, sy1, sz1) => {
    if (sx0 > sx1 || sy0 > sy1 || sz0 > sz1) return;
    for (let ti = 0; ti < tiles.length; ti++) {
      const t = tiles[ti];
      const x0 = Math.max(sx0, t.ox);
      const x1 = Math.min(sx1, t.ox + t.w - 1);
      if (x0 > x1) continue;
      const y0 = Math.max(sy0, t.oy);
      const y1 = Math.min(sy1, t.oy + t.h - 1);
      if (y0 > y1) continue;
      t.g.clearBox(x0 - t.ox, y0 - t.oy, sz0, x1 - t.ox, y1 - t.oy, sz1);
    }
  };
  return {
    dimX: W,
    dimY: H,
    dimZ: D,
    voxelSizeMeters: VS,
    tiles,
    box(x0, y0, z0, x1, y1, z1, col, mat) {
      const [sx0, sx1] = mapSpan(x0, x1, SW);
      const [sy0, sy1] = mapSpan(y0, y1, SH);
      const [sz0, sz1] = mapSpan(z0, z1, SD);
      fillScaledBox(sx0, sy0, sz0, sx1, sy1, sz1, col, mat);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const [sx0, sx1] = mapSpan(x0, x1, SW);
      const [sy0, sy1] = mapSpan(y0, y1, SH);
      const [sz0, sz1] = mapSpan(z0, z1, SD);
      clearScaledBox(sx0, sy0, sz0, sx1, sy1, sz1);
    },
    set(x, y, z, col, mat) {
      const [sx0, sx1] = mapSpan(x, x, SW);
      const [sy0, sy1] = mapSpan(y, y, SH);
      const [sz0, sz1] = mapSpan(z, z, SD);
      fillScaledBox(sx0, sy0, sz0, sx1, sy1, sz1, col, mat);
    },
    clear(x, y, z) {
      const [sx0, sx1] = mapSpan(x, x, SW);
      const [sy0, sy1] = mapSpan(y, y, SH);
      const [sz0, sz1] = mapSpan(z, z, SD);
      clearScaledBox(sx0, sy0, sz0, sx1, sy1, sz1);
    },
    measureGlobalBounds() {
      let minX = SW;
      let maxX = -1;
      let minY = SH;
      let maxY = -1;
      let minZ = SD;
      let maxZ = -1;
      const tileBounds = [];
      for (const t of tiles) {
        const tb = measureTileBounds(t.g);
        tileBounds.push(tb);
        if (!tb.empty) {
          if (t.ox + tb.minX < minX) minX = t.ox + tb.minX;
          if (t.ox + tb.maxX > maxX) maxX = t.ox + tb.maxX;
          if (t.oy + tb.minY < minY) minY = t.oy + tb.minY;
          if (t.oy + tb.maxY > maxY) maxY = t.oy + tb.maxY;
          if (tb.minZ < minZ) minZ = tb.minZ;
          if (tb.maxZ > maxZ) maxZ = tb.maxZ;
        }
      }
      return {
        tileBounds,
        minX,
        maxX,
        minY,
        maxY,
        minZ,
        maxZ,
        cx: maxX >= minX ? (minX + maxX + 1) * 0.5 : SW * 0.5,
        cz: maxZ >= minZ ? (minZ + maxZ + 1) * 0.5 : SD * 0.5,
      };
    },
  };
}

function measureOccupiedCenter(g) {
  const gb = g.measureGlobalBounds();
  return { cx: gb.cx / SCALE, cz: gb.cz / SCALE };
}

function buildRecessedArchedWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, straightH, archR, paneRecords, tint } = opts;
  const isSide = face === 'left' || face === 'right';
  const outDir = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const totalH = straightH + archR;

  for (let dy = 0; dy <= totalH; dy++) {
    const gy = y0 + dy;
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    if (isSide) {
      g.clearBox(plane - outDir * 5, gy, centerU - span, plane + outDir, gy, centerU + span);
    } else {
      g.clearBox(centerU - span, gy, plane - outDir * 5, centerU + span, gy, plane + outDir);
    }
  }

  stamp(centerU - halfW - 2, y0 - 1, -2, centerU + halfW + 2, y0 - 1, 2, PALETTE.trim);
  stamp(centerU - halfW - 1, y0 - 2, 0, centerU - halfW + 1, y0 - 2, 2, PALETTE.darkStone);
  stamp(centerU + halfW - 1, y0 - 2, 0, centerU + halfW + 1, y0 - 2, 2, PALETTE.darkStone);

  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y0 + straightH, 1, PALETTE.trim);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y0 + straightH, 1, PALETTE.trim);

  archRing(stamp, {
    center: centerU,
    spring: y0 + straightH,
    radius: Math.max(5, archR),
    thickness: 2,
    depth: 2,
    stone: PALETTE.trim,
    joint: PALETTE.joint,
    key: PALETTE.gold,
  });

  const midY = y0 + Math.floor(straightH * 0.55);
  stamp(centerU, y0, -1, centerU, y0 + straightH + archR - 2, -1, PALETTE.woodDark);
  stamp(centerU - halfW + 1, midY, -1, centerU + halfW - 1, midY, -1, PALETTE.woodDark);

  if (paneRecords) {
    const paneY = y0 + (straightH + archR * 0.5) * 0.5;
    const paneP = plane - outDir * 1.5;
    paneRecords.push({
      x: isSide ? paneP : centerU,
      y: paneY,
      z: isSide ? centerU : paneP,
      w: +((halfW * 2 - 1) * LAYOUT_UNIT_M).toFixed(4),
      h: +((straightH + archR * 0.6) * LAYOUT_UNIT_M).toFixed(4),
      yaw: isSide ? Math.PI / 2 : 0,
      tint: tint || 0xa9cfe0,
    });
  }
}

function buildSluicePortcullis(g, cx, zPlane) {
  const yBot = 40;
  const yTop = 64;
  for (const hy of [40, 48, 56, 62]) {
    g.box(cx - 21, hy, zPlane, cx + 21, hy, zPlane + 1, PALETTE.iron, 'metal');
  }
  for (let dx = -18; dx <= 18; dx += 6) {
    g.box(cx + dx, yBot - 3, zPlane, cx + dx, yTop, zPlane, PALETTE.iron, 'metal');
    g.box(cx + dx, yBot, zPlane + 1, cx + dx, yTop, zPlane + 1, PALETTE.iron, 'metal');
  }
  for (const sx of [-12, 12]) {
    g.box(cx + sx, yTop, zPlane, cx + sx, FLOOR2_Y + 2, zPlane, PALETTE.iron, 'metal');
  }
}

function buildCargoCrane(g, xWall, outDir, zCenter, yBase) {
  const reach = 12;
  for (let i = 0; i <= reach; i++) {
    const gx = xWall + outDir * i;
    g.box(gx, yBase, zCenter - 1, gx, yBase + 2, zCenter + 1, PALETTE.woodOak);
  }
  for (let i = 0; i <= 9; i++) {
    const gx = xWall + outDir * i;
    const gy = yBase - 10 + i;
    g.box(gx, gy, zCenter - 1, gx, gy + 1, zCenter + 1, PALETTE.woodDark);
  }
  g.box(
    Math.min(xWall, xWall + outDir * 2),
    yBase - 13,
    zCenter - 2,
    Math.max(xWall, xWall + outDir * 2),
    yBase - 9,
    zCenter + 2,
    PALETTE.trim,
  );
  const tipX = xWall + outDir * (reach - 1);
  g.box(tipX - 1, yBase - 2, zCenter - 1, tipX + 1, yBase, zCenter + 1, PALETTE.iron, 'metal');
  g.box(tipX, yBase - 26, zCenter, tipX + outDir, yBase - 2, zCenter + 1, PALETTE.iron, 'metal');
  g.box(tipX - 1, yBase - 28, zCenter - 1, tipX + 1, yBase - 26, zCenter + 1, PALETTE.gold, 'metal');
}

function buildCornerTower(g, x0, x1, z0, z1, paneRecords, bannerRecords, sideTag) {
  const cx = Math.floor((x0 + x1) * 0.5);
  const cz = Math.floor((z0 + z1) * 0.5);
  const towerTopY = 164;

  // Solid grounded tower plinth down to gy = 0 (kept at FLOOR1_Y = 14 so 1F interior stays open)
  g.box(x0 - 2, 0, z0 - 2, x1 + 2, FLOOR1_Y, z1 + 2, PALETTE.foundation);

  // Tower shaft walls aligned flush with A / B on outer side
  for (let gy = FLOOR1_Y + 1; gy <= towerTopY; gy++) {
    const isBand = gy === FLOOR2_Y - 1 || gy === FLOOR2_Y || gy === PLATE - 1 || gy === PLATE || gy === towerTopY - 2;
    const col = isBand ? PALETTE.trim : (gy % 16 === 0 ? PALETTE.stoneAlt : PALETTE.stone);
    g.box(x0, gy, z0, x1, gy, z0 + 3, col);
    g.box(x0, gy, z1 - 3, x1, gy, z1, col);
    g.box(x0, gy, z0, x0 + 3, gy, z1, col);
    g.box(x1 - 3, gy, z0, x1, gy, z1, col);
    if (isBand) {
      g.box(x0 - 1, gy, z0 - 1, x1 + 1, gy, z0, PALETTE.trim);
      g.box(x0 - 1, gy, z1, x1 + 1, gy, z1 + 1, PALETTE.trim);
      g.box(x0 - 1, gy, z0 - 1, x0, gy, z1 + 1, PALETTE.trim);
      g.box(x1, gy, z0 - 1, x1 + 1, gy, z1 + 1, PALETTE.trim);
    }
  }

  // Corner quoins (flush-wrapped into tower masonry so every quoin is 6-connected)
  for (let gy = FLOOR1_Y + 10; gy <= towerTopY - 4; gy += 8) {
    const qCol = gy % 16 === 0 ? PALETTE.trim : PALETTE.darkStone;
    g.box(x0 - 1, gy, z0, x0 + 1, gy + 3, z0 + 1, qCol);
    g.box(x1 - 1, gy, z0, x1 + 1, gy + 3, z0 + 1, qCol);
    g.box(x0 - 1, gy, z1 - 1, x0 + 1, gy + 3, z1, qCol);
    g.box(x1 - 1, gy, z1 - 1, x1 + 1, gy + 3, z1, qCol);
  }

  // Corbelled machicolation parapet at tower top
  for (let gx = x0 - 2; gx <= x1 + 2; gx += 4) {
    g.box(gx, towerTopY - 4, z0 - 2, gx + 1, towerTopY, z0 - 1, PALETTE.trim);
    g.box(gx, towerTopY - 4, z1 + 1, gx + 1, towerTopY, z1 + 2, PALETTE.trim);
  }
  for (let gz = z0 - 2; gz <= z1 + 2; gz += 4) {
    g.box(x0 - 2, towerTopY - 4, gz, x0 - 1, towerTopY, gz + 1, PALETTE.trim);
    g.box(x1 + 1, towerTopY - 4, gz, x1 + 2, towerTopY, gz + 1, PALETTE.trim);
  }
  g.box(x0 - 2, towerTopY + 1, z0 - 2, x1 + 2, towerTopY + 3, z1 + 2, PALETTE.trim);
  g.clearBox(x0 + 4, PLATE + 2, z0 + 4, x1 - 4, towerTopY - 1, z1 - 4);
  g.box(x0 + 3, PLATE, z0 + 3, x1 - 3, PLATE + 2, z1 - 3, PALETTE.woodOak);

  // Steep verdigris copper pyramidal spire roof
  const roofBaseY = towerTopY + 4;
  const roofH = 40;
  const halfSpanX = Math.floor((x1 - x0) * 0.5) + 2;
  const halfSpanZ = Math.floor((z1 - z0) * 0.5) + 2;
  for (let dy = 0; dy <= roofH; dy++) {
    const t = dy / roofH;
    const rx = Math.max(1, Math.round(halfSpanX * (1 - t * 0.92)));
    const rz = Math.max(1, Math.round(halfSpanZ * (1 - t * 0.92)));
    const gy = roofBaseY + dy;
    const col = dy % 8 === 0 ? PALETTE.gold : PALETTE.copper;
    g.box(cx - rx, gy, cz - rz, cx + rx, gy, cz + rz, col, 'metal');
    if (rx > 3 && rz > 3) {
      g.clearBox(cx - rx + 2, gy, cz - rz + 2, cx + rx - 2, gy, cz + rz - 2);
    }
  }
  // Gilded bronze finial & navigation vane
  g.box(cx - 1, roofBaseY + roofH, cz - 1, cx + 1, roofBaseY + roofH + 10, cz + 1, PALETTE.gold, 'metal');
  g.box(cx - 3, roofBaseY + roofH + 5, cz, cx + 3, roofBaseY + roofH + 6, cz, PALETTE.gold, 'metal');
  g.box(cx, roofBaseY + roofH + 5, cz - 3, cx, roofBaseY + roofH + 6, cz + 3, PALETTE.gold, 'metal');

  // Tower upper lookout windows on front, rear, and outer side
  buildRecessedArchedWindow(g, {
    face: 'front',
    plane: z1,
    centerU: cx,
    y0: 136,
    halfW: 5,
    straightH: 10,
    archR: 5,
    paneRecords,
    tint: 0xb6d8ea,
  });
  buildRecessedArchedWindow(g, {
    face: 'rear',
    plane: z0,
    centerU: cx,
    y0: 136,
    halfW: 5,
    straightH: 10,
    archR: 5,
    paneRecords,
    tint: 0xb6d8ea,
  });
  buildRecessedArchedWindow(g, {
    face: sideTag === 'west' ? 'left' : 'right',
    plane: sideTag === 'west' ? x0 : x1,
    centerU: cz,
    y0: 136,
    halfW: 5,
    straightH: 10,
    archR: 5,
    paneRecords,
    tint: 0xb6d8ea,
  });

  // 2nd-story tower windows on front & rear
  buildRecessedArchedWindow(g, {
    face: 'front',
    plane: z1,
    centerU: cx,
    y0: 84,
    halfW: 5,
    straightH: 16,
    archR: 5,
    paneRecords,
    tint: 0xa9cfe0,
  });
  buildRecessedArchedWindow(g, {
    face: 'rear',
    plane: z0,
    centerU: cx,
    y0: 84,
    halfW: 5,
    straightH: 16,
    archR: 5,
    paneRecords,
    tint: 0xa9cfe0,
  });

  // Warm navigation beacon lantern brackets & canal guild banners
  for (const [zFace, dir] of [[z1, 1], [z0, -1]]) {
    const lz = zFace + dir * 3;
    g.box(cx - 1, 70, zFace, cx + 1, 71, lz, PALETTE.iron, 'metal');
    g.box(cx - 1, 66, lz - 1, cx + 1, 69, lz + 1, PALETTE.lamp, 'emissive_lamp');
    g.box(cx - 2, 70, lz - 1, cx + 2, 71, lz + 1, PALETTE.gold, 'metal');
    g.box(cx - 1, 65, lz - 1, cx + 1, 65, lz + 1, PALETTE.iron, 'metal');

    const bz = zFace + dir * 5;
    g.box(cx, 124, zFace, cx, 125, bz, PALETTE.iron, 'metal');
    g.box(cx, 125, bz + dir, cx, 125, bz + dir, PALETTE.gold, 'metal');
    bannerRecords.push({
      x: cx,
      y: 112,
      z: bz,
      w: +(11 * LAYOUT_UNIT_M).toFixed(4),
      h: +(26 * LAYOUT_UNIT_M).toFixed(4),
      tint: sideTag === 'west' ? 0x1e4d7b : 0x8f2828,
    });
  }
}

/**
 * Carves a walkable 30-step switchback (U-turn) stone staircase (`rise=2, run=4, width=14`)
 * inside a bankside guardroom, connecting 1F (`y=14`) to 2F (`y=74`) cleanly in BOTH LOD0 and LOD1.
 */
function buildSwitchbackStaircase(g, opts) {
  const { f1x0, f1x1, f2x0, f2x1, wellX0, wellX1, isLod1 } = opts;
  const startZ = 108; // Flight 1 bottom at z = 108, ascending North to z = 49 (15 steps * 4 = 60v)
  const midZ0 = 34;
  const midZ1 = 48; // Mid-landing z = 34..48 (15v deep) at y = 44
  const midY = FLOOR1_Y + 30; // 44

  // 1. Carve full 2F stairwell opening (`z = 34..108`) BEFORE building treads
  g.clearBox(wellX0, FLOOR2_Y - 2, midZ0, wellX1, PLATE - 3, startZ);

  // 2. Flight 1 (15 steps, rise=2, run=4, ascending North from z=108 to z=49, y=16..44)
  for (let s = 0; s < 15; s++) {
    const tz1 = startZ - s * 4;
    const tz0 = tz1 - 3;
    const sy = FLOOR1_Y + 2 + s * 2;
    g.box(f1x0, FLOOR1_Y + 1, tz0, f1x1, sy - 1, tz1, PALETTE.stoneAlt);
    g.box(f1x0, sy, tz0, f1x1, sy, tz1, PALETTE.trim);
    g.clearBox(f1x0, sy + 1, tz0, f1x1, PLATE - 3, tz1);
  }

  // 3. Mid-Landing slab (`y = 42..44`, supported by corner stone piers down to FLOOR1_Y so rear door underneath stays open)
  g.box(wellX0, midY - 2, midZ0, wellX1, midY, midZ1, PALETTE.trim);
  g.box(wellX0, FLOOR1_Y + 1, midZ0, wellX0 + 1, midY - 3, midZ0 + 1, PALETTE.darkStone);
  g.box(wellX1 - 1, FLOOR1_Y + 1, midZ0, wellX1, midY - 3, midZ0 + 1, PALETTE.darkStone);
  g.clearBox(wellX0, midY + 1, midZ0, wellX1, PLATE - 3, midZ1);

  // 4. Flight 2 (15 steps, rise=2, run=4, ascending South from z=49 to z=108, y=46..74, flush with 2F at z=109)
  for (let s = 0; s < 15; s++) {
    const tz0 = 49 + s * 4;
    const tz1 = tz0 + 3;
    const sy = midY + 2 + s * 2; // 46..74
    g.box(f2x0, sy - 2, tz0, f2x1, sy - 1, tz1, PALETTE.stoneAlt);
    g.box(f2x0, sy, tz0, f2x1, sy, tz1, PALETTE.trim);
    g.clearBox(f2x0, sy + 1, tz0, f2x1, PLATE - 3, tz1);
  }

  // 5. Clear 1F south approach (`z = 109..126`) and 2F south exit landing (`z = 109..126`)
  g.clearBox(wellX0, FLOOR1_Y + 1, startZ + 1, wellX1, FLOOR2_Y - 2, D_WALL - 6);
  g.clearBox(wellX0, FLOOR2_Y + 1, startZ + 1, wellX1, PLATE - 3, D_WALL - 6);

  // 6. 2F Stairwell Guardrails strictly OUTSIDE the stairwell cutout (leaving Flight 2 exit `f2x0..f2x1` at `z = 109` open!)
  const railH = FLOOR2_Y + 10;
  const postStep = isLod1 ? 14 : 8;
  // North edge guardrail (`z = midZ0 - 1`)
  g.box(wellX0 - 1, FLOOR2_Y + 1, midZ0 - 1, wellX1 + 1, FLOOR2_Y + 2, midZ0 - 1, PALETTE.woodDark);
  g.box(wellX0 - 1, railH - 1, midZ0 - 1, wellX1 + 1, railH, midZ0 - 1, PALETTE.woodDark);
  for (let px = wellX0 - 1; px <= wellX1 + 1; px += postStep) {
    g.box(px, FLOOR2_Y + 1, midZ0 - 1, px + 1, railH, midZ0 - 1, PALETTE.woodOak);
  }
  // West & East outer guardrails (`x = wellX0 - 1` and `x = wellX1 + 1`)
  for (const rx of [wellX0 - 1, wellX1 + 1]) {
    g.box(rx, FLOOR2_Y + 1, midZ0 - 1, rx, FLOOR2_Y + 2, startZ + 1, PALETTE.woodDark);
    g.box(rx, railH - 1, midZ0 - 1, rx, railH, startZ + 1, PALETTE.woodDark);
    for (let pz = midZ0 - 1; pz <= startZ + 1; pz += postStep) {
      g.box(rx, FLOOR2_Y + 1, pz, rx, railH, pz + 1, PALETTE.woodOak);
    }
  }
  // South guardrail over Flight 1 ONLY (`f1x0..f1x1` at `z = startZ + 1`)
  g.box(f1x0, FLOOR2_Y + 1, startZ + 1, f1x1, FLOOR2_Y + 2, startZ + 1, PALETTE.woodDark);
  g.box(f1x0, railH - 1, startZ + 1, f1x1, railH, startZ + 1, PALETTE.woodDark);
  g.box(f1x0, FLOOR2_Y + 1, startZ + 1, f1x0 + 1, railH, startZ + 1, PALETTE.woodOak);
  g.box(f1x1 - 1, FLOOR2_Y + 1, startZ + 1, f1x1, railH, startZ + 1, PALETTE.woodOak);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "west_canal_arch_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 720,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_canal_arch_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.625,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.48,
      }),
    ]),
  }),
  Object.freeze({
    id: "east_canal_arch_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 720,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_canal_arch_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.625,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.48,
      }),
    ]),
  }),
]);

function _buildDryRaw(idOrCtx = {}, maybeCtx) {
  const isStringId = typeof idOrCtx === 'string';
  const resolvedId = isStringId ? idOrCtx : (idOrCtx?.id ?? entryId);
  const ctx = (isStringId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const g = makeTiledScaledGrid(!isLod1);
  const paneRecords = [];
  const bannerRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Solid Grounded Foundation & Recessed Canal Waterway Cavity (gy = 0..14)
  g.box(12, 0, 8, 228, CANAL_BED_Y, 152, PALETTE.foundation);

  // West & East Bank Solid Quay Foundations (grounded to gy = 0)
  g.box(12, 0, 14, CANAL_MIN_X, FLOOR1_Y, 146, PALETTE.foundation);
  g.box(CANAL_MAX_X, 0, 14, 228, FLOOR1_Y, 146, PALETTE.foundation);

  // Quay coping rim & mooring bollards along both canal banks
  g.box(CANAL_MIN_X - 3, FLOOR1_Y + 1, 14, CANAL_MIN_X, QUAY_RIM_Y, 146, PALETTE.trim);
  g.box(CANAL_MAX_X, FLOOR1_Y + 1, 14, CANAL_MAX_X + 3, QUAY_RIM_Y, 146, PALETTE.trim);
  for (const bz of [20, 44, 116, 140]) {
    g.box(CANAL_MIN_X - 2, QUAY_RIM_Y + 1, bz - 1, CANAL_MIN_X, QUAY_RIM_Y + 4, bz + 1, PALETTE.iron, 'metal');
    g.box(CANAL_MAX_X, QUAY_RIM_Y + 1, bz - 1, CANAL_MAX_X + 2, QUAY_RIM_Y + 4, bz + 1, PALETTE.iron, 'metal');
  }

  // Waterline moss band along recessed canal walls
  g.box(CANAL_MIN_X, CANAL_BED_Y + 1, 14, CANAL_MIN_X, WATER_LEVEL_Y, 146, PALETTE.mossStone);
  g.box(CANAL_MAX_X, CANAL_BED_Y + 1, 14, CANAL_MAX_X, WATER_LEVEL_Y, 146, PALETTE.mossStone);

  // Exterior bankside stone steps on front & rear quays
  for (let s = 0; s < 4; s++) {
    const stepY = FLOOR1_Y - 3 + s;
    g.box(22, 0, 132 + (3 - s) * 3, 56, stepY, 134 + (3 - s) * 3, PALETTE.trim);
    g.box(184, 0, 132 + (3 - s) * 3, 218, stepY, 134 + (3 - s) * 3, PALETTE.trim);
    g.box(22, 0, 26 - (3 - s) * 3, 56, stepY, 28 - (3 - s) * 3, PALETTE.trim);
    g.box(184, 0, 26 - (3 - s) * 3, 218, stepY, 28 - (3 - s) * 3, PALETTE.trim);
  }

  // 2. Central Pointed Cutwater Pier (solid grounded to gy = 0)
  g.box(MID_X - PIER_HALF_W, 0, C, MID_X + PIER_HALF_W, FLOOR2_Y, D_WALL, PALETTE.stone);
  g.box(MID_X - PIER_HALF_W - 1, 0, C - 1, MID_X + PIER_HALF_W + 1, WATER_LEVEL_Y + 2, D_WALL + 1, PALETTE.mossStone);
  for (let dz = 1; dz <= 14; dz++) {
    const halfW = Math.max(0, Math.floor((1 - dz / 15) * (PIER_HALF_W + 1)));
    const capY = Math.max(QUAY_RIM_Y + 4, 46 - dz);
    const col = dz % 4 === 0 ? PALETTE.trim : PALETTE.darkStone;
    g.box(MID_X - halfW, 0, C - dz, MID_X + halfW, capY, C - dz, col);
    g.box(MID_X - halfW, 0, D_WALL + dz, MID_X + halfW, capY, D_WALL + dz, col);
    if (halfW > 0) {
      g.box(MID_X - halfW, capY + 1, C - dz, MID_X + halfW, capY + 2, C - dz, PALETTE.trim);
      g.box(MID_X - halfW, capY + 1, D_WALL + dz, MID_X + halfW, capY + 2, D_WALL + dz, PALETTE.trim);
    }
  }
  for (const [zTip, dir] of [[D_WALL + 8, 1], [C - 8, -1]]) {
    for (let gy = 8; gy <= 30; gy += 4) {
      g.box(MID_X, gy, zTip + dir * 2, MID_X, gy, zTip + dir * 2, PALETTE.gold, 'metal');
    }
    // Anchor beacon lantern post solidly into cutwater cap (`y = 38..47`)
    g.box(MID_X - 1, 38, zTip - 1, MID_X + 1, 47, zTip + 1, PALETTE.iron, 'metal');
    g.box(MID_X - 1, 48, zTip - 1, MID_X + 1, 51, zTip + 1, PALETTE.lamp, 'emissive_lamp');
    g.box(MID_X - 2, 52, zTip - 2, MID_X + 2, 53, zTip + 2, PALETTE.gold, 'metal');
  }

  // 3. Main Gatehouse Shell (Story 1 & Story 2)
  g.box(A, FLOOR1_Y, C, B, FLOOR2_Y, C + 5, PALETTE.stone);
  g.box(A, FLOOR1_Y, D_WALL - 5, B, FLOOR2_Y, D_WALL, PALETTE.stone);
  g.box(A, FLOOR1_Y, C, A + 5, FLOOR2_Y, D_WALL, PALETTE.stone);
  g.box(B - 5, FLOOR1_Y, C, B, FLOOR2_Y, D_WALL, PALETTE.stone);
  g.box(CANAL_MIN_X - 4, FLOOR1_Y, C, CANAL_MIN_X, FLOOR2_Y, D_WALL, PALETTE.stone);
  g.box(CANAL_MAX_X, FLOOR1_Y, C, CANAL_MAX_X + 4, FLOOR2_Y, D_WALL, PALETTE.stone);

  // Solid vault spandrel bridge slab across the canal, then carve twin barrel vaults
  g.box(CANAL_MIN_X, 42, C, CANAL_MAX_X, FLOOR2_Y, D_WALL, PALETTE.stone);

  for (const archCx of [WEST_ARCH_CX, EAST_ARCH_CX]) {
    for (let dx = -ARCH_CLEAR_R; dx <= ARCH_CLEAR_R; dx++) {
      const gx = archCx + dx;
      const archTopY = 42 + Math.floor(Math.sqrt(Math.max(0, ARCH_CLEAR_R * ARCH_CLEAR_R - dx * dx)));
      g.clearBox(gx, CANAL_BED_Y + 1, C - 2, gx, archTopY, D_WALL + 2);
    }
    archRing(frontStamp, {
      center: archCx,
      spring: 42,
      radius: ARCH_CLEAR_R,
      thickness: 4,
      depth: 3,
      stone: PALETTE.trim,
      joint: PALETTE.joint,
      key: PALETTE.gold,
    });
    archRing(rearStamp, {
      center: archCx,
      spring: 42,
      radius: ARCH_CLEAR_R,
      thickness: 4,
      depth: 3,
      stone: PALETTE.trim,
      joint: PALETTE.joint,
      key: PALETTE.gold,
    });
    buildSluicePortcullis(g, archCx, D_WALL - 3);
    buildSluicePortcullis(g, archCx, C + 2);
  }

  // 4. Story 2 Perimeter Walls
  g.box(A, FLOOR2_Y + 1, C, B, PLATE, C + 4, PALETTE.stone);
  g.box(A, FLOOR2_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.stone);
  g.box(A, FLOOR2_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.stone);
  g.box(B - 4, FLOOR2_Y + 1, C, B, PLATE, D_WALL, PALETTE.stone);

  // 5. Twin Grounded Copper-Roofed Corner Watchtowers (aligned flush to A=20 and B=220)
  buildCornerTower(g, A, 56, 24, 136, paneRecords, bannerRecords, 'west');
  buildCornerTower(g, 184, B, 24, 136, paneRecords, bannerRecords, 'east');

  // Re-carve Story 1 West & East Bank Guardroom Interiors + Story 2 Full-Span Cross-River Hall AFTER towers!
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, CANAL_MIN_X - 5, FLOOR2_Y - 2, D_WALL - 5);
  g.clearBox(CANAL_MAX_X + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 2, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, CANAL_MIN_X - 4, FLOOR1_Y, D_WALL - 4, PALETTE.trim);
  g.box(CANAL_MAX_X + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.trim);

  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, PALETTE.woodOak);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);

  // Re-establish continuous projecting belt courses & dentil cornices on ALL 4 facades
  g.box(A - 2, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, C + 1, PALETTE.trim);
  g.box(A - 2, FLOOR2_Y - 2, D_WALL - 1, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);
  g.box(A - 2, FLOOR2_Y - 2, C - 4, A + 1, FLOOR2_Y + 1, D_WALL + 4, PALETTE.trim);
  g.box(B - 1, FLOOR2_Y - 2, C - 4, B + 2, FLOOR2_Y + 1, D_WALL + 4, PALETTE.trim);

  g.box(A - 3, PLATE - 2, C - 3, B + 3, PLATE + 2, C + 2, PALETTE.trim);
  g.box(A - 3, PLATE - 2, D_WALL - 2, B + 3, PLATE + 2, D_WALL + 3, PALETTE.trim);
  g.box(A - 3, PLATE - 2, C - 4, A + 2, PLATE + 2, D_WALL + 4, PALETTE.trim);
  g.box(B - 2, PLATE - 2, C - 4, B + 3, PLATE + 2, D_WALL + 4, PALETTE.trim);

  for (let gx = A; gx <= B; gx += 6) {
    g.box(gx, PLATE - 5, D_WALL + 1, gx + 2, PLATE - 2, D_WALL + 2, PALETTE.darkStone);
    g.box(gx, PLATE - 5, C - 2, gx + 2, PLATE - 2, C - 1, PALETTE.darkStone);
  }
  for (let gz = C - 2; gz <= D_WALL + 2; gz += 5) {
    g.box(A - 3, PLATE - 5, gz, A - 1, PLATE - 2, gz + 2, PALETTE.darkStone);
    g.box(B + 1, PLATE - 5, gz, B + 3, PLATE - 2, gz + 2, PALETTE.darkStone);
    g.box(A - 2, FLOOR2_Y - 5, gz, A - 1, FLOOR2_Y - 2, gz + 2, PALETTE.darkStone);
    g.box(B + 1, FLOOR2_Y - 5, gz, B + 2, FLOOR2_Y - 2, gz + 2, PALETTE.darkStone);
  }

  // 6. Architectural Relief: Stepped Piers & Buttresses on All 4 Facades
  for (const px of [58, 76, 102, 120, 138, 164, 182]) {
    const isFull = px === 58 || px === 120 || px === 182;
    steppedPier(frontStamp, {
      center: px,
      base: isFull ? FLOOR1_Y : FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(rearStamp, {
      center: px,
      base: isFull ? FLOOR1_Y : FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
  }

  for (const bz of [32, 64, 96, 128]) {
    steppedPier(leftStamp, { center: bz, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(leftStamp, { center: bz, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(rightStamp, { center: bz, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(rightStamp, { center: bz, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
  }

  for (const rx of [67, 89, 111, 129, 151, 173]) {
    frontStamp(rx - 5, FLOOR2_Y + 3, 1, rx + 5, FLOOR2_Y + 8, 2, PALETTE.trim);
    frontStamp(rx - 3, FLOOR2_Y + 4, 2, rx + 3, FLOOR2_Y + 7, 2, PALETTE.darkStone);
    rearStamp(rx - 5, FLOOR2_Y + 3, 1, rx + 5, FLOOR2_Y + 8, 2, PALETTE.trim);
    rearStamp(rx - 3, FLOOR2_Y + 4, 2, rx + 3, FLOOR2_Y + 7, 2, PALETTE.darkStone);
  }
  for (const rz of [48, 80, 112]) {
    leftStamp(rz - 7, FLOOR2_Y + 3, 1, rz + 7, FLOOR2_Y + 8, 2, PALETTE.trim);
    leftStamp(rz - 5, FLOOR2_Y + 4, 2, rz + 5, FLOOR2_Y + 7, 2, PALETTE.darkStone);
    rightStamp(rz - 7, FLOOR2_Y + 3, 1, rz + 7, FLOOR2_Y + 8, 2, PALETTE.trim);
    rightStamp(rz - 5, FLOOR2_Y + 4, 2, rz + 5, FLOOR2_Y + 7, 2, PALETTE.darkStone);
  }

  // 7. Story 1 Left & Right Bankside Loading Arcades + Front & Rear Quay Doors
  for (const [xPlane, outDir, stamp] of [[A, -1, leftStamp], [B, 1, rightStamp]]) {
    for (const zCenter of [48, 80, 112]) {
      for (let dz = -9; dz <= 9; dz++) {
        const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 81 - dz * dz)));
        g.clearBox(xPlane - outDir * 6, FLOOR1_Y + 1, zCenter + dz, xPlane + outDir * 2, FLOOR1_Y + archH, zCenter + dz);
      }
      archRing(stamp, {
        center: zCenter,
        spring: FLOOR1_Y + 26,
        radius: 9,
        thickness: 3,
        depth: 2,
        stone: PALETTE.trim,
        joint: PALETTE.joint,
        key: PALETTE.gold,
      });
      g.box(xPlane - outDir * 2, FLOOR1_Y + 1, zCenter - 9, xPlane - outDir * 2, FLOOR1_Y + 25, zCenter - 8, PALETTE.woodDark);
      g.box(xPlane - outDir * 2, FLOOR1_Y + 1, zCenter + 8, xPlane - outDir * 2, FLOOR1_Y + 25, zCenter + 9, PALETTE.woodDark);
    }
    for (const lz of [64, 96]) {
      const lx = xPlane + outDir * 4;
      g.box(Math.min(xPlane, lx), 62, lz, Math.max(xPlane, lx), 63, lz, PALETTE.iron, 'metal');
      g.box(lx - 1, 58, lz - 1, lx + 1, 61, lz + 1, PALETTE.lamp, 'emissive_lamp');
      g.box(lx - 1, 62, lz - 1, lx + 1, 63, lz + 1, PALETTE.gold, 'metal');
    }
    // Front & rear quay doors cleanly opened through tower & main walls (`z = 127..138` and `22..33`)
    const doorCx = xPlane < MID_X ? 38 : 202;
    for (const [zPlane, zDir, zFace] of [[136, 1, 'front'], [24, -1, 'rear']]) {
      const zStamp = wallFrame(g, zFace, zPlane);
      for (let dx = -7; dx <= 7; dx++) {
        const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 49 - dx * dx)));
        g.clearBox(doorCx + dx, FLOOR1_Y + 1, zPlane - zDir * 10, doorCx + dx, FLOOR1_Y + archH, zPlane + zDir * 2);
      }
      archRing(zStamp, {
        center: doorCx,
        spring: FLOOR1_Y + 24,
        radius: 7,
        thickness: 2,
        depth: 2,
        stone: PALETTE.trim,
        joint: PALETTE.joint,
        key: PALETTE.gold,
      });
    }
  }

  // 8. Story 2 Cross-River Gallery Arched Windows
  for (const wx of [67, 89, 111, 129, 151, 173]) {
    buildRecessedArchedWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2_Y + 12,
      halfW: 5,
      straightH: 18,
      archR: 5,
      paneRecords,
      tint: 0xa7cde0,
    });
    buildRecessedArchedWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR2_Y + 12,
      halfW: 5,
      straightH: 18,
      archR: 5,
      paneRecords,
      tint: 0xa7cde0,
    });
  }

  for (const wz of [48, 80, 112]) {
    buildRecessedArchedWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR2_Y + 12,
      halfW: 6,
      straightH: 18,
      archR: 6,
      paneRecords,
      tint: 0xa7cde0,
    });
    buildRecessedArchedWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR2_Y + 12,
      halfW: 6,
      straightH: 18,
      archR: 6,
      paneRecords,
      tint: 0xa7cde0,
    });
  }

  buildCargoCrane(g, A, -1, 80, 120);
  buildCargoCrane(g, B, 1, 80, 120);

  // 9. Pitched Slate Main Roof, Central Customs Pediment & Dormers
  const roofStartY = PLATE + 2;
  const roofPeakH = 42;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfD = Math.max(2, Math.floor((D_WALL - C) * 0.5) + 4 - dy);
    const gy = roofStartY + dy;
    const col = dy === roofPeakH ? PALETTE.gold : (dy % 5 === 0 ? PALETTE.trim : PALETTE.slate);
    g.box(56, gy, MID_Z - halfD, 184, gy, MID_Z + halfD, col);
    if (halfD > 4 && dy < roofPeakH - 2) {
      g.clearBox(60, gy, MID_Z - halfD + 3, 180, gy, MID_Z + halfD - 3);
    }
  }
  for (let gx = 64; gx <= 176; gx += 16) {
    g.box(gx, roofStartY + roofPeakH + 1, MID_Z, gx, roofStartY + roofPeakH + 5, MID_Z, PALETTE.gold, 'metal');
  }

  // Central Front & Rear Rivergate Customs Pediments with Gilded Heraldic Crest
  for (const [zPlane, outDir] of [[D_WALL + 1, 1], [C - 1, -1]]) {
    const pedW = 28;
    const pedH = 26;
    for (let dy = 0; dy <= pedH; dy++) {
      const span = Math.max(0, Math.floor(pedW * (1 - dy / pedH)));
      const gy = roofStartY + dy;
      g.box(MID_X - span, gy, zPlane - outDir * 3, MID_X + span, gy, zPlane + outDir, PALETTE.stone);
      g.box(MID_X - span - 2, gy, zPlane, MID_X - span, gy, zPlane + outDir * 2, PALETTE.trim);
      g.box(MID_X + span, gy, zPlane, MID_X + span + 2, gy, zPlane + outDir * 2, PALETTE.trim);
    }
    g.box(MID_X - 6, roofStartY + 6, zPlane + outDir * 2, MID_X + 6, roofStartY + 14, zPlane + outDir * 2, PALETTE.gold, 'metal');
    g.box(MID_X - 3, roofStartY + 8, zPlane + outDir * 3, MID_X + 3, roofStartY + 12, zPlane + outDir * 3, PALETTE.copper, 'metal');
    g.box(MID_X - 1, roofStartY + pedH + 1, zPlane, MID_X + 1, roofStartY + pedH + 7, zPlane + outDir, PALETTE.gold, 'metal');
    for (const s of [-1, 1]) {
      const bx = MID_X + s * 22;
      const bz = zPlane + outDir * 5;
      g.box(bx, PLATE - 2, zPlane, bx, PLATE - 1, bz, PALETTE.iron, 'metal');
      g.box(bx, PLATE - 1, bz + outDir, bx, PLATE - 1, bz + outDir, PALETTE.gold, 'metal');
      bannerRecords.push({
        x: bx,
        y: PLATE - 14,
        z: bz,
        w: +(10 * LAYOUT_UNIT_M).toFixed(4),
        h: +(24 * LAYOUT_UNIT_M).toFixed(4),
        tint: 0xb88628,
      });
    }
  }

  // Front & Rear Pitched Roof Dormers
  for (const dx of [78, 162]) {
    for (const [zPlane, outDir] of [[D_WALL - 8, 1], [C + 8, -1]]) {
      g.box(dx - 6, roofStartY + 4, zPlane - outDir * 8, dx + 6, roofStartY + 20, zPlane + outDir * 2, PALETTE.trim);
      g.clearBox(dx - 4, roofStartY + 6, zPlane - outDir * 6, dx + 4, roofStartY + 16, zPlane + outDir * 3);
      for (let dy = 0; dy <= 7; dy++) {
        g.box(dx - 7 + dy, roofStartY + 21 + dy, zPlane - outDir * 9, dx + 7 - dy, roofStartY + 21 + dy, zPlane + outDir * 3, PALETTE.copper, 'metal');
      }
      paneRecords.push({
        x: dx,
        y: roofStartY + 11,
        z: zPlane + outDir * 1.5,
        w: +(7 * LAYOUT_UNIT_M).toFixed(4),
        h: +(9 * LAYOUT_UNIT_M).toFixed(4),
        yaw: 0,
        tint: 0xb6d8ea,
      });
    }
  }

  // 10. True 2-Story Walkable Interior Details: Twin Switchback Staircases, Winch Drums & Ceiling Tie-Beam Lamps
  // West Guardroom Switchback Staircase (f1: x=46..59, f2: x=30..43, well: x=30..59)
  buildSwitchbackStaircase(g, {
    f1x0: 46,
    f1x1: 59,
    f2x0: 30,
    f2x1: 43,
    wellX0: 30,
    wellX1: 59,
    isLod1,
  });
  // East Guardroom Switchback Staircase (f1: x=181..194, f2: x=197..210, well: x=181..210)
  buildSwitchbackStaircase(g, {
    f1x0: 181,
    f1x1: 194,
    f2x0: 197,
    f2x1: 210,
    wellX0: 181,
    wellX1: 210,
    isLod1,
  });

  // 2F Sluice Winch Drums & Central Dispatch Table
  for (const wcx of [WEST_ARCH_CX, EAST_ARCH_CX]) {
    g.box(wcx - 10, FLOOR2_Y + 1, 66, wcx - 8, FLOOR2_Y + 18, 94, PALETTE.woodDark);
    g.box(wcx + 8, FLOOR2_Y + 1, 66, wcx + 10, FLOOR2_Y + 18, 94, PALETTE.woodDark);
    g.box(wcx - 9, FLOOR2_Y + 10, 74, wcx + 9, FLOOR2_Y + 16, 86, PALETTE.woodOak);
    g.box(wcx - 11, FLOOR2_Y + 8, 72, wcx - 10, FLOOR2_Y + 18, 88, PALETTE.iron, 'metal');
    g.box(wcx + 10, FLOOR2_Y + 8, 72, wcx + 11, FLOOR2_Y + 18, 88, PALETTE.iron, 'metal');
  }
  g.box(MID_X - 8, FLOOR2_Y + 1, 72, MID_X + 8, FLOOR2_Y + 8, 88, PALETTE.woodOak);
  g.box(MID_X - 6, FLOOR2_Y + 9, 74, MID_X + 6, FLOOR2_Y + 9, 86, PALETTE.gold, 'metal');

  // Heavy oak ceiling tie-beams across 2F hall anchoring hanging chandeliers (zero floating lamps!)
  for (const lx of [60, 120, 180]) {
    g.box(lx - 1, PLATE - 2, C + 4, lx + 1, PLATE, D_WALL - 4, PALETTE.woodDark);
    g.box(lx, PLATE - 14, MID_Z, lx, PLATE - 2, MID_Z, PALETTE.iron, 'metal');
    g.box(lx - 2, PLATE - 16, MID_Z - 2, lx + 2, PLATE - 14, MID_Z + 2, PALETTE.lamp, 'emissive_lamp');
  }

  ctx.inspectGrid?.(g.tiles[0].g, 'root');

  const globalBounds = g.measureGlobalBounds();
  const occX = globalBounds.cx / SCALE;
  const occZ = globalBounds.cz / SCALE;
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * LAYOUT_UNIT_M).toFixed(4),
    +((gy - GRADE) * LAYOUT_UNIT_M).toFixed(4),
    +((gz - occZ) * LAYOUT_UNIT_M).toFixed(4),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [p.w, p.h],
        rotation: [0, p.yaw || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : bannerRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        rotation: [0, 0, 0],
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.06,
        phase: +(idx * 0.65).toFixed(2),
      }));

  const shellSpec = Object.freeze({
    id: resolvedId,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    waterBasin,
    glassPaneCount: paneRecords.length,
    bannerCount: bannerRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * LAYOUT_UNIT_M).toFixed(5),
    skirtStyle: 'twin_arch_canal_piers_and_cutwater_beak',
    recessedCanalWaterway: true,
  });

  const finishOpts = { ...ctx, lodLevel, lodStep: isLod1 ? 2 : 1 };
  const extraMeta = {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    fluidContainer,
    fluidSource,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  };

  let handle = null;
  const mergedBuffers = [];
  let bMinX = Infinity;
  let bMinY = Infinity;
  let bMinZ = Infinity;
  let bMaxX = -Infinity;
  let bMaxY = -Infinity;
  let bMaxZ = -Infinity;

  for (let ti = 0; ti < g.tiles.length; ti++) {
    const t = g.tiles[ti];
    const tb = globalBounds.tileBounds[ti];
    if (tb.empty) continue;
    const subHandle = finish(resolvedId, t.g, finishOpts, handle ? {} : extraMeta);
    if (!handle) handle = subHandle;
    const dx = (t.ox + (tb.minX + tb.maxX + 1) * 0.5 - globalBounds.cx) * VS;
    const dy = (t.oy + tb.minY - globalBounds.minY) * VS;
    const dz = ((tb.minZ + tb.maxZ + 1) * 0.5 - globalBounds.cz) * VS;
    for (const buf of subHandle.object3D.buffers ?? []) {
      const pos = buf.positions;
      if (pos && pos.length) for (let i = 0; i < pos.length; i += 3) {
        const vx = pos[i] + dx;
        const vy = pos[i + 1] + dy;
        const vz = pos[i + 2] + dz;
        pos[i] = vx;
        pos[i + 1] = vy;
        pos[i + 2] = vz;
        if (vx < bMinX) bMinX = vx;
        if (vx > bMaxX) bMaxX = vx;
        if (vy < bMinY) bMinY = vy;
        if (vy > bMaxY) bMaxY = vy;
        if (vz < bMinZ) bMinZ = vz;
        if (vz > bMaxZ) bMaxZ = vz;
      }
      mergedBuffers.push(buf);
    }
  }

  if (!Number.isFinite(bMinX) || !Number.isFinite(bMaxX)) {
    bMinX = (globalBounds.minX - globalBounds.cx) * VS;
    bMaxX = (globalBounds.maxX + 1 - globalBounds.cx) * VS;
    bMinY = 0;
    bMaxY = (globalBounds.maxY + 1 - globalBounds.minY) * VS;
    bMinZ = (globalBounds.minZ - globalBounds.cz) * VS;
    bMaxZ = (globalBounds.maxZ + 1 - globalBounds.cz) * VS;
  }
  handle.object3D.buffers = mergedBuffers;
  handle.bounds = {
    min: { x: +bMinX.toFixed(5), y: +bMinY.toFixed(5), z: +bMinZ.toFixed(5) },
    max: { x: +bMaxX.toFixed(5), y: +bMaxY.toFixed(5), z: +bMaxZ.toFixed(5) },
  };
  handle.object3D.bounds = handle.bounds;

  return shiftHandleY(handle, MIN_Y);
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[17.5938,17.125,11.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-4.3202,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.7045,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-4.3202,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-3.7045,"z":0,"hx":3.9924,"hz":4.5875,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":4.0124,"z":-2.1203,"hx":3.6845,"hz":2.4673,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":4.0124,"z":2.4873,"hx":3.6845,"hz":2.1003,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-3.7045,"z":0,"hx":3.9924,"hz":4.5875,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":4.0124,"z":0,"hx":3.6845,"hz":4.5875,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.3091,0,-2.1203],[1.8017,0,-2.1203]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[4.0124,0,-0.6399],[4.0124,0,1.2271]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-1.3091,4.2,0],[1.8017,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-3.7045,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[4.0124,0,-2.1203]},{"id":"target_f0_armory_store","kind":"room","at":[4.0124,0,2.4873]},{"id":"target_f1_watch_deck","kind":"room","at":[-3.7045,4.2,0]},{"id":"target_f1_captain_office","kind":"room","at":[4.0124,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-4.3202,"z":0,"hx":3.3767,"hz":4.5875,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":3.3967,"z":-2.4873,"hx":4.3003,"hz":2.1003,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":3.3967,"z":2.1203,"hx":4.3003,"hz":2.4673,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-4.3202,"z":0,"hx":3.3767,"hz":4.5875,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":3.3967,"z":0,"hx":4.3003,"hz":4.5875,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-2.2942,0,-2.4873],[0.8165,0,-2.4873]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[3.3967,0,-1.2271],[3.3967,0,0.6399]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-2.2942,4.2,0],[0.8165,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-4.3202,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[3.3967,0,-2.4873]},{"id":"target_f0_armory_store","kind":"room","at":[3.3967,0,2.1203]},{"id":"target_f1_watch_deck","kind":"room","at":[-4.3202,4.2,0]},{"id":"target_f1_captain_office","kind":"room","at":[3.3967,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctxIdx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? 0 : (args[1] && typeof args[1] === 'object' ? 1 : -1);
  const ctx = ctxIdx >= 0 ? args[ctxIdx] : {};
  const _origInspect = typeof ctx?.inspectGrid === 'function' ? ctx.inspectGrid : null;
  const _rootGrids = [];
  const _wrappedArgs = args.slice();
  if (_origInspect && ctxIdx >= 0) {
    _wrappedArgs[ctxIdx] = {
      ...ctx,
      inspectGrid: (g, k = 'root') => {
        if (k === 'root' && g) _rootGrids.push(g);
        else _origInspect(g, k);
      },
    };
  }
  const handle = _buildRoomKitBase(..._wrappedArgs);
  if (_origInspect && _rootGrids.length > 0) {
    let best = _rootGrids[0];
    let bestVol = (best.dimX || best.sx || best.width || 0) * (best.dimY || best.sy || best.height || 0) * (best.dimZ || best.sz || best.depth || 0);
    for (let i = 1; i < _rootGrids.length; i++) {
      const cand = _rootGrids[i];
      const vol = (cand.dimX || cand.sx || cand.width || 0) * (cand.dimY || cand.sy || cand.height || 0) * (cand.dimZ || cand.sz || cand.depth || 0);
      if (vol > bestVol) { best = cand; bestVol = vol; }
    }
    _origInspect(best, 'root');
    let pIdx = 1;
    for (const g of _rootGrids) {
      if (g !== best) _origInspect(g, `part_${pIdx++}`);
    }
  }
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.4063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.5063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.4063},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.5806,"y":0.9,"z":0.0212},"yaw":3.1416},"contactLocal":{"position":{"x":-1.5806,"y":0.9,"z":-0.6787},"yaw":3.1416},"exitLocal":{"position":{"x":-1.5806,"y":0.9,"z":0.0212},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.8441,"y":0,"z":-0.3181},"yaw":3.1416},"contactLocal":{"position":{"x":1.8441,"y":0,"z":-1.0181},"yaw":3.1416},"exitLocal":{"position":{"x":1.8441,"y":0,"z":-0.3181},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":5.3062},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":4.4563},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":5.3062},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.5063]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.5806,0.9,-0.6787]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.8441,0,-1.0181],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,4.4563]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
