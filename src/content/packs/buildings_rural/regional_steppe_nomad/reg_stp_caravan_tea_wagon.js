/**
 * @file src/content/packs/buildings_rural/regional_steppe_nomad/reg_stp_caravan_tea_wagon.js
 * Steppe Nomad Regional Landmark 4/4: `reg_stp_caravan_tea_wagon`
 * (Caravan Merchant Tea Wagon / 草原商队茶篷篷车)
 *
 * Covered four-wheel steppe nomad merchant tea-wagon (~5.2m x 2.8m x 3.2m tall)
 * sculpted at 0.03125m micro-voxel precision:
 * - Four spoked iron-rimmed timber wheels grounded cleanly at y = 0 (larger rear
 *   cargo wheels + smaller steerable front wheels) with lathe-turned hubs, brass
 *   linchpins, solid carved axles, bolster fifth-wheel, and undercarriage reach.
 * - Painted deep turquoise-teal and ochre-trimmed slatted coachwork bed, driver's
 *   plank bench with woven crimson cushion, rear travel cask rack, and twin bowed
 *   hardwood hitch yoke shafts resting on a grounded vertical prop stand.
 * - Six curved bent-wood rib-hoops spanning heavy oiled parchment canvas with
 *   scalloped sag between ribs, leather ridge-strap, crimson-ochre border skirt,
 *   and twin front wrought-iron coach lanterns glowing warm amber.
 * - Rolled-up +X side canvas flap revealing a gleaming brass samovar tea-urn over
 *   a glowing charcoal brazier tray, porcelain teapot & cups on a hinged counter
 *   shelf, and stacked iron-bound spice chests (one open with saffron & tea).
 * - Draped patterned steppe rugs on the -X rail and rolled across the rear roof
 *   shoulder, woven with diamond crimson, cobalt, ochre, and ivory motifs.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluid voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_stp_caravan_tea_wagon';

const VS = 0.03125;
const DIM_X = 98;
const DIM_Y = 110;
const DIM_Z = 178;
const CX = 49;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'fabric',
  'silk',
  'fur',
  'thatch',
  'iron',
  'brass',
  'glaze',
  'emissive_rune',
  'foliage',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '草原商队茶篷篷车',
  nameEn: 'Caravan Merchant Tea Wagon',
  lore: '游走草原驿路的四轮木辐篷车，卷起侧帘露出黄铜俄式茶炊与炭火茶炉，外搭折叠茶台与瓷碗，堆叠敞口藏红花与茶砖货箱，对侧悬垂织花草原地毯。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'neutral_steppe_nomad_khanate',
  stories: 1,
  footprintW: 2.4688,
  footprintD: 5.1563,
  wallHeightM: 1.75,
  totalHeightM: 3.1875,
  roofStyle: 'curved_canvas_rib_hoop_wagon',
  massingTopology: 'four_wheel_chassis_arched_canopy_hitch_yoke',
  signatureFeature: 'spoked_iron_wheels_rolled_flap_brass_samovar_and_steppe_rugs',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze([
    'steppe_grassland',
    'windscar_prairie',
    'wind_grassland',
    'windward_meadows',
  ]),
  tags: Object.freeze([
    'regional',
    'steppe',
    'nomad',
    'caravan',
    'wagon',
    'tea',
    'merchant',
    'landmark',
    'buildings_rural',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_wagon_tea_counter',
    role: 'shop_counter',
    position: Object.freeze({ x: 1.35, y: 1.4, z: -0.6 }),
    normal: Object.freeze({ x: 1, y: 0, z: 0 }),
  }),
]);

export const frontageSpec = Object.freeze({
  frontageWidthM: 2.75,
  depthM: 5.125,
  storeyHeightsM: Object.freeze([3.1875]),
  streetNormal: Object.freeze([1, 0, 0]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', type: 'freestanding' }),
    Object.freeze({ side: 'right', type: 'freestanding' }),
    Object.freeze({ side: 'rear', type: 'freestanding' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ id: 'sock_wagon_tea_counter', offsetM: Object.freeze([1.35, 1.4, -0.6]), widthM: 1.6, heightM: 1.1 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-1.375, -2.5625]),
    Object.freeze([1.375, -2.5625]),
    Object.freeze([1.375, 2.5625]),
    Object.freeze([-1.375, 2.5625]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'chassis', materialKey: 'timber' }),
    Object.freeze({ zone: 'canopy', materialKey: 'fabric' }),
    Object.freeze({ zone: 'samovar', materialKey: 'brass' }),
    Object.freeze({ zone: 'rugs', materialKey: 'silk' }),
  ]),
  fixtureSockets: Object.freeze([]),
  awningClearanceM: 2.1,
});

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

/** 6-connected tapered beam. */
function drawBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 1.7));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    if (prev && r < 1.15) {
      let [px, py, pz] = prev;
      while (px !== cx || py !== cy || pz !== cz) {
        if (px !== cx) px += Math.sign(cx - px);
        else if (py !== cy) py += Math.sign(cy - py);
        else if (pz !== cz) pz += Math.sign(cz - pz);
        if (g.inBounds(px, py, pz)) g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
      }
    }
    if (r <= 0.55) {
      if (g.inBounds(cx, cy, cz)) g.set(cx, cy, cz, evalCol(colFn, cx, cy, cz), matKey);
    } else {
      const ir = Math.ceil(r + 0.3);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.12 && g.inBounds(cx + ox, cy + oy, cz + oz)) {
              g.set(cx + ox, cy + oy, cz + oz, evalCol(colFn, cx + ox, cy + oy, cz + oz), matKey);
            }
          }
        }
      }
    }
    prev = [cx, cy, cz];
  }
}

