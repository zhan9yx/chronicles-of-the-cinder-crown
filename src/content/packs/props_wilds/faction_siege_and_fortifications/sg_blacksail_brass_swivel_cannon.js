/**
 * @file src/content/packs/props_wilds/faction_siege_and_fortifications/sg_blacksail_brass_swivel_cannon.js
 * Black Sail Pirate cove defense naval gun-carriage (`coastal_saltmarsh_harbor`, ~2.8m L x 2.2m W x 1.9m H).
 *
 * Sculpted at VS = 0.025m (40 voxels/meter) using canonical semantic materials only:
 * - Low bolted dock-timber recoil platform connecting cannon, shot rack, barrel & linstock at y = 0..1
 * - Four iron-rimmed oak naval truck wheels & stepped 4-tier oak gun-carriage cheeks
 * - Iron trunnion rings, cap-squares, breeching recoil ropes & hardwood elevation quoin wedge
 * - Heavy turned tarnished-bronze cannon barrel with verdigris patina, astragal rings, dolphins & hollow bore
 * - Forged-iron cannonball pyramid (3x3 + 2x2 + 1) in oak shot-garland rack
 * - Staved blackpowder barrel with crimson wax seal, rammer swab, pennant & glowing linstock match
 *
 * Strict hygiene: zero Three.js imports, zero matte_voxel, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  drawBarrel,
  hash2,
  mixHex,
} from '../monster_lairs_t1_t3/lairBuilders.js';

export const entryId = 'sg_blacksail_brass_swivel_cannon';
export const VOXEL_SIZE_METERS = 0.025;

export const MATERIAL_KEYS = Object.freeze([
  'brass',
  'emissive_rune',
  'endgrain',
  'fabric',
  'forged_metal',
  'fur',
  'glaze',
  'iron',
  'stone',
  'thatch',
  'timber',
]);

export const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'cannon_fire_breech',
    label: 'Swivel Cannon Gunner',
    role: 'operate_siege',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.95 }), yawRad: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.45 }), yawRad: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.75, y: 0, z: -2.05 }), yawRad: 0 }),
  }),
  Object.freeze({
    id: 'cannon_shot_loader',
    label: 'Shot Garland Loader',
    role: 'load_ammo',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.55, y: 0, z: 0.1 }), yawRad: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.15, y: 0, z: 0.1 }), yawRad: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.65, y: 0, z: -0.4 }), yawRad: -Math.PI * 0.5 }),
  }),
]);

function drawSolidCylinderX(g, x0, x1, yc, zc, r, colorFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      if (Math.hypot(dy, dz) > r + 0.12) continue;
      for (let x = x0; x <= x1; x += 1) {
        if (g.inBounds(x, yc + dy, zc + dz)) {
          g.set(x, yc + dy, zc + dz, colorFn(x, yc + dy, zc + dz), matKey);
        }
      }
    }
  }
}

function drawTruckWheel(g, xCenter, yCenter, zCenter, r, width, P) {
  const hw = Math.floor(width * 0.5);
  const ir = Math.ceil(r + 0.5);
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d > r + 0.15) continue;
      const py = yCenter + dy;
      const pz = zCenter + dz;
      for (let x = xCenter - hw; x <= xCenter + hw; x += 1) {
        if (!g.inBounds(x, py, pz)) continue;
        if (d >= r - 1.5) {
          g.set(x, py, pz, P.tire(x, py, pz), 'forged_metal');
        } else if (d <= 2.4) {
          g.set(x, py, pz, P.iron(x, py, pz), 'iron');
        } else if (Math.abs(dy) >= 3.2 && Math.abs(dy) <= 4.8 && Math.abs(dz) <= 1.0 && (x === xCenter - hw || x === xCenter + hw)) {
          g.set(x, py, pz, P.iron(x, py, pz), 'iron');
        } else {
          g.set(x, py, pz, P.oakZY(x, py, pz), 'timber');
        }
      }
    }
  }
  const ox = xCenter < g.dimX * 0.5 ? xCenter - hw - 1 : xCenter + hw + 1;
  g.ellipsoid(ox, yCenter, zCenter, 1.3, 1.8, 1.8, P.brass, 'brass');
  g.box(ox, yCenter - 2, zCenter - 1, ox, yCenter + 2, zCenter + 1, P.iron, 'iron');
}

function drawCannonball(g, cx, cy, cz, r, P) {
  const ir = Math.ceil(r + 0.5);
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dy, dz);
        if (d <= r + 0.15) {
          const px = cx + dx;
          const py = cy + dy;
          const pz = cz + dz;
          if (!g.inBounds(px, py, pz)) continue;
          const sheen = dy > 1.2 && dz > 0 ? 0x5c6470 : P.cannonball(px, py, pz);
          g.set(px, py, pz, dy > 1.8 && dx > 0 && dz > 0 ? 0x727b88 : sheen, 'forged_metal');
        }
      }
    }
  }
}

function drawThickLine(g, p0, p1, r0, r1, colorFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(p0[0] + dx * t);
    const y = Math.round(p0[1] + dy * t);
    const z = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r + 0.35);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.15 && g.inBounds(x + ox, y + oy, z + oz)) {
            g.set(x + ox, y + oy, z + oz, colorFn(x + ox, y + oy, z + oz, t), matKey);
          }
        }
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const VS = VOXEL_SIZE_METERS;
  const g = new VoxelCraftGrid(96, 82, 122, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const P = {
    oakXY: paint('timber', 0x6b4528, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.10 }),
    oakZY: paint('timber', 0x633f24, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.10 }),
    oakXZ: paint('timber', 0x764f2f, { plane: 'xz', plankW: 5, plankLen: 22, variance: 0.10 }),
    oakDark: paint('timber', 0x422a18, { plane: 'xz', plankW: 4, plankLen: 16, variance: 0.11 }),
    oakCheek: paint('timber', 0x56361f, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.10 }),
    endgrain: paint('endgrain', 0xb68a54, { variance: 0.10 }),
    iron: paint('metal', 0x3b3f47, { variance: 0.09 }),
    tire: paint('metal', 0x2c3037, { variance: 0.09 }),
    cannonball: paint('metal', 0x383d46, { variance: 0.10 }),
    bronze: paint('metal', 0x866533, { variance: 0.10 }),
    bronzeDark: paint('metal', 0x5e4622, { variance: 0.10 }),
    verdigris: paint('metal', 0x417467, { variance: 0.10 }),
    brass: paint('metal', 0xd6a749, { variance: 0.08 }),
    rope: paint('thatch', 0xb0905b, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    ropeDark: paint('thatch', 0x876b3f, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.10 }),
    leather: paint('fur', 0x5a3822, { variance: 0.11 }),
    crimson: paint('silk', 0x8c1e22, { variance: 0.09 }),
    charcoalCloth: paint('silk', 0x222329, { variance: 0.09 }),
    waxSeal: paint('glaze', 0x9f2220, { variance: 0.08 }),
    deckStone: paint('ashlar', 0x5a5852, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.11 }),
    matchHot: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff7c1e : 0xffca48,
    matchCore: () => 0xfff09a,
  };

  const cx = 48;

  // 1. Low weathered coastal dock-plank battery pad (y = 0..2) unifying carriage, shot rack & barrel cleanly
  for (let z = 8; z <= 94; z += 1) {
    for (let x = 4; x <= 91; x += 1) {
      const distEdgeX = Math.min(x - 4, 91 - x);
      const distEdgeZ = Math.min(z - 8, 94 - z);
      const cornerCut = (x - 4) + (z - 8) < 9 || (91 - x) + (z - 8) < 9 || (x - 4) + (94 - z) < 10 || (91 - x) + (94 - z) < 10;
      if (cornerCut) continue;
      const isStoneCurb = distEdgeZ <= 2 || distEdgeX <= 1;
      const isSeam = x % 6 === 0 && z > 10 && z < 92;
      for (let y = 0; y <= 2; y += 1) {
        if (isStoneCurb) {
          g.set(x, y, z, P.deckStone(x, y, z), 'stone');
        } else {
          g.set(x, y, z, isSeam ? P.oakDark(x, y, z) : P.oakXZ(x, y, z), 'timber');
        }
      }
    }
  }
  // Iron tie-down ring bolts on deck corners + chock cleat behind rear wheels
  for (const [rx, rz] of [[10, 14], [85, 14], [10, 88], [85, 88]]) {
    g.box(rx - 1, 3, rz - 1, rx + 1, 4, rz + 1, P.iron, 'iron');
  }
  // Front heavy recoil bumper curb (stops carriage wheels at z = 88)
  g.box(cx - 21, 3, 86, cx + 21, 7, 90, P.oakDark, 'timber');
  g.box(cx - 21, 3, 85, cx + 21, 4, 85, P.iron, 'iron');

  // 2. Four sturdy iron-rimmed naval truck wheels on deck y = 3
  const fz = 74;
  const bz = 26;
  const wR = 8;
  const wY = 3 + wR;
  drawTruckWheel(g, cx - 18, wY, fz, wR, 5, P);
  drawTruckWheel(g, cx + 18, wY, fz, wR, 5, P);
  drawTruckWheel(g, cx - 18, wY, bz, wR, 5, P);
  drawTruckWheel(g, cx + 18, wY, bz, wR, 5, P);

  // Heavy oak carriage axles & iron straps
  drawSolidCylinderX(g, cx - 18, cx + 18, wY, fz, 2.5, P.oakDark, 'timber');
  drawSolidCylinderX(g, cx - 18, cx + 18, wY, bz, 2.5, P.oakDark, 'timber');
  g.box(cx - 14, wY + 2, 22, cx + 14, wY + 5, 78, P.oakXZ, 'timber');

  // 3. Stepped 4-tier oak gun-carriage cheeks with bolted iron bands & trunnion bearings
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? cx - 14 : cx + 7;
    const x1 = sx < 0 ? cx - 7 : cx + 14;
    // Lower main cheek block
    g.box(x0, wY + 4, 21, x1, wY + 12, 81, P.oakCheek, 'timber');
    // Stepped naval cheek tiers rising dramatically toward the trunnion saddle (+Z)
    g.box(x0, wY + 12, 31, x1, wY + 18, 81, P.oakCheek, 'timber');
    g.box(x0, wY + 18, 44, x1, wY + 24, 80, P.oakCheek, 'timber');
    g.box(x0, wY + 24, 57, x1, wY + 30, 77, P.oakCheek, 'timber');
    // Endgrain caps on exposed rear cheek steps
    for (const [sy, sz] of [[wY + 12, 30], [wY + 18, 43], [wY + 24, 56]]) {
      g.box(x0 + 1, sy, sz, x1 - 1, sy + 5, sz, P.endgrain, 'endgrain');
    }
    // Iron bolt heads & side iron reinforcing plates
    const outX = sx < 0 ? x0 - 1 : x1 + 1;
    for (const bzIron of [26, 48, 74]) {
      g.box(outX, wY + 5, bzIron, outX, wY + 12, bzIron + 2, P.iron, 'iron');
      g.set(outX, wY + 7, bzIron + 1, P.brass(outX, wY + 7, bzIron + 1), 'brass');
    }
    // Heavy bolted iron trunnion bearing recess & hinged cap-square holding cannon trunnions!
    g.box(x0 - 1, wY + 28, 62, x1 + 1, wY + 35, 72, P.iron, 'iron');
    g.box(x0, wY + 34, 64, x1, wY + 36, 70, P.tire, 'forged_metal');
    g.set(outX, wY + 33, 63, P.brass(outX, wY + 33, 63), 'brass');
    g.set(outX, wY + 33, 71, P.brass(outX, wY + 33, 71), 'brass');
    // Side iron breeching eye-bolt ring
    g.box(outX + sx, wY + 12, 38, outX + sx, wY + 16, 42, P.tire, 'forged_metal');
  }

  // Forward heavy transom & central forged-iron swivel yoke pedestal supporting barrel!
  g.box(cx - 7, wY + 5, 58, cx + 7, wY + 20, 74, P.oakDark, 'timber');
  g.box(cx - 4, wY + 19, 63, cx + 4, wY + 26, 70, P.iron, 'iron');
  drawThickLine(g, [cx - 4, wY + 25, 67], [cx - 10, wY + 32, 67], 1.7, 1.6, P.iron, 'iron');
  drawThickLine(g, [cx + 4, wY + 25, 67], [cx + 10, wY + 32, 67], 1.7, 1.6, P.iron, 'iron');
  // Rear carriage oak cross-bed & carved hardwood elevating quoin wedge beneath breech
  g.box(cx - 8, wY + 5, 22, cx + 8, wY + 14, 34, P.oakDark, 'timber');
  for (let z = 24; z <= 48; z += 1) {
    const t = (z - 24) / 24;
    const hTop = Math.round(wY + 16 + t * 12);
    g.box(cx - 5, wY + 13, z, cx + 5, hTop, z, P.oakXY, 'timber');
  }
  // Turned brass quoin pull handle welded directly into rear face of quoin wedge
  g.box(cx - 2, wY + 14, 21, cx + 2, wY + 16, 26, P.brass, 'brass');
  g.ellipsoid(cx, wY + 15, 20, 2.1, 2.0, 1.8, P.brass, 'brass');

  // 4. Heavy turned tarnished-bronze cannon barrel (elevated ~8.5 deg forward +Z, projecting to z = 118!)
  const pivotY = wY + 31;
  const pivotZ = 67;
  const elevSlope = 0.145;
  const barrelZ0 = 26;
  const barrelZ1 = 118;
  for (let z = barrelZ0; z <= barrelZ1; z += 1) {
    const t = (z - barrelZ0) / (barrelZ1 - barrelZ0);
    const yc = pivotY + (z - pivotZ) * elevSlope;
    let r = 9.0;
    let isRing = false;
    let isMuzzleCavity = false;
    if (z <= 31) {
      // Cascabel rear pommel knob
      const kc = (z - 28.5) / 2.8;
      r = z === 31 ? 4.4 : Math.max(1.8, 3.8 * Math.sqrt(Math.max(0.05, 1 - kc * kc)));
    } else if (z <= 35) {
      // Breech ring fillet
      r = 10.6;
      isRing = true;
    } else if (z <= 55) {
      // First reinforce
      r = 9.8 - (z - 35) * 0.04;
      isRing = z === 45 || z === 55;
    } else if (z <= 75) {
      // Second reinforce
      r = 8.9 - (z - 55) * 0.04;
      isRing = z === 75;
    } else if (z <= 107) {
      // Long tapering chase
      r = 8.0 - (z - 75) * 0.052;
      isRing = z === 91 || z === 106;
    } else if (z <= 114) {
      // Iconic flared tulip muzzle swell
      const mt = (z - 107) / 7;
      r = 6.7 + Math.sin(mt * Math.PI * 0.78) * 2.5;
      isRing = z === 112;
    } else {
      r = 7.7;
      isRing = true;
    }
    if (isRing && z > 34) r += 0.85;
    if (z >= 100) isMuzzleCavity = true;

    const ir = Math.ceil(r + 0.6);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.12) continue;
        // Deep hollow blackened muzzle bore lining inner throat cleanly so front view pops!
        if (isMuzzleCavity && d < 4.1) {
          if (z === 100 || (z >= 101 && z <= 113 && d >= 3.3)) {
            g.set(cx + dx, Math.round(yc + dy), z, 0x16171a, 'stone');
          }
          continue;
        }
        const py = Math.round(yc + dy);
        const px = cx + dx;
        if (!g.inBounds(px, py, z)) continue;
        // Cause-driven patina: verdigris streaks on lower underside & behind astragal rings, warm bronze crown
        const angle = Math.atan2(dy, dx);
        const isPatina = (dy < -r * 0.28 && hash2(px, z, 37) > 0.28) || (Math.abs(z - 56) <= 1 && dy < 0);
        if (isRing) {
          g.set(px, py, z, dy > 1 ? P.brass(px, py, z) : P.bronze(px, py, z), 'brass');
        } else if (isPatina) {
          g.set(px, py, z, mixHex(P.bronzeDark(px, py, z), P.verdigris(px, py, z), 0.62), 'brass');
        } else {
          const highlight = angle > 0.6 && angle < 2.2 ? 0.28 : 0;
          g.set(px, py, z, mixHex(P.bronze(px, py, z), P.brass(px, py, z), highlight), 'brass');
        }
      }
    }
  }
  // Iron trunnion bars & locking iron barrel bands clamping squarely into cheek bearings
  drawSolidCylinderX(g, cx - 15, cx + 15, pivotY, pivotZ, 2.7, P.iron, 'iron');
  // Twin bronze dolphin lifting handles along upper second reinforce
  for (const sx of [-1, 1]) {
    const dpts = [
      [cx + sx * 4, pivotY + 9, 60],
      [cx + sx * 4, pivotY + 13, 66],
      [cx + sx * 4, pivotY + 12, 72],
      [cx + sx * 4, pivotY + 8, 76],
    ];
    strand(g, dpts, P.brass, 0.9, 'brass');
  }
  // Touch-hole vent apron & brass priming pan behind first reinforce
  g.box(cx - 2, pivotY + 2, 37, cx + 2, pivotY + 6, 42, P.brass, 'brass');
  g.box(cx - 1, pivotY + 3, 39, cx + 1, pivotY + 6, 40, P.iron, 'iron');

  // Heavy coiled hemp breeching recoil rope looping from deck rings around cascabel!
  const cascY = pivotY + (28 - pivotZ) * elevSlope;
  strand(g, [
    [12, 4, 15],
    [18, 12, 18],
    [cx - 14, wY + 14, 38],
    [cx - 11, cascY + 2, 27],
    [cx, cascY - 2, 25],
    [cx + 11, cascY + 2, 27],
    [cx + 14, wY + 14, 38],
    [82, 12, 18],
    [84, 4, 15],
  ], P.rope, 1.15, 'thatch');

  // 5. Forged-iron cannonball pyramid (3x3 + 2x2 + 1 = 14 balls) in notched oak shot-garland rack
  const shotCx = 74;
  const shotCz = 56;
  g.box(shotCx - 13, 3, shotCz - 13, shotCx + 13, 6, shotCz + 13, P.oakDark, 'timber');
  g.clearBox(shotCx - 10, 5, shotCz - 10, shotCx + 10, 6, shotCz + 10);
  g.box(shotCx - 10, 4, shotCz - 10, shotCx + 10, 4, shotCz + 10, P.oakXZ, 'timber');
  g.box(shotCx - 14, 3, shotCz - 14, shotCx - 11, 7, shotCz - 11, P.iron, 'iron');
  g.box(shotCx + 11, 3, shotCz + 11, shotCx + 14, 7, shotCz + 14, P.iron, 'iron');
  const bR = 3.2;
  const step = 6.2;
  // Base 3x3
  for (let iz = -1; iz <= 1; iz += 1) {
    for (let ix = -1; ix <= 1; ix += 1) {
      drawCannonball(g, Math.round(shotCx + ix * step), 8, Math.round(shotCz + iz * step), bR, P);
    }
  }
  // Mid 2x2
  for (let iz = -0.5; iz <= 0.5; iz += 1) {
    for (let ix = -0.5; ix <= 0.5; ix += 1) {
      drawCannonball(g, Math.round(shotCx + ix * step), 13, Math.round(shotCz + iz * step), bR, P);
    }
  }
  // Apex ball
  drawCannonball(g, shotCx, 18, shotCz, bR, P);

  // 6. Bound blackpowder oak barrel, crimson wax seal, leather powder satchel & rammer swab
  const kegX = 20;
  const kegZ = 42;
  drawBarrel(g, kegX, 3, kegZ, 24, 9.2, P.oakXY, P.iron);
  // Crimson wax hazard band/seal & brass spigot plug on front face (+Z)
  g.ellipsoid(kegX, 17, kegZ + 9, 3.0, 3.0, 1.4, P.waxSeal, 'glaze');
  g.ellipsoid(kegX, 26, kegZ, 1.8, 1.4, 1.8, P.brass, 'brass');
  // Small leather powder charge satchel resting beside barrel
  g.box(kegX - 7, 3, 55, kegX + 5, 11, 63, P.leather, 'fur');
  g.box(kegX - 6, 9, 55, kegX + 4, 10, 64, P.brass, 'brass');
  // Long oak rammer & wool sponge swab resting from deck up across carriage & powder barrel
  drawThickLine(g, [14, 3, 76], [28, 36, 26], 1.1, 1.1, P.oakZY, 'timber');
  g.ellipsoid(28, 37, 25, 2.8, 2.8, 3.6, P.leather, 'fur');
  g.ellipsoid(14, 4, 76, 2.0, 1.8, 2.0, P.iron, 'iron');

  // 7. Glowing linstock match held in iron deck stand near gunner station (reaches ~1.65m tall!)
  const linBase = [24, 3, 72];
  const linTop = [22, 56, 60];
  // Heavy iron deck socket plate + tripod collar
  g.box(linBase[0] - 4, 3, linBase[2] - 4, linBase[0] + 4, 7, linBase[2] + 4, P.iron, 'iron');
  drawThickLine(g, linBase, linTop, 1.3, 1.1, P.oakXY, 'timber');
  // Brass forked serpent match-jaws at top
  drawThickLine(g, [linTop[0], linTop[1] - 2, linTop[2]], [linTop[0] - 4, linTop[1] + 5, linTop[2] + 2], 1.0, 0.9, P.brass, 'brass');
  drawThickLine(g, [linTop[0], linTop[1] - 2, linTop[2]], [linTop[0] + 4, linTop[1] + 5, linTop[2] + 2], 1.0, 0.9, P.brass, 'brass');
  // Spiral wound slow-match cord wrapping down upper staff to glowing ember coal tip!
  const matchPts = [];
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const my = linTop[1] - 22 + t * 22;
    const mz = linTop[2] + 3 * (1 - t);
    const a = t * Math.PI * 5;
    matchPts.push([linTop[0] + Math.cos(a) * 2.1, my, mz + Math.sin(a) * 2.1]);
  }
  strand(g, matchPts, P.ropeDark, 0.85, 'thatch');
  strand(g, [[linTop[0] + 2, linTop[1] - 1, linTop[2] + 2], [linTop[0] + 4, linTop[1] + 6, linTop[2] + 4]], P.rope, 0.9, 'thatch');
  // Fiercely glowing orange-yellow coal tip (>= 2 vox radius for crisp LOD1 glow!)
  g.ellipsoid(linTop[0] + 4, linTop[1] + 7, linTop[2] + 4, 2.2, 2.4, 2.2, P.matchHot, 'emissive_rune');
  g.set(linTop[0] + 4, linTop[1] + 8, linTop[2] + 4, P.matchCore(0, 0, 0), 'emissive_rune');

  // 8. Port-rear Black Sail pirate pennant mast rising to ~1.90m (adds crisp vertical silhouette!)
  const pmX = 14;
  const pmZ = 16;
  g.box(pmX - 3, 3, pmZ - 3, pmX + 3, 8, pmZ + 3, P.iron, 'iron');
  drawThickLine(g, [pmX, 3, pmZ], [pmX, 74, pmZ], 1.5, 1.1, P.oakDark, 'timber');
  g.ellipsoid(pmX, 75, pmZ, 1.7, 2.0, 1.7, P.brass, 'brass');
  // Tattered narrow crimson & charcoal swallow-tail pennant streaming aft-sideways
  for (let i = 1; i <= 24; i += 1) {
    const t = i / 24;
    const hHalf = Math.max(2, Math.round(5.5 * (1 - t * 0.55)));
    const pz = pmZ + Math.round(Math.sin(t * Math.PI * 1.4) * 1.6);
    const px = pmX + i;
    for (let dy = -hHalf; dy <= hHalf; dy += 1) {
      if (t > 0.78 && Math.abs(dy) < 2 && t > 0.85) continue;
      const py = 65 + dy;
      const isStripe = Math.abs(dy) <= 1;
      for (let tz = 0; tz <= 1; tz += 1) {
        if (!g.inBounds(px, py, pz + tz)) continue;
        g.set(px, py, pz + tz, isStripe ? P.crimson(px, py, pz) : P.charcoalCloth(px, py, pz), 'fabric');
      }
    }
  }
  // Heavy oak & iron deck mooring cleat anchoring the coiled rope bundle directly onto deck y = 3
  g.box(81, 3, 23, 85, 7, 27, P.iron, 'iron');
  g.box(79, 6, 24, 87, 8, 26, P.oakDark, 'timber');
  // Hanging rope-coil bundle welded squarely onto cleat & deck
  strand(g, [
    [82, 3, 24],
    [84, 7, 22],
    [86, 11, 24],
    [83, 13, 26],
    [80, 10, 27],
    [81, 5, 26],
    [82, 3, 24],
  ], P.rope, 0.95, 'thatch');

  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawPruned = pruneStats.pruned;
  const handle = finish(entryId, g, ctx, {
    pruneStats,
    rawPruned,
    droppedVoxels: rawPruned,
    faction: 'blacksail_corsair_syndicate',
    biomeId: 'coastal_saltmarsh_harbor',
    interactionSockets: INTERACTION_SOCKETS,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
  }
  return handle;
}

export default buildVisual;
