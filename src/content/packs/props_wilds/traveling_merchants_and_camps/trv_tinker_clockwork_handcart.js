/**
 * @file src/content/packs/props_wilds/traveling_merchants_and_camps/trv_tinker_clockwork_handcart.js
 * Traveling Merchant Station 2/4: `trv_tinker_clockwork_handcart`
 * (Gnomish Clockwork Tinkerer Handcart / 侏儒发条巧匠手推车)
 *
 * Compact two-wheel gnomish brass-geared tinkerer handcart (~2.8m x 1.8m x 2.4m)
 * sculpted at 0.025m crisp micro-voxel precision:
 * - Two oversized spoked iron-and-brass wheels grounded cleanly at y = 0..1 with
 *   12 radial spokes, bronze tire rivets, and toothed nave hub collars.
 * - Grounded hinged iron-shod front prop legs supporting twin curved oak pull
 *   handles with brass grips and leather wrist-loops.
 * - Stepped mahogany-and-brass riveted tool cabinet with stacked pull-out
 *   drawers, brass ring pulls, color-coded index plates, corner gussets, and a
 *   top repair tray holding wrenches, calipers, brass gear cores & spyglass.
 * - Visible meshing bronze & dark-steel clockwork gear trains bolted along BOTH
 *   outer flanks plus an upright rear crown flywheel.
 * - Articulated telescopic brass lens-lantern mast rising from the front-left
 *   bracket with bolted elbow knuckles, tilt-quadrant rack, reflector hood,
 *   glowing warm-amber filament core, and convex translucent glass lens.
 * - Rear forged-iron crane hook suspending a gleaming dangling copper kettle on
 *   a 6-connected chain, paired with a rolled leather tarp & strapped bellows.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluids.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'trv_tinker_clockwork_handcart';

const VS = 0.025;
const DIM_X = 80;
const DIM_Y = 104;
const DIM_Z = 122;
const CX = 40;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'fabric',
  'silk',
  'fur',
  'thatch',
  'iron',
  'forged_metal',
  'brass',
  'glaze',
  'glass',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '侏儒发条巧匠手推车',
  nameEn: 'Gnomish Clockwork Tinker Handcart',
  lore: '精致的侏儒双轮黄铜发条手推车，两侧裸露啮合的青铜齿轮组，车顶竖起带凸透镜的关节式黄铜探照灯杆，多层铆钉工具抽屉齐整叠放，车尾铁钩悬吊晃动的紫铜小水壶。',
  category: 'furnishing',
  baseClass: 'PlaceableInteriorFurnishingBase',
  functionalSlotType: 'workbench_anvil',
  polityId: 'neutral_clockwork_relic_expedition',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze([
    'highland_windswept_larch',
    'steppe_grassland',
    'amber_canyon_badlands',
    'windmill_terraced_fields',
    'trade_post_road',
  ]),
  tags: Object.freeze([
    'traveling_merchant',
    'tinker',
    'clockwork',
    'handcart',
    'gnomish',
    'roadside_encounter',
    'furnishing',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_tinker_workbench',
    role: 'crafting_bench',
    position: Object.freeze({ x: 0, y: 1.32, z: -0.2 }),
    normal: Object.freeze({ x: 1, y: 0, z: 0 }),
  }),
  Object.freeze({
    id: 'sock_tinker_handles',
    role: 'handle',
    position: Object.freeze({ x: 0, y: 0.72, z: 1.3 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
]);

export const frontageSpec = Object.freeze({
  frontageWidthM: 1.8,
  depthM: 2.8,
  storeyHeightsM: Object.freeze([2.4]),
  streetNormal: Object.freeze([1, 0, 0]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', type: 'freestanding' }),
    Object.freeze({ side: 'right', type: 'freestanding' }),
    Object.freeze({ side: 'rear', type: 'freestanding' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ id: 'sock_tinker_workbench', offsetM: Object.freeze([0, 1.32, -0.2]), widthM: 1.2, heightM: 1.0 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-0.9, -1.4]),
    Object.freeze([0.9, -1.4]),
    Object.freeze([0.9, 1.4]),
    Object.freeze([-0.9, 1.4]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'drawers', materialKey: 'timber' }),
    Object.freeze({ zone: 'gears', materialKey: 'brass' }),
    Object.freeze({ zone: 'lens', materialKey: 'glass' }),
    Object.freeze({ zone: 'kettle', materialKey: 'brass' }),
  ]),
  fixtureSockets: Object.freeze([]),
  awningClearanceM: 2.0,
});

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

/** Strictly 6-connected tapered beam. */
function drawBeam6(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 1.8));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    if (prev && r < 1.45) {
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
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.15 && g.inBounds(cx + ox, cy + oy, cz + oz)) {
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
    mahogany: paint('timber', 0x623120, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.09 }),
    mahoganyDark: paint('timber', 0x3e1e14, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.09 }),
    oak: paint('timber', 0x875d34, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.09 }),
    drawerTeal: paint('timber', 0x265963, { plane: 'zy', plankW: 3, plankLen: 10, variance: 0.08 }),
    drawerCrimson: paint('timber', 0x7c2a26, { plane: 'zy', plankW: 3, plankLen: 10, variance: 0.08 }),
    endgrain: paint('endgrain', 0xb38a5a, { variance: 0.09 }),
    brass: paint('metal', 0xd6a73e, { variance: 0.06 }),
    brassBright: paint('metal', 0xe5be57, { variance: 0.05 }),
    bronze: paint('metal', 0xa67432, { variance: 0.08 }),
    copper: paint('metal', 0xcc6a3a, { variance: 0.07 }),
    copperDark: paint('metal', 0x8f4524, { variance: 0.08 }),
    iron: paint('metal', 0x333942, { variance: 0.08 }),
    steel: paint('metal', 0x7c8794, { variance: 0.07 }),
    leather: paint('plaster', 0x563522, { plane: 'xy', variance: 0.09 }),
    oilcloth: paint('plaster', 0x4b5c49, { plane: 'zy', variance: 0.08 }),
    strapCloth: paint('silk', 0xb88b3a, { variance: 0.07 }),
    rope: paint('thatch', 0xb0935e, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    lensGlass: paint('glaze', 0xb8e6f0, { variance: 0.04 }),
    blueDial: paint('glaze', 0x2c6ca3, { variance: 0.06 }),
    lensGlow: (x, y, z) => ((((x + y) & 1) === 0) ? 0xffc64b : 0xfff0a3),
    sparkCore: (x, y, z) => ((((x + z) & 1) === 0) ? 0x45e3d8 : 0x9bfaf2),
  };
}

