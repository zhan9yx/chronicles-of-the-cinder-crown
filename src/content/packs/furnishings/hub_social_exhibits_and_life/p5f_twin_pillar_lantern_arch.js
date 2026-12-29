/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_twin_pillar_lantern_arch.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c9_hub_social_exhibits_and_life`:
 * `c9_exh_twin_pillar_lantern_arch` (彩绘灯笼坊 / Grand Market Vermilion and Gilded Twin-Pillar Lantern Arch).
 *
 * Pure deterministic hard-voxel market gateway arch (painted architrave beams, glazed-tile flying
 * eaves, vermilion-gold hexagonal palace lanterns with long tassels, and hanging festive pennons
 * are all sculpted in pure solid hard micro-voxels):
 * - Grounded carved bluestone drum-pedestal bases (`groundOffsetY = 0`) anchoring twin vermilion
 *   lacquered columns wrapped in gilded cloud-scroll relief and crowned with painted dougong brackets.
 * - Double-tier painted architrave beams framing a central gilded imperial nameplate plaque, topped
 *   by a three-tiered turquoise-and-emerald glazed-tile roof with upturned flying eaves and gilded
 *   ridge finials.
 * - Five symmetrical crimson-and-gold hexagonal palace lanterns with long tassels suspended beneath
 *   the crossbeam, each housing a luminous warm-gold `emissive_glow` core (`>= 3x3x3`) and flanked
 *   by translucent warm glass lantern panes (`glassPanes: 4`) for bright dual-sided night visibility.
 * - Central grand palace lantern separated as a pivot-centered kinetic sub-mesh
 *   (`central_palace_lantern`, `mode: 'wind'`, `axis: [1, 0, 0]`, `position: {x, y, z}`, zero
 *   double-offset).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_twin_pillar_lantern_arch';

const VS = 0.03; // 33.3 voxels/m (~3.24m wide x 3.57m tall x 0.90m deep)
const W = 114; // 3.42m
const H = 122; // 3.66m
const D = 38; // 1.14m

// Nominal occupied center: x in [4, 110] -> 57.0; z in [7, 31] -> 19.0
const CX = 57;
const CZ = 19;
const LX = 20;
const RX = 94;

const LANTERN_NODE = 'central_palace_lantern';
const LANTERN_PIVOT = Object.freeze([57, 84, 19]);

const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_lantern_arch_lights',
    role: 'light',
    label: '点亮牌坊横梁下五盏大红鎏金六角宫灯照亮夜市入口',
    approachLocal: Object.freeze({ position: staticPos(57, 0, 36) }),
    contactLocal: Object.freeze({ position: staticPos(57, 72, 24) }),
    exitLocal: Object.freeze({ position: staticPos(57, 0, 40) }),
  }),
  Object.freeze({
    id: 'sock_arch_plaque_view',
    role: 'display',
    label: '仰望双层彩绘额枋正中鎏金匾额与蓝绿琉璃飞檐',
    approachLocal: Object.freeze({ position: staticPos(57, 0, 38) }),
    contactLocal: Object.freeze({ position: staticPos(57, 94, 24) }),
    exitLocal: Object.freeze({ position: staticPos(57, 0, 42) }),
  }),
  Object.freeze({
    id: 'sock_central_lantern_sway',
    role: 'control',
    label: '轻拨正中大红鎏金六角宫灯长穗随晚风摇曳生辉',
    approachLocal: Object.freeze({ position: staticPos(57, 0, 34) }),
    contactLocal: Object.freeze({ position: staticPos(57, 68, 22) }),
    exitLocal: Object.freeze({ position: staticPos(57, 0, 38) }),
  }),
  Object.freeze({
    id: 'sock_festival_gateway',
    role: 'station',
    label: '在青石抱鼓石双柱彩绘灯笼坊下步入主城繁华市集',
    approachLocal: Object.freeze({ position: staticPos(57, 0, 36) }),
    contactLocal: Object.freeze({ position: staticPos(57, 0, 19) }),
    exitLocal: Object.freeze({ position: staticPos(57, 0, 2) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'hub_social_exhibits_and_life',
  variantId: 'p5f_twin_pillar_lantern_arch',
  functionalSlotType: 'lighting',
  surfaceTopY: r4(84 * VS),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    label: '牌坊横梁正中大红鎏金六角宫灯与长穗',
    mode: 'wind',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.14,
    speed: 1.35,
    phase: 0.0,
    pivot: staticVec3(LANTERN_PIVOT[0], LANTERN_PIVOT[1], LANTERN_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_arch_festival_lights',
      kind: 'light',
      socket: 'sock_lantern_arch_lights',
      at: staticVec3(57, 74, 19),
    }),
    Object.freeze({
      id: 'port_arch_plaque_display',
      kind: 'display',
      socket: 'sock_arch_plaque_view',
      clearanceM: Object.freeze([0.92, 0.42, 0.24]),
      accepts: Object.freeze(['plaque', 'festival_banner', 'lantern', 'crest']),
      at: staticVec3(57, 94, 24),
    }),
    Object.freeze({
      id: 'port_central_lantern_control',
      kind: 'control',
      socket: 'sock_central_lantern_sway',
      node: LANTERN_NODE,
      at: staticVec3(LANTERN_PIVOT[0], LANTERN_PIVOT[1], LANTERN_PIVOT[2]),
    }),
    Object.freeze({
      id: 'port_festival_gateway_station',
      kind: 'station',
      domain: 'festival',
      socket: 'sock_festival_gateway',
      at: staticVec3(57, 0, 19),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '彩绘灯笼坊',
  nameEn: 'Grand Market Vermilion and Gilded Twin-Pillar Lantern Arch',
  category: 'furnishing',
  familyId: 'hub_social_exhibits_and_life',
  variantId: 'p5f_twin_pillar_lantern_arch',
  functionalSlotType: 'lighting',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Deterministic surface paint palette (evaluated at exact voxel coordinates)
const evalColor = (painter, x, y, z) => (typeof painter === 'function' ? painter(x, y, z) : painter);

const P = Object.freeze({
  stoneDark: paint('ashlar', 0x454d59),
  stoneMid: paint('ashlar', 0x646e7d),
  stoneLight: paint('ashlar', 0x8791a1),
  vermilionDeep: paint('timber', 0x7c1718),
  vermilionRich: paint('timber', 0xa81f20),
  vermilionBright: paint('glaze', 0xc92a28),
  goldDark: paint('metal', 0x997020),
  goldMid: paint('metal', 0xd4a438),
  goldBright: paint('metal', 0xf5d469),
  beamAzure: paint('glaze', 0x1e4d82),
  beamEmerald: paint('glaze', 0x1d6b52),
  plaqueIndigo: paint('ashlar', 0x171d29),
  tileTealDark: paint('tile', 0x175c5e),
  tileTealMid: paint('tile', 0x208280),
  tileEmerald: paint('tile', 0x2d9c84),
  tileHighlight: paint('tile', 0x4bb89e),
  ridgeGold: paint('tile', 0xdca832),
  silkCrimson: paint('silk', 0xb81d27),
  silkScarlet: paint('silk', 0xd92b34),
  tasselGold: paint('silk', 0xe8bc4d),
  ironDark: paint('metal', 0x2a2e36),
  lanternAmber: paint('glaze', 0xffb83d),
  lanternWarm: paint('glaze', 0xffd56e),
  lanternCore: paint('glaze', 0xfff3c9),
});

const PAINTER_MAT = new Map([
  [P.stoneDark, 'ashlar'],
  [P.stoneMid, 'ashlar'],
  [P.stoneLight, 'ashlar'],
  [P.vermilionDeep, 'timber'],
  [P.vermilionRich, 'timber'],
  [P.vermilionBright, 'glaze'],
  [P.goldDark, 'metal'],
  [P.goldMid, 'metal'],
  [P.goldBright, 'metal'],
  [P.beamAzure, 'glaze'],
  [P.beamEmerald, 'glaze'],
  [P.plaqueIndigo, 'ashlar'],
  [P.tileTealDark, 'tile'],
  [P.tileTealMid, 'tile'],
  [P.tileEmerald, 'tile'],
  [P.tileHighlight, 'tile'],
  [P.ridgeGold, 'tile'],
  [P.silkCrimson, 'silk'],
  [P.silkScarlet, 'silk'],
  [P.tasselGold, 'silk'],
  [P.ironDark, 'metal'],
  [P.lanternAmber, 'glaze'],
  [P.lanternWarm, 'glaze'],
  [P.lanternCore, 'glaze'],
]);

function setV(g, x, y, z, painter, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const c = evalColor(painter, ix, iy, iz);
  const resolvedMat = mat || PAINTER_MAT.get(painter) || 'ashlar';
  g.set(ix, iy, iz, c, resolvedMat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, painter, mat) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        setV(g, x, y, z, painter, mat);
      }
    }
  }
}

function fillCylY(g, cx, cz, y0, y1, r, painter, mat) {
  const r2 = r * r;
  for (let y = y0; y <= y1; y++) {
    for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx;
        const dz = z - cz;
        if (dx * dx + dz * dz <= r2) {
          setV(g, x, y, z, painter, mat);
        }
      }
    }
  }
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y++) {
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        if (g.get(x, y, z) !== 0) {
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
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return { minX, maxX, minY, maxY, minZ, maxZ, cx, cz };
}

function buildStonePedestalsAndPillars(g) {
  for (const px of [LX, RX]) {
    // 1) Stepped carved bluestone base plinth (y = 0..8)
    fillBox(g, px - 6, 0, CZ - 7, px + 6, 3, CZ + 7, P.stoneDark);
    fillBox(g, px - 5, 4, CZ - 6, px + 5, 6, CZ + 6, P.stoneMid);
    fillBox(g, px - 5, 7, CZ - 5, px + 5, 8, CZ + 5, P.stoneLight);

    // 2) Front & Back Carved Drum-Stone Buttresses (抱鼓石) anchored solidly at y = 0..14
    for (const dirZ of [-1, 1]) {
      const zBase = CZ + dirZ * 8;
      const zMin = Math.min(CZ + dirZ * 5, zBase + dirZ * 3);
      const zMax = Math.max(CZ + dirZ * 5, zBase + dirZ * 3);
      fillBox(g, px - 3, 0, zMin, px + 3, 5, zMax, P.stoneDark);
      // Circular stone drum relief rising from y = 5..14
      const drumCZ = CZ + dirZ * 8;
      for (let y = 5; y <= 14; y++) {
        for (let z = drumCZ - 3; z <= drumCZ + 3; z++) {
          const dy = y - 9.5;
          const dz = z - drumCZ;
          const d2 = dy * dy + dz * dz;
          if (d2 <= 14) {
            const col = d2 <= 4 ? P.stoneLight : d2 >= 9 ? P.stoneDark : P.stoneMid;
            fillBox(g, px - 2, y, z, px + 2, y, z, col);
          }
        }
      }
      // Stone bridge linking drum back into pillar base
      fillBox(g, px - 2, 4, Math.min(CZ, drumCZ), px + 2, 12, Math.max(CZ, drumCZ), P.stoneMid);
    }

    // 3) Vermilion Lacquered Pillar with Gilded Cloud-Scroll Relief (y = 9..96, r = 3.8)
    fillCylY(g, px, CZ, 9, 96, 3.8, P.vermilionRich);
    // Gilded bronze base & mid-height collars
    for (const cy of [10, 46, 78]) {
      fillCylY(g, px, CZ, cy, cy + 1, 4.2, P.goldBright, 'metal');
    }
    // Spiral gilded cloud-scroll relief wrapping up the vermilion shaft
    for (let y = 14; y <= 76; y += 2) {
      const ang = (y - 14) * 0.24;
      const gx = px + Math.round(Math.cos(ang) * 3.8);
      const gz = CZ + Math.round(Math.sin(ang) * 3.8);
      setV(g, gx, y, gz, P.goldBright, 'metal');
      setV(g, gx, y + 1, gz, P.goldMid, 'metal');
    }

    // 4) Painted Dougong Bracket Consoles (雕花彩绘斗拱) at pillar crown (y = 82..95)
    fillBox(g, px - 7, 83, CZ - 5, px + 7, 85, CZ + 5, P.beamEmerald);
    fillBox(g, px - 9, 86, CZ - 6, px + 9, 88, CZ + 6, P.vermilionBright);
    fillBox(g, px - 10, 89, CZ - 7, px + 10, 91, CZ + 7, P.goldBright, 'metal');
    fillBox(g, px - 11, 92, CZ - 7, px + 11, 95, CZ + 7, P.beamAzure);
  }
}

function buildPaintedBeamsPlaqueAndPennons(g) {
  // 1) Lower Main Painted Architrave Beam (下层彩绘额枋, x: 10..104, y: 84..90, z: 16..22)
  fillBox(g, 10, 84, 16, 104, 90, 22, P.vermilionRich);
  // Azure-blue & emerald-green painted cloud bands along front & back beam faces
  fillBox(g, 12, 85, 16, 102, 85, 16, P.goldBright, 'metal');
  fillBox(g, 12, 85, 22, 102, 85, 22, P.goldBright, 'metal');
  fillBox(g, 12, 87, 16, 102, 88, 16, P.beamAzure);
  fillBox(g, 12, 87, 22, 102, 88, 22, P.beamAzure);
  for (let x = 14; x <= 100; x += 6) {
    fillBox(g, x, 87, 16, x + 2, 88, 16, P.beamEmerald);
    fillBox(g, x, 87, 22, x + 2, 88, 22, P.beamEmerald);
    setV(g, x + 1, 87, 15, P.goldBright, 'metal');
    setV(g, x + 1, 87, 23, P.goldBright, 'metal');
  }
  fillBox(g, 10, 90, 15, 104, 90, 23, P.goldMid, 'metal');

  // 2) Upper Frieze Beam & Carved Lattice Struts (上层雕花额枋, x: 10..104, y: 94..99, z: 15..23)
  fillBox(g, 10, 94, 15, 104, 99, 23, P.vermilionDeep);
  fillBox(g, 12, 95, 15, 102, 97, 15, P.beamEmerald);
  fillBox(g, 12, 95, 23, 102, 97, 23, P.beamEmerald);
  fillBox(g, 10, 98, 15, 104, 99, 23, P.goldBright, 'metal');
  // Carved gilded lattice struts connecting lower and upper beams
  for (const sx of [29, 36, 42, 72, 78, 85]) {
    fillBox(g, sx, 90, 17, sx + 1, 94, 21, P.goldMid, 'metal');
  }
  // Curved vermilion-gold inner arch braces under lower beam at pillars
  for (let i = 0; i <= 7; i++) {
    fillBox(g, LX + 3 + i, 76 + i, 18, LX + 4 + i, 77 + i, 20, P.goldMid, 'metal');
    fillBox(g, RX - 4 - i, 76 + i, 18, RX - 3 - i, 77 + i, 20, P.goldMid, 'metal');
  }

  // 3) Central Gilded Imperial Nameplate Plaque (正中鎏金匾额, x: 43..71, y: 88..99, z: 14..24)
  fillBox(g, 43, 88, 14, 71, 99, 24, P.goldBright, 'metal');
  fillBox(g, 45, 90, 14, 69, 97, 14, P.plaqueIndigo); // rear dark lacquer board
  fillBox(g, 45, 90, 24, 69, 97, 24, P.plaqueIndigo); // front dark lacquer board
  // Raised gilded calligraphy glyphs on both front (+Z=24..25) and back (-Z=13..14) faces
  for (const gz of [13, 25]) {
    for (const cx of [49, 55, 61, 66]) {
      fillBox(g, cx - 1, 91, gz, cx + 1, 96, gz, P.goldBright, 'metal');
      setV(g, cx, 93, gz, P.plaqueIndigo);
      setV(g, cx, 95, gz, P.plaqueIndigo);
    }
  }

  // 4) Festive Solid-Voxel Hanging Crimson-Gold Side Pennons (纯实体微体素彩绘挂旗)
  for (const fx of [11, 100]) {
    fillBox(g, fx, 82, 18, fx + 3, 84, 20, P.goldBright, 'metal'); // brass hanger rod
    fillBox(g, fx, 68, 18, fx + 3, 82, 20, P.silkCrimson);
    fillBox(g, fx + 1, 70, 18, fx + 2, 80, 20, P.silkScarlet);
    fillBox(g, fx + 1, 73, 17, fx + 2, 77, 21, P.tasselGold); // gilded diamond motif
    // Swallowtail gold-fringed bottom tips
    fillBox(g, fx, 65, 18, fx, 68, 20, P.tasselGold);
    fillBox(g, fx + 3, 65, 18, fx + 3, 68, 20, P.tasselGold);
  }
}

function buildGlazedTileFlyingEavesRoof(g) {
  // 1) Central Main Glazed-Tile Roof with Upturned Flying Eaves (x: 24..90, y: 100..118, z: 9..29)
  for (let tier = 0; tier <= 14; tier++) {
    const ry = 100 + tier;
    const halfZ = Math.max(1, Math.round(10 - tier * 0.65));
    const xStart = 24 + Math.floor(tier * 0.45);
    const xEnd = 90 - Math.floor(tier * 0.45);
    for (let x = xStart; x <= xEnd; x++) {
      // Gentle upward flare toward left/right flying-eave tips
      const edgeDist = Math.min(x - xStart, xEnd - x);
      const liftY = edgeDist < 5 && tier < 5 ? Math.round((5 - edgeDist) * 0.55) : 0;
      for (let z = CZ - halfZ; z <= CZ + halfZ; z++) {
        const isRib = x % 3 === 0;
        const isEaveEdge = Math.abs(z - CZ) === halfZ;
        const col = isEaveEdge
          ? P.tileHighlight
          : isRib
            ? P.tileTealDark
            : tier % 2 === 0
              ? P.tileTealMid
              : P.tileEmerald;
        setV(g, x, ry + liftY, z, col);
      }
    }
  }
  // Golden imperial roof ridge beam (y = 115..117, x = 30..84, z = 18..20)
  fillBox(g, 30, 115, 18, 84, 117, 20, P.ridgeGold);
  fillBox(g, 32, 118, 19, 82, 118, 19, P.goldBright, 'metal');
  // Upturned gilded chiwen finials at ridge ends (x = 29 & 85, y = 116..121)
  for (const fx of [29, 85]) {
    fillBox(g, fx - 1, 115, 18, fx + 1, 119, 20, P.goldMid, 'metal');
    fillBox(g, fx, 120, 18, fx, 121, 20, P.goldBright, 'metal');
  }

  // 2) Left & Right Flanking Side Pavilion Sub-Roofs (x: 4..25 and x: 89..110, y: 96..108)
  for (const [x0, x1] of [[4, 25], [89, 110]]) {
    for (let tier = 0; tier <= 8; tier++) {
      const ry = 96 + tier;
      const halfZ = Math.max(1, Math.round(8 - tier * 0.78));
      const xs = x0 + Math.floor(tier * 0.5);
      const xe = x1 - Math.floor(tier * 0.5);
      for (let x = xs; x <= xe; x++) {
        const isOuter = x0 < 50 ? x - xs < 4 : xe - x < 4;
        const liftY = isOuter && tier < 4 ? 2 : 0;
        for (let z = CZ - halfZ; z <= CZ + halfZ; z++) {
          const isRib = x % 3 === 0;
          const col = isRib ? P.tileTealDark : tier % 2 === 0 ? P.tileTealMid : P.tileEmerald;
          setV(g, x, ry + liftY, z, col);
        }
      }
    }
    // Side ridge cap & golden corner finial
    fillBox(g, x0 + 4, 105, 18, x1 - 4, 106, 20, P.ridgeGold);
    const tipX = x0 < 50 ? x0 + 3 : x1 - 3;
    fillBox(g, tipX, 106, 18, tipX, 109, 20, P.goldBright, 'metal');
  }
}

function buildStaticPalaceLanterns(g) {
  // Four symmetrical crimson-gold hexagonal palace lanterns with long tassels at x = 32, 44, 70, 82
  for (const lx of [32, 44, 70, 82]) {
    // Gilded suspension chain rod down from lower beam (y = 78..84)
    fillBox(g, lx, 78, CZ, lx, 84, CZ, P.goldBright, 'metal');
    // Hexagonal gilded upper eaves cap (y = 76..78)
    fillBox(g, lx - 3, 76, CZ - 3, lx + 3, 77, CZ + 3, P.goldMid, 'metal');
    fillBox(g, lx - 2, 78, CZ - 2, lx + 2, 78, CZ + 2, P.goldBright, 'metal');
    // Four corner gilded lantern ribs + crimson lacquer top/bottom trim (y = 69..75)
    for (const dx of [-3, 3]) {
      for (const dz of [-3, 3]) {
        fillBox(g, lx + dx, 69, CZ + dz, lx + dx, 75, CZ + dz, P.goldBright, 'metal');
      }
    }
    fillBox(g, lx - 3, 75, CZ - 3, lx + 3, 75, CZ + 3, P.silkCrimson);
    fillBox(g, lx - 3, 69, CZ - 3, lx + 3, 69, CZ + 3, P.silkCrimson);
    // Luminous warm golden-amber lantern core (5x5x5 >= 3x3x3, bright from front, back, and sides)
    fillBox(g, lx - 2, 70, CZ - 2, lx + 2, 74, CZ + 2, P.lanternAmber, 'emissive_glow');
    fillBox(g, lx - 1, 71, CZ - 1, lx + 1, 73, CZ + 1, P.lanternCore, 'emissive_glow');
    // Hexagonal gilded bottom base cup (y = 67..68)
    fillBox(g, lx - 3, 68, CZ - 3, lx + 3, 68, CZ + 3, P.goldBright, 'metal');
    fillBox(g, lx - 2, 67, CZ - 2, lx + 2, 67, CZ + 2, P.goldDark, 'metal');
    // Long crimson-and-gold braided palace tassel (y = 60..66)
    setV(g, lx, 66, CZ, P.goldBright, 'metal');
    fillBox(g, lx, 62, CZ, lx, 65, CZ, P.silkScarlet);
    fillBox(g, lx, 60, CZ, lx, 61, CZ, P.tasselGold);
  }
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.38,
    metalness: 0.56,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] = r4(pos[i] - ox);
      pos[i + 1] = r4(pos[i + 1] - oy);
      pos[i + 2] = r4(pos[i + 2] - oz);
    }
    if (!buf.materialKey) buf.materialKey = 'standard';
    buf.name = buf.materialKey;
  }
  return {
    name,
    isBone: true,
    position: { x: pivotObj.x, y: pivotObj.y, z: pivotObj.z },
    pivot: [pivotObj.x, pivotObj.y, pivotObj.z],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function buildCentralPalaceLanternGrid() {
  // Grand central imperial hexagonal palace lantern (11w x 24h x 11d) hanging from top pivot
  const sg = new VoxelCraftGrid(11, 24, 11, { voxelSizeMeters: VS });
  const cx = 5;
  const cz = 5;
  // Suspension chain from top pivot (y = 19..23)
  fillBox(sg, cx, 19, cz, cx, 23, cz, P.goldBright, 'metal');
  // Ornate gilded hexagonal canopy eaves (y = 16..18)
  fillBox(sg, 1, 16, 1, 9, 17, 9, P.goldMid, 'metal');
  fillBox(sg, 2, 18, 2, 8, 18, 8, P.goldBright, 'metal');
  // Four gilded corner ribs + crimson lacquer top/bottom trim (y = 9..15)
  for (const rx of [1, 9]) {
    for (const rz of [1, 9]) {
      fillBox(sg, rx, 9, rz, rx, 15, rz, P.goldBright, 'metal');
    }
  }
  fillBox(sg, 1, 15, 1, 9, 15, 9, P.silkCrimson);
  fillBox(sg, 1, 9, 1, 9, 9, 9, P.silkCrimson);
  // Large luminous warm-gold core (5x5x5 >= 3x3x3)
  fillBox(sg, 3, 10, 3, 7, 14, 7, P.lanternWarm, 'emissive_glow');
  fillBox(sg, 4, 11, 4, 6, 13, 6, P.lanternCore, 'emissive_glow');
  // Bottom gilded hexagonal cup (y = 7..8)
  fillBox(sg, 1, 8, 1, 9, 8, 9, P.goldBright, 'metal');
  fillBox(sg, 2, 7, 2, 8, 7, 8, P.goldDark, 'metal');
  // Long braided imperial crimson-gold tassel (y = 0..6)
  fillBox(sg, cx, 5, cz, cx, 6, cz, P.goldBright, 'metal');
  fillBox(sg, cx, 2, cz, cx, 4, cz, P.silkScarlet);
  fillBox(sg, cx, 0, cz, cx, 1, cz, P.tasselGold);
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;

  const g = grid(W, H, D, VS);
  buildStonePedestalsAndPillars(g);
  buildPaintedBeamsPlaqueAndPennons(g);
  buildGlazedTileFlyingEavesRoof(g);
  buildStaticPalaceLanterns(g);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 warm translucent silk-glass lantern panes framing front & back of inner flanking lanterns
  const lanternY = toY(72);
  const paneSize = r4(5.8 * VS);
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'lantern_inner_left_front',
      position: Object.freeze([toX(44), lanternY, toZ(22.2)]),
      size: Object.freeze([paneSize, paneSize]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe4a8,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'lantern_inner_left_back',
      position: Object.freeze([toX(44), lanternY, toZ(15.8)]),
      size: Object.freeze([paneSize, paneSize]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xffe4a8,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'lantern_inner_right_front',
      position: Object.freeze([toX(70), lanternY, toZ(22.2)]),
      size: Object.freeze([paneSize, paneSize]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe4a8,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'lantern_inner_right_back',
      position: Object.freeze([toX(70), lanternY, toZ(15.8)]),
      size: Object.freeze([paneSize, paneSize]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xffe4a8,
      opacity: 0.34,
    }),
  ]);

  const lanternPivotObj = {
    x: toX(LANTERN_PIVOT[0]),
    y: toY(LANTERN_PIVOT[1]),
    z: toZ(LANTERN_PIVOT[2]),
  };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      ...kineticParts[0],
      pivot: Object.freeze([lanternPivotObj.x, lanternPivotObj.y, lanternPivotObj.z]),
    }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.44,
    metalness: 0.36,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const lanternNode = buildKineticSubNode(LANTERN_NODE, buildCentralPalaceLanternGrid(), lanternPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'top',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    lanternNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    if (targetName === LANTERN_NODE) return lanternNode;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
