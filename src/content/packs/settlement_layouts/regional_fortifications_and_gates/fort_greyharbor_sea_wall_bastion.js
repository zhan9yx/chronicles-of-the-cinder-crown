/**
 * @file src/content/packs/settlement_layouts/regional_fortifications_and_gates/fort_greyharbor_sea_wall_bastion.js
 * Greyharbor Salt-Weathered Coastal Seawall Bastion (`coastal_bay` / `coastal_saltmarsh_harbor`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 7.20m x 6.40m x 7.80m tall):
 * - Massive salt-weathered granite battered wave-breaker plinth with prow cutwater ribs,
 *   dark tide-zone mineral banding, pale salt-crust waterline, and boulder riprap spurs
 * - Landward arched iron-studded oak sally-port gate and ascending quay stone staircase
 * - Flanking lower seawall quay deck equipped with a wrought-iron harbor chain capstan winch,
 *   ratchet gear, push bars, and thick forged iron chain sweeping through a stone hawsehole
 *   down to a heavy harbor mooring bollard
 * - Corbelled machicolation turret drum crowned by a crenellated lookout parapet deck
 * - Octagonal watchroom, storm-glass & burnished-brass lighthouse beacon lantern housing
 *   a blazing Fresnel prism core, oxidized verdigris-patina brass cupola dome, and harbor pennant
 *
 * Zero static fluids (dry breakwater masonry only), zero Three imports, canonical semantic
 * materials only, zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fort_greyharbor_sea_wall_bastion';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'coastal_bay';
export const POLITY_ID = 'kingdom_greyharbor_south';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'iron',
  'forged_metal',
  'brass',
  'tile',
  'fabric',
  'glass',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.9) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    const r = Math.ceil(radius);
    const r2 = radius * radius + 0.35;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > r2) continue;
          const qx = px + dx;
          const qy = py + dy;
          const qz = pz + dz;
          if (!g.inBounds(qx, qy, qz)) continue;
          const col = typeof colorOrFn === 'function' ? colorOrFn(qx, qy, qz) : colorOrFn;
          g.set(qx, qy, qz, col, matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  const sx = ix;
  const sy = iy;
  const sz = iz;
  const dxAll = tx - sx;
  const dyAll = ty - sy;
  const dzAll = tz - sz;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dxAll), Math.abs(dyAll), Math.abs(dzAll))));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(sx + dxAll * t);
    const ny = Math.round(sy + dyAll * t);
    const nz = Math.round(sz + dzAll * t);
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

function buildGrid() {
  const dimX = 156;
  const dimY = 164;
  const dimZ = 136;
  const cx = 78;
  const cz = 68;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Salt-weathered coastal granite, wet tide band, ashlar coping, tarred oak, forged chain iron,
  // burnished & verdigris brass, slate tiles, navy pennant, storm glass & Fresnel beacon glow
  const saltGraniteXY = paint('ashlar', 0x6a7377, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.09 });
  const saltGraniteXZ = paint('ashlar', 0x767f82, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.08 });
  const ashlarTrim = paint('ashlar', 0x8e9594, { plane: 'xy', courseH: 4, blockW: 8, mortar: true, variance: 0.07 });
  const wetGranite = (x, y, z) => {
    const base = saltGraniteXY(x, y, z);
    if (y <= 14) {
      const kelp = Math.sin(x * 0.19 + z * 0.23) * 0.5 + 0.5;
      return lerpColorHex(0x2f3b3e, 0x3b4e43, kelp * 0.55);
    }
    if (y <= 21) {
      return lerpColorHex(0x465155, 0xa2a9a3, clamp((y - 14) / 7, 0, 1) * 0.45);
    }
    return base;
  };
  const tarredOak = paint('timber', 0x4c3a2b, { plane: 'xz', grainAxis: 'x', plankW: 3, plankLen: 18, variance: 0.09 });
  const oakDoor = paint('timber', 0x5c422c, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.08 });
  const oakEnd = paint('endgrain', 0x7a5c3f, { variance: 0.08 });
  const darkIron = paint('metal', 0x383f47, { variance: 0.08 });
  const forgedChain = paint('metal', 0x262c33, { variance: 0.08 });
  const warmBrass = paint('metal', 0xd6a94f, { variance: 0.07 });
  const verdigrisBrass = (x, y, z) => {
    const streak = Math.sin(Math.atan2(z - cz, x - cx) * 12 + y * 0.05) * 0.5 + Math.cos(y * 0.15) * 0.3;
    if (streak > 0.35) return 0x6ea89a;
    if (streak > -0.15) return 0x4d877a;
    return 0x3b6c61;
  };
  const harborSlate = paint('tile', 0x3e4c59, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.08 });
  const navyCloth = (x, y, z) => ((Math.floor(y / 3) & 1) === 0 ? 0x1e3f66 : 0x275180);
  const creamStripe = 0xdce0d8;
  const stormGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffe4a1 : 0xdcc48e;
  const beaconFresnel = (x, y, z) => {
    const d = Math.hypot(x - turX, z - turZ);
    if (d < 4.5 && Math.abs(y - 124) <= 5) return 0xfff8cf;
    const band = Math.sin((y - 114) * 0.7) * 0.5 + 0.5;
    return band > 0.45 ? 0xffcb57 : 0xf29322;
  };

  // Exact bounds: x in [6..149] (144 vox = 7.20m), z in [4..131] (128 vox = 6.40m), y in [0..155] (156 vox = 7.80m)
  const turX = cx - 4; // Turret slightly west-centered to showcase East harbor chain capstan wing!
  const turZ = cz - 2;

  // 1. Massive Salt-Weathered Battered Wave-Breaker Plinth & Seawall Curtain Wings (y = 0..42)
  for (let y = 0; y <= 42; y += 1) {
    const batter = y / 42;
    const turR = 54 - batter * 14; // Wide 54-vox battered seafoot tapering cleanly to 40-vox upper waist
    for (let z = cz - 64; z <= cz + 63; z += 1) {
      for (let x = cx - 72; x <= cx + 71; x += 1) {
        const dxTur = x - turX;
        const dzTur = z - turZ;
        const inTurretFoot = Math.hypot(dxTur, dzTur) <= turR;
        // Reinforced seaward triangular cutwater prow rib (+Z)
        const inCutwater =
          dzTur >= 10 && dzTur <= 63 - batter * 22 &&
          Math.abs(dxTur) <= Math.max(4, (63 - batter * 22 - dzTur) * 0.55 + 6);
        // Rectilinear harbor seawall wing apron (spanning full exact 7.20m x 6.40m base!)
        const inWestWing = x >= cx - 72 && x <= turX + 6 && z >= cz - 46 && z <= cz + 18 - batter * 10;
        const inEastCapstanWing = x >= turX - 6 && x <= cx + 71 && z >= cz - 48 && z <= cz + 26 - batter * 8;
        const inQuayBackApron = y <= 3 && x >= cx - 68 && x <= cx + 68 && z >= cz - 64 && z <= cz - 40;

        if (!inTurretFoot && !inCutwater && !inWestWing && !inEastCapstanWing && !inQuayBackApron) continue;

        const isDeckCap = y === 42 && (inEastCapstanWing || inWestWing);
        const isEdgeTrim = y >= 40 && isDeckCap;
        const col = y <= 21
          ? wetGranite(x, y, z)
          : isEdgeTrim
            ? ashlarTrim(x, y, z)
            : (y === 42 ? saltGraniteXZ(x, y, z) : saltGraniteXY(x, y, z));
        g.set(x, y, z, col, y <= 21 ? 'stone' : 'ashlar');
      }
    }
  }
  // Grounded irregular craggy granite riprap wave-breaker ledges around seaward foot (+Z)
  const riprapSpots = [
    [cx - 42, cz + 50, 10.5, 4.2, 8.0, -3],
    [cx - 16, cz + 56, 8.5, 3.8, 7.2, 2],
    [cx + 16, cz + 55, 9.2, 4.2, 8.2, -2],
    [cx + 42, cz + 42, 10.5, 4.8, 8.5, 3],
    [cx - 58, cz + 30, 9.0, 4.2, 8.2, -2],
    [cx + 58, cz + 24, 9.0, 4.4, 7.8, 2],
  ];
  for (const [rx, rz, wx, wy, wz, off] of riprapSpots) {
    g.ellipsoid(rx, 3, rz, wx, wy, wz, (px, py, pz) => wetGranite(px, Math.min(py, 15), pz), 'stone');
    g.ellipsoid(rx + off, 5, rz - 2, wx * 0.58, wy * 0.75, wz * 0.55, (px, py, pz) => wetGranite(px, Math.min(py, 16), pz), 'stone');
    g.box(rx - 3, 0, rz - 2, rx + 3, 6, rz + 2, (px, py, pz) => wetGranite(px, Math.min(py, 14), pz), 'stone');
  }
  // West seawall wing parapet coping trim & forged-iron ship mooring rings
  for (let x = cx - 72; x <= cx - 44; x += 1) {
    const isCrenel = ((cx - x) % 10) < 6;
    g.box(x, 43, cz + 4, x, 45, cz + 8, ashlarTrim, 'ashlar');
    if (isCrenel && x > cx - 69) g.box(x, 46, cz + 4, x, 49, cz + 8, ashlarTrim, 'ashlar');
  }
  for (const mx of [cx - 64, cx - 50]) {
    g.box(mx - 2, 24, cz + 12, mx + 2, 28, cz + 16, forgedChain, 'forged_metal');
    g.box(mx - 1, 20, cz + 13, mx + 1, 23, cz + 16, darkIron, 'iron');
  }
  // Heavy stone seawall coping curb bordering the East chain-capstan quay deck (y = 43..48)
  for (let x = cx + 22; x <= cx + 71; x += 1) {
    const isCrenel = ((x - cx) % 10) < 6;
    g.box(x, 43, cz + 14, x, 45, cz + 18, ashlarTrim, 'ashlar');
    if (isCrenel && x < cx + 68) {
      g.box(x, 46, cz + 14, x, 50, cz + 18, ashlarTrim, 'ashlar');
    }
  }
  // Timber harbor fender rubbing-piles along the seaward East quay cheek
  for (const fx of [cx + 38, cx + 52, cx + 66]) {
    g.box(fx - 2, 0, cz + 22, fx + 2, 43, cz + 27, tarredOak, 'timber');
    g.box(fx - 2, 44, cz + 22, fx + 2, 45, cz + 27, oakEnd, 'endgrain');
    g.box(fx - 3, 28, cz + 21, fx + 3, 30, cz + 28, darkIron, 'iron');
    g.box(fx - 3, 12, cz + 21, fx + 3, 14, cz + 28, darkIron, 'iron');
  }

  // 2. Landward Arched Sally-Port Gate (-Z) & Quay Side Staircase
  const gateX = turX - 2;
  const gateZ = cz - 46;
  // Carve arched gate recess
  for (let y = 4; y <= 34; y += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      if (y > 24 && Math.hypot(dx, y - 24) > 9.5) continue;
      for (let dz = -2; dz <= 6; dz += 1) {
        g.clear(gateX + dx, y, gateZ + dz);
      }
      g.set(gateX + dx, y, gateZ + 7, oakDoor(gateX + dx, y, gateZ + 7), 'timber');
    }
  }
  // Heavy iron strap hinges & brass rivets on the oak sally-port door
  for (const hy of [10, 20, 28]) {
    g.box(gateX - 8, hy, gateZ + 6, gateX + 8, hy + 1, gateZ + 6, darkIron, 'iron');
  }
  g.box(gateX - 1, 4, gateZ + 6, gateX, 32, gateZ + 6, forgedChain, 'forged_metal');
  for (const rx of [-6, 6]) {
    for (const ry of [10, 20]) g.set(gateX + rx, ry, gateZ + 5, 0xdca94f, 'brass');
  }
  // Molded stone arch voussoirs around sally port
  for (let a = 0; a <= 180; a += 4) {
    const rad = (a * Math.PI) / 180;
    const vx = Math.round(gateX + Math.cos(rad) * 11);
    const vy = Math.round(24 + Math.sin(rad) * 11);
    g.box(vx - 1, vy - 1, gateZ - 1, vx + 1, vy + 1, gateZ + 1, ashlarTrim, 'ashlar');
  }
  // Rear stone quay access steps ascending along East wing rear flank from y = 0..42
  for (let step = 0; step < 20; step += 1) {
    const sx = cx + 18 + step * 2;
    const syTop = 4 + step * 2;
    if (sx <= cx + 56) {
      g.box(sx, 0, cz - 62, sx + 2, syTop, cz - 49, saltGraniteXY, 'stone');
      g.box(sx, syTop, cz - 62, sx + 2, syTop, cz - 49, ashlarTrim, 'ashlar');
    }
  }

  // 3. Wrought-Iron Harbor Chain Capstan Winch & Draped Forged Chain (East Quay Deck y = 43+)
  const capX = cx + 48;
  const capZ = cz - 14;
  // Bolted octagonal stone winch plinth + dark iron deck plate
  g.box(capX - 10, 43, capZ - 10, capX + 10, 46, capZ + 10, ashlarTrim, 'ashlar');
  g.box(capX - 8, 47, capZ - 8, capX + 8, 48, capZ + 8, forgedChain, 'forged_metal');
  // Central stout forged-iron capstan drum & brass bearing rings
  for (let y = 49; y <= 65; y += 1) {
    const waist = 5.4 - Math.sin(((y - 49) / 16) * Math.PI) * 1.4;
    const isBrassBand = y === 50 || y === 64;
    const isRatchet = y >= 51 && y <= 53;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (isRatchet) {
          const ang = ((Math.atan2(dz, dx) / (Math.PI * 2)) * 8 + 8) % 1;
          if (d <= (ang < 0.45 ? 7.4 : 6.0)) {
            g.set(capX + dx, y, capZ + dz, darkIron(capX + dx, y, capZ + dz), 'iron');
          }
          continue;
        }
        if (d <= waist + (isBrassBand ? 0.8 : 0)) {
          g.set(capX + dx, y, capZ + dz, isBrassBand ? warmBrass(capX + dx, y, capZ + dz) : forgedChain(capX + dx, y, capZ + dz), isBrassBand ? 'brass' : 'forged_metal');
        }
      }
    }
  }
  // Capstan dome crown + 4 sturdy horizontal oak-and-iron turn-bars (>= 2 vox thick!)
  g.ellipsoid(capX, 67, capZ, 6.2, 2.5, 6.2, darkIron, 'iron');
  g.ellipsoid(capX, 70, capZ, 2.6, 1.8, 2.6, warmBrass, 'brass');
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    drawLine6(g, capX, 61, capZ, capX + dx * 15, 61, capZ + dz * 15, tarredOak, 'timber', 1.1);
    g.box(capX + dx * 14 - 1, 60, capZ + dz * 14 - 1, capX + dx * 14 + 1, 62, capZ + dz * 14 + 1, warmBrass, 'brass');
  }
  // Coiled harbor chain wrapped around drum waist
  for (let a = 0; a < 360; a += 8) {
    const rad = (a * Math.PI) / 180;
    const lx = Math.round(capX + Math.cos(rad) * 5.2);
    const lz = Math.round(capZ + Math.sin(rad) * 5.2);
    g.ellipsoid(lx, 56 + ((a / 30) & 1), lz, 1.1, 1.2, 1.1, forgedChain, 'forged_metal');
  }
  // Stone hawsehole bollard on outer East edge + sweeping wrought-iron harbor chain draping down to quay mooring bollard!
  const bolX = cx + 66;
  const bolZ = cz - 14;
  g.box(bolX - 4, 43, bolZ - 4, bolX + 4, 52, bolZ + 4, forgedChain, 'forged_metal');
  g.ellipsoid(bolX, 53, bolZ, 5.0, 2.0, 5.0, darkIron, 'iron');
  // Chain spanning smoothly between capstan waist and East bollard
  const chSegs = 12;
  for (let i = 0; i < chSegs; i += 1) {
    const t0 = i / chSegs;
    const t1 = (i + 1) / chSegs;
    const x0 = capX + 5 + (bolX - capX - 5) * t0;
    const x1 = capX + 5 + (bolX - capX - 5) * t1;
    const y0 = 54 - Math.sin(t0 * Math.PI) * 5.5;
    const y1 = 54 - Math.sin(t1 * Math.PI) * 5.5;
    drawLine6(g, x0, y0, capZ, x1, y1, bolZ, forgedChain, 'forged_metal', 1.15);
  }
  // Outer sweeping harbor-mouth chain dropping from East bollard down to heavy sea-level iron mooring lug
  for (let i = 0; i < 16; i += 1) {
    const t0 = i / 16;
    const t1 = (i + 1) / 16;
    const z0 = bolZ + (cz + 24 - bolZ) * t0;
    const z1 = bolZ + (cz + 24 - bolZ) * t1;
    const y0 = 49 - t0 * 31 - Math.sin(t0 * Math.PI) * 7.5;
    const y1 = 49 - t1 * 31 - Math.sin(t1 * Math.PI) * 7.5;
    drawLine6(g, bolX + 2, y0, z0, bolX + 2, y1, z1, darkIron, 'iron', 1.15);
  }
  // Seaward mooring lug bracket solidly anchored into East fender timber
  g.box(bolX - 2, 14, cz + 21, bolX + 4, 20, cz + 28, forgedChain, 'forged_metal');

  // 4. Cylindrical-Octagonal Seawall Bastion Turret Drum (y = 43..88)
  for (let y = 43; y <= 88; y += 1) {
    const rOuter = 38 - (y - 43) * 0.04;
    const rInner = 27;
    for (let z = turZ - 42; z <= turZ + 42; z += 1) {
      for (let x = turX - 42; x <= turX + 42; x += 1) {
        const dx = x - turX;
        const dz = z - turZ;
        const d = Math.hypot(dx, dz);
        if (d > rOuter) continue;
        // Solid stone lookout floor at y = 84..88; hollow defensive chamber inside lower drum
        if (y < 84 && d < rInner) continue;
        const isBand = y === 62 || y === 78;
        const col = isBand ? ashlarTrim(x, y, z) : (y >= 84 ? saltGraniteXZ(x, y, z) : saltGraniteXY(x, y, z));
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }
  // Carve recessed defensive arrow-slit loopholes around the turret drum
  for (let k = 0; k < 6; k += 1) {
    const ang = (k / 6) * Math.PI * 2 + 0.35;
    for (let y = 55; y <= 69; y += 1) {
      for (let r = 28; r <= 40; r += 1) {
        const sx = Math.round(turX + Math.cos(ang) * r);
        const sz = Math.round(turZ + Math.sin(ang) * r);
        g.clear(sx, y, sz);
        g.clear(sx, y, sz + 1);
      }
    }
    // Crossbar slit aperture backing
    const bx = Math.round(turX + Math.cos(ang) * 32);
    const bz = Math.round(turZ + Math.sin(ang) * 32);
    g.box(bx - 1, 61, bz - 1, bx + 1, 62, bz + 1, forgedChain, 'forged_metal');
  }

  // 5. Projecting Stepped Corbelled Machicolations & Crenellated Lookout Deck (y = 78..106)
  for (let a = 0; a < 360; a += 18) {
    const rad = (a * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    for (let tier = 0; tier < 3; tier += 1) {
      const r0 = 35;
      const r1 = 38.5 + tier * 2.1;
      const y0 = 78 + tier * 3;
      const y1 = y0 + 2;
      for (let r = r0; r <= r1; r += 0.8) {
        const bx = Math.round(turX + cosA * r);
        const bz = Math.round(turZ + sinA * r);
        g.box(bx - 1, y0, bz - 1, bx + 1, y1, bz + 1, ashlarTrim, 'ashlar');
      }
    }
  }
  // Overhanging circular parapet deck slab + alternating merlons & beveled coping caps
  for (let y = 86; y <= 105; y += 1) {
    for (let z = turZ - 46; z <= turZ + 46; z += 1) {
      for (let x = turX - 46; x <= turX + 46; x += 1) {
        const dx = x - turX;
        const dz = z - turZ;
        const d = Math.hypot(dx, dz);
        if (y <= 89) {
          if (d <= 44) g.set(x, y, z, y === 89 ? saltGraniteXZ(x, y, z) : ashlarTrim(x, y, z), 'ashlar');
        } else if (y <= 95) {
          // Solid waist-high parapet breastwork
          if (d >= 38 && d <= 44) g.set(x, y, z, saltGraniteXY(x, y, z), 'ashlar');
        } else {
          // Crenellated merlons (12 evenly spaced blocks)
          if (d < 38 || d > 44) continue;
          const deg = ((Math.atan2(dz, dx) * 180) / Math.PI + 360) % 360;
          const slot = deg % 30;
          if (slot > 18) continue;
          const isCap = y >= 104;
          if (isCap && (d < 37.5 || d > 44.5)) continue;
          g.set(x, y, z, isCap ? shadeColorHex(ashlarTrim(x, y, z), 1.07) : saltGraniteXY(x, y, z), 'ashlar');
        }
      }
    }
  }

  // Harbor Signal Mast & Navy-Cream Swallowtail Pennant anchored solidly to NW merlon
  const mastX = turX - 36;
  const mastZ = turZ - 20;
  drawLine6(g, mastX, 90, mastZ, mastX, 134, mastZ, tarredOak, 'timber', 1.25);
  g.ellipsoid(mastX, 135, mastZ, 1.8, 1.8, 1.8, warmBrass, 'brass');
  g.box(mastX - 2, 106, mastZ - 2, mastX + 2, 107, mastZ + 2, darkIron, 'iron');
  for (let px = 0; px < 22; px += 1) {
    const t = px / 21;
    const halfH = Math.max(1.5, 5.5 * (1 - t * 0.65));
    const waveZ = Math.round(Math.sin(t * Math.PI * 1.6) * 2.0);
    for (let dy = -Math.round(halfH); dy <= Math.round(halfH); dy += 1) {
      const col = Math.abs(dy) <= 1 ? creamStripe : navyCloth(mastX - px, 128 + dy, mastZ + waveZ);
      g.set(mastX - px, 128 + dy, mastZ + waveZ, col, 'fabric');
      g.set(mastX - px, 128 + dy, mastZ + waveZ + 1, col, 'fabric');
    }
  }

  // 6. Octagonal Slate Watchroom & Burnished-Brass Lighthouse Beacon Lantern (y = 90..155)
  for (let y = 90; y <= 112; y += 1) {
    const r = y >= 110 ? 25.5 : 22.5;
    for (let z = turZ - 27; z <= turZ + 27; z += 1) {
      for (let x = turX - 27; x <= turX + 27; x += 1) {
        const dx = Math.abs(x - turX);
        const dz = Math.abs(z - turZ);
        const oct = Math.max(dx, dz, (dx + dz) * 0.72);
        if (oct > r) continue;
        if (y >= 110) {
          g.set(x, y, z, warmBrass(x, y, z), 'brass');
        } else {
          const isSlateTrim = y >= 106;
          g.set(x, y, z, isSlateTrim ? harborSlate(x, y, z) : saltGraniteXY(x, y, z), isSlateTrim ? 'tile' : 'ashlar');
        }
      }
    }
  }
  // Iron safety gallery railing ringing the brass lantern platform (y = 112..118), fully 6-connected at LOD0 & LOD1
  const railPts = [];
  for (let i = 0; i < 12; i += 1) {
    const rad = (i / 12) * Math.PI * 2;
    const rx = Math.round(turX + Math.cos(rad) * 23.5);
    const rz = Math.round(turZ + Math.sin(rad) * 23.5);
    railPts.push([rx, rz]);
    drawLine6(g, rx, 111, rz, rx, 118, rz, darkIron, 'iron', 1.25);
  }
  for (let i = 0; i < railPts.length; i += 1) {
    const [x0, z0] = railPts[i];
    const [x1, z1] = railPts[(i + 1) % railPts.length];
    drawLine6(g, x0, 118, z0, x1, 118, z1, darkIron, 'iron', 1.2);
    drawLine6(g, x0, 114, z0, x1, 114, z1, darkIron, 'iron', 1.0);
  }
  // Glowing Fresnel beacon lantern chamber (y = 113..135)
  for (let y = 113; y <= 135; y += 1) {
    const isRing = y === 113 || y === 114 || y === 134 || y === 135;
    for (let z = turZ - 19; z <= turZ + 19; z += 1) {
      for (let x = turX - 19; x <= turX + 19; x += 1) {
        const dx = x - turX;
        const dz = z - turZ;
        const d = Math.hypot(dx, dz);
        if (isRing) {
          if (d <= 18.5) g.set(x, y, z, warmBrass(x, y, z), 'brass');
          continue;
        }
        // Thick storm-glass outer cylinder
        if (d >= 14.5 && d <= 16.5) {
          g.set(x, y, z, stormGlass(x, y, z), 'glass');
        }
        // Blazing stepped Fresnel prism beacon core inside!
        const fresnelR = 9.5 + Math.sin((y - 115) * 0.65) * 1.4;
        if (d <= fresnelR) {
          g.set(x, y, z, beaconFresnel(x, y, z), 'emissive_rune');
        }
      }
    }
  }
  // Central brass pedestal anchoring the Fresnel core cleanly into watchroom deck
  g.box(turX - 6, 110, turZ - 6, turX + 6, 116, turZ + 6, forgedChain, 'forged_metal');
  // 8 bold vertical burnished-brass astragal lantern mullions
  for (let m = 0; m < 8; m += 1) {
    const ang = (m / 8) * Math.PI * 2;
    const mx = Math.round(turX + Math.cos(ang) * 16.5);
    const mz = Math.round(turZ + Math.sin(ang) * 16.5);
    drawLine6(g, mx, 113, mz, mx, 136, mz, warmBrass, 'brass', 1.15);
  }

  // 7. Oxidized Verdigris-Patina Brass Cupola Dome & Storm Finial (y = 136..155 = 7.80m!)
  for (let y = 136; y <= 148; y += 1) {
    const t = clamp((y - 136) / 12, 0, 1);
    const r = Math.max(4.5, Math.sqrt(Math.max(0, 1 - t * t)) * 18.5);
    const hollow = y <= 144;
    for (let z = turZ - 20; z <= turZ + 20; z += 1) {
      for (let x = turX - 20; x <= turX + 20; x += 1) {
        const d = Math.hypot(x - turX, z - turZ);
        if (d <= r && (!hollow || d >= r - 2.9)) {
          const ang = ((Math.atan2(z - turZ, x - turX) / (Math.PI * 2)) * 8 + 8) % 1;
          const isGoldRib = ang < 0.1 || ang > 0.9 || y === 136 || y >= 146;
          g.set(x, y, z, isGoldRib ? warmBrass(x, y, z) : verdigrisBrass(x, y, z), 'brass');
        }
      }
    }
  }
  // Stepped dome vent ball & wrought-iron lightning spire peaking at exact y = 155 (156 vox = 7.80m!)
  g.box(turX - 3, 145, turZ - 3, turX + 3, 149, turZ + 3, warmBrass, 'brass');
  g.ellipsoid(turX, 149, turZ, 4.2, 2.8, 4.2, warmBrass, 'brass');
  g.box(turX - 1, 150, turZ - 1, turX + 1, 155, turZ + 1, darkIron, 'iron');
  g.set(turX, 155, turZ, 0xe8c068, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_quay_apron`,
      minX: -3.6,
      maxX: 3.6,
      minZ: -3.2,
      maxZ: -2.0,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_capstan_deck`,
      minX: -0.3,
      maxX: 3.55,
      minZ: -2.4,
      maxZ: 0.9,
      topY: 2.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_lookout_deck`,
      minX: -2.2,
      maxX: 1.8,
      minZ: -2.1,
      maxZ: 1.9,
      topY: 4.5,
      bottomY: 4.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = buildGrid();
  const pruneReport = g.pruneFloatingVoxels({ policy: 'ground' });
  const prunedCount = typeof pruneReport === 'number' ? pruneReport : (pruneReport?.pruned ?? 0);
  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.rawPruned = prunedCount;
  handle.surfaceSpans = SURFACE_SPANS;
  if (handle.stats && typeof handle.stats === 'object' && Object.isExtensible(handle.stats)) {
    handle.stats.rawPruned = prunedCount;
  }
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
      handle.object3D.userData.polityId = POLITY_ID;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.rawPruned = prunedCount;
      handle.object3D.userData.surfaceSpans = SURFACE_SPANS;
    }
  }
  return handle;
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '灰港海墙灯塔棱堡',
  nameEn: 'Greyharbor Sea Wall Bastion',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