/** Oversized 12-spoke gnomish brass-and-iron wheel grounded cleanly at y = 0..1. */
function buildGnomeWheel(g, wx, wz, radius, width, pal) {
  const cy = radius;
  const halfW = Math.floor(width / 2);
  const rimIn = radius - 3.6;
  const rimMid = radius - 1.4;

  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const r = Math.hypot(dy, dz);
      if (r < rimIn || r > radius + 0.18) continue;
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const isTire = r >= rimMid;
        const aIdx = Math.abs(Math.atan2(dy, dz) * 12);
        const isRivet = isTire && (aIdx % 2) < 0.3 && dx === 0;
        const isInnerBrass = r < rimIn + 1.0 && Math.abs(dx) === halfW;
        const col = isRivet || isInnerBrass ? pal.brassBright : isTire ? pal.iron : pal.mahogany;
        const mat = isRivet || isInnerBrass ? 'brass' : isTire ? 'iron' : 'timber';
        g.set(wx + dx, cy + dy, wz + dz, col(wx + dx, cy + dy, wz + dz), mat);
      }
    }
  }
  // Flat 2-voxel grounded tire pad at y = 0..1 for LOD1 stability
  g.box(wx - halfW, 0, wz - 2, wx + halfW, 1, wz + 2, pal.iron, 'iron');

  // 12 sturdy spokes + ornamental inner brass ring
  const spokes = 12;
  for (let i = 0; i < spokes; i += 1) {
    const a = (i / spokes) * Math.PI * 2;
    const mat = i % 3 === 0 ? 'brass' : 'timber';
    const col = i % 3 === 0 ? pal.bronze : pal.mahoganyDark;
    drawBeam6(
      g,
      [wx, cy + Math.sin(a) * 3.5, wz + Math.cos(a) * 3.5],
      [wx, cy + Math.sin(a) * (rimIn + 1.2), wz + Math.cos(a) * (rimIn + 1.2)],
      1.0,
      0.85,
      col,
      mat
    );
  }
  // Decorative mid-radius toothed brass stabilizer ring
  const midR = 11;
  for (let deg = 0; deg < 360; deg += 4) {
    const a = (deg * Math.PI) / 180;
    const sy = Math.round(cy + Math.sin(a) * midR);
    const sz = Math.round(wz + Math.cos(a) * midR);
    g.box(wx - 1, sy, sz, wx + 1, sy, sz, pal.brass, 'brass');
  }

  // Heavy turned brass-capped nave hub
  for (let dx = -halfW - 2; dx <= halfW + 2; dx += 1) {
    const hr = Math.abs(dx) > halfW ? 2.8 : 4.5;
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        if (Math.hypot(dy, dz) <= hr) {
          const isCap = Math.abs(dx) >= halfW + 1;
          const isBand = Math.abs(dx) === halfW;
          const col = isCap ? pal.brassBright : isBand ? pal.brass : pal.iron;
          const mat = isCap || isBand ? 'brass' : 'forged_metal';
          g.set(wx + dx, cy + dy, wz + dz, col(wx + dx, cy + dy, wz + dz), mat);
        }
      }
    }
  }
}

