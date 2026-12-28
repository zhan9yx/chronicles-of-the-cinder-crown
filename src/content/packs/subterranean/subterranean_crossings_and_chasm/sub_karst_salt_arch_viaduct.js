/**
 * @file src/content/packs/subterranean/subterranean_crossings_and_chasm/sub_karst_salt_arch_viaduct.js
 * Deepwell Salt-Karst Double-Arch Viaduct (`deepwell_salt_karst_darkriver` / `deepwell_karst`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, ~8.60m x 3.20m x 3.80m tall):
 * - Pale mineral salt-crusted karst limestone double-arch subterranean aqueduct-footbridge
 * - Central monumental pier with pointed boat-prow cutwaters and grounded stalagmite toes
 * - Projecting travertine voussoir arch rings, raised keystones, and dry recessed aqueduct
 *   flume troughs lined with calcite crust and brass drainage scuppers (ZERO static fluids!)
 * - Tapered dry calcite stalactites hanging beneath both vault crowns and overhanging cornices
 * - Pierced stone arcade balustrades and central obelisk piers suspending glowing teal
 *   fluorite-crystal way-lanterns from curved forged-iron swan-neck arms
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { UDK_PALETTE } from '../underdark_fungi_and_crystals/underdarkVoxelMesher.js';

export const entryId = 'sub_karst_salt_arch_viaduct';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'deepwell_salt_karst_darkriver';
export const ATLAS_BELT_ID = 'deepwell_karst';
export const POLITY_ID = 'commonwealth_copperanvil';

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'iron',
  'brass',
  'foliage',
  'glass',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 419) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.85) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0.1) {
      if (g.inBounds(px, py, pz)) {
        const col = typeof colorOrFn === 'function' ? colorOrFn(px, py, pz) : colorOrFn;
        g.set(px, py, pz, col, matKey);
      }
      return;
    }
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

/**
 * Tapered dry calcite stalactite hanging strictly down from solid rock ceiling.
 */
function drawDryStalactite(g, sx, yTop, sz, length, baseR, travertineFn, calciteFn) {
  for (let dy = 0; dy <= length; dy += 1) {
    const y = yTop - dy;
    if (y < 4) break;
    const t = dy / Math.max(1, length);
    const r = Math.max(0.65, baseR * Math.pow(1 - t, 0.72));
    const ir = Math.ceil(r);
    const mat = t > 0.38 ? 'plaster' : 'stone';
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r && g.inBounds(sx + dx, y, sz + dz)) {
          const col = t > 0.78 ? UDK_PALETTE.calciteIvory : (t > 0.38 ? calciteFn(sx + dx, y, sz + dz) : travertineFn(sx + dx, y, sz + dz));
          g.set(sx + dx, y, sz + dz, col, mat);
        }
      }
    }
  }
}

/**
 * Grounded dry stalagmite mineral cone anchored to plinth base at y = 0.
 */
function drawDryStalagmite(g, sx, sz, height, baseR, travertineFn, calciteFn) {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / Math.max(1, height);
    const r = Math.max(0.75, baseR * (1 - t * 0.72));
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r && g.inBounds(sx + dx, dy, sz + dz)) {
          const col = t > 0.65 ? calciteFn(sx + dx, dy, sz + dz) : travertineFn(sx + dx, dy, sz + dz);
          g.set(sx + dx, dy, sz + dz, col, t > 0.55 ? 'plaster' : 'stone');
        }
      }
    }
  }
}

/**
 * Glowing teal fluorite-crystal way-lantern suspended on a forged-iron hook.
 */