function createPalettes() {
  return {
    walnut: paint('timber', 0x5c3e26, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 }),
    walnutDark: paint('timber', 0x3d2818, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    cedar: paint('timber', 0x875632, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.10 }),
    tealPaint: paint('timber', 0x265f68, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.09 }),
    ochreTrim: paint('timber', 0xc78f2e, { plane: 'zy', plankW: 3, plankLen: 12, variance: 0.08 }),
    endgrain: paint('endgrain', 0xb68b5a, { variance: 0.09 }),
    canvas: paint('plaster', 0xe2d5ba, { plane: 'zy', variance: 0.07 }),
    canvasShadow: paint('plaster', 0xc8b694, { plane: 'zy', variance: 0.08 }),
    crimson: paint('silk', 0x8e2422, { variance: 0.08 }),
    cobalt: paint('silk', 0x264b80, { variance: 0.08 }),
    saffron: paint('silk', 0xc9962d, { variance: 0.08 }),
    ivory: paint('silk', 0xe0d3b6, { variance: 0.06 }),
    leather: paint('plaster', 0x523420, { plane: 'xy', variance: 0.09 }),
    rope: paint('thatch', 0xa68956, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    iron: paint('metal', 0x3b4048, { variance: 0.08 }),
    brass: paint('metal', 0xd1a23d, { variance: 0.06 }),
    brassDark: paint('metal', 0x997326, { variance: 0.08 }),
    porcelain: paint('glaze', 0xd8e4ee, { variance: 0.06 }),
    porcelainBlue: paint('glaze', 0x2c649c, { variance: 0.08 }),
    teaLeaf: paint('fur', 0x3d5c32, { variance: 0.11 }),
    sumac: paint('fur', 0xa82a24, { variance: 0.10 }),
    ember: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xff9b2d : 0xffd56c),
    lanternGlow: (x, y, z) => (((x + y) & 1) === 0 ? 0xffb84d : 0xffe494),
  };
}