/** Toothed clockwork cogwheel oriented in YZ plane (normal along X). */
function drawClockworkGearYZ(g, gx, cy, cz, outerR, teethCount, thickness, pal, useBronze = true, phase = 0) {
  const innerR = outerR - 2.3;
  const hubR = Math.max(2.0, outerR * 0.3);
  const spokeR = innerR - 2.0;
  const bodyCol = useBronze ? pal.bronze : pal.steel;
  const rimCol = useBronze ? pal.brassBright : pal.iron;
  const bodyMat = useBronze ? 'brass' : 'forged_metal';

  for (let dy = -outerR - 1; dy <= outerR + 1; dy += 1) {
    for (let dz = -outerR - 1; dz <= outerR + 1; dz += 1) {
      const r = Math.hypot(dy, dz);
      const a = Math.atan2(dy, dz) + phase;
      const toothWave = Math.sin(a * teethCount);
      const isTooth = r > innerR && r <= outerR + 0.65 && toothWave > -0.1;
      const isRim = r >= spokeR && r <= innerR + 0.25;
      const isHub = r <= hubR;
      const isSpoke = r > hubR && r < spokeR && Math.abs(Math.sin(a * 2)) < 0.34;
      if (!isTooth && !isRim && !isHub && !isSpoke) continue;

      const x0 = gx;
      const x1 = gx + thickness - 1;
      const col = isTooth || isHub ? rimCol : bodyCol;
      for (let x = x0; x <= x1; x += 1) {
        g.set(x, cy + dy, cz + dz, col(x, cy + dy, cz + dz), bodyMat);
      }
    }
  }
  // Protruding brass axle cap nut
  g.box(gx - 1, cy - 1, cz - 1, gx + thickness, cy + 1, cz + 1, pal.brassBright, 'brass');
}

