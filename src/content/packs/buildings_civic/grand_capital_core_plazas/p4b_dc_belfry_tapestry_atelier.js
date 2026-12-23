/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4b_dc_belfry_tapestry_atelier.js
 * Phase 4 Wave P4A06 (neon04): Reworked Architectural Mastercraft for
 * `c9_cap_dc_belfry_tapestry_atelier` (Belfry Tapestry Atelier).
 *
 * Preserves the two-story tapestry guild hall, grounded corner copper-spired
 * belfry tower with hanging bronze bell, front tapestry exhibition loggia with
 * flowing tapestries (`clothParts`), rear yarn-drying rack and copper downspouts,
 * polychrome tiled pitched roof with dormers, and tall arched loom windows
 * (`glassPanes`). Fixes levels_disconnected with a continuous solid-cribbed
 * even-aligned oak staircase (rise=2, run=3, width=16, 26 steps) with >=48
 * voxels headroom, groundOffsetY === 0, and clean schema hygiene.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_cap_dc_belfry_tapestry_atelier';
export const entryId = id;

const VS = 1 / 16;
const W = 200;
const H = 244;
const D = 156;

const A = 18;
const B = 182;
const C = 22;
const D_WALL = 130;
const MID = 100;
const GRADE = 14; // 1F slab top voxel y=14 (standing surface y=15 -> 0.9375m)
const FLOOR2_Y = 66; // 2F slab y=64..66 (standing surface y=67 -> 4.1875m, delta=52 = 26 steps of rise=2)
const PLATE = 128;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'belfry_tapestry_atelier',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x030302,
    base | 0x050504,
    base | 0x070605,
  ];
}

function stoneBand(baseHex, altHex = null) {
  const pA = makeMicroVariants(baseHex);
  const pB = makeMicroVariants(altHex ?? shadeColorHex(baseHex, 0.9));
  return (x, y, z) => {
    const bandY = Math.floor(y / 14);
    const blk = Math.floor((x + (bandY & 1) * 9) / 18) + Math.floor(z / 18);
    const pal = bandY % 4 === 0 ? pB : pA;
    return pal[(bandY + blk) & 3];
  };
}

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let maxX = -1;
  let minY = Y;
  let maxY = -1;
  let minZ = Z;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function carveLoomArchWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane, isFar) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);
  const halfW = Math.floor((u1 - u0) / 2);
  const archR = Math.min(halfW, 8);
  const springY = v1 - archR;

  for (let u = u0; u <= u1; u += 1) {
    const du = u - uMid;
    const rise = du * du <= archR * archR ? Math.round(Math.sqrt(archR * archR - du * du)) : 0;
    const topY = springY + rise;
    if (isSide) {
      const xA = Math.min(plane - sign * 5, plane + sign * 2);
      const xB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(xA, v0, u, xB, topY, u);
    } else {
      const zA = Math.min(plane - sign * 5, plane + sign * 2);
      const zB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(u, v0, zA, u, topY, zB);
    }
    wf(u, topY + 1, 0, u, topY + 3, 4, pal.trim);
  }
  wf(uMid - 1, v1 + 1, 1, uMid + 1, v1 + 3, 5, pal.gold, 'forged_metal');
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim);
  wf(u0 - 2, v0, -1, u0 - 1, springY + 1, 3, pal.trim);
  wf(u1 + 1, v0, -1, u1 + 2, springY + 1, 3, pal.trim);

  if (!isFar) {
    const vMid = Math.round((v0 + springY) / 2);
    wf(uMid, v0, -2, uMid, v1 - 1, -1, pal.timber);
    wf(u0, vMid, -2, u1, vMid, -1, pal.timber);
    wf(u0, springY, -2, u1, springY, -1, pal.timber);
    wf(u0, v0, -2, u1, v0, -1, pal.timber);
  }

  const uCenter = (u0 + u1) / 2;
  const vCenter = (v0 + springY + archR * 0.45) / 2;
  const spanW = r3((u1 - u0 + 1) * VS);
  const spanH = r3((springY + archR * 0.45 - v0 + 1) * VS);
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, [0, r4(Math.PI / 2), 0], 0xa2c8d8);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, [0, 0, 0], 0xa2c8d8);
  }
}

function buildLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 1, u + 1, v + 4, d + 1, pal.iron, 'forged_metal');
  wf(u, v + 2, d, u, v + 4, d, pal.gold, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.copper, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, 'forged_metal');
}

function buildDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane, isFar) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const halfW = 8;
  const hDormer = 16;

  wf(uCenter - halfW, yBase, -8, uCenter + halfW, yBase + hDormer, 4, pal.plaster);
  wf(uCenter - halfW - 1, yBase, 3, uCenter - halfW + 1, yBase + hDormer, 5, pal.trim);
  wf(uCenter + halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + hDormer, 5, pal.trim);

  if (isSide) {
    const xA = Math.min(plane - sign * 6, plane + sign * 5);
    const xB = Math.max(plane - sign * 6, plane + sign * 5);
    g.clearBox(xA, yBase + 2, uCenter - halfW + 3, xB, yBase + hDormer - 2, uCenter + halfW - 3);
  } else {
    const zA = Math.min(plane - sign * 6, plane + sign * 5);
    const zB = Math.max(plane - sign * 6, plane + sign * 5);
    g.clearBox(uCenter - halfW + 3, yBase + 2, zA, uCenter + halfW - 3, yBase + hDormer - 2, zB);
  }
  if (!isFar) {
    wf(uCenter, yBase + 2, 2, uCenter, yBase + hDormer - 2, 3, pal.timber);
    wf(uCenter - halfW + 3, yBase + 8, 2, uCenter + halfW - 3, yBase + 8, 3, pal.timber);
  }
  wf(uCenter - halfW - 1, yBase, 3, uCenter + halfW + 1, yBase + 1, 6, pal.trim);

  for (let i = 0; i <= 8; i += 1) {
    const w = Math.max(0, halfW + 2 - i);
    wf(uCenter - w, yBase + hDormer + i, -9, uCenter + w, yBase + hDormer + i, 6, pal.copper, 'forged_metal');
  }

  const spanW = r3((halfW * 2 - 5) * VS);
  const spanH = r3((hDormer - 4) * VS);
  const vCenter = yBase + hDormer / 2;
  const depthPlane = plane + sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, [0, r4(Math.PI / 2), 0], 0xa2c8d8);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, [0, 0, 0], 0xa2c8d8);
  }
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const activeId = typeof idOrCtx === 'string' ? idOrCtx : (idOrCtx?.id ?? spec.id);
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx ?? {}) : (idOrCtx ?? {});
  const isFar = (ctx.lodLevel ?? ctx.lod ?? 0) >= 1;

  const g = grid(W, H, D, VS);

  // Semantic material mapping: docs/architecture_research/semantic_material_table.json
  // stone_ashlar_capital -> plinth/stone/stoneDark/trim/floorStone, plaster_lime_capital -> plaster,
  // timber_oak_beam -> timber/parquet, roof_polychrome_tile -> tileRed/tileGold,
  // metal_patinated_copper -> copper/copperLight, metal_bell_bronze -> bronze/gold, metal_forged_iron -> iron
  const p = (kind, hex) => (!isFar ? paint(kind, hex) : hex);
  const pal = {
    plinth: p('ashlar', 0x6f6962), // stone_ashlar_foundation
    stone: !isFar ? paint('ashlar', 0xcbbca3) : stoneBand(0xcbbca3, 0xb9aa90), // stone_ashlar_capital
    stoneHex: 0xcbbca3,
    stoneDark: !isFar ? paint('ashlar', 0x9c8e78) : stoneBand(0x9c8e78, 0x8a7d68), // stone_ashlar_dark
    stoneDarkHex: 0x9c8e78,
    trim: p('ashlar', 0xede0c7), // stone_trim_carved
    trimHex: 0xede0c7,
    plaster: !isFar ? paint('plaster', 0xe5d7be) : stoneBand(0xe5d7be, 0xd8c9ae), // plaster_lime_capital
    floorStone: p('ashlar', 0xb5aa98), // stone_flagstone_light
    floorAlt: p('ashlar', 0x998e7c), // stone_flagstone_alt
    timber: p('timber', 0x5e3c26), // timber_oak_beam
    parquet: p('timber', 0xa6784b), // timber_parquet_hall
    tileRed: p('tile', 0x9c4635), // roof_polychrome_red
    tileGold: p('tile', 0xc98c44), // roof_polychrome_gold
    copper: p('metal', 0x3b796b), // metal_patinated_copper
    copperLight: p('metal', 0x529384), // metal_patinated_copper_light
    bronze: p('metal', 0x946d34), // metal_bell_bronze
    gold: p('metal', 0xd9aa44), // metal_gilded_trim
    goldHex: 0xd9aa44,
    iron: p('metal', 0x2a2d33), // metal_forged_iron
    lamp: 0xffd782,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotation = [0, 0, 0], tint = 0xa2c8d8) => {
    list.push({ gx, gy, gz, size: [w, h], rotation, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, tint, amplitude = 0.06, rotation = [0, 0, 0]) => {
    list.push({ gx, gy, gz, size: [w, h], rotation, tint, pin: 'top', amplitude });
  };

  // 1. Solid deep stone foundation & plinth (gy = 0 .. GRADE)
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 3, D_WALL + 4, pal.plinth);
  g.box(A - 2, GRADE - 2, C - 2, B + 2, GRADE, D_WALL + 2, pal.stoneDark);
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 2, D_WALL + 1, pal.trim);

  // 2. Main 2-story tapestry guild hall masonry shell (5-voxel thick walls)
  g.box(A, GRADE + 1, C, B, PLATE, D_WALL, pal.plaster);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, FLOOR2_Y - 3, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  for (const [x0, z0, x1, z1] of [
    [A, D_WALL - 1, B, D_WALL],
    [A, C, B, C + 1],
    [A, C, A + 1, D_WALL],
    [B - 1, C, B, D_WALL],
  ]) {
    g.box(x0, GRADE + 3, z0, x1, FLOOR2_Y - 3, z1, pal.stone);
  }

  // 3. Real 2-story walkable interior: flagstone 1F, parquet 2F, columns & solid-cribbed staircase
  for (let x = A + 5; x <= B - 5; x += 8) {
    for (let z = C + 5; z <= D_WALL - 5; z += 8) {
      const col = (((x - A) / 8 + (z - C) / 8) & 1) === 0 ? pal.floorStone : pal.floorAlt;
      g.box(x, GRADE, z, Math.min(B - 5, x + 7), GRADE, Math.min(D_WALL - 5, z + 7), col);
    }
  }
  g.box(A + 5, FLOOR2_Y - 2, C + 5, B - 5, FLOOR2_Y, D_WALL - 5, pal.parquet);

  for (const cx of [62, 134]) {
    for (const cz of [62, 98]) {
      g.box(cx - 2, GRADE + 1, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.stone);
      g.box(cx - 3, FLOOR2_Y - 5, cz - 3, cx + 3, FLOOR2_Y - 3, cz + 3, pal.trim);
      g.box(cx - 3, 124, cz - 3, cx + 3, 126, cz + 3, pal.trim);
    }
  }

  // Continuous solid-cribbed even-aligned oak staircase (F1 -> F2, North bay x=87..164, z=28..43)
  // 26 steps of rise=2, run=3, width=16 (13-cell east bottom landing x=165..177, wide west top landing x=23..86)
  const stairSteps = 26;
  const stairStartX = 164;
  const stairEndX = stairStartX - stairSteps * 3 + 1; // 87
  const stairZ0 = 28;
  const stairZ1 = 43;

  g.clearBox(stairEndX, FLOOR2_Y - 2, stairZ0, stairStartX + 2, PLATE - 2, stairZ1);
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = GRADE + (s + 1) * 2; // 16, 18, ..., 66 (flush with FLOOR2_Y)
    const sx1 = stairStartX - s * 3;
    const sx0 = sx1 - 2;
    g.box(sx0, GRADE + 1, stairZ0, sx1, sy - 1, stairZ1, pal.timber);
    g.box(sx0, sy, stairZ0, sx1, sy, stairZ1, pal.parquet);
    g.clearBox(sx0, sy + 1, stairZ0, sx1, Math.min(PLATE - 2, sy + 48), stairZ1);
  }
  if (!isFar) {
    // 2F stairwell guardrail strictly outside the 16-cell stair width (south & east edges; west exit open)
    g.box(stairEndX, FLOOR2_Y + 1, stairZ1 + 1, stairStartX + 2, FLOOR2_Y + 11, stairZ1 + 1, pal.timber);
    g.box(stairStartX + 2, FLOOR2_Y + 1, stairZ0, stairStartX + 2, FLOOR2_Y + 11, stairZ1 + 1, pal.timber);
  }

  // 4. Molded horizontal belt courses & timber corbelled eaves cornice on ALL 4 faces
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const [wf, u0, u1] of [
    [frontW, A - 2, B + 2],
    [rearW, A - 2, B + 2],
    [leftW, C - 2, D_WALL + 2],
    [rightW, C - 2, D_WALL + 2],
  ]) {
    wf(u0, FLOOR2_Y - 2, 0, u1, FLOOR2_Y - 1, 3, pal.stoneDark);
    wf(u0, FLOOR2_Y, 0, u1, FLOOR2_Y + 2, 5, pal.trim);
    wf(u0, 124, 0, u1, 126, 3, pal.stoneDark);
    wf(u0, 127, 0, u1, 129, 6, pal.trim);
    if (!isFar) {
      for (let u = u0 + 4; u <= u1 - 4; u += 8) {
        wf(u - 1, 120, 1, u + 1, 125, 4, pal.timber);
      }
    }
  }

  // 5. FRONT FACADE (d = 130): arched guild portal, 2F tapestry exhibition loggia & 6 hanging tapestries
  for (const px of [22, 58, 95, 134, 178]) {
    steppedPier(frontW, { center: px, base: GRADE + 1, spring: FLOOR2_Y - 3, half: 3, stone: pal.stoneHex, trim: pal.trimHex });
    steppedPier(frontW, { center: px, base: FLOOR2_Y + 3, spring: 123, half: 3, stone: pal.stoneHex, trim: pal.trimHex });
    if (!isFar) {
      buildLantern(frontW, px, 54, 5, pal);
      buildLantern(frontW, px, 117, 5, pal);
    }
  }

  // Ornate stone arched guild main entrance (x = 63..89, y = 15..56) + even-aligned marble steps to gy = 0
  g.clearBox(63, GRADE + 1, D_WALL - 6, 89, 56, D_WALL + 4);
  archRing(frontW, { center: 76, spring: 43, radius: 13, thickness: 4, depth: 5, stone: pal.stoneHex, joint: pal.stoneDarkHex, key: pal.goldHex });
  g.box(58, 0, D_WALL + 1, 94, GRADE, D_WALL + 6, pal.plinth);
  g.box(60, GRADE, D_WALL + 1, 92, GRADE, D_WALL + 6, pal.trim);
  for (let s = 0; s < 6; s += 1) {
    const sy = GRADE - 2 - s * 2;
    const sz0 = D_WALL + 7 + s * 2;
    g.box(59 + s, 0, sz0, 93 - s, sy, sz0 + 1, pal.plinth);
    g.box(60 + s, sy, sz0, 92 - s, sy, sz0 + 1, pal.trim);
  }

  carveLoomArchWindow(g, 'front', D_WALL, 30, 50, 22, 56, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'front', D_WALL, 103, 125, 22, 56, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'front', D_WALL, 146, 170, 24, 56, pal, rawPanes, pushPane, isFar);

  // Story 2 Front: projecting tapestry airing & exhibition loggia
  frontW(26, FLOOR2_Y - 1, 1, 132, FLOOR2_Y + 2, 9, pal.timber);
  for (const cx of [32, 58, 76, 95, 126]) {
    frontW(cx - 1, FLOOR2_Y - 8, 1, cx + 1, FLOOR2_Y - 2, 7, pal.timber);
  }
  frontW(26, FLOOR2_Y + 14, 8, 132, FLOOR2_Y + 16, 9, pal.timber);
  if (!isFar) {
    for (let bx = 28; bx <= 130; bx += 6) {
      frontW(bx, FLOOR2_Y + 3, 8, bx + 1, FLOOR2_Y + 13, 9, pal.timber);
    }
  }
  carveLoomArchWindow(g, 'front', D_WALL, 30, 50, 76, 116, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'front', D_WALL, 65, 87, 76, 116, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'front', D_WALL, 103, 125, 76, 116, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'front', D_WALL, 146, 170, 76, 116, pal, rawPanes, pushPane, isFar);

  const tapConfigs = [
    [40, 108, D_WALL + 9, 0.82, 1.9, 0x9e2b38],
    [76, 108, D_WALL + 9, 0.88, 2.0, 0x284e7d],
    [114, 108, D_WALL + 9, 0.82, 1.9, 0x3b6e4c],
    [58, 92, D_WALL + 10, 0.65, 1.65, 0xd49d38],
    [95, 92, D_WALL + 10, 0.65, 1.65, 0x6b325e],
    [158, 106, D_WALL + 8, 0.78, 1.95, 0x9e2b38],
  ];
  for (const [tx, ty, tz, tw, th, tcol] of tapConfigs) {
    frontW(tx - 6, ty + 14, 2, tx + 6, ty + 15, tz - D_WALL, pal.gold, 'forged_metal');
    pushCloth(rawCloths, tx, ty, tz, tw, th, tcol, 0.065, [0, 0, 0]);
  }

  // 6. REAR FACADE (c = 22): silk-bolt service door, 2F yarn-drying rack & copper downspouts
  for (const px of [22, 58, 95, 134, 178]) {
    steppedPier(rearW, { center: px, base: GRADE + 1, spring: FLOOR2_Y - 3, half: 3, stone: pal.stoneHex, trim: pal.trimHex });
    steppedPier(rearW, { center: px, base: FLOOR2_Y + 3, spring: 123, half: 3, stone: pal.stoneHex, trim: pal.trimHex });
    if (px === 22 || px === 134 || px === 178) {
      rearW(px + 3, GRADE + 1, 2, px + 4, 126, 4, pal.copper, 'forged_metal');
      rearW(px + 2, GRADE + 1, 2, px + 5, GRADE + 3, 6, pal.copper, 'forged_metal');
    }
    if (!isFar) {
      buildLantern(rearW, px, 117, 5, pal);
    }
  }
  // Rear silk-bolt loading doorway (x = 66..84, strictly west of stairEndX = 87)
  g.clearBox(66, GRADE + 1, C - 4, 84, 52, C + 6);
  archRing(rearW, { center: 75, spring: 40, radius: 10, thickness: 4, depth: 5, stone: pal.stoneHex, joint: pal.stoneDarkHex, key: pal.trimHex });
  g.box(62, 0, C - 7, 88, GRADE, C - 1, pal.plinth);

  carveLoomArchWindow(g, 'rear', C, 30, 50, 24, 56, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'rear', C, 103, 125, 24, 56, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'rear', C, 146, 170, 24, 56, pal, rawPanes, pushPane, isFar);

  rearW(30, FLOOR2_Y - 1, 1, 130, FLOOR2_Y + 2, 9, pal.timber);
  for (const sx of [36, 62, 95, 124]) {
    rearW(sx - 1, FLOOR2_Y - 9, 1, sx + 1, FLOOR2_Y - 2, 7, pal.timber);
  }
  rearW(30, FLOOR2_Y + 14, 8, 130, FLOOR2_Y + 16, 9, pal.timber);
  rearW(44, 116, 1, 116, 118, 11, pal.timber);
  pushCloth(rawCloths, 64, 104, C - 10, 0.75, 1.55, 0xd49d38, 0.055, [0, 0, 0]);
  pushCloth(rawCloths, 96, 104, C - 10, 0.75, 1.55, 0x2e6485, 0.055, [0, 0, 0]);

  carveLoomArchWindow(g, 'rear', C, 30, 50, 76, 114, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'rear', C, 65, 87, 76, 114, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'rear', C, 103, 125, 76, 114, pal, rawPanes, pushPane, isFar);
  carveLoomArchWindow(g, 'rear', C, 146, 170, 76, 114, pal, rawPanes, pushPane, isFar);

  // 7. LEFT (a = 18) & RIGHT (b = 182): 3-bay tall arched loom windows & stepped piers
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    for (const pz of [26, 59, 91, 124]) {
      steppedPier(wf, { center: pz, base: GRADE + 1, spring: FLOOR2_Y - 3, half: 3, stone: pal.stoneHex, trim: pal.trimHex });
      steppedPier(wf, { center: pz, base: FLOOR2_Y + 3, spring: 123, half: 3, stone: pal.stoneHex, trim: pal.trimHex });
      if (!isFar) {
        buildLantern(wf, pz, 54, 5, pal);
        buildLantern(wf, pz, 117, 5, pal);
      }
    }
    for (const [u0, u1] of [[32, 52], [65, 85], [98, 118]]) {
      carveLoomArchWindow(g, face, plane, u0, u1, 22, 56, pal, rawPanes, pushPane, isFar);
      carveLoomArchWindow(g, face, plane, u0, u1, 76, 116, pal, rawPanes, pushPane, isFar);
    }
  }

  // 8. Steep Polychrome Tiled Pitched Roof over Main Guild Hall + Dormers
  const zMid = 76;
  const halfSpanZ = (D_WALL - C) / 2 + 5;
  for (let z = C - 5; z <= D_WALL + 5; z += 1) {
    const dz = Math.abs(z - zMid);
    const roofY = PLATE + 2 + Math.round((1 - dz / halfSpanZ) * 48);
    const col = Math.floor(dz / 6) % 2 === 0 ? pal.tileRed : pal.tileGold;
    g.box(A - 4, roofY - 2, z, B + 2, roofY, z, col);
    if (z >= C && z <= D_WALL && roofY > PLATE + 2) {
      g.box(A, PLATE + 1, z, A + 4, roofY - 2, z, pal.plaster);
      g.box(B - 4, PLATE + 1, z, B, roofY - 2, z, pal.plaster);
    }
  }
  g.box(A - 4, 178, zMid - 2, 138, 181, zMid + 2, pal.copper, 'forged_metal');

  for (const dx of [46, 108]) {
    buildDormer(g, 'front', D_WALL - 8, dx, 136, pal, rawPanes, pushPane, isFar);
    buildDormer(g, 'rear', C + 8, dx, 136, pal, rawPanes, pushPane, isFar);
  }

  // 9. SOARING GROUNDED CORNER BELFRY TOWER (x = 138..182, z = 82..130, y = 129..241)
  const bx0 = 138;
  const bx1 = 182;
  const bz0 = 82;
  const bz1 = 130;
  const bCx = 160;
  const bCz = 106;

  g.box(bx0, PLATE + 1, bz0, bx1, 186, bz1, pal.stone);
  g.clearBox(bx0 + 5, PLATE + 1, bz0 + 5, bx1 - 5, 184, bz1 - 5);
  g.box(bx0 - 2, 150, bz0 - 2, bx1 + 2, 152, bz1 + 2, pal.trim);
  g.box(bx0 - 2, 184, bz0 - 2, bx1 + 2, 187, bz1 + 2, pal.trim);

  g.clearBox(bCx - 11, 155, bz0 - 2, bCx + 11, 180, bz1 + 2);
  g.clearBox(bx0 - 2, 155, bCz - 11, bx1 + 2, 180, bCz + 11);
  g.box(bx0 + 4, 179, bCz - 2, bx1 - 4, 182, bCz + 2, pal.timber);
  g.box(bCx - 2, 173, bCz - 2, bCx + 2, 179, bCz + 2, pal.bronze, 'forged_metal');
  g.box(bCx - 4, 166, bCz - 4, bCx + 4, 173, bCz + 4, pal.bronze, 'forged_metal');
  g.box(bCx - 6, 161, bCz - 6, bCx + 6, 166, bCz + 6, pal.gold, 'forged_metal');
  g.box(bCx - 1, 158, bCz - 1, bCx + 1, 161, bCz + 1, pal.iron, 'forged_metal');
  for (const [lx, lz] of [[bx0 - 1, bz0 - 1], [bx1 + 1, bz0 - 1], [bx0 - 1, bz1 + 1], [bx1 + 1, bz1 + 1]]) {
    g.box(lx - 1, 180, lz - 1, lx + 1, 183, lz + 1, pal.lamp, 'emissive_lamp');
  }

  for (let y = 188; y <= 232; y += 1) {
    const t = (y - 188) / 44;
    const rad = Math.max(2, Math.round(25 * (1 - t)));
    const inner = Math.max(0, rad - 3);
    const octOut = Math.round(rad * 1.414);
    const octIn = Math.round(inner * 1.414);
    for (let x = bCx - rad; x <= bCx + rad; x += 1) {
      const ax = Math.abs(x - bCx);
      for (let z = bCz - rad; z <= bCz + rad; z += 1) {
        const az = Math.abs(z - bCz);
        if (ax + az > octOut) continue;
        if (inner > 0 && ax < inner && az < inner && ax + az < octIn) continue;
        const isRib = Math.abs(ax - az) <= 1;
        const col = isRib ? pal.gold : (y % 5 === 0 ? pal.copperLight : pal.copper);
        g.set(x, y, z, typeof col === 'function' ? col(x, y, z) : col, 'forged_metal');
      }
    }
  }
  g.box(bCx - 2, 233, bCz - 2, bCx + 2, 236, bCz + 2, pal.gold, 'forged_metal');
  g.box(bCx - 1, 237, bCz - 1, bCx + 1, 241, bCz + 1, pal.gold, 'forged_metal');

  // Re-assert clear portals, stair landings & headroom before prune
  g.clearBox(63, GRADE + 1, D_WALL - 6, 89, 56, D_WALL + 4);
  g.clearBox(66, GRADE + 1, C - 4, 84, 52, C + 6);
  g.clearBox(stairStartX + 1, GRADE + 1, stairZ0, B - 5, FLOOR2_Y - 3, stairZ1 + 6);
  g.clearBox(stairEndX - 18, FLOOR2_Y + 1, stairZ0, stairEndX - 1, PLATE - 2, stairZ1 + 6);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minX + occ.maxX + 1) / 2;
  const centerZ = (occ.minZ + occ.maxZ + 1) / 2;
  const toLocal = (gx, gy, gz) =>
    Object.freeze([
      r4((gx - centerX) * VS),
      r4((gy - occ.minY) * VS),
      r4((gz - centerZ) * VS),
    ]);

  const floor1Y = r4((GRADE + 1 - occ.minY) * VS); // 0.9375m
  const floor2Y = r4((FLOOR2_Y + 1 - occ.minY) * VS); // 4.1875m

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: toLocal(p.gx, p.gy, p.gz),
        rotation: Object.freeze([...p.rotation]),
        size: Object.freeze([...p.size]),
        tint: p.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    rawCloths.map((c, idx) =>
      Object.freeze({
        position: toLocal(c.gx, c.gy, c.gz),
        rotation: Object.freeze([...c.rotation]),
        size: Object.freeze([...c.size]),
        tint: c.tint,
        pin: c.pin,
        amplitude: c.amplitude,
        phase: r3(idx * 0.77),
      })
    )
  );

  const interiorMeta = Object.freeze({
    plan: facadePlan,
    floors: Object.freeze([floor1Y, floor2Y]),
    storyHeightsMeters: Object.freeze([r3((FLOOR2_Y - 2 - GRADE) * VS), r3((PLATE - 2 - FLOOR2_Y) * VS)]),
    door: Object.freeze({
      face: 'front',
      x: r4((76 - centerX) * VS),
      y: floor1Y,
      z: r4((D_WALL - centerZ) * VS),
      widthMeters: r3(26 * VS),
      heightMeters: r3(42 * VS),
    }),
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_tapestry_showroom_dye_atelier',
        name: '一层织毯展销与染丝工坊',
        story: 1,
        floorY: floor1Y,
        ceilingY: r4((FLOOR2_Y - 2 - occ.minY) * VS),
        bounds: Object.freeze({
          minX: r4((A + 5 - centerX) * VS),
          maxX: r4((B - 5 - centerX) * VS),
          minZ: r4((C + 5 - centerZ) * VS),
          maxZ: r4((D_WALL - 5 - centerZ) * VS),
        }),
      }),
      Object.freeze({
        id: 'second_jacquard_loom_design_hall',
        name: '二层大型提花织布与画稿设计厅',
        story: 2,
        floorY: floor2Y,
        ceilingY: r4((PLATE - 2 - occ.minY) * VS),
        bounds: Object.freeze({
          minX: r4((A + 5 - centerX) * VS),
          maxX: r4((B - 5 - centerX) * VS),
          minZ: r4((C + 5 - centerZ) * VS),
          maxZ: r4((D_WALL - 5 - centerZ) * VS),
        }),
      }),
    ]),
  });

  const foundationMeta = Object.freeze({
    gradeCells: GRADE,
    minY: 0,
    depthMeters: r4(GRADE * VS),
    fullPerimeterGrounded: true,
  });

  const shellSpec = Object.freeze({
    stories: 2,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    belfrySpireHeightMeters: r4((241 - GRADE) * VS),
  });

  return finish(activeId, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.125,15.125,8.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.509,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.152,0,0],"yaw":0,"sizeM":[0.99,4.2333,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.152,4.0333,0],"yaw":0,"sizeM":[0.99,4.2333,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.509,0,0],"yaw":0,"sizeM":[0.99,4.2333,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-2.509,4.0333,0],"yaw":0,"sizeM":[0.99,4.2333,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0333,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0333,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-2.152,"z":0,"hx":2.3105,"hz":3.275,"floorY":0,"ceiling":3.8533},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":2.3305,"z":0,"hx":2.132,"hz":3.275,"floorY":0,"ceiling":3.8533},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-2.152,"z":0,"hx":2.3105,"hz":3.275,"floorY":4.0333,"ceiling":3.8533},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":2.3305,"z":0,"hx":2.132,"hz":3.275,"floorY":4.0333,"ceiling":3.8533},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":-2.152,"z":0,"hx":2.3105,"hz":3.275,"floorY":8.0666,"ceiling":3.8533},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":2.3305,"z":0,"hx":2.132,"hz":3.275,"floorY":8.0666,"ceiling":3.8533}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-0.7657,0,0],[1.0513,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-0.7657,4.0333,0],[1.0513,4.0333,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[-0.7657,8.0666,0],[1.0513,8.0666,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-2.152,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[2.3305,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-2.152,4.0333,0]},{"id":"target_f1_chart_room","kind":"room","at":[2.3305,4.0333,0]},{"id":"target_f2_dome_gallery","kind":"room","at":[-2.152,8.0666,0]},{"id":"target_f2_instrument_bay","kind":"room","at":[2.3305,8.0666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0333,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.0333,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_entry_vestibule","floorId":0,"kind":"hall","x":-2.509,"z":0,"hx":1.9535,"hz":3.275,"floorY":0,"ceiling":3.8533},{"roomId":"f0_archive_study","floorId":0,"kind":"office","x":1.9735,"z":0,"hx":2.489,"hz":3.275,"floorY":0,"ceiling":3.8533},{"roomId":"f1_mechanism_chamber","floorId":1,"kind":"workshop","x":-2.509,"z":0,"hx":1.9535,"hz":3.275,"floorY":4.0333,"ceiling":3.8533},{"roomId":"f1_chart_room","floorId":1,"kind":"office","x":1.9735,"z":0,"hx":2.489,"hz":3.275,"floorY":4.0333,"ceiling":3.8533},{"roomId":"f2_dome_gallery","floorId":2,"kind":"observatory","x":-2.509,"z":0,"hx":1.9535,"hz":3.275,"floorY":8.0666,"ceiling":3.8533},{"roomId":"f2_instrument_bay","floorId":2,"kind":"storage","x":1.9735,"z":0,"hx":2.489,"hz":3.275,"floorY":8.0666,"ceiling":3.8533}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_entry_vestibule","to":"f0_archive_study","points":[[-1.3369,0,0],[0.4801,0,0]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_mechanism_chamber","to":"f1_chart_room","points":[[-1.3369,4.0333,0],[0.4801,4.0333,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_dome_gallery","to":"f2_instrument_bay","points":[[-1.3369,8.0666,0],[0.4801,8.0666,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_entry_vestibule","to":"f1_mechanism_chamber"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_mechanism_chamber","to":"f2_dome_gallery"}],"targets":[{"id":"target_f0_entry_vestibule","kind":"room","at":[-2.509,0,0]},{"id":"target_f0_archive_study","kind":"room","at":[1.9735,0,0]},{"id":"target_f1_mechanism_chamber","kind":"room","at":[-2.509,4.0333,0]},{"id":"target_f1_chart_room","kind":"room","at":[1.9735,4.0333,0]},{"id":"target_f2_dome_gallery","kind":"room","at":[-2.509,8.0666,0]},{"id":"target_f2_instrument_bay","kind":"room","at":[1.9735,8.0666,0]}],"parts":[{"id":"finish_trim","roomId":"f0_entry_vestibule"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.9375,"z":5.0625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.9375,"z":4.1625},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.9375,"z":5.0625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1616,"y":0.9375,"z":0.1031},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1616,"y":0.9375,"z":-0.6469},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1616,"y":0.9375,"z":0.1031},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1616,"y":0.9375,"z":1.1381},"yaw":3.1416},"contactLocal":{"position":{"x":1.1616,"y":0.9375,"z":0.3881},"yaw":3.1416},"exitLocal":{"position":{"x":1.1616,"y":0.9375,"z":1.1381},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1616,"y":0.9375,"z":-0.0763},"yaw":3.1416},"contactLocal":{"position":{"x":1.1616,"y":0.9375,"z":-0.7762},"yaw":3.1416},"exitLocal":{"position":{"x":1.1616,"y":0.9375,"z":-0.0763},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.3375,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.3375,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.3375,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.9375,4.1625]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1616,0.9375,-0.6469],"domain":"tailoring"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1616,0.9375,0.3881]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1616,0.9375,-0.7762],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.3375,0]}]});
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