function drawTealWayLantern(g, lx, yHook, lz, ironFn, brassFn, glassFn, glowFn) {
  const capTop = yHook - 3;
  drawLine6(g, lx, yHook, lz, lx, capTop, lz, ironFn, 'iron', 0.65);

  // Flared aged-brass octagonal hood cap
  g.box(lx - 3, capTop - 2, lz - 3, lx + 3, capTop - 1, lz + 3, brassFn, 'brass');
  g.box(lx - 2, capTop, lz - 2, lx + 2, capTop, lz + 2, brassFn, 'brass');

  const botY = capTop - 11;
  // 4 forged-iron corner cage posts
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    drawLine6(g, lx + ox, capTop - 2, lz + oz, lx + ox, botY, lz + oz, ironFn, 'iron', 0.45);
  }
  // Translucent teal-fluorite crystal glass panes
  for (let y = botY + 1; y <= capTop - 3; y += 1) {
    for (let d = -1; d <= 1; d += 1) {
      g.set(lx + d, y, lz + 2, glassFn(lx + d, y, lz + 2), 'glass');
      g.set(lx + d, y, lz - 2, glassFn(lx + d, y, lz - 2), 'glass');
      g.set(lx + 2, y, lz + d, glassFn(lx + 2, y, lz + d), 'glass');
      g.set(lx - 2, y, lz + d, glassFn(lx - 2, y, lz + d), 'glass');
    }
  }
  // Luminous fluorite-teal crystal heart seated solidly on bottom cup
  g.box(lx - 1, botY + 1, lz - 1, lx + 1, capTop - 3, lz + 1, glowFn, 'emissive_rune');
  g.box(lx - 3, botY, lz - 3, lx + 3, botY, lz + 3, brassFn, 'brass');
  drawLine6(g, lx, botY - 1, lz, lx, botY - 3, lz, ironFn, 'iron', 0.55);
}

const ARCH_CENTERS = [-37, 37];
const ARCH_SPAN_HALF = 26;
const ARCH_SPRING_Y = 7;
const ARCH_RISE = 19; // crown soffit at y = 26

function archSoffitYAt(dx) {
  for (const ac of ARCH_CENTERS) {
    const local = dx - ac;
    if (Math.abs(local) <= ARCH_SPAN_HALF) {
      const u = local / ARCH_SPAN_HALF;
      return ARCH_SPRING_Y + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * ARCH_RISE);
    }
  }
  return -1;
}