/** Spoked iron-rimmed timber wagon wheel grounded cleanly at y = 0. */
function buildWheel(g, wx, wz, radius, width, pal) {
  const cy = radius; // guarantees wheel bottom rests cleanly at y = 0!
  const halfW = Math.floor(width / 2);
  const rimIn = radius - 3.2;
  const rimMid = radius - 1.2;

  // Outer forged-iron tire band & wooden felloe ring
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const r = Math.hypot(dy, dz);
      if (r < rimIn || r > radius + 0.15) continue;
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const isTire = r >= rimMid;
        const isRivet = isTire && Math.abs(Math.atan2(dy, dz) * 10) % 2 < 0.25 && dx === 0;
        const col = isRivet ? pal.brassDark : isTire ? pal.iron : pal.walnut;
        const mat = isRivet ? 'brass' : isTire ? 'iron' : 'timber';
        g.set(wx + dx, cy + dy, wz + dz, col(wx + dx, cy + dy, wz + dz), mat);
      }
    }
  }

  // 10 radial tapered timber spokes welded cleanly from nave hub to felloe
  const spokes = 10;
  for (let i = 0; i < spokes; i += 1) {
    const a = (i / spokes) * Math.PI * 2;
    drawBeam(
      g,
      [wx, cy + Math.sin(a) * 3.2, wz + Math.cos(a) * 3.2],
      [wx, cy + Math.sin(a) * (rimIn + 0.8), wz + Math.cos(a) * (rimIn + 0.8)],
      0.85,
      0.65,
      pal.walnutDark,
      'timber'
    );
  }

  // Turned timber nave hub + brass grease collar & protruding end cap
  for (let dx = -halfW - 2; dx <= halfW + 2; dx += 1) {
    const hr = Math.abs(dx) > halfW ? 2.5 : 3.8;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        if (Math.hypot(dy, dz) <= hr) {
          const isBand = Math.abs(dx) === halfW || Math.abs(dx) === halfW + 2;
          g.set(wx + dx, cy + dy, wz + dz, isBand ? pal.brass(wx, cy, wz) : pal.walnutDark(wx, cy, wz), isBand ? 'brass' : 'timber');
        }
      }
    }
  }
}

/** Draped woven steppe diamond rug pattern along -X side. */
function buildSteppeRug(g, rx, z0, z1, yTop, dropLen, pal, variant = 0) {
  const zLen = z1 - z0;
  for (let dy = 0; dy <= dropLen; dy += 1) {
    const y = yTop - dy;
    const swayX = dy > dropLen - 5 ? -1 : 0;
    for (let z = z0; z <= z1; z += 1) {
      const tz = (z - z0) / Math.max(1, zLen);
      const isFringe = dy === dropLen;
      if (isFringe) {
        if ((z & 1) === 0) g.set(rx + swayX, y, z, pal.ivory(rx, y, z), 'silk');
        continue;
      }
      const isBorder = dy <= 2 || dy >= dropLen - 3 || z <= z0 + 2 || z >= z1 - 2;
      const cz = Math.abs((tz - 0.5) * 2);
      const cy = Math.abs((dy / Math.max(1, dropLen) - 0.5) * 2);
      const manh = cz + cy;
      let col = variant === 0 ? pal.crimson : pal.cobalt;
      let mat = 'fabric';
      if (isBorder) {
        col = (z + dy) % 3 === 0 ? pal.saffron : pal.ivory;
        mat = 'silk';
      } else if (manh < 0.34) {
        col = pal.saffron;
        mat = 'silk';
      } else if (manh < 0.62) {
        col = variant === 0 ? pal.cobalt : pal.crimson;
        mat = 'silk';
      } else if (manh < 0.78) {
        col = pal.ivory;
        mat = 'silk';
      }
      g.set(rx + swayX, y, z, col(rx, y, z), mat);
      // Fold top lip over rail
      if (dy === 0) g.set(rx + 1, y + 1, z, col(rx, y + 1, z), mat);
    }
  }
}

