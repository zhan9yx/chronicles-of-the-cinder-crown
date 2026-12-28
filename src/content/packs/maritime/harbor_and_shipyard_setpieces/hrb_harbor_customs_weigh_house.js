/**
 * @file src/content/packs/maritime/harbor_and_shipyard_setpieces/hrb_harbor_customs_weigh_house.js
 * Wave 9C-1 Maritime Setpiece 3/4: `hrb_harbor_customs_weigh_house`
 * (Harbor Customs Weigh House / 灰港码头海关过磅税屋)
 *
 * Sculpted at 0.05m micro-voxel pitch (~4.8m x 4.0m x 4.6m):
 * - Dressed Greyharbor cobblestone quay apron & damp granite plinth sockle with corner quoins.
 * - Compact timber-and-stone tollhouse: lower ashlar masonry, upper half-timber oak frame
 *   over weathered coastal lime plaster, steep overlapping blue-slate tile roof with exposed
 *   rafter tails, stone chimney stack, front dormer gable, and brass customs crest.
 * - Recessed 3-vox-deep manifest desk window with projecting counter ledge, brass ledger tray,
 *   rolled parchment manifest, open shutters, mullioned backlit glazing, and striped canvas awning.
 * - Recessed arched oak clerk doorway with iron strap hinges & hanging brass customs lantern.
 * - Protruding oak truss & balanced brass cargo weigh-beam suspending twin chain-hung pans
 *   (stacked brass counterbalance weights + corded merchant tea-crate).
 * - Cast-iron dockside mooring bollard with looped hawser rope and 3 banded coopered spice barrels.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static fluids.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'hrb_harbor_customs_weigh_house';
export const VOXEL_SIZE = 0.05;

const DIM_X = 108;
const DIM_Y = 100;
const DIM_Z = 92;

// Exactly 12 canonical keys from semantic_material_table.json (zero matte_voxel, zero fluids)
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'endgrain',
  'iron',
  'brass',
  'fabric',
  'glass',
  'emissive_rune',
  'thatch',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '灰港码头海关过磅税屋',
  nameEn: 'Harbor Customs Weigh House',
  lore: '灰港南岸板岩斜顶的石木结构海关过磅税屋，前檐伸出黄铜货运平衡秤臂与吊盘，设有内凹货运单据窗口与条纹帆布雨篷，码头空地立有铸铁系缆桩与香料桶堆。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'customs_weigh_house',
  polityId: 'kingdom_greyharbor_south',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 1,
  hasDormers: true,
  hasChimney: true,
  windowStyle: 'mullioned_counter',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
  tags: Object.freeze([
    'harbor_and_shipyard_setpieces',
    'customs_house',
    'weigh_beam',
    'greyharbor',
    'coastal_harbor',
    'coastal_saltmarsh_harbor',
    'kingdom_greyharbor_south',
    'maritime',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_customs_manifest_window',
    role: 'interact',
    portId: 'manifest_window',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 0.4, z: 1.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 0.4, z: 1.15 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 0.4, z: 1.85 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_customs_weigh_scale',
    role: 'operate',
    portId: 'cargo_scale',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 0.4, z: 1.6 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 0.4, z: 1.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 0.4, z: 1.7 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_customs_door',
    role: 'enter',
    portId: 'clerk_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.05, y: 0.4, z: 1.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.05, y: 0.4, z: 1.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.05, y: 0.4, z: 1.85 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'manifest_window', kind: 'clue', socket: 'sock_customs_manifest_window', at: Object.freeze([-1.15, 0.4, 1.15]) }),
    Object.freeze({ id: 'cargo_scale', kind: 'control', socket: 'sock_customs_weigh_scale', at: Object.freeze([1.25, 0.4, 1.0]) }),
    Object.freeze({ id: 'clerk_door', kind: 'control', socket: 'sock_customs_door', at: Object.freeze([0.05, 0.4, 1.0]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function drawBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(len * 2.1));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r + 0.45);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.2) {
            const px = Math.round(cx + ox);
            const py = Math.round(cy + oy);
            const pz = Math.round(cz + oz);
            if (g.inBounds(px, py, pz)) {
              g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
            }
          }
        }
      }
    }
  }
}

function drawSpiceBarrel(g, cx, cz, y0, rBase, h, pWood, pIron, bandHex, openSpiceHex = null) {
  for (let y = y0; y <= y0 + h - 1; y += 1) {
    const t = (y - y0) / Math.max(1, h - 1);
    const r = rBase + Math.sin(t * Math.PI) * 0.9;
    const isHoop = y === y0 + 2 || y === y0 + h - 3 || y === y0 + Math.floor(h * 0.5);
    const isBand = y >= y0 + 4 && y <= y0 + 6;
    const isTop = y === y0 + h - 1;
    for (let oz = -Math.ceil(r + 1); oz <= Math.ceil(r + 1); oz += 1) {
      for (let ox = -Math.ceil(r + 1); ox <= Math.ceil(r + 1); ox += 1) {
        const d = Math.hypot(ox, oz);
        if (d <= r + 0.1) {
          const px = Math.round(cx + ox);
          const pz = Math.round(cz + oz);
          if (!g.inBounds(px, y, pz)) continue;
          if (openSpiceHex !== null && isTop && d < r - 0.9) {
            g.set(px, y, pz, shadeColorHex(openSpiceHex, d < 2.2 ? 1.08 : 0.95), 'fabric');
            if (d < 2.5) g.set(px, y + 1, pz, shadeColorHex(openSpiceHex, 1.1), 'fabric');
          } else if (isHoop && d >= r - 0.95) {
            g.set(px, y, pz, pIron(px, y, pz), 'iron');
          } else if (isBand && d >= r - 0.95) {
            g.set(px, y, pz, bandHex, 'fabric');
          } else {
            g.set(px, y, pz, pWood(px, y, pz), 'timber');
          }
        }
      }
    }
  }
}

function createPalettes() {
  return {
    stoneXY: paint('ashlar', 0x5c636b, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.14 }),
    stoneZY: paint('ashlar', 0x555c64, { plane: 'zy', courseH: 5, blockD: 10, variance: 0.14 }),
    stoneWet: paint('ashlar', 0x353c42, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.12 }),
    apronXZ: paint('ashlar', 0x73777b, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.13 }),
    ashlar: paint('ashlar', 0x8e9294, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.10 }),
    coping: paint('ashlar', 0x9fa3a3, { plane: 'xz', blockW: 8, blockD: 6, variance: 0.09 }),
    plasterXY: paint('plaster', 0xd5ccb8, { plane: 'xy', variance: 0.08 }),
    plasterZY: paint('plaster', 0xcdc4b0, { plane: 'zy', variance: 0.08 }),
    timberDark: paint('timber', 0x423023, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.11 }),
    timberMid: paint('timber', 0x6b4d34, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.12 }),
    timberCrate: paint('timber', 0x9a7750, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.12 }),
    endgrain: paint('endgrain', 0xb69062, { variance: 0.09 }),
    slateXY: paint('tile', 0x374759, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.13 }),
    slateZY: paint('tile', 0x324152, { plane: 'zy', courseH: 4, blockW: 6, variance: 0.13 }),
    slateRidge: paint('tile', 0x526578, { plane: 'xz', courseH: 3, blockW: 5, variance: 0.10 }),
    iron: paint('metal', 0x2f343a, { variance: 0.10 }),
    brass: paint('metal', 0xd4a33d, { variance: 0.08 }),
    brassBright: paint('metal', 0xeac262, { variance: 0.07 }),
    awningBlue: paint('silk', 0x355873, { variance: 0.08 }),
    awningCream: paint('silk', 0xdcd3bf, { variance: 0.07 }),
    parchment: paint('plaster', 0xe2d5b2, { variance: 0.06 }),
    rope: paint('thatch', 0xb49664, { variance: 0.11 }),
    lampCore: (x, y, z) => ((y & 1) === 0 ? 0xffd15c : 0xffe9a3),
  };
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // Footprint ~96 x 80 vox (4.8m x 4.0m): X = 6..101, Z = 6..85
  const AX0 = 6;
  const AX1 = 101;
  const AZ0 = 6;
  const AZ1 = 85;
  const DECK_Y = 7;

  // 1. Greyharbor dressed stone quay apron & damp base sockle (y = 0..7)
  g.box(AX0, 0, AZ0, AX1, 2, AZ1, pal.stoneWet, 'stone');
  g.box(AX0, 3, AZ0, AX1, DECK_Y - 1, AZ1, pal.stoneXY, 'stone');
  g.box(AX0 + 1, DECK_Y, AZ0 + 1, AX1 - 1, DECK_Y, AZ1 - 1, pal.apronXZ, 'ashlar');
  // Dressed curb coping border
  g.box(AX0, DECK_Y, AZ0, AX1, DECK_Y, AZ0 + 2, pal.coping, 'ashlar');
  g.box(AX0, DECK_Y, AZ1 - 2, AX1, DECK_Y, AZ1, pal.coping, 'ashlar');
  g.box(AX0, DECK_Y, AZ0, AX0 + 2, DECK_Y, AZ1, pal.coping, 'ashlar');
  g.box(AX1 - 2, DECK_Y, AZ0, AX1, DECK_Y, AZ1, pal.coping, 'ashlar');

  // 2. Customs tollhouse main shell (left-of-center: X = 12..75, Z = 10..63 -> 3.2m x 2.7m)
  const BX0 = 12;
  const BX1 = 75;
  const BZ0 = 10;
  const BZ1 = 63;
  const LOWER_TOP = 30;
  const EAVE_Y = 58;
  const MID_Z = Math.round((BZ0 + BZ1) * 0.5);

  // Solid base plinth sockle + lower dressed Greyharbor ashlar walls (y = 8..30)
  g.box(BX0 - 1, DECK_Y + 1, BZ0 - 1, BX1 + 1, 12, BZ1 + 1, pal.stoneWet, 'stone');
  // Front & rear lower masonry
  g.box(BX0, 13, BZ1 - 3, BX1, LOWER_TOP, BZ1, pal.stoneXY, 'stone');
  g.box(BX0, 13, BZ0, BX1, LOWER_TOP, BZ0 + 3, pal.stoneXY, 'stone');
  // Left & right lower masonry
  g.box(BX0, 13, BZ0, BX0 + 3, LOWER_TOP, BZ1, pal.stoneZY, 'stone');
  g.box(BX1 - 3, 13, BZ0, BX1, LOWER_TOP, BZ1, pal.stoneZY, 'stone');
  // Interior dark stone floor slab + fill box to stay watertight
  g.box(BX0 + 4, 13, BZ0 + 4, BX1 - 4, LOWER_TOP, BZ1 - 4, pal.stoneWet, 'stone');

  // Alternating long-short corner ashlar quoins
  for (let y = 13; y <= LOWER_TOP; y += 4) {
    const longX = (Math.floor((y - 13) / 4) & 1) === 0;
    const dx = longX ? 5 : 3;
    const dz = longX ? 3 : 5;
    for (const [cx, sx] of [[BX0 - 1, 1], [BX1 + 1, -1]]) {
      for (const [cz, sz] of [[BZ0 - 1, 1], [BZ1 + 1, -1]]) {
        g.box(Math.min(cx, cx + sx * dx), y, Math.min(cz, cz + sz * dz), Math.max(cx, cx + sx * dx), Math.min(LOWER_TOP, y + 3), Math.max(cz, cz + sz * dz), pal.ashlar, 'ashlar');
      }
    }
  }
  // Dressed belt stringcourse between stone base and half-timber storey
  g.box(BX0 - 1, LOWER_TOP, BZ0 - 1, BX1 + 1, LOWER_TOP + 2, BZ1 + 1, pal.coping, 'ashlar');

  // Upper half-timber storey (y = 33..57, overhanging 1 vox on jetty corbels!)
  const UX0 = BX0 - 1;
  const UX1 = BX1 + 1;
  const UZ0 = BZ0 - 1;
  const UZ1 = BZ1 + 1;
  // Projecting oak jetty corbel brackets along front/rear
  for (let x = BX0 + 4; x <= BX1 - 4; x += 10) {
    g.box(x - 1, LOWER_TOP - 1, BZ1, x + 1, LOWER_TOP + 2, BZ1 + 2, pal.timberDark, 'timber');
    g.box(x - 1, LOWER_TOP - 1, BZ0 - 2, x + 1, LOWER_TOP + 2, BZ0, pal.timberDark, 'timber');
  }
  // Plaster infill shell + core
  g.box(UX0 + 1, LOWER_TOP + 3, UZ0 + 1, UX1 - 1, EAVE_Y - 1, UZ1 - 1, pal.plasterXY, 'plaster');
  g.box(UX0, LOWER_TOP + 3, UZ0, UX1, EAVE_Y - 1, UZ0 + 1, pal.plasterXY, 'plaster');
  g.box(UX0, LOWER_TOP + 3, UZ1 - 1, UX1, EAVE_Y - 1, UZ1, pal.plasterXY, 'plaster');
  g.box(UX0, LOWER_TOP + 3, UZ0, UX0 + 1, EAVE_Y - 1, UZ1, pal.plasterZY, 'plaster');
  g.box(UX1 - 1, LOWER_TOP + 3, UZ0, UX1, EAVE_Y - 1, UZ1, pal.plasterZY, 'plaster');

  // Exposed dark oak corner posts, vertical studs, mid-rail, top wall plate & diagonal braces
  for (const px of [UX0, UX0 + 16, UX0 + 34, UX0 + 50, UX1]) {
    g.box(Math.max(UX0, px - 1), LOWER_TOP + 3, UZ1, Math.min(UX1, px + 1), EAVE_Y, UZ1 + 1, pal.timberDark, 'timber');
    g.box(Math.max(UX0, px - 1), LOWER_TOP + 3, UZ0 - 1, Math.min(UX1, px + 1), EAVE_Y, UZ0, pal.timberDark, 'timber');
  }
  for (const pz of [UZ0, UZ0 + 18, UZ0 + 36, UZ1]) {
    g.box(UX0 - 1, LOWER_TOP + 3, Math.max(UZ0, pz - 1), UX0, EAVE_Y, Math.min(UZ1, pz + 1), pal.timberDark, 'timber');
    g.box(UX1, LOWER_TOP + 3, Math.max(UZ0, pz - 1), UX1 + 1, EAVE_Y, Math.min(UZ1, pz + 1), pal.timberDark, 'timber');
  }
  // Horizontal sill plate & wall plate timber bands
  g.box(UX0 - 1, LOWER_TOP + 3, UZ0 - 1, UX1 + 1, LOWER_TOP + 4, UZ1 + 1, pal.timberDark, 'timber');
  g.box(UX0 - 1, EAVE_Y - 2, UZ0 - 1, UX1 + 1, EAVE_Y, UZ1 + 1, pal.timberDark, 'timber');
  // Diagonal corner timber braces on upper walls (front & back & right gable)
  drawBeam(g, [UX0 + 1, LOWER_TOP + 4, UZ1 + 1], [UX0 + 12, EAVE_Y - 3, UZ1 + 1], 0.95, 0.95, pal.timberDark, 'timber');
  drawBeam(g, [UX1 - 1, LOWER_TOP + 4, UZ1 + 1], [UX1 - 12, EAVE_Y - 3, UZ1 + 1], 0.95, 0.95, pal.timberDark, 'timber');
  drawBeam(g, [UX0 + 1, LOWER_TOP + 4, UZ0 - 1], [UX0 + 14, EAVE_Y - 3, UZ0 - 1], 0.95, 0.95, pal.timberDark, 'timber');
  drawBeam(g, [UX1 - 1, LOWER_TOP + 4, UZ0 - 1], [UX1 - 14, EAVE_Y - 3, UZ0 - 1], 0.95, 0.95, pal.timberDark, 'timber');
  drawBeam(g, [UX1 + 1, LOWER_TOP + 4, UZ0 + 2], [UX1 + 1, EAVE_Y - 3, UZ0 + 16], 0.95, 0.95, pal.timberDark, 'timber');
  drawBeam(g, [UX1 + 1, LOWER_TOP + 4, UZ1 - 2], [UX1 + 1, EAVE_Y - 3, UZ1 - 16], 0.95, 0.95, pal.timberDark, 'timber');

  // 3. Steep Greyharbor blue-slate pitched roof (ridge along X, y = 57..89) with exposed rafters
  const RIDGE_Y = 87;
  const ROOF_SPAN = (UZ1 - UZ0) * 0.5 + 6;
  // Gable triangle plaster walls on left (-X) and right (+X)
  for (let y = EAVE_Y; y <= RIDGE_Y; y += 1) {
    const t = (y - EAVE_Y) / (RIDGE_Y - EAVE_Y);
    const halfZ = Math.round((MID_Z - UZ0) * (1 - t));
    if (halfZ >= 1) {
      g.box(UX0, y, MID_Z - halfZ, UX0 + 1, y, MID_Z + halfZ, pal.plasterZY, 'plaster');
      g.box(UX1 - 1, y, MID_Z - halfZ, UX1, y, MID_Z + halfZ, pal.plasterZY, 'plaster');
      // Timber barge-frame vertical king-post & collar on +X gable
      if (y === 68) {
        g.box(UX1, y - 1, MID_Z - halfZ, UX1 + 1, y + 1, MID_Z + halfZ, pal.timberDark, 'timber');
      }
      g.box(UX1, y, MID_Z - 1, UX1 + 1, y, MID_Z + 1, pal.timberDark, 'timber');
    }
  }
  // Overhanging slate roof slopes (4 vox thick so LOD1 stays watertight!)
  for (let x = UX0 - 5; x <= UX1 + 5; x += 1) {
    for (let dz = 0; dz <= Math.ceil(ROOF_SPAN); dz += 1) {
      const t = dz / ROOF_SPAN;
      const ry = Math.round(RIDGE_Y - t * (RIDGE_Y - (EAVE_Y - 3)));
      for (const s of [-1, 1]) {
        const z = MID_Z + s * dz;
        g.box(x, ry - 2, z, x, ry + 1, z, pal.slateXY, 'tile');
        // Shingle course shadow step every 4 voxels down slope
        if (dz % 4 === 0) {
          g.set(x, ry + 2, z, shadeColorHex(pal.slateXY(x, ry + 2, z), 0.85), 'tile');
        }
      }
    }
    // Exposed projecting oak rafter tails beneath front/rear eaves
    if ((x - UX0) % 6 === 0) {
      g.box(x, EAVE_Y - 4, UZ1 + 1, x + 1, EAVE_Y - 2, UZ1 + 6, pal.timberMid, 'timber');
      g.box(x, EAVE_Y - 4, UZ0 - 6, x + 1, EAVE_Y - 2, UZ0 - 1, pal.timberMid, 'timber');
      g.set(x, EAVE_Y - 3, UZ1 + 6, pal.endgrain(x, EAVE_Y - 3, UZ1 + 6), 'endgrain');
      g.set(x, EAVE_Y - 3, UZ0 - 6, pal.endgrain(x, EAVE_Y - 3, UZ0 - 6), 'endgrain');
    }
    // Raised slate ridge cap tiles + brass cresting finials
    g.box(x, RIDGE_Y + 1, MID_Z - 2, x, RIDGE_Y + 3, MID_Z + 2, pal.slateRidge, 'tile');
    if (x % 8 === 0) {
      g.box(x, RIDGE_Y + 4, MID_Z - 1, x + 1, RIDGE_Y + 4, MID_Z + 1, pal.brass, 'brass');
    }
  }
  // Ornate brass roof finials at left and right gable ridge ends (top y = 92 -> 4.60m!)
  for (const fx of [UX0 - 4, UX1 + 4]) {
    g.box(fx - 1, RIDGE_Y + 2, MID_Z - 1, fx + 1, RIDGE_Y + 5, MID_Z + 1, pal.brass, 'brass');
    g.box(fx, RIDGE_Y + 5, MID_Z, fx, RIDGE_Y + 5, MID_Z, pal.brassBright, 'brass');
  }
  // Stone bargeboards & heavy rear-left gable chimney rising cleanly to y = 91 (~4.55m)
  const chX0 = BX0 + 4;
  const chZ0 = BZ0 + 2;
  g.box(chX0, EAVE_Y - 4, chZ0, chX0 + 10, 88, chZ0 + 9, pal.stoneXY, 'stone');
  g.box(chX0 - 1, 86, chZ0 - 1, chX0 + 11, 88, chZ0 + 10, pal.coping, 'ashlar');
  g.box(chX0 + 1, 89, chZ0 + 1, chX0 + 9, 90, chZ0 + 8, pal.ashlar, 'ashlar');
  g.clearBox(chX0 + 3, 88, chZ0 + 3, chX0 + 7, 90, chZ0 + 6);
  // Corner ashlar quoins up chimney
  for (let y = 60; y <= 84; y += 5) {
    g.box(chX0 - 1, y, chZ0 - 1, chX0 + 1, y + 2, chZ0 + 1, pal.ashlar, 'ashlar');
  }

  // Front pitched dormer gable facing +Z with recessed circular customs brass medallion
  const dormX = 43;
  for (let dy = 0; dy <= 16; dy += 1) {
    const hw = Math.max(0, 10 - Math.round(dy * 0.62));
    g.box(dormX - hw, 62 + dy, MID_Z + 8, dormX + hw, 62 + dy, UZ1 + 3, pal.plasterXY, 'plaster');
    if (hw >= 1) {
      g.box(dormX - hw - 1, 62 + dy, MID_Z + 6, dormX - hw, 63 + dy, UZ1 + 5, pal.slateZY, 'tile');
      g.box(dormX + hw, 62 + dy, MID_Z + 6, dormX + hw + 1, 63 + dy, UZ1 + 5, pal.slateZY, 'tile');
    }
  }
  // Dormer window aperture + brass scale crest medallion above
  g.clearBox(dormX - 3, 64, UZ1 + 1, dormX + 3, 71, UZ1 + 4);
  g.box(dormX - 3, 64, UZ1 + 1, dormX + 3, 71, UZ1 + 1, pal.lampCore, 'emissive_rune');
  g.box(dormX - 3, 64, UZ1 + 2, dormX + 3, 71, UZ1 + 2, 0xd9eef4, 'glass');
  g.box(dormX, 64, UZ1 + 2, dormX, 71, UZ1 + 3, pal.timberDark, 'timber');
  g.box(dormX - 3, 68, UZ1 + 2, dormX + 3, 68, UZ1 + 3, pal.timberDark, 'timber');
  g.box(dormX - 4, 63, UZ1 + 2, dormX + 4, 63, UZ1 + 4, pal.timberDark, 'timber');
  g.ellipsoid(dormX, 74, UZ1 + 4, 2.2, 2.2, 1.0, pal.brass, 'brass');

  // 4. Recessed manifest desk window (+Z face, X = 18..38, Y = 22..44) + striped canvas awning
  const winX0 = 17;
  const winX1 = 35;
  const winY0 = 25;
  const winY1 = 44;
  // Carve deep 3-vox recess
  g.clearBox(winX0, winY0, BZ1 - 3, winX1, winY1, BZ1 + 1);
  // Warm backlit mullioned glazing behind counter
  g.box(winX0, winY0, BZ1 - 3, winX1, winY1, BZ1 - 3, pal.lampCore, 'emissive_rune');
  g.box(winX0, winY0, BZ1 - 2, winX1, winY1, BZ1 - 2, 0xdcf0f4, 'glass');
  // Timber framing & cross mullions
  g.box(winX0 - 2, winY0 - 1, BZ1 - 2, winX0, winY1 + 2, BZ1 + 1, pal.timberDark, 'timber');
  g.box(winX1, winY0 - 1, BZ1 - 2, winX1 + 2, winY1 + 2, BZ1 + 1, pal.timberDark, 'timber');
  g.box(winX0 - 2, winY1, BZ1 - 2, winX1 + 2, winY1 + 2, BZ1 + 1, pal.timberDark, 'timber');
  g.box(Math.round((winX0 + winX1) * 0.5), winY0, BZ1 - 2, Math.round((winX0 + winX1) * 0.5), winY1, BZ1 - 1, pal.timberDark, 'timber');
  g.box(winX0, 35, BZ1 - 2, winX1, 36, BZ1 - 1, pal.timberDark, 'timber');
  // Projecting dressed stone & oak manifest desk counter shelf
  g.box(winX0 - 3, winY0 - 3, BZ1 - 3, winX1 + 3, winY0 - 1, BZ1 + 6, pal.timberMid, 'timber');
  g.box(winX0 - 2, winY0 - 5, BZ1, winX0, winY0 - 3, BZ1 + 5, pal.timberDark, 'timber');
  g.box(winX1, winY0 - 5, BZ1, winX1 + 2, winY0 - 3, BZ1 + 5, pal.timberDark, 'timber');
  // Rolled manifest parchment scroll, open ledger & brass ink-tray on desk ledge
  g.box(winX0 + 2, winY0, BZ1 + 1, winX0 + 9, winY0, BZ1 + 4, pal.parchment, 'fabric');
  g.box(winX0 + 11, winY0, BZ1 + 2, winX0 + 14, winY0 + 1, BZ1 + 4, pal.brass, 'brass');
  g.box(winX0 + 15, winY0, BZ1 + 2, winX0 + 17, winY0 + 1, BZ1 + 3, pal.parchment, 'fabric');

  // Striped slate-blue & cream canvas awning over manifest window (grounded with stout timber brackets!)
  for (let dz = 0; dz <= 12; dz += 1) {
    const ay = 50 - Math.floor(dz * 0.38);
    const z = BZ1 + 1 + dz;
    for (let x = winX0 - 4; x <= winX1 + 4; x += 1) {
      const isCream = (Math.floor((x - (winX0 - 4)) / 4) & 1) === 1;
      g.box(x, ay, z, x, ay + 1, z, isCream ? pal.awningCream : pal.awningBlue, 'fabric');
    }
  }
  // Valance flap along outer awning edge
  for (let x = winX0 - 4; x <= winX1 + 4; x += 1) {
    const isCream = (Math.floor((x - (winX0 - 4)) / 4) & 1) === 1;
    g.box(x, 43, BZ1 + 13, x, 45, BZ1 + 13, isCream ? pal.awningCream : pal.awningBlue, 'fabric');
  }
  // Diagonal timber brace arms anchoring awning corners solidly into wall
  drawBeam(g, [winX0 - 3, 38, BZ1 + 1], [winX0 - 3, 46, BZ1 + 12], 1.0, 1.0, pal.timberDark, 'timber');
  drawBeam(g, [winX1 + 3, 38, BZ1 + 1], [winX1 + 3, 46, BZ1 + 12], 1.0, 1.0, pal.timberDark, 'timber');

  // 5. Recessed arched oak clerk doorway (+Z face, X = 44..62 = 19 vox = 0.95m clear!) + threshold + lantern
  const dX0 = 44;
  const dX1 = 62;
  const dMid = 53;
  for (let y = 8; y <= 34; y += 1) {
    const hw = y <= 26 ? 9 : Math.sqrt(Math.max(0, 81 - (y - 26) * (y - 26)));
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
      g.clearBox(dMid + dx, y, BZ1 - 3, dMid + dx, y, BZ1 + 2);
      const isSeam = Math.abs(dx) % 3 === 0;
      const isStrap = y === 14 || y === 22;
      g.set(dMid + dx, y, BZ1 - 2, isStrap ? pal.iron(dMid + dx, y, BZ1 - 2) : (isSeam ? pal.timberDark(dMid + dx, y, BZ1 - 2) : pal.timberMid(dMid + dx, y, BZ1 - 2)), isStrap ? 'iron' : 'timber');
      g.set(dMid + dx, y, BZ1 - 1, isStrap ? pal.iron(dMid + dx, y, BZ1 - 1) : (isSeam ? pal.timberDark(dMid + dx, y, BZ1 - 1) : pal.timberMid(dMid + dx, y, BZ1 - 1)), isStrap ? 'iron' : 'timber');
    }
  }
  // Brass ring handle & stone voussoir arch + threshold step
  g.box(dMid + 5, 18, BZ1, dMid + 6, 20, BZ1, pal.brass, 'brass');
  g.box(dX0 - 2, 8, BZ1, dX1 + 2, 8, BZ1 + 4, pal.coping, 'ashlar');
  g.box(dX0 - 2, 8, BZ1 - 1, dX0, 27, BZ1 + 1, pal.ashlar, 'ashlar');
  g.box(dX1, 8, BZ1 - 1, dX1 + 2, 27, BZ1 + 1, pal.ashlar, 'ashlar');
  for (let a = 0; a <= 20; a += 1) {
    const ang = (a / 20) * Math.PI;
    const vx = Math.round(dMid + Math.cos(ang) * 10.2);
    const vy = Math.round(26 + Math.sin(ang) * 9.2);
    g.box(vx - 1, vy - 1, BZ1 - 1, vx + 1, vy + 1, BZ1 + 1, a % 2 === 0 ? pal.ashlar : pal.stoneXY, 'ashlar');
  }
  // Hanging customs brass wall lantern next to doorway
  g.box(dX1 + 3, 34, BZ1, dX1 + 5, 36, BZ1 + 5, pal.iron, 'iron');
  g.box(dX1 + 4, 29, BZ1 + 4, dX1 + 4, 34, BZ1 + 5, pal.lampCore, 'emissive_rune');
  g.box(dX1 + 3, 28, BZ1 + 3, dX1 + 5, 29, BZ1 + 6, pal.brass, 'brass');
  g.box(dX1 + 3, 33, BZ1 + 3, dX1 + 5, 34, BZ1 + 6, pal.brass, 'brass');

  // Side/rear shuttered windows + tariff noticeboard on -X face
  for (const wx of [26, 56]) {
    g.clearBox(wx - 4, 38, BZ0 - 1, wx + 4, 49, BZ0 + 2);
    g.box(wx - 4, 38, BZ0 + 1, wx + 4, 49, BZ0 + 1, pal.lampCore, 'emissive_rune');
    g.box(wx - 4, 38, BZ0, wx + 4, 49, BZ0, 0xdcf0f4, 'glass');
    g.box(wx, 38, BZ0, wx, 49, BZ0 - 1, pal.timberDark, 'timber');
    g.box(wx - 5, 37, BZ0 - 2, wx + 5, 38, BZ0, pal.coping, 'ashlar');
    g.box(wx - 5, 49, BZ0 - 2, wx + 5, 50, BZ0, pal.timberDark, 'timber');
  }
  // Tariff noticeboard on left (-X) wall with parchment sheets
  g.box(BX0 - 2, 24, 26, BX0, 42, 46, pal.timberDark, 'timber');
  g.box(BX0 - 2, 26, 28, BX0 - 2, 40, 44, pal.timberMid, 'timber');
  g.box(BX0 - 3, 29, 30, BX0 - 2, 38, 35, pal.parchment, 'fabric');
  g.box(BX0 - 3, 30, 37, BX0 - 2, 37, 42, pal.parchment, 'fabric');

  // 6. Protruding brass cargo balance beam extending from +X wall over quay weigh area!
  const beamBaseY = 54;
  const beamZ = 52;
  // Heavy oak jib beam bolted straight through +X wall frame & braced underneath
  g.box(UX1 - 1, beamBaseY - 1, beamZ - 2, 87, beamBaseY + 2, beamZ + 2, pal.timberDark, 'timber');
  drawBeam(g, [UX1 + 1, 38, beamZ], [83, beamBaseY - 1, beamZ], 1.4, 1.3, pal.timberDark, 'timber');
  // Forged iron fulcrum collar & hanging pivot pin
  g.box(83, beamBaseY - 4, beamZ - 2, 87, beamBaseY + 2, beamZ + 2, pal.iron, 'iron');
  drawBeam(g, [85, beamBaseY - 3, beamZ], [85, 46, beamZ], 1.15, 1.15, pal.iron, 'iron');
  // Balanced polished brass cross-beam (spans X = 74..96 at y = 46, tilted subtly for life!)
  const pLeftX = 76;
  const pRightX = 95;
  drawBeam(g, [pLeftX, 44, beamZ], [pRightX, 47, beamZ], 1.4, 1.4, pal.brassBright, 'brass');
  // Central brass pointer indicator needle & housing
  g.box(84, 46, beamZ - 1, 86, 51, beamZ + 1, pal.brassBright, 'brass');
  g.box(pLeftX - 1, 43, beamZ - 1, pLeftX + 1, 45, beamZ + 1, pal.brassBright, 'brass');
  g.box(pRightX - 1, 46, beamZ - 1, pRightX + 1, 48, beamZ + 1, pal.brassBright, 'brass');

  // Left weigh pan (brass counterweight pan) suspended via thick 2-vox iron chains (zero LOD1 drop!)
  drawBeam(g, [pLeftX, 44, beamZ], [pLeftX, 26, beamZ - 4], 0.92, 0.92, pal.iron, 'iron');
  drawBeam(g, [pLeftX, 44, beamZ], [pLeftX, 26, beamZ + 4], 0.92, 0.92, pal.iron, 'iron');
  g.box(pLeftX - 5, 24, beamZ - 5, pLeftX + 5, 26, beamZ + 5, pal.brass, 'brass');
  // Stacked brass counterbalance weights on pan
  g.box(pLeftX - 3, 27, beamZ - 2, pLeftX, 30, beamZ + 2, pal.brassBright, 'brass');
  g.box(pLeftX + 1, 27, beamZ - 1, pLeftX + 3, 29, beamZ + 2, pal.brassBright, 'brass');

  // Right weigh pan (cargo crate pan) suspended cleanly via thick chains down to low timber platform!
  drawBeam(g, [pRightX, 47, beamZ], [pRightX - 5, 24, beamZ - 4], 0.92, 0.92, pal.iron, 'iron');
  drawBeam(g, [pRightX, 47, beamZ], [pRightX + 5, 24, beamZ + 4], 0.92, 0.92, pal.iron, 'iron');
  drawBeam(g, [pRightX, 47, beamZ], [pRightX + 5, 24, beamZ - 4], 0.92, 0.92, pal.iron, 'iron');
  drawBeam(g, [pRightX, 47, beamZ], [pRightX - 5, 24, beamZ + 4], 0.92, 0.92, pal.iron, 'iron');
  g.box(pRightX - 5, 19, beamZ - 5, pRightX + 5, 21, beamZ + 5, pal.brass, 'brass');
  // Low timber customs weigh-crate resting inside cargo pan (and grounded onto stone block below? keep hanging freely!)
  g.box(pRightX - 4, 21, beamZ - 4, pRightX + 4, 29, beamZ + 4, pal.timberCrate, 'timber');
  g.box(pRightX - 4, 24, beamZ - 4, pRightX + 4, 25, beamZ + 4, pal.rope, 'thatch');
  g.box(pRightX, 21, beamZ - 4, pRightX + 1, 29, beamZ + 4, pal.rope, 'thatch');

  // 7. Cast-iron mooring bollard with looped hemp hawser rope (+X/+Z quay corner)
  const bolX = 91;
  const bolZ = 74;
  g.box(bolX - 4, DECK_Y + 1, bolZ - 4, bolX + 4, DECK_Y + 2, bolZ + 4, pal.iron, 'iron');
  for (let y = DECK_Y + 3; y <= DECK_Y + 11; y += 1) {
    const r = y >= DECK_Y + 9 ? 3.2 : 2.3;
    g.ellipsoid(bolX, y, bolZ, r, 0.6, r, pal.iron, 'iron');
  }
  drawBeam(g, [bolX - 4, DECK_Y + 8, bolZ], [bolX + 4, DECK_Y + 8, bolZ], 1.1, 1.1, pal.iron, 'iron');
  g.box(bolX - 1, DECK_Y + 12, bolZ - 1, bolX + 1, DECK_Y + 12, bolZ + 1, pal.brass, 'brass');
  // Thick coiled mooring rope looped around bollard neck and resting on quay apron
  for (let dy = 0; dy <= 2; dy += 1) {
    for (let s = 0; s < 24; s += 1) {
      const a = (s / 24) * Math.PI * 2;
      const rx = Math.round(bolX + Math.cos(a) * (3.6 + dy * 0.4));
      const rz = Math.round(bolZ + Math.sin(a) * (3.6 + dy * 0.4));
      g.box(rx, DECK_Y + 1 + dy, rz, rx, DECK_Y + 2 + dy, rz, pal.rope, 'thatch');
    }
  }

  // 8. Stacked coopered spice barrels on +X quay apron (3 barrels: red, indigo & open golden saffron!)
  drawSpiceBarrel(g, 89, 24, DECK_Y + 1, 4.4, 14, pal.timberMid, pal.iron, 0x9b362b);
  drawSpiceBarrel(g, 89, 36, DECK_Y + 1, 4.2, 13, pal.timberMid, pal.iron, 0x355873, 0xd49c35);
  drawSpiceBarrel(g, 79, 18, DECK_Y + 1, 4.2, 13, pal.timberCrate, pal.iron, 0x5c7c4a);
  // Small burlap spice sack tucked against front barrel
  g.ellipsoid(82, DECK_Y + 5, 30, 4.0, 4.2, 3.6, pal.parchment, 'fabric');
  g.box(81, DECK_Y + 9, 29, 83, DECK_Y + 10, 31, pal.rope, 'thatch');

  // Corner stacked customs cargo crate on front-left apron
  g.box(12, DECK_Y + 1, 70, 24, DECK_Y + 10, 81, pal.timberCrate, 'timber');
  g.box(12, DECK_Y + 1, 70, 24, DECK_Y + 2, 81, pal.timberDark, 'timber');
  g.box(12, DECK_Y + 9, 70, 24, DECK_Y + 10, 81, pal.timberDark, 'timber');
  g.box(12, DECK_Y + 5, 70, 24, DECK_Y + 6, 81, pal.iron, 'iron');

  // Compact vertical timber drainpipe at rear-right eaves running into stone splash pad
  g.box(BX1 + 1, DECK_Y + 1, BZ0 + 1, BX1 + 2, EAVE_Y - 2, BZ0 + 2, pal.iron, 'iron');
  g.box(BX1, DECK_Y + 1, BZ0, BX1 + 4, DECK_Y + 2, BZ0 + 4, pal.coping, 'ashlar');

  const pruned = g.pruneFloatingVoxels({ policy: 'ground' });
  const lod1Pruned = g.downsample(2).pruneFloatingVoxels({ policy: 'ground' }).pruned;
  g._lastPrunedCount = pruned.pruned;
  g._lastLod1PrunedCount = lod1Pruned;
  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: {
      ...meshed.stats,
      prunedFloatingVoxels: g._lastPrunedCount ?? 0,
      lod1PrunedFloatingVoxels: g._lastLod1PrunedCount ?? 0,
    },
    voxelGrid: g,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
  handle.stats = Object.freeze({
    ...handle.stats,
    prunedFloatingVoxels: g._lastPrunedCount ?? 0,
    lod1PrunedFloatingVoxels: g._lastLod1PrunedCount ?? 0,
  });
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  interactionSockets,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
  buildAtomicBuffers,
});