function buildGrid() {
  const dimX = 180;
  const dimY = 82;
  const dimZ = 72;
  const cx = 90;
  const cz = 36;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4 .. 175] (172 vox = 8.60m), y: [0 .. 75] (76 vox = 3.80m), z: [4 .. 67] (64 vox = 3.20m)
  const X_MIN = cx - 86;
  const X_MAX = cx + 85;
  const Z_MIN = cz - 32;
  const Z_MAX = cz + 31;
  const Y_MAX = 75;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Cohesive mineral salt-karst palette painters (dry efflorescence, zero water!)
  const wetBasaltBase = paint('ashlar', UDK_PALETTE.basaltBase, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.09 });
  const limestoneXY = paint('ashlar', UDK_PALETTE.limestoneWarm, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.10 });
  const limestoneZY = paint('ashlar', UDK_PALETTE.limestoneDark, { plane: 'zy', courseH: 5, blockW: 9, mortar: true, variance: 0.10 });
  const flagstoneXZ = paint('ashlar', 0xa69f8f, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.08 });
  const travertineXY = paint('ashlar', UDK_PALETTE.travertineGold, { plane: 'xy', courseH: 4, blockW: 7, mortar: true, variance: 0.10 });
  const calciteCrust = paint('plaster', UDK_PALETTE.calciteCream, { plane: 'xy', variance: 0.08 });
  const saltEfflorescence = paint('plaster', 0xede6d5, { plane: 'xz', variance: 0.06 });
  const darkWood = paint('timber', UDK_PALETTE.fungalTimber, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.09 });
  const castIron = paint('metal', UDK_PALETTE.duergarCastIron, { variance: 0.08 });
  const agedBrass = paint('metal', UDK_PALETTE.agedBronze, { variance: 0.08 });
  const karstMoss = (x, y, z) => {
    const m = Math.sin(x * 0.25 + z * 0.2) * 0.5 + 0.5;
    return lerpColorHex(0x286b68, UDK_PALETTE.glowAzureMoss, m * 0.45);
  };
  const tealGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0x52dce0 : 0x2e9ca8;
  const tealGlow = (x, y, z) => {
    const p = Math.sin(y * 0.6 + x * 0.35 + z * 0.35) * 0.5 + 0.5;
    if (p > 0.68) return UDK_PALETTE.glowAquaMint;
    if (p > 0.3) return UDK_PALETTE.glowCyanBright;
    return UDK_PALETTE.fluoriteTeal;
  };

  // ---------------------------------------------------------------------------
  // 1. Solid Double-Arch Karst Limestone Viaduct Span & Stepped Approach Ramps
  // ---------------------------------------------------------------------------
  const DECK_Y = 32; // 1.60m flat grand viaduct deck
  for (let x = X_MIN; x <= X_MAX; x += 1) {
    const dx = x - cx;
    const absDx = Math.abs(dx);
    const isOuterRamp = absDx > 64;
    const rampT = isOuterRamp ? clamp((86 - absDx) / 22, 0, 1) : 1;
    const topDeckH = isOuterRamp ? Math.round(4 + rampT * (DECK_Y - 4)) : DECK_Y;
    const archVoidTop = archSoffitYAt(dx);

    for (let z = cz - 24; z <= cz + 23; z += 1) {
      const dz = Math.abs(z - (cz - 0.5));
      for (let y = 0; y <= topDeckH; y += 1) {
        // Carve twin crisp semicircular open subterranean river arches!
        if (!isOuterRamp && archVoidTop >= 0 && y < archVoidTop) {
          continue;
        }
        // Subtle salt-crust efflorescence streaks dripping down spandrel faces from deck cornice
        const saltDrip =
          !isOuterRamp &&
          dz >= 22.5 &&
          y >= 16 &&
          y >= topDeckH - Math.round(4 + hash2(x, Math.sign(z - cz), 77) * 14);

        if (y <= 4) {
          g.set(x, y, z, wetBasaltBase(x, y, z), 'stone');
        } else if (y === topDeckH && dz <= 17.5) {
          g.set(x, y, z, flagstoneXZ(x, y, z), 'ashlar');
        } else if (!isOuterRamp && y >= DECK_Y - 3 && y <= DECK_Y && dz >= 18.5 && dz <= 21.5) {
          // Recessed DRY aqueduct mineral-crusted stone trough channel (zero water!)
          if (y === DECK_Y - 3) {
            g.set(x, y, z, saltEfflorescence(x, y, z), 'plaster');
          }
        } else if (saltDrip) {
          g.set(x, y, z, calciteCrust(x, y, z), 'plaster');
        } else if (dz >= 22.5) {
          g.set(x, y, z, limestoneXY(x, y, z), 'ashlar');
        } else if (Math.abs(absDx - 64) <= 1 || Math.abs(absDx - 11) <= 1) {
          g.set(x, y, z, limestoneZY(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, y === topDeckH - 1 ? travertineXY(x, y, z) : limestoneXY(x, y, z), 'stone');
        }
      }
    }
  }

  // Projecting dressed travertine voussoir arch rings & raised keystones on BOTH +Z/-Z faces
  for (const ac of ARCH_CENTERS) {
    const segs = 44;
    for (let i = 0; i <= segs; i += 1) {
      const ang = (i / segs) * Math.PI;
      const vx = Math.round(cx + ac + Math.cos(ang) * ARCH_SPAN_HALF);
      const vy = ARCH_SPRING_Y + Math.round(Math.sin(ang) * ARCH_RISE);
      const isKeystone = Math.abs(ang - Math.PI * 0.5) < 0.09;
      for (const sz of [-1, 1]) {
        const vz = sz > 0 ? cz + 24 : cz - 25;
        const ringH = isKeystone ? 4 : 3;
        g.box(vx - 1, vy, vz, vx + 1, vy + ringH, vz + sz * (isKeystone ? 1 : 0), isKeystone ? calciteCrust : travertineXY, isKeystone ? 'plaster' : 'stone');
        if (isKeystone) {
          g.box(vx - 2, vy + 1, vz + sz, vx + 2, vy + 3, vz + sz, saltEfflorescence, 'plaster');
        }
      }
      // Solid interior travertine vault lining 1 vox inside arch soffit
      for (let z = cz - 23; z <= cz + 22; z += 1) {
        g.set(vx, vy, z, (i & 1) === 0 ? travertineXY(vx, vy, z) : calciteCrust(vx, vy, z), (i & 1) === 0 ? 'stone' : 'plaster');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Central Monumental Pier Cutwaters, Grounded Stalagmites & Abutment Toes
  // ---------------------------------------------------------------------------
  // Exact 3.20m width (Z_MIN=4 .. Z_MAX=67) anchored at the central pier boat-prow cutwaters!
  for (const sz of [-1, 1]) {
    for (let y = 0; y <= 29; y += 1) {
      const prowOut = y <= 5 ? 8 : Math.max(2, Math.round(8 - (y - 5) * 0.25));
      for (let d = 0; d < prowOut; d += 1) {
        const wz = sz > 0 ? cz + 24 + d : cz - 25 - d;
        if (wz < Z_MIN || wz > Z_MAX) continue;
        const halfW = Math.max(1, Math.round((1 - d / prowOut) * 10));
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          const mat = y <= 3 ? 'stone' : (y === 29 || d === prowOut - 1 ? 'plaster' : 'ashlar');
          const col = y <= 3 ? wetBasaltBase(cx + dx, y, wz) : (mat === 'plaster' ? saltEfflorescence(cx + dx, y, wz) : limestoneXY(cx + dx, y, wz));
          g.set(cx + dx, y, wz, col, mat);
        }
      }
    }
    // Guarantee exact Z_MIN / Z_MAX grounded 2-vox contact strips at central pier prow
    const prowZ0 = sz > 0 ? Z_MAX - 1 : Z_MIN;
    g.box(cx - 2, 0, prowZ0, cx + 2, 2, prowZ0 + 1, wetBasaltBase, 'stone');
    g.box(cx - 2, 3, prowZ0, cx + 2, 4, prowZ0 + 1, saltEfflorescence, 'plaster');

    // Azure cavern moss clinging around wet basal pier plinth toes
    for (let dx = -9; dx <= 9; dx += 1) {
      if (hash2(dx, sz, 113) > 0.42) {
        const mz = clamp(cz + sz * 26, Z_MIN + 1, Z_MAX - 1);
        g.set(cx + dx, 4 + (Math.abs(dx) & 1), mz, karstMoss(cx + dx, 4, mz), 'foliage');
      }
    }
  }

  // Exact grounded extreme X strips (X_MIN .. X_MIN+1 and X_MAX-1 .. X_MAX)
  for (const side of [-1, 1]) {
    const ex0 = side < 0 ? X_MIN : X_MAX - 1;
    g.box(ex0, 0, cz - 20, ex0 + 1, 3, cz + 19, wetBasaltBase, 'stone');
    g.box(ex0, 4, cz - 18, ex0 + 1, 4, cz + 17, flagstoneXZ, 'ashlar');

    // Flanking grounded dry stalagmite mineral cones seated along outer abutment toes
    for (const sz of [-1, 1]) {
      drawDryStalagmite(g, cx + side * 72, clamp(cz + sz * 27, Z_MIN + 3, Z_MAX - 3), 12, 3.2, travertineXY, calciteCrust);
      drawDryStalagmite(g, cx + side * 77, clamp(cz + sz * 25, Z_MIN + 3, Z_MAX - 3), 8, 2.2, travertineXY, calciteCrust);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Salt-Crusted Cornice, Dry Brass Scuppers & Pierced Arcade Balustrades
  // ---------------------------------------------------------------------------
  for (let x = cx - 64; x <= cx + 64; x += 1) {
    const dx = x - cx;
    const isPierTop = Math.abs(dx) <= 10 || Math.abs(dx) >= 58;
    const isBalusterPost = (Math.abs(dx) % 8) === 0;
    for (const sz of [-1, 1]) {
      const bz = sz > 0 ? cz + 23 : cz - 24;
      const czOut = sz > 0 ? cz + 25 : cz - 26;
      // Projecting overhanging limestone + salt-crust cornice molding below parapet
      g.box(x, DECK_Y - 2, bz, x, DECK_Y + 1, czOut, limestoneXY, 'ashlar');
      g.set(x, DECK_Y + 1, czOut, saltEfflorescence(x, DECK_Y + 1, czOut), 'plaster');

      // Solid parapet curb and continuous carved limestone handrail cap
      g.box(x, DECK_Y + 2, bz, x, DECK_Y + 4, bz + sz, limestoneXY, 'ashlar');
      g.box(x, DECK_Y + 14, bz, x, DECK_Y + 16, bz + sz, saltEfflorescence, 'plaster');
      // Preserved dark timber inner rub-rail along walkable deck shoulder
      g.set(x, DECK_Y + 12, cz + sz * 18, darkWood(x, DECK_Y + 12, cz + sz * 18), 'timber');

      // Pierced arched arcade balusters leaving open cavernous vistas through the parapet
      if (isPierTop || isBalusterPost || Math.abs(dx) % 8 === 4) {
        const w = isPierTop ? 0 : 1;
        g.box(x - w, DECK_Y + 5, bz, x + w, DECK_Y + 13, bz + sz, isBalusterPost ? travertineXY : limestoneXY, 'ashlar');
      } else if (Math.abs(dx) % 8 === 2 || Math.abs(dx) % 8 === 6) {
        g.box(x, DECK_Y + 12, bz, x, DECK_Y + 13, bz + sz, travertineXY, 'ashlar');
      }

      // Dry aged-brass aqueduct drainage scuppers jutting cleanly outward from empty flume!
      if (dx === -46 || dx === -26 || dx === 26 || dx === 46) {
        g.box(x - 1, DECK_Y - 2, czOut, x + 1, DECK_Y - 1, czOut + sz * 2, agedBrass, 'brass');
        g.set(x, DECK_Y - 3, czOut + sz * 2, calciteCrust(x, DECK_Y - 3, czOut + sz * 2), 'plaster');
      }
    }
  }

  // Grounded timber walkway handrail posts resting on stone trough-bridge corbel piers (zero floating!)
  for (let dx = -60; dx <= 60; dx += 12) {
    for (const sz of [-1, 1]) {
      const pz = cz + (sz > 0 ? 18 : -19);
      const capZ0 = sz > 0 ? cz + 17 : cz - 23;
      const capZ1 = sz > 0 ? cz + 22 : cz - 18;
      // Stone cross-pier spanning the recessed dry aqueduct trough cleanly from solid bed to deck level
      g.box(cx + dx - 1, DECK_Y - 3, capZ0, cx + dx + 1, DECK_Y, capZ1, limestoneXY, 'ashlar');
      g.box(cx + dx - 1, DECK_Y + 1, pz - 1, cx + dx + 1, DECK_Y + 12, pz + 1, darkWood, 'timber');
    }
  }

  // Tapered DRY calcite stalactites hanging cleanly beneath BOTH arches and cornice lips
  const stalactiteSpecs = [
    // West arch crown & shoulders
    { x: cx - 50, z: cz + 21, len: 9, r: 1.9 },
    { x: cx - 41, z: cz + 22, len: 13, r: 2.3 },
    { x: cx - 34, z: cz - 21, len: 12, r: 2.2 },
    { x: cx - 24, z: cz + 20, len: 8, r: 1.7 },
    { x: cx - 38, z: cz, len: 10, r: 2.0 },
    // East arch crown & shoulders
    { x: cx + 24, z: cz - 21, len: 9, r: 1.8 },
    { x: cx + 35, z: cz + 22, len: 13, r: 2.3 },
    { x: cx + 43, z: cz - 22, len: 11, r: 2.0 },
    { x: cx + 52, z: cz + 20, len: 8, r: 1.7 },
    { x: cx + 37, z: cz, len: 10, r: 2.1 },
    // Short dripping mineral icicles under outer salt-crusted deck cornice
    { x: cx - 18, z: cz + 25, len: 7, r: 1.3 },
    { x: cx + 18, z: cz + 25, len: 8, r: 1.4 },
    { x: cx - 56, z: cz - 26, len: 6, r: 1.2 },
    { x: cx + 56, z: cz - 26, len: 7, r: 1.3 },
  ];
  for (const s of stalactiteSpecs) {
    const localDx = s.x - cx;
    const isCornice = Math.abs(s.z - (cz - 0.5)) >= 24;
    const yTop = isCornice ? DECK_Y - 2 : Math.max(12, archSoffitYAt(localDx) + 1);
    drawDryStalactite(g, s.x, yTop, s.z, s.len, s.r, travertineXY, calciteCrust);
  }

  // ---------------------------------------------------------------------------
  // 4. Twin Central Way-Lantern Obelisks (exact Y_MAX = 75 = 3.80m!) & Portal Bollards
  // ---------------------------------------------------------------------------
  for (const sz of [-1, 1]) {
    const oz = cz + (sz > 0 ? 25 : -26);
    // Tall carved karst obelisk shaft crowning central cutwater pier
    g.box(cx - 4, DECK_Y + 1, oz - 2, cx + 4, DECK_Y + 18, oz + 2, limestoneXY, 'ashlar');
    g.box(cx - 3, DECK_Y + 19, oz - 2, cx + 3, Y_MAX - 8, oz + 2, travertineXY, 'ashlar');
    // Brass survey collar band & pale salt-encrusted obelisk cap
    g.box(cx - 4, Y_MAX - 10, oz - 3, cx + 4, Y_MAX - 9, oz + 3, agedBrass, 'brass');
    g.box(cx - 3, Y_MAX - 7, oz - 2, cx + 3, Y_MAX - 4, oz + 2, saltEfflorescence, 'plaster');
    g.box(cx - 2, Y_MAX - 3, oz - 1, cx + 2, Y_MAX - 1, oz + 1, saltEfflorescence, 'plaster');
    // 2-vox top cap matching LOD1 bin cleanly at exact 3.80m!
    g.box(cx - 1, Y_MAX - 1, oz - 1, cx + 1, Y_MAX, oz + 1, agedBrass, 'brass');

    // Forged-iron curved swan-neck arm holding glowing fluorite-teal lantern inward over walkway!
    const lx = cx;
    const lz = oz - sz * 6;
    drawLine6(g, cx, Y_MAX - 12, oz, lx, Y_MAX - 9, oz - sz * 3, castIron, 'iron', 0.85);
    drawLine6(g, lx, Y_MAX - 9, oz - sz * 3, lx, Y_MAX - 11, lz, castIron, 'iron', 0.8);
    drawTealWayLantern(g, lx, Y_MAX - 11, lz, castIron, agedBrass, tealGlass, tealGlow);
  }

  // Shorter glowing teal way-lantern portal bollards flanking both viaduct entries
  for (const side of [-1, 1]) {
    const px = cx + side * 62;
    for (const sz of [-1, 1]) {
      const pz = cz + (sz > 0 ? 24 : -25);
      g.box(px - 3, DECK_Y + 1, pz - 2, px + 3, DECK_Y + 19, pz + 2, limestoneXY, 'ashlar');
      g.box(px - 3, DECK_Y + 19, pz - 2, px + 3, DECK_Y + 20, pz + 2, saltEfflorescence, 'plaster');
      g.box(px - 2, DECK_Y + 21, pz - 1, px + 2, DECK_Y + 21, pz + 1, agedBrass, 'brass');
      // Inset luminous teal crystal waymarker lantern top
      g.box(px - 1, DECK_Y + 22, pz - 1, px + 1, DECK_Y + 27, pz + 1, tealGlow, 'emissive_rune');
      g.box(px - 2, DECK_Y + 28, pz - 2, px + 2, DECK_Y + 28, pz + 2, castIron, 'iron');
      g.set(px, DECK_Y + 29, pz, 0xc8a055, 'brass');
    }
  }

  return g;
}

/**
 * Walkable SurfaceSpan metadata describing the approach steps and flat viaduct deck.
 */
export function buildSurfaceSpans() {
  const deckTopM = +((32 * VOXEL_SIZE_METERS) + VOXEL_SIZE_METERS).toFixed(4);
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_west_ramp`,
      minX: -4.3,
      maxX: -3.2,
      minZ: -0.9,
      maxZ: 0.9,
      topY: 0.95,
      bottomY: 0.55,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_deck_west`,
      minX: -3.2,
      maxX: 0.0,
      minZ: -0.9,
      maxZ: 0.9,
      topY: deckTopM,
      bottomY: +(deckTopM - 0.35).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_deck_east`,
      minX: 0.0,
      maxX: 3.2,
      minZ: -0.9,
      maxZ: 0.9,
      topY: deckTopM,
      bottomY: +(deckTopM - 0.35).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_east_ramp`,
      minX: 3.2,
      maxX: 4.3,
      minZ: -0.9,
      maxZ: 0.9,
      topY: 0.95,
      bottomY: 0.55,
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
  handle.surfaceSpans = SURFACE_SPANS;
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
      handle.object3D.userData.polityId = POLITY_ID;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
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
  name: '盐岩双拱暗河栈桥',
  nameEn: 'Karst Salt Double-Arch Viaduct',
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