/** Hero brass samovar urn perched on a charcoal brazier tray inside the open +X bay. */
function buildBrassSamovar(g, sx, yBase, sz, pal) {
  // Tiled brass tray
  g.box(sx - 5, yBase, sz - 6, sx + 5, yBase + 1, sz + 6, pal.brassDark, 'brass');
  // Recessed glowing charcoal firebox pedestal
  g.box(sx - 3, yBase + 2, sz - 3, sx + 3, yBase + 6, sz + 3, pal.brass, 'brass');
  g.box(sx - 2, yBase + 3, sz - 3, sx + 2, yBase + 5, sz - 3, pal.ember, 'emissive_rune');
  g.box(sx + 3, yBase + 3, sz - 1, sx + 3, yBase + 5, sz + 1, pal.ember, 'emissive_rune');
  // Lathe-turned waist & broad shining urn belly (yBase + 7 .. yBase + 20)
  const profile = [
    [7, 2.2], [8, 3.0], [9, 4.1], [10, 4.6], [11, 4.9], [12, 4.9],
    [13, 4.7], [14, 4.4], [15, 3.9], [16, 3.5], [17, 2.8], [18, 3.6],
    [19, 2.4], [20, 1.8], [21, 1.8], [22, 2.5],
  ];
  for (const [dy, r] of profile) {
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.1) {
          g.set(sx + dx, yBase + dy, sz + dz, pal.brass(sx + dx, yBase + dy, sz + dz), 'brass');
        }
      }
    }
  }
  // Curved brass pouring tap facing +X showcase window
  drawBeam(g, [sx + 4, yBase + 9, sz], [sx + 7, yBase + 9, sz], 0.7, 0.55, pal.brass, 'brass');
  g.set(sx + 7, yBase + 8, sz, pal.brassDark(sx + 7, yBase + 8, sz), 'brass');
  // Twin side ring handles
  for (const s of [-1, 1]) {
    g.box(sx, yBase + 13, sz + s * 6, sx, yBase + 16, sz + s * 6, pal.brassDark, 'brass');
    g.set(sx, yBase + 16, sz + s * 5, pal.brass(sx, yBase + 16, sz + s * 5), 'brass');
    g.set(sx, yBase + 13, sz + s * 5, pal.brass(sx, yBase + 13, sz + s * 5), 'brass');
  }
  // Blue-and-white glazed porcelain teapot perched atop samovar crown
  for (let dy = 23; dy <= 28; dy += 1) {
    const r = dy === 23 ? 1.8 : dy <= 26 ? 2.6 : 1.5;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          const isBand = dy === 25;
          g.set(sx + dx, yBase + dy, sz + dz, isBand ? pal.porcelainBlue(sx, dy, sz) : pal.porcelain(sx, dy, sz), 'glaze');
        }
      }
    }
  }
  g.set(sx + 3, yBase + 25, sz, pal.porcelainBlue(sx, 25, sz), 'glaze');
}