/** Stacked riveted tool drawer face with protruding brass ring pull & index label. */
function drawRivetedDrawer(g, x0, y0, z0, x1, y1, z1, faceCol, pal, sideSign = 0) {
  g.box(x0, y0, z0, x1, y1, z1, faceCol, 'timber');
  // Brass trim frame along outer corners
  for (const y of [y0, y1]) {
    g.box(x0, y, z0, x1, y, z0, pal.brass, 'brass');
    g.box(x0, y, z1, x1, y, z1, pal.brass, 'brass');
    g.box(x0, y, z0, x0, y, z1, pal.brass, 'brass');
    g.box(x1, y, z0, x1, y, z1, pal.brass, 'brass');
  }
  // Corner iron rivets on front/side faces
  const ym = Math.round((y0 + y1) * 0.5);
  const zm = Math.round((z0 + z1) * 0.5);
  const xm = Math.round((x0 + x1) * 0.5);
  if (sideSign === 1 || sideSign === -1) {
    const fx = sideSign > 0 ? x1 : x0;
    const out = fx + sideSign;
    g.set(fx, y0 + 1, z0 + 1, pal.iron(fx, y0 + 1, z0 + 1), 'iron');
    g.set(fx, y1 - 1, z0 + 1, pal.iron(fx, y1 - 1, z0 + 1), 'iron');
    g.set(fx, y0 + 1, z1 - 1, pal.iron(fx, y0 + 1, z1 - 1), 'iron');
    g.set(fx, y1 - 1, z1 - 1, pal.iron(fx, y1 - 1, z1 - 1), 'iron');
    // Brass plate + handle loop sticking outward 1 vox
    g.box(fx, ym - 1, zm - 3, fx, ym + 1, zm + 3, pal.brassBright, 'brass');
    g.box(out, ym, zm - 2, out, ym, zm + 2, pal.brass, 'brass');
  } else {
    // +Z front face drawer handle
    const fz = z1;
    const out = fz + 1;
    g.set(x0 + 2, y0 + 1, fz, pal.iron(x0 + 2, y0 + 1, fz), 'iron');
    g.set(x1 - 2, y0 + 1, fz, pal.iron(x1 - 2, y0 + 1, fz), 'iron');
    g.box(xm - 3, ym - 1, fz, xm + 3, ym + 1, fz, pal.brassBright, 'brass');
    g.box(xm - 2, ym, out, xm + 2, ym, out, pal.brass, 'brass');
  }
}

/** Articulated brass bullseye lens-lantern mast rising from front-left bracket. */
function buildLensLanternMast(g, bx, yBase, bz, pal) {
  // Bolted iron mounting collar welded into cart chassis wall
  g.box(bx - 3, yBase, bz - 3, bx + 3, yBase + 6, bz + 3, pal.iron, 'forged_metal');
  g.box(bx - 2, yBase + 6, bz - 2, bx + 2, yBase + 8, bz + 2, pal.brass, 'brass');

  // Lower telescopic brass shaft (yBase+8 .. y=68)
  for (let y = yBase + 8; y <= 68; y += 1) {
    const isRing = y === 46 || y === 58 || y === 68;
    const r = isRing ? 2.4 : 1.7;
    const ir = Math.ceil(r);
    for (let dx = -ir; dx <= ir; dx += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(bx + dx, y, bz + dz, isRing ? pal.iron(bx, y, bz) : pal.brass(bx + dx, y, bz + dz), isRing ? 'iron' : 'brass');
        }
      }
    }
  }
  // Angled iron diagonal tension brace down to cart deck
  drawBeam6(g, [bx + 2, 54, bz], [bx + 10, yBase + 3, bz - 6], 1.0, 1.0, pal.iron, 'iron');

  // Upper articulated swinging arm (elbow knuckle -> forward/upward boom -> gimbal)
  const elbow = [bx, 68, bz];
  const knee = [bx + 6, 86, bz + 4];
  const head = [bx + 14, 92, bz + 10];
  drawBeam6(g, elbow, knee, 1.6, 1.35, pal.brass, 'brass');
  g.ellipsoid(knee[0], knee[1], knee[2], 2.5, 2.5, 2.5, pal.iron, 'forged_metal');
  drawBeam6(g, knee, head, 1.4, 1.25, pal.brass, 'brass');
  // Brass tilt-quadrant curved arc at knuckle
  drawBeam6(g, [bx + 2, 74, bz + 1], [bx + 10, 82, bz + 6], 0.85, 0.85, pal.bronze, 'brass');
  // Small top brass lightning finial spire reaching y = 96 (2.40m!)
  g.box(head[0] - 1, head[1] + 2, head[2] - 1, head[0] + 1, head[1] + 4, head[2] + 1, pal.brassBright, 'brass');
  g.set(head[0], head[1] + 5, head[2], pal.brassBright(head[0], head[1] + 5, head[2]), 'brass');

  // Oversized gimbaled bullseye brass lens-lantern hanging slightly forward (+Z)
  const lx = head[0];
  const ly = head[1] - 5;
  const lz = head[2] + 1;
  // Gimbal yoke bracket connecting boom down to lantern housing
  g.box(lx - 4, ly + 4, lz - 1, lx + 4, ly + 5, lz + 1, pal.iron, 'iron');
  g.box(lx - 5, ly - 1, lz - 1, lx - 4, ly + 4, lz + 1, pal.iron, 'iron');
  g.box(lx + 4, ly - 1, lz - 1, lx + 5, ly + 4, lz + 1, pal.iron, 'iron');

  // Cylindrical brass lamp drum + rear copper reflector cap + bright filament + convex glass lens!
  for (let dz = -4; dz <= 6; dz += 1) {
    const r = dz <= -3 ? 3.0 : dz <= 2 ? 4.1 : dz === 3 ? 4.8 : dz === 4 ? 4.3 : 3.4;
    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dy = -5; dy <= 5; dy += 1) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        if (dz <= -2) {
          g.set(lx + dx, ly + dy, lz + dz, pal.copperDark(lx + dx, ly + dy, lz + dz), 'brass');
        } else if (dz <= 2) {
          const isShell = d > r - 1.1;
          g.set(
            lx + dx,
            ly + dy,
            lz + dz,
            isShell ? pal.brass(lx + dx, ly + dy, lz + dz) : pal.lensGlow(lx + dx, ly + dy, lz + dz),
            isShell ? 'brass' : 'emissive_rune'
          );
        } else if (dz === 3) {
          // Thick flared brass bezel ring framing front convex glass lens
          if (d >= 3.2) g.set(lx + dx, ly + dy, lz + dz, pal.brassBright(lx + dx, ly + dy, lz + dz), 'brass');
          else g.set(lx + dx, ly + dy, lz + dz, pal.lensGlow(lx + dx, ly + dy, lz + dz), 'emissive_rune');
        } else {
          // Thick translucent glass bullseye lens dome
          g.set(lx + dx, ly + dy, lz + dz, pal.lensGlass(lx + dx, ly + dy, lz + dz), 'glass');
        }
      }
    }
  }
}

