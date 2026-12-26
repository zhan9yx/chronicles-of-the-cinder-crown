import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../core/authoring/PortDeclarations.js';

export const entryId = 'qst_splitjaw_overturned_cart';

const VS = 0.03125; // 1/32 m (within vehicles/ships/mechanisms ceiling 0.04 m)
const W = 76;
const H = 66;
const D = 96;

const PALETTE = Object.freeze({
  oakDark: 0x3b2718,
  oakMid: 0x5d3f26,
  oakLight: 0x7c5737,
  splinterWood: 0xa67c4e,
  ironDark: 0x262a2e,
  ironRust: 0x5c3624,
  canvasClean: 0xd9d2c3,
  canvasWeathered: 0xb5ab96,
  canvasMud: 0x877b66,
  woolCream: 0xe6dfd0,
  woolShade: 0xc9bfa9,
  hempRope: 0x6e5434,
  hayGold: 0xc79d42,
  hayDark: 0x997329,
  burlapTan: 0x9e825a,
  dirtDark: 0x453628,
  dirtMid: 0x5e4a36,
});

export const spec = Object.freeze({
  id: entryId,
  name: '南沟翻倒的牧车',
  category: 'vessel',
  voxelSizeMeters: VS,
  signals: Object.freeze(['cargo']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'cargo_wagon',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'hide_under_cart_bed',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.48 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.62, z: 0.86 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.58 }) }),
    }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'hide_under_cart_bed',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.48 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.62, z: 0.86 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.58 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'overturned_cart_cargo_cache',
      kind: 'cargo',
      socket: 'hide_under_cart_bed',
      at: Object.freeze([0, 0.56, 0.08]),
      clearanceM: Object.freeze([0.96, 0.68, 1.24]),
      accepts: Object.freeze(['wool_bale', 'provision_sack', 'milk_churn', 'shepherd_pack', 'burlap_sack', 'grain_sack', 'sack', 'barrel', 'ale_cask', 'wooden_bucket', 'produce_basket']),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'overturned_cart_dry_bed',
    closedShell: true,
    initialMass: 0,
    capacityL: 650,
    spillRimY: 0.55,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'overturned_cart_dry_bed_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.55, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.35,
      }),
    ]),
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({ id: 'upper_front_wheel', node: 'upper_front_wheel', kind: 'wheel', axis: 'x', pivot: Object.freeze([0.22, 1.12, -0.5]) }),
  Object.freeze({ id: 'upper_rear_wheel', node: 'upper_rear_wheel', kind: 'wheel', axis: 'x', pivot: Object.freeze([0.22, 1.15, 0.5]) }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'cart_tarp_front',
    kind: 'canopy_tarp',
    material: 'silk',
    color: PALETTE.canvasClean,
    anchors: Object.freeze([
      Object.freeze([-0.52, 0.95, -0.68]),
      Object.freeze([-0.24, 1.24, -0.68]),
    ]),
    thicknessM: 0.014,
    windResponse: 0.72,
  }),
  Object.freeze({
    id: 'cart_tarp_mid',
    kind: 'canopy_tarp',
    material: 'silk',
    color: PALETTE.canvasWeathered,
    anchors: Object.freeze([
      Object.freeze([0.0, 1.10, -0.10]),
      Object.freeze([0.32, 1.22, -0.10]),
    ]),
    thicknessM: 0.014,
    windResponse: 0.75,
  }),
  Object.freeze({
    id: 'cart_tarp_rear',
    kind: 'canopy_tarp',
    material: 'silk',
    color: PALETTE.canvasMud,
    anchors: Object.freeze([
      Object.freeze([-0.30, 0.98, 0.52]),
      Object.freeze([0.02, 1.08, 0.52]),
    ]),
    thicknessM: 0.014,
    windResponse: 0.78,
  }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2.4, 2.2, 3.2]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'bed_board', kind: 'wall', at: Object.freeze([0, 0.0, 0]), yaw: 0, sizeM: Object.freeze([0.12, 0.9, 1.6]), options: Object.freeze(['oak_board']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'cart_shelter', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 0.75, hz: 1.05, floorY: 0.0, ceiling: 1.1 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'shelter_center', kind: 'room', at: Object.freeze([0, 0.0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'bed_board', roomId: 'cart_shelter' }),
      ]),
    }),
    Object.freeze({ id: 'oak_board', kind: 'wall', material: 'timber' }),
  ]),
});

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const dimX = g.dimX;
  const dimY = g.dimY;
  const dimZ = g.dimZ;
  const strideZ = dimX * dimY;
  for (let z = 0; z < dimZ; z++) {
    const zOff = z * strideZ;
    for (let y = 0; y < dimY; y++) {
      const yOff = zOff + y * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[yOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function drawGroundedWheel(g, cx, cz, radius, isLod1) {
  // Lower wheel pressed nearly flat against the ditch floor (gy = 0..4)
  for (let dz = -radius; dz <= radius; dz++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const dist = Math.hypot(dx, dz);
      if (dist > radius + 0.4) continue;
      const x = cx + dx;
      const z = cz + dz;
      const tiltY = Math.max(0, Math.round((dx + radius) * 0.14));
      if (dist >= radius - 1.4) {
        const isTire = dist >= radius - 0.55;
        const col = isTire ? PALETTE.ironDark : PALETTE.oakDark;
        g.set(x, 0, z, col);
        g.set(x, Math.min(4, tiltY + 1), z, col);
        if (tiltY > 0) g.set(x, tiltY, z, PALETTE.oakMid);
      } else if (dist <= 2.4) {
        g.set(x, 0, z, PALETTE.oakDark);
        g.set(x, 1, z, PALETTE.ironRust);
        g.set(x, 2, z, PALETTE.oakMid);
        g.set(x, 3, z, PALETTE.ironDark);
      } else if (!isLod1) {
        const ang = Math.atan2(dz, dx);
        const spokeMod = Math.abs(((ang * 4) / Math.PI) - Math.round((ang * 4) / Math.PI));
        if (spokeMod < 0.16) {
          g.set(x, Math.max(0, tiltY), z, PALETTE.oakMid);
          g.set(x, Math.max(1, tiltY + 1), z, PALETTE.oakLight);
        }
      }
    }
  }
}

function drawTiltedUpperWheel(g, cx, cy, cz, radius, brokenSpokeMask, isLod1) {
  // Elevated spoked wheel angled outward on the raised axle (plane tilted slightly in X-Y)
  for (let dz = -radius; dz <= radius; dz++) {
    for (let du = -radius; du <= radius; du++) {
      const dist = Math.hypot(du, dz);
      if (dist > radius + 0.45) continue;
      // Tilt plane: local u maps to (+0.78 x, +0.62 y) so wheel cants dramatically skyward
      const x = Math.round(cx + du * 0.78);
      const y = Math.round(cy + du * 0.62);
      const z = cz + dz;
      if (x < 0 || x >= W || y < 1 || y >= H || z < 0 || z >= D) continue;
      if (dist >= radius - 1.55) {
        // Skip a small chipped arc on damaged front wheel
        if (brokenSpokeMask && dz > 5 && du > 6 && dist > radius - 0.8) continue;
        const isTire = dist >= radius - 0.6;
        const col = isTire ? ((dz + du) % 5 === 0 ? PALETTE.ironRust : PALETTE.ironDark) : PALETTE.oakDark;
        g.set(x, y, z, col);
        g.set(x, y + 1, z, col);
        if (!isLod1) g.set(x - 1, y, z, PALETTE.oakMid);
      } else if (dist <= 2.3) {
        g.set(x, y, z, PALETTE.oakDark);
        g.set(x - 1, y + 1, z, PALETTE.ironDark);
        g.set(x + 1, y - 1, z, PALETTE.ironRust);
      } else {
        const ang = Math.atan2(dz, du);
        const spokeIdx = ((Math.round((ang * 4) / Math.PI) % 8) + 8) % 8;
        const spokeMod = Math.abs(((ang * 4) / Math.PI) - Math.round((ang * 4) / Math.PI));
        if (spokeMod < 0.14) {
          if (brokenSpokeMask && (spokeIdx === 1 || spokeIdx === 5) && dist > 5.5) {
            if (dist < 7.2) g.set(x, y, z, PALETTE.splinterWood);
            continue;
          }
          g.set(x, y, z, PALETTE.oakMid);
          if (!isLod1) g.set(x, y + 1, z, PALETTE.oakLight);
        }
      }
    }
  }
}

function matForColor(col) {
  if (col === PALETTE.ironDark || col === PALETTE.ironRust) return 'iron';
  if (
    col === PALETTE.canvasClean ||
    col === PALETTE.canvasWeathered ||
    col === PALETTE.canvasMud ||
    col === PALETTE.woolCream ||
    col === PALETTE.woolShade ||
    col === PALETTE.hempRope ||
    col === PALETTE.burlapTan
  ) return 'fabric';
  return 'timber';
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const resolvedId = isObj ? entryId : (typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId);
  const safeCtx = isObj ? idOrOpts : (maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {});
  const isLod1 = Number(safeCtx.lod ?? safeCtx.lodLevel ?? 0) >= 1;
  const g = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VS,
    materialKeys: ['timber', 'iron', 'fabric'],
  });
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  g.set = (x, y, z, col, mat) => _origSet(x, y, z, col, mat ?? (col === 0 ? 'timber' : matForColor(col)));
  g.box = (x0, y0, z0, x1, y1, z1, col, mat) => _origBox(x0, y0, z0, x1, y1, z1, col, mat ?? (col === 0 ? 'timber' : matForColor(col)));
  const clothRecords = [];

  // 1. Rutted Ditch Ground Contact & Mud Clods (strictly grounded at gy = 0)
  for (let z = 20; z <= 74; z++) {
    for (let x = 11; x <= 23; x++) {
      if ((x + z) % 3 === 0 || (x >= 14 && x <= 19)) {
        g.set(x, 0, z, (x * 5 + z * 3) % 4 === 0 ? PALETTE.dirtMid : PALETTE.dirtDark);
      }
    }
  }

  // 2. Two Lower Wheels Grounded Under the Overturned Left Side (z = 32 & z = 64)
  drawGroundedWheel(g, 19, 32, 10, isLod1);
  drawGroundedWheel(g, 19, 64, 10, isLod1);

  // 3. Overturned Wagon Bed (sloping from x = 16, y = 1 up to x = 44, y = 29, z = 22..72)
  // Leaves a large hollow triangular hiding cavity underneath (x = 22..44, y = 0..24) for hide_under_cart_bed
  for (let z = 22; z <= 72; z++) {
    const isJoist = z === 24 || z === 34 || z === 47 || z === 60 || z === 70;
    for (let s = 0; s <= 28; s++) {
      const bx = 16 + s;
      const by = 1 + Math.round(s * 0.96);
      const isPlankSeam = s % 4 === 0;
      const col = isPlankSeam ? PALETTE.oakDark : ((s + z) % 5 === 0 ? PALETTE.oakLight : PALETTE.oakMid);
      g.set(bx, by, z, col);
      g.set(bx, by + 1, z, col);
      if (by === 1) g.set(bx, 0, z, PALETTE.oakDark);
      // Underside chassis cross-joists visible inside the hiding cavity
      if (isJoist && s >= 2 && s <= 26) {
        g.set(bx + 1, Math.max(0, by - 1), z, PALETTE.oakDark);
      }
    }
  }

  // 4. Lower Left Sidewall (resting on ground, angled outward to -X) & Raised Right Sidewall
  for (let z = 22; z <= 72; z++) {
    const isStake = z === 24 || z === 36 || z === 48 || z === 60 || z === 70;
    // Lower sidewall along left edge grounded at gy = 0..1
    for (let h = 0; h <= 11; h++) {
      const lx = 16 - Math.round(h * 0.55);
      const ly = Math.max(0, Math.round(h * 0.62));
      const col = isStake ? PALETTE.oakDark : (h % 3 === 0 ? PALETTE.oakDark : PALETTE.oakMid);
      g.set(lx, ly, z, col);
      if (h <= 2) g.set(lx, 0, z, PALETTE.oakDark);
    }
    // Raised upper sidewall angling up-left from upper bed edge (x = 44, y = 29)
    for (let h = 0; h <= 10; h++) {
      const ux = 44 - Math.round(h * 0.65);
      const uy = 29 + Math.round(h * 0.72);
      const col = isStake ? PALETTE.ironDark : (h % 3 === 0 ? PALETTE.oakDark : PALETTE.oakLight);
      g.set(ux, uy, z, col);
      g.set(ux + 1, uy, z, PALETTE.oakMid);
    }
  }

  // Front bulkhead board (z = 22) & half-broken wooden tailgate (z = 72)
  for (let s = 0; s <= 28; s++) {
    const bx = 16 + s;
    const by = 1 + Math.round(s * 0.96);
    for (let h = 0; h <= 9; h++) {
      const fx = bx - Math.round(h * 0.62);
      const fy = by + Math.round(h * 0.68);
      if (fx >= 6 && fy >= 0 && fy < H) {
        g.set(fx, fy, 22, h % 3 === 0 ? PALETTE.oakDark : PALETTE.oakMid);
        // Rear tailgate split diagonally so cargo spilled out
        if (s < 18 || h < 5) {
          g.set(fx, fy, 72, (s === 18 && h >= 4) ? PALETTE.splinterWood : PALETTE.oakMid);
        }
      }
    }
  }

  // Iron corner brackets and underside axles (z = 32 & z = 64)
  for (const az of [32, 64]) {
    for (let s = 0; s <= 30; s++) {
      const ax = 18 + Math.round(s * 0.85);
      const ay = 1 + Math.round(s * 1.15);
      g.set(ax, ay, az, PALETTE.ironDark);
      g.set(ax, ay, az + 1, PALETTE.ironRust);
    }
  }

  // 5. Two Elevated Tilted Upper Wheels (z = 32 damaged spokes, z = 64 intact)
  drawTiltedUpperWheel(g, 42, 36, 32, 12, true, isLod1);
  drawTiltedUpperWheel(g, 42, 37, 64, 12, false, isLod1);

  // 6. Tilted Curved Wooden Canopy Bows (4 hoops arching to -X / skyward)
  const hoopZs = [26, 40, 54, 68];
  for (const hz of hoopZs) {
    const isCrackedRear = hz === 68;
    const steps = isLod1 ? 26 : 36;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      if (isCrackedRear && t > 0.62 && t < 0.74) continue; // splintered break on rear bow
      const ang = t * Math.PI;
      // Arch spans from lower sidewall (x = 10, y = 7) to upper sidewall (x = 38, y = 36), bulging out to (-X, +Y)
      const baseX = 10 + t * 28;
      const baseY = 7 + t * 29;
      const bulge = Math.sin(ang) * 14;
      const hx = Math.max(4, Math.round(baseX - bulge * 0.72));
      const hy = Math.min(H - 2, Math.round(baseY + bulge * 0.72));
      const col = (isCrackedRear && (t > 0.58 && t < 0.78)) ? PALETTE.splinterWood : PALETTE.oakDark;
      g.set(hx, hy, hz, col);
      g.set(hx, hy + 1, hz, PALETTE.oakMid);
    }
  }
  // Longitudinal wooden ridge pole tying the bows together
  for (let z = 25; z <= 69; z++) {
    g.set(14, 31, z, PALETTE.oakMid);
    g.set(15, 32, z, PALETTE.oakDark);
  }

  // Partial static tattered canvas awning clinging along the tilted upper-left hoop spine
  for (let z = 25; z <= 65; z++) {
    const tearCut = z > 55 ? (z - 55) * 0.05 : 0;
    const tStart = 0.14 + (z % 7 === 0 ? 0.04 : 0);
    const tEnd = 0.86 - tearCut;
    for (let i = 0; i <= 22; i++) {
      const t = tStart + (i / 22) * (tEnd - tStart);
      if (t <= 0 || t >= 1) continue;
      const ang = t * Math.PI;
      const baseX = 10 + t * 28;
      const baseY = 7 + t * 29;
      const bulge = Math.sin(ang) * 14.8;
      const cx = Math.max(3, Math.round(baseX - bulge * 0.72));
      const cy = Math.min(H - 2, Math.round(baseY + bulge * 0.72));
      const stain = (cx * 3 + z * 5) % 7 === 0 ? PALETTE.canvasMud : (t < 0.35 ? PALETTE.canvasWeathered : PALETTE.canvasClean);
      g.set(cx, cy, z, stain);
    }
  }

  // 7. Snapped Wooden Draft Shafts Extending Forward to -Z (z = 6..23)
  // Left shaft digs straight into the ground at z = 6..10 (strictly grounded at gy = 0)
  for (let z = 6; z <= 23; z++) {
    const t = (z - 6) / 17;
    const sx = Math.round(13 + t * 6);
    const sy = Math.round(t * 4);
    g.box(sx, sy, z, sx + 1, sy + 1, z, z <= 8 ? PALETTE.splinterWood : PALETTE.oakMid);
    if (z <= 9) g.set(sx, 0, z, PALETTE.oakDark);
  }
  // Right shaft juts diagonally forward and snaps jaggedly at z = 11
  for (let z = 11; z <= 23; z++) {
    const t = (z - 11) / 12;
    const sx = Math.round(35 + t * 5);
    const sy = Math.round(17 + t * 8);
    g.box(sx, sy, z, sx + 1, sy + 1, z, z <= 13 ? PALETTE.splinterWood : PALETTE.oakMid);
  }
  // Crossbar splintered between the two shafts at z = 18
  for (let s = 0; s <= 18; s++) {
    const cx = 18 + s;
    const cy = Math.round(3 + s * 0.95);
    if (s < 7 || s > 11) {
      g.set(cx, cy, 18, (s === 6 || s === 12) ? PALETTE.splinterWood : PALETTE.oakDark);
    }
  }

  // 8. Spilled Shepherd Cargo Beside the Overturned Cart (strictly grounded at gy = 0)
  // 8a. Two Hemp-Bound Wool Bales (x = 50..64, z = 44..62)
  g.box(51, 0, 44, 62, 7, 52, PALETTE.woolCream);
  g.box(52, 8, 45, 61, 8, 51, PALETTE.woolShade);
  // Hemp cross-ropes on wool bale 1
  for (let y = 0; y <= 8; y++) {
    for (let x = 51; x <= 62; x++) {
      if (y === 0 || y === 8 || x === 51 || x === 62) {
        g.set(x, y, 47, PALETTE.hempRope);
        g.set(x, y, 49, PALETTE.hempRope);
      }
    }
  }
  // Wool bale 2 tumbled slightly at z = 55..63
  g.box(54, 0, 55, 64, 6, 63, PALETTE.woolShade);
  g.box(55, 7, 56, 63, 7, 62, PALETTE.woolCream);
  if (!isLod1) {
    for (let z = 55; z <= 63; z++) {
      g.set(58, 7, z, PALETTE.hempRope);
      g.set(60, 7, z, PALETTE.hempRope);
    }
  }

  // 8b. Fallen Tilted Oak Milk Barrel / Cask (x = 54..66, z = 27..37, lying on its side)
  for (let x = 54; x <= 65; x++) {
    const isHoop = x === 56 || x === 63;
    const isEnd = x === 54 || x === 65;
    for (let dz = -5; dz <= 5; dz++) {
      for (let dy = 0; dy <= 9; dy++) {
        const dist = Math.hypot(dz, dy - 4.5);
        const r = isEnd ? 4.0 : 4.7;
        if (dist <= r && (isEnd || dist >= r - 1.3)) {
          const col = isHoop ? PALETTE.ironDark : (dz % 2 === 0 ? PALETTE.oakMid : PALETTE.oakLight);
          g.set(x, dy, 32 + dz, col);
        }
      }
    }
  }

  // 8c. Spilled Golden Hay Bale & Loose Straw Wisps (x = 46..58, z = 68..80)
  g.box(47, 0, 69, 57, 7, 79, PALETTE.hayGold);
  for (let z = 69; z <= 79; z++) {
    for (let x = 47; x <= 57; x++) {
      if ((x + z) % 3 === 0) g.set(x, 7, z, PALETTE.hayDark);
      if (z === 72 || z === 76) g.set(x, 7, z, PALETTE.hempRope);
    }
  }
  if (!isLod1) {
    // Loose straw scattered near the hiding entrance
    for (let z = 74; z <= 82; z += 2) {
      g.set(42 + (z % 5), 0, z, PALETTE.hayGold);
      g.set(44 + (z % 3), 0, z - 1, PALETTE.hayDark);
    }
  }

  // 8d. Slumped Burlap Provision Sack (x = 48..55, z = 16..23)
  g.box(49, 0, 17, 55, 4, 22, PALETTE.burlapTan);
  g.box(50, 5, 18, 54, 5, 21, PALETTE.canvasWeathered);
  g.set(52, 6, 19, PALETTE.hempRope);

  // 9. Compute Exact Occupied Center & Register 3 Torn Hanging Canvas Canopy Cloths (pin: 'top')
  clothRecords.push({ x: 14, y: 24, z: 26, w: 0.34, h: 0.44, tint: PALETTE.canvasClean });
  clothRecords.push({ x: 32, y: 31, z: 44, w: 0.38, h: 0.48, tint: PALETTE.canvasWeathered });
  clothRecords.push({ x: 22, y: 27, z: 64, w: 0.32, h: 0.42, tint: PALETTE.canvasMud });

  const { cx, cz } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - cx) * VS).toFixed(4),
    +(gy * VS).toFixed(4),
    +((gz - cz) * VS).toFixed(4),
  ];

  const clothParts = isLod1
    ? []
    : clothRecords.map((c, idx) => ({
        position: toLocal(c.x, c.y, c.z),
        size: [c.w, c.h],
        tint: c.tint,
        pin: 'top',
        amplitude: 0.034,
        phase: idx * 0.58,
      }));

  safeCtx.inspectGrid?.(g, 'root');
  const handle = finish(resolvedId, g, { ...safeCtx, lodLevel: safeCtx.lodLevel ?? safeCtx.lod ?? 0 }, {
    clothParts,
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  handle.fluidContainers = fluidContainers;
  handle.groundOffsetY = 0;
  handle.kineticParts = kineticParts;
  if (!handle.clothParts || handle.clothParts.length === 0) {
    handle.clothParts = clothParts;
  }
  return handle;
}

export const buildVisual = build;

export default {
  entryId,
  spec,
  furnishingMeta,
  interactionSockets,
  atomicSpec,
  roomKit,
  fluidContainers,
  kineticParts,
  clothParts,
  build,
  buildVisual,
};