/** Stacked cedar spice chest, optionally open displaying bright saffron/sumac/tea mounds. */
function buildSpiceChest(g, x0, y0, z0, x1, y1, z1, pal, openTop = false, spiceType = 'saffron') {
  g.box(x0, y0, z0, x1, y1, z1, pal.cedar, 'timber');
  // Iron corner straps
  for (const x of [x0, x1]) {
    for (const z of [z0, z1]) {
      g.box(x, y0, z, x, y1, z, pal.iron, 'iron');
    }
  }
  g.box(x0, y1, z0, x1, y1, z0, pal.brassDark, 'brass');
  g.box(x0, y1, z1, x1, y1, z1, pal.brassDark, 'brass');
  if (openTop) {
    const spCol = spiceType === 'tea' ? pal.teaLeaf : spiceType === 'sumac' ? pal.sumac : pal.saffron;
    g.box(x0 + 2, y1, z0 + 2, x1 - 2, y1, z1 - 2, spCol, 'fur');
    g.box(x0 + 3, y1 + 1, z0 + 3, x1 - 3, y1 + 1, z1 - 3, spCol, 'fur');
    // Propped open lid leaned back toward -X
    g.box(x0, y1 + 1, z0, x0 + 1, y1 + 9, z1, pal.walnut, 'timber');
    g.box(x0, y1 + 8, z0, x0 + 1, y1 + 9, z1, pal.brassDark, 'brass');
  }
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // 1. Four spoked iron-rimmed timber wheels grounded cleanly at y = 0
  const rearZ = 38;
  const frontZ = 98;
  buildWheel(g, CX - 35, rearZ, 18, 5, pal);
  buildWheel(g, CX + 35, rearZ, 18, 5, pal);
  buildWheel(g, CX - 34, frontZ, 14, 5, pal);
  buildWheel(g, CX + 34, frontZ, 14, 5, pal);

  // Solid carved axles, bolster fifth-wheel turntable & central reach beam
  g.box(CX - 33, 16, rearZ - 2, CX + 33, 20, rearZ + 2, pal.walnutDark, 'timber');
  g.box(CX - 32, 12, frontZ - 2, CX + 32, 16, frontZ + 2, pal.walnutDark, 'timber');
  // Risers connecting axles to chassis deck at y = 32
  g.box(CX - 22, 20, rearZ - 3, CX - 18, 32, rearZ + 3, pal.walnutDark, 'timber');
  g.box(CX + 18, 20, rearZ - 3, CX + 22, 32, rearZ + 3, pal.walnutDark, 'timber');
  g.box(CX - 20, 16, frontZ - 3, CX + 20, 32, frontZ + 3, pal.walnutDark, 'timber');
  // Central undercarriage reach beam linking front & rear axles
  g.box(CX - 3, 20, rearZ, CX + 3, 23, frontZ, pal.walnut, 'timber');

  // 2. Heavy timber chassis bed, painted teal-ochre sideboards & driver bench
  const bedX0 = CX - 28;
  const bedX1 = CX + 28;
  const bedZ0 = 16;
  const bedZ1 = 110;
  g.box(bedX0, 32, bedZ0, bedX1, 35, bedZ1, pal.walnut, 'timber');

  // Painted deep turquoise-teal & ochre sideboard panels (y = 35..54)
  for (let z = bedZ0; z <= bedZ1; z += 1) {
    const isTrim = z % 18 === 0 || z <= bedZ0 + 2 || z >= bedZ1 - 2;
    const isTopRail = (y) => y >= 52;
    for (let y = 35; y <= 54; y += 1) {
      const col = isTopRail(y) || y === 36 ? pal.ochreTrim : isTrim ? pal.walnutDark : pal.tealPaint;
      // -X side fully closed behind draped steppe rugs
      g.set(bedX0, y, z, col(bedX0, y, z), 'timber');
      g.set(bedX0 + 1, y, z, pal.walnut(bedX0 + 1, y, z), 'timber');
      // +X showcase side drops slightly to counter waist y = 47 along tea opening (z=38..88)
      const isShowcaseGap = z >= 38 && z <= 88 && y >= 48;
      if (!isShowcaseGap) {
        g.set(bedX1, y, z, col(bedX1, y, z), 'timber');
        g.set(bedX1 - 1, y, z, pal.walnut(bedX1 - 1, y, z), 'timber');
      }
    }
  }
  // Rear tailgate panel & timber step ladder + travel cask
  g.box(bedX0, 35, bedZ0, bedX1, 54, bedZ0 + 2, pal.tealPaint, 'timber');
  g.box(bedX0, 52, bedZ0, bedX1, 54, bedZ0 + 2, pal.ochreTrim, 'timber');
  // Rear slatted drop rack carrying staved wooden water cask
  g.box(CX - 14, 30, bedZ0 - 9, CX + 14, 32, bedZ0, pal.walnutDark, 'timber');
  for (let x = CX - 9; x <= CX + 9; x += 1) {
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        if (Math.hypot(dy, dz) <= 5.2) {
          const isHoop = x === CX - 6 || x === CX + 6;
          g.set(x, 38 + dy, bedZ0 - 5 + dz, isHoop ? pal.iron(x, 38, 10) : pal.cedar(x, 38, 10), isHoop ? 'iron' : 'timber');
        }
      }
    }
  }
  // Rear wheel support iron brackets connecting cask rack cleanly
  g.box(CX - 12, 32, bedZ0 - 1, CX - 10, 40, bedZ0 + 1, pal.iron, 'iron');
  g.box(CX + 10, 32, bedZ0 - 1, CX + 12, 40, bedZ0 + 1, pal.iron, 'iron');

  // Front bulkhead with small arched driver peep window & bench seat
  g.box(bedX0, 35, bedZ1 - 2, bedX1, 56, bedZ1, pal.tealPaint, 'timber');
  // Driver's front bench & footrest board
  g.box(CX - 25, 42, bedZ1, CX + 25, 45, bedZ1 + 11, pal.walnut, 'timber');
  g.box(CX - 23, 46, bedZ1 + 1, CX + 23, 48, bedZ1 + 10, pal.crimson, 'fabric');
  g.box(CX - 23, 33, bedZ1, CX + 23, 35, bedZ1 + 16, pal.walnutDark, 'timber');
  drawBeam(g, [CX - 22, 35, bedZ1 + 14], [CX - 22, 42, bedZ1 + 10], 1.1, 1.1, pal.iron, 'iron');
  drawBeam(g, [CX + 22, 35, bedZ1 + 14], [CX + 22, 42, bedZ1 + 10], 1.1, 1.1, pal.iron, 'iron');

  // 3. Hitch yoke shafts extending forward (+Z) with grounded resting prop stick
  const yEnd = 169;
  for (const s of [-1, 1]) {
    const sx0 = CX + s * 16;
    const sx1 = CX + s * 13;
    drawBeam(g, [sx0, 22, frontZ + 2], [sx1, 21, yEnd], 1.5, 1.25, pal.walnut, 'timber');
    // Iron tip ferrules
    g.box(sx1 - 1, 20, yEnd - 3, sx1 + 1, 22, yEnd, pal.iron, 'iron');
  }
  // Curved carved double-horse collar yoke crossbar & trace rings
  for (let dx = -17; dx <= 17; dx += 1) {
    const bow = Math.round(Math.cos((dx / 17) * Math.PI * 0.5) * 3.0);
    g.box(CX + dx, 21, 154 + bow, CX + dx, 24, 157 + bow, pal.walnutDark, 'timber');
  }
  g.box(CX - 14, 19, 155, CX - 12, 21, 156, pal.brass, 'brass');
  g.box(CX + 12, 19, 155, CX + 14, 21, 156, pal.brass, 'brass');
  // Grounded vertical wooden shaft-prop stand holding front yoke level at y = 0!
  drawBeam(g, [CX - 14, 0, 148], [CX - 14, 21, 148], 1.2, 1.0, pal.walnutDark, 'timber');
  drawBeam(g, [CX + 14, 0, 148], [CX + 14, 21, 148], 1.2, 1.0, pal.walnutDark, 'timber');
  drawBeam(g, [CX - 15, 0, 148], [CX + 15, 0, 148], 1.0, 1.0, pal.walnutDark, 'timber');

  // 4. Curved bent-wood rib-hoops & heavy oiled parchment canvas canopy
  const hoopZs = [18, 36, 54, 72, 90, 108];
  const archTop = 96;
  const archBase = 53;
  const archHW = 29;
  const archH = archTop - archBase;

  const canopyYAt = (dx) => {
    const t = dx / archHW;
    return archBase + Math.sqrt(Math.max(0, 1 - t * t * 0.94)) * archH;
  };

  // Continuous curved oiled canvas shell with scalloped slight sag between ribs
  for (let z = bedZ0; z <= bedZ1; z += 1) {
    // Distance to nearest hoop rib for subtle fabric sag
    let minD = 99;
    for (const hz of hoopZs) minD = Math.min(minD, Math.abs(z - hz));
    const sag = Math.min(1.5, minD * 0.14);
    const isHoop = minD <= 1;

    for (let deg = 0; deg <= 180; deg += 2) {
      const a = (deg * Math.PI) / 180;
      const fx = Math.cos(a) * archHW;
      const fy = archBase + Math.sin(a) * archH - sag;
      const px = Math.round(CX + fx);
      const py = Math.round(fy);

      // Rolled-up +X side flap cutout revealing interior samovar & spice chests unobstructed!
      const isOpenSideFlap = px >= CX + 16 && py >= 54 && py <= 82 && z >= 38 && z <= 88;
      if (isOpenSideFlap) continue;

      const isSkirtBorder = py <= 61 && !isHoop;
      const isRidge = Math.abs(fx) <= 2.5;
      const col = isHoop
        ? pal.walnut
        : isRidge
          ? pal.leather
          : isSkirtBorder
            ? (py <= 56 ? pal.saffron : pal.crimson)
            : (z % 18 === 9 ? pal.canvasShadow : pal.canvas);
      const mat = isHoop ? 'timber' : isRidge ? 'fur' : isSkirtBorder ? 'silk' : 'fabric';
      g.set(px, py, z, col(px, py, z), mat);
      if (py + 1 < DIM_Y) g.set(px, py + 1, z, col(px, py + 1, z), mat);
      if (isHoop && px - 1 >= 0 && Math.abs(fx) > 4) {
        // Interior exposed timber hoop ribs welded solidly into outer canvas shell
        const inX = Math.round(CX + Math.cos(a) * (archHW - 1.0));
        const inY = Math.round(archBase + Math.sin(a) * (archH - 1.0));
        g.set(inX, inY, z, pal.walnutDark(inX, inY, z), 'timber');
        g.set(px + (fx > 0 ? -1 : 1), py, z, pal.walnutDark(px, py, z), 'timber');
      }
    }
  }
  // Leather ridge-strap brass rivets flush on arch crown
  for (let z = bedZ0; z <= bedZ1; z += 12) {
    g.set(CX, archTop + 1, z, pal.brass(CX, archTop + 1, z), 'brass');
  }

  // Front & rear canvas closure curtains with crisp timber frames & seated rolled valances
  for (const [cz, isRear] of [[bedZ0 + 1, true], [bedZ1 - 1, false]]) {
    const openHW = isRear ? 10 : 8;
    const openTop = isRear ? 78 : 70;
    const openBot = isRear ? 55 : 58;
    for (let y = 55; y <= archTop; y += 1) {
      const ny = (y - archBase) / archH;
      const hw = Math.floor(Math.sqrt(Math.max(0, 1 - ny * ny)) * (archHW - 1));
      for (let dx = -hw; dx <= hw; dx += 1) {
        const isDoorOpen = Math.abs(dx) <= openHW && y <= openTop && y >= openBot;
        if (isDoorOpen) continue;
        g.set(CX + dx, y, cz, pal.canvas(CX + dx, y, cz), 'fabric');
      }
    }
    const dir = isRear ? -1 : 1;
    // Timber window/door frame surround
    g.box(CX - openHW - 1, openBot, cz, CX - openHW - 1, openTop + 1, cz + dir, pal.walnutDark, 'timber');
    g.box(CX + openHW + 1, openBot, cz, CX + openHW + 1, openTop + 1, cz + dir, pal.walnutDark, 'timber');
    g.box(CX - openHW - 1, openBot, cz, CX + openHW + 1, openBot, cz + dir, pal.walnutDark, 'timber');
    // Tied-up crimson curtain roll seated cleanly right above the framed opening
    g.box(CX - openHW - 1, openTop + 1, cz + dir, CX + openHW + 1, openTop + 4, cz + dir * 2, pal.crimson, 'fabric');
    g.box(CX - openHW + 2, openTop + 1, cz + dir * 2, CX - openHW + 2, openTop + 4, cz + dir * 2, pal.leather, 'fur');
    g.box(CX + openHW - 2, openTop + 1, cz + dir * 2, CX + openHW - 2, openTop + 4, cz + dir * 2, pal.leather, 'fur');
  }

  // 5. Neatly rolled canvas flap tied up above the +X showcase opening
  for (let z = 36; z <= 90; z += 1) {
    const isStrap = z === 46 || z === 63 || z === 80;
    for (let dy = 0; dy <= 5; dy += 1) {
      for (let dx = 0; dx <= 5; dx += 1) {
        if (Math.hypot(dx - 2.5, dy - 2.5) <= 2.9) {
          g.set(
            CX + 21 + dx,
            80 + dy,
            z,
            isStrap ? pal.leather(CX + 21, 80, z) : pal.canvas(CX + 21 + dx, 80 + dy, z),
            isStrap ? 'fur' : 'fabric'
          );
        }
      }
    }
  }

  // Hinged exterior wooden tea-service counter shelf along +X (with porcelain tea set!)
  g.box(bedX1, 47, 42, bedX1 + 10, 49, 86, pal.cedar, 'timber');
  g.box(bedX1 + 9, 46, 42, bedX1 + 10, 49, 86, pal.ochreTrim, 'timber');
  // Angled iron shelf support struts welding back to wagon chassis
  for (const sz of [46, 64, 82]) {
    drawBeam(g, [bedX1, 36, sz], [bedX1 + 8, 47, sz], 0.85, 0.85, pal.iron, 'iron');
  }
  // Tiny blue-and-white porcelain steppe tea bowls perched on counter shelf
  for (const bz of [48, 53, 74, 79]) {
    g.box(bedX1 + 4, 50, bz, bedX1 + 7, 51, bz + 3, pal.porcelain, 'glaze');
    g.box(bedX1 + 4, 52, bz, bedX1 + 7, 52, bz + 3, pal.porcelainBlue, 'glaze');
    g.clear(bedX1 + 5, 52, bz + 1);
  }

  // 6. Interior merchant showcase: hero brass samovar + stacked spice chests + warm lantern!
  buildBrassSamovar(g, CX + 13, 36, 63, pal);
  buildSpiceChest(g, CX - 16, 36, 26, CX + 12, 48, 48, pal, false);
  buildSpiceChest(g, CX - 14, 49, 28, CX + 6, 59, 46, pal, true, 'saffron');
  buildSpiceChest(g, CX - 10, 36, 74, CX + 18, 48, 96, pal, true, 'sumac');
  buildSpiceChest(g, CX - 22, 36, 52, CX - 4, 52, 71, pal, true, 'tea');

  // Warm hanging interior coach lantern suspended cleanly from upper arch ridge
  drawBeam(g, [CX + 10, 95, 63], [CX + 10, 77, 63], 0.55, 0.55, pal.iron, 'iron');
  g.box(CX + 8, 76, 61, CX + 12, 77, 65, pal.iron, 'iron');
  g.box(CX + 9, 71, 62, CX + 11, 75, 64, pal.lanternGlow, 'emissive_rune');
  g.box(CX + 8, 70, 61, CX + 12, 70, 65, pal.iron, 'iron');

  // Twin front corner hanging wrought-iron coach lanterns glowing amber
  for (const s of [-1, 1]) {
    const lx = CX + s * 29;
    const lz = bedZ1 + 4;
    drawBeam(g, [CX + s * 27, 62, bedZ1 - 1], [lx, 62, lz], 0.65, 0.65, pal.iron, 'iron');
    g.box(lx - 2, 60, lz - 2, lx + 2, 61, lz + 2, pal.iron, 'iron');
    g.box(lx - 1, 54, lz - 1, lx + 1, 59, lz + 1, pal.lanternGlow, 'emissive_rune');
    g.box(lx - 2, 53, lz - 2, lx + 2, 53, lz + 2, pal.iron, 'iron');
  }

  // 7. Draped patterned steppe rugs on -X side rail & rolled rug atop roof ridge!
  buildSteppeRug(g, bedX0 - 2, 24, 58, 55, 22, pal, 0);
  buildSteppeRug(g, bedX0 - 3, 56, 94, 55, 25, pal, 1);

  // Rolled crimson-ochre steppe rug strapped cleanly onto upper roof crown
  for (let z = 30; z <= 80; z += 1) {
    const isStrap = z === 42 || z === 68;
    for (let dy = 0; dy <= 7; dy += 1) {
      for (let dx = 0; dx <= 7; dx += 1) {
        if (Math.hypot(dx - 3.5, dy - 3.5) <= 3.7) {
          const isEnd = z === 30 || z === 80;
          const col = isStrap ? pal.leather : isEnd ? pal.saffron : (z % 4 < 2 ? pal.crimson : pal.cobalt);
          g.set(CX - 3 + dx, 94 + dy, z, col(CX - 3 + dx, 94 + dy, z), isStrap ? 'fur' : 'silk');
        }
      }
    }
  }
  // Keep roof silhouette clean & grounded directly into canvas ridge height = 101 vox (3.16m)
  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.09,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    voxelGrid: g,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    frontageSpec,
    interactionSockets,
    groundOffsetY: 0,
  });
  handle.object3D.userData.frontageSpec = frontageSpec;
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  frontageSpec,
  interactionSockets,
  build,
  buildVisual,
  buildAtomicBuffers,
});