/** Dangling plump copper kettle suspended from a forged-iron crane hook at rear. */
function buildDanglingKettle(g, hx, hz, pal) {
  // Curved forged-iron hook arm bolted cleanly into cart side-rear frame
  drawBeam6(g, [hx - 7, 56, hz + 5], [hx + 1, 74, hz], 1.25, 1.05, pal.iron, 'forged_metal');
  drawBeam6(g, [hx + 1, 74, hz], [hx + 4, 72, hz - 3], 1.0, 0.9, pal.iron, 'forged_metal');
  // 6-connected chain drop from hook tip to kettle bail handle
  const kx = hx + 4;
  const kz = hz - 3;
  strand(g, [[kx, 71, kz], [kx, 61, kz]], pal.iron, 0, 'iron');
  // Arched bail handle
  drawBeam6(g, [kx, 61, kz], [kx - 4, 57, kz], 0.85, 0.75, pal.iron, 'iron');
  drawBeam6(g, [kx, 61, kz], [kx + 4, 57, kz], 0.85, 0.75, pal.iron, 'iron');
  g.box(kx - 4, 55, kz - 1, kx - 3, 57, kz + 1, pal.brass, 'brass');
  g.box(kx + 3, 55, kz - 1, kx + 4, 57, kz + 1, pal.brass, 'brass');

  // Plump hammered copper kettle belly + domed lid + brass knob
  const profile = [
    [45, 3.0], [46, 4.4], [48, 5.2], [51, 5.4], [54, 4.8], [56, 3.6], [57, 2.8], [58, 1.8],
  ];
  for (let i = 0; i < profile.length - 1; i += 1) {
    const [y0, r0] = profile[i];
    const [y1, r1] = profile[i + 1];
    for (let y = y0; y <= y1; y += 1) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const r = r0 + (r1 - r0) * t;
      const ir = Math.ceil(r + 0.3);
      for (let dx = -ir; dx <= ir; dx += 1) {
        for (let dz = -ir; dz <= ir; dz += 1) {
          if (Math.hypot(dx, dz) <= r + 0.12) {
            const isRim = y === 55;
            g.set(kx + dx, y, kz + dz, isRim ? pal.brassBright(kx, y, kz) : pal.copper(kx + dx, y, kz + dz), 'brass');
          }
        }
      }
    }
  }
  g.box(kx - 1, 58, kz - 1, kx + 1, 59, kz + 1, pal.brassBright, 'brass');
  // Curved goose-neck pouring spout pointing rearward (-Z)
  drawBeam6(g, [kx, 48, kz - 4], [kx, 53, kz - 8], 1.15, 0.9, pal.copperDark, 'brass');
  g.set(kx, 54, kz - 8, pal.brass(kx, 54, kz - 8), 'brass');
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // 1. Two oversized brass-and-iron spoked wheels centered at z = 52 (grounded y = 0..1)
  const axleZ = 52;
  buildGnomeWheel(g, CX - 29, axleZ, 21, 5, pal);
  buildGnomeWheel(g, CX + 29, axleZ, 21, 5, pal);

  // Solid iron-strapped axle, bolster blocks & heavy chassis frame
  g.box(CX - 27, 19, axleZ - 2, CX + 27, 23, axleZ + 2, pal.iron, 'forged_metal');
  g.box(CX - 20, 23, axleZ - 3, CX - 15, 29, axleZ + 3, pal.mahoganyDark, 'timber');
  g.box(CX + 15, 23, axleZ - 3, CX + 20, 29, axleZ + 3, pal.mahoganyDark, 'timber');

  // Heavy mahogany cart bed deck (x: CX-22..CX+22, z: 22..84, y: 27..30)
  const x0 = CX - 21;
  const x1 = CX + 21;
  const z0 = 22;
  const z1 = 84;
  g.box(x0, 27, z0, x1, 30, z1, pal.mahoganyDark, 'timber');
  // Brass corner frame trim
  g.box(x0, 27, z0, x1, 28, z0, pal.brass, 'brass');
  g.box(x0, 27, z1, x1, 28, z1, pal.brass, 'brass');

  // Grounded rear cargo shelf & hinged front iron-shod prop legs!
  g.box(CX - 15, 25, 11, CX + 15, 27, z0 + 2, pal.oak, 'timber');
  drawBeam6(g, [CX - 13, 27, 13], [CX - 13, 36, z0 + 1], 0.9, 0.9, pal.iron, 'iron');
  drawBeam6(g, [CX + 13, 27, 13], [CX + 13, 36, z0 + 1], 0.9, 0.9, pal.iron, 'iron');
  // Strapped oiled-cloth tarp roll + wooden bellows on rear shelf
  for (let x = CX - 13; x <= CX + 13; x += 1) {
    const isStrap = x === CX - 7 || x === CX + 7;
    for (let dy = 0; dy <= 7; dy += 1) {
      for (let dz = 0; dz <= 7; dz += 1) {
        if (Math.hypot(dy - 3.5, dz - 3.5) <= 3.6) {
          g.set(x, 28 + dy, 13 + dz, isStrap ? pal.leather(x, 30, 16) : pal.oilcloth(x, 30, 16), isStrap ? 'fur' : 'fabric');
        }
      }
    }
  }

  // Twin curved oak pull handles extending forward (+Z) to z = 117 + brass grips
  for (const s of [-1, 1]) {
    const hx = CX + s * 17;
    drawBeam6(g, [hx, 28, z1 - 2], [hx, 29, 108], 1.7, 1.5, pal.oak, 'timber');
    drawBeam6(g, [hx, 29, 108], [hx, 32, 117], 1.5, 1.4, pal.brass, 'brass');
    // Leather grip strap wrap
    g.box(hx - 1, 31, 112, hx + 1, 33, 115, pal.leather, 'fur');
    // Grounded hinged iron-shod stabilizing prop leg (y = 0..29) with brass pivot collar
    g.box(hx - 2, 26, 93, hx + 2, 29, 97, pal.brass, 'brass');
    drawBeam6(g, [hx, 26, 95], [hx, 1, 94], 1.45, 1.3, pal.iron, 'forged_metal');
    g.box(hx - 2, 0, 92, hx + 2, 1, 96, pal.iron, 'iron');
  }
  // Front handle crossbar
  g.box(CX - 18, 28, 101, CX + 18, 30, 103, pal.mahoganyDark, 'timber');

  // 2. Stepped riveted gnomish tool cabinet & stacked pull-out drawers!
  // Core mahogany carcass (y = 31..60)
  g.box(x0 + 2, 31, z0 + 4, x1 - 2, 58, z1 - 4, pal.mahoganyDark, 'timber');
  // Upper stepped turret chest at rear half (z = 26..62, y = 59..72) with brass-framed mahogany lid
  g.box(x0 + 4, 59, z0 + 4, x1 - 4, 71, 62, pal.mahogany, 'timber');
  g.box(x0 + 3, 71, z0 + 3, x1 - 3, 73, 63, pal.brass, 'brass');
  g.box(x0 + 6, 72, z0 + 6, x1 - 6, 73, 60, pal.mahoganyDark, 'timber');
  // Brass inlay divider cross on turret roof
  g.box(CX - 1, 73, z0 + 6, CX + 1, 73, 60, pal.brass, 'brass');
  g.box(x0 + 6, 73, 43, x1 - 6, 73, 45, pal.brass, 'brass');

  // Stacked drawers along +X flank (3 alternating teal/crimson/mahogany tiers)
  drawRivetedDrawer(g, x1 - 2, 32, 30, x1 + 1, 39, 54, pal.drawerTeal, pal, 1);
  drawRivetedDrawer(g, x1 - 2, 40, 30, x1 + 1, 47, 54, pal.mahogany, pal, 1);
  drawRivetedDrawer(g, x1 - 2, 48, 30, x1 + 1, 56, 54, pal.drawerCrimson, pal, 1);
  // Forward +X drawer stack
  drawRivetedDrawer(g, x1 - 2, 32, 56, x1 + 1, 40, 77, pal.mahogany, pal, 1);
  drawRivetedDrawer(g, x1 - 2, 41, 56, x1 + 1, 49, 77, pal.drawerTeal, pal, 1);

  // Stacked drawers along +Z front face (facing pull-handle end!)
  drawRivetedDrawer(g, CX - 15, 32, z1 - 4, CX + 15, 40, z1 - 1, pal.drawerCrimson, pal, 0);
  drawRivetedDrawer(g, CX - 15, 41, z1 - 4, CX + 15, 49, z1 - 1, pal.drawerTeal, pal, 0);
  drawRivetedDrawer(g, CX - 15, 50, z1 - 4, CX + 15, 57, z1 - 1, pal.mahogany, pal, 0);

  // Stacked drawers along -X flank
  drawRivetedDrawer(g, x0 - 1, 32, 56, x0 + 2, 44, 77, pal.drawerTeal, pal, -1);
  drawRivetedDrawer(g, x0 - 1, 45, 56, x0 + 2, 56, 77, pal.drawerCrimson, pal, -1);

  // 3. Top repair workbench tray + gnomish tools, compass dial & glowing relic core!
  g.box(x0 + 2, 58, 63, x1 - 2, 60, z1 - 3, pal.oak, 'timber');
  g.box(x0 + 1, 59, 63, x0 + 2, 62, z1 - 3, pal.brass, 'brass');
  g.box(x1 - 2, 59, 63, x1 - 1, 62, z1 - 3, pal.brass, 'brass');
  // Blue-and-brass pressure gauge dial mounted on front turret face with bright indicator needle
  g.box(CX - 5, 62, 62, CX + 5, 70, 64, pal.brassBright, 'brass');
  g.box(CX - 3, 63, 64, CX + 3, 69, 64, pal.blueDial, 'glaze');
  g.set(CX, 68, 64, pal.lensGlass(CX, 68, 64), 'glass');
  g.set(CX - 2, 66, 64, pal.lensGlass(CX - 2, 66, 64), 'glass');
  g.set(CX + 2, 66, 64, pal.lensGlass(CX + 2, 66, 64), 'glass');
  g.box(CX, 66, 65, CX + 2, 67, 65, pal.brassBright, 'brass');
  // Glowing cyan-teal clockwork capacitor jar atop upper turret deck
  g.box(CX - 11, 74, 38, CX - 3, 75, 46, pal.iron, 'forged_metal');
  g.box(CX - 10, 76, 39, CX - 4, 83, 45, pal.sparkCore, 'emissive_rune');
  g.box(CX - 11, 84, 38, CX - 3, 85, 46, pal.brassBright, 'brass');
  // Tiny brass spyglass & forged steel wrench lying on forward tray
  drawBeam6(g, [CX + 5, 61, 68], [CX + 12, 62, 77], 1.1, 0.8, pal.brassBright, 'brass');
  g.box(CX - 12, 61, 68, CX - 4, 61, 70, pal.steel, 'forged_metal');
  g.box(CX - 14, 61, 67, CX - 12, 62, 71, pal.steel, 'forged_metal');
  // Stacked leather-bound schematic box on upper turret
  g.box(CX + 3, 74, 34, CX + 14, 79, 54, pal.mahoganyDark, 'timber');
  g.box(CX + 2, 78, 34, CX + 15, 80, 35, pal.brass, 'brass');
  g.box(CX + 2, 78, 53, CX + 15, 80, 54, pal.brass, 'brass');

  // 4. VISIBLE MESHING BRONZE & STEEL CLOCKWORK GEAR TRAINS on BOTH flanks!
  // Solid iron mounting bosses welding gears straight into cabinet/turret carcass
  // +X flank: large upper bronze master cog meshing with smaller steel pinion + turret idler!
  g.box(x1 - 5, 57, 45, x1 + 4, 61, 49, pal.iron, 'forged_metal');
  drawClockworkGearYZ(g, x1 + 1, 59, 47, 10, 12, 3, pal, true, 0.0);
  g.box(x1 - 3, 48, 59, x1 + 4, 52, 63, pal.iron, 'forged_metal');
  drawClockworkGearYZ(g, x1 + 1, 50, 61, 6, 8, 3, pal, false, 0.4);
  g.box(x1 - 5, 64, 56, x1 + 4, 68, 60, pal.iron, 'forged_metal');
  drawClockworkGearYZ(g, x1 + 1, 66, 58, 5, 8, 3, pal, true, 0.25);

  // -X flank: bold symmetrical meshing clockwork pair + escapement
  g.box(x0 - 4, 52, 39, x0 + 5, 56, 43, pal.iron, 'forged_metal');
  drawClockworkGearYZ(g, x0 - 4, 54, 41, 12, 14, 3, pal, true, 0.15);
  g.box(x0 - 4, 65, 50, x0 + 5, 69, 54, pal.iron, 'forged_metal');
  drawClockworkGearYZ(g, x0 - 4, 67, 52, 7, 9, 3, pal, false, 0.35);
  g.box(x0 - 4, 41, 55, x0 + 3, 45, 59, pal.iron, 'forged_metal');
  drawClockworkGearYZ(g, x0 - 4, 43, 57, 6, 8, 3, pal, true, 0.1);

  // 5. Articulated brass bullseye lens-lantern mast (front-left corner)
  buildLensLanternMast(g, x0 + 3, 30, z1 - 8, pal);

  // 6. Dangling copper kettle suspended from rear-right forged-iron crane hook!
  buildDanglingKettle(g, x1 - 4, z0 + 6, pal);

  // Rear cabinet brass nameplate, miniature spoked inspection gear & coiled hemp rope
  g.box(CX - 8, 42, z0 + 3, CX + 8, 52, z0 + 4, pal.brass, 'brass');
  g.box(CX - 6, 44, z0 + 2, CX + 6, 50, z0 + 3, pal.drawerTeal, 'timber');
  g.box(CX - 2, 46, z0 + 2, CX + 2, 48, z0 + 2, pal.brassBright, 'brass');
  // Coiled hemp rope strapped onto right corner of lower rear shelf
  for (let aDeg = 0; aDeg < 360; aDeg += 15) {
    const a = (aDeg * Math.PI) / 180;
    const rx = Math.round(CX + 10 + Math.cos(a) * 3.0);
    const ry = Math.round(35 + Math.sin(a) * 3.0);
    g.box(rx, ry, z0 - 2, rx, ry, z0, pal.rope, 'thatch');
  }

  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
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
    pruneStats,
    voxelGrid: g,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const handle = finish(entryId, g, ctx, {
    frontageSpec,
    interactionSockets,
    pruneStats,
    groundOffsetY: 0,
  });
  handle.object3D.userData.frontageSpec = frontageSpec;
  handle.buildAtomicBuffers = (innerCtx = ctx) => buildAtomicBuffers(innerCtx);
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
