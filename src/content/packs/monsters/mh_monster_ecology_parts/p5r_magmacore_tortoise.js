/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p5r_magmacore_tortoise.js
 * Phase 5 Wave P5A05 - c6_mhe_part_magmacore_tortoise (熔核巨龟玄武熔岩背甲核素材 / Magmacore Tortoise Part)
 *
 * Pure hard-surface micro-voxel monster ecology specimen (VS = 0.008m, groundOffsetY === 0):
 * - Heavy dark patinated forged-bronze cradle ring with riveted claw brackets (metallic_forged)
 *   firmly grounded at y = 0, with recessed central ring carved via g.clear().
 * - Domed hexagonal-scute scorched volcanic basalt tortoise carapace with raised beveled plates,
 *   incandescent orange-gold molten lava fissures (emissive_rune) glowing through scute seams,
 *   and 12 jagged serrated basalt rim spikes ringing the shell perimeter.
 * - Raised fractured volcanic caldera crown (hollowed via g.clear()) erupting with a central
 *   hexagonal magmacore crystal spire and six tilted fiery amber-ruby satellite shards
 *   (emissive_rune + translucent_crystal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_mhe_part_magmacore_tortoise';
export const entryId = id;

const VS = 0.008; // 8mm ultra-fine specimen micro-voxel scale
const SIZE_M = Object.freeze([0.528, 0.544, 0.560]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'carvable_trophy',
      'relic',
      'magma_core',
      'magmacore_tortoise',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'relic',
  subcategory: 'monster_ecology_part',
  functionalSlotType: 'trophy_specimen',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front',
      role: 'inspect_specimen',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.76 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.28, z: 0.28 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.90 }) }),
    }),
  ]),
});

const MAT_SOLID = 1;
const MAT_METAL = 'metallic_forged';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_RUNE = 'emissive_rune';

// 22-shade scorched volcanic basalt, slag crust, patinated dark bronze, molten magma & amber crystal palette
const PAL = Object.freeze({
  // Scorched volcanic basalt carapace & serrated rim spikes
  basaltVoid: 0x141317,
  basaltDeep: 0x1f1d24,
  basaltDark: 0x2d2a33,
  basaltMid: 0x3e3a45,
  basaltRidge: 0x524c59,
  basaltAsh: 0x696170,

  // Heated volcanic slag & rusted crust borders near magma seams
  slagDark: 0x45221a,
  slagMid: 0x6b2f1d,
  slagHot: 0x8f3f21,

  // Dark patinated forged bronze cradle ring & brackets (metallic_forged)
  bronzeDeep: 0x3d2c1c,
  bronzeDark: 0x614628,
  bronzeMid: 0x8c6738,
  bronzeBright: 0xbd904f,

  // Molten lava fissures & caldera furnace core (emissive_rune)
  lavaCrimson: 0xbd260b,
  lavaOrange: 0xe84a10,
  lavaBright: 0xff7b1a,
  lavaGold: 0xffb82e,
  lavaWhiteHot: 0xfff08a,

  // Volcanic amber-ruby crystal facets (translucent_crystal)
  crysRuby: 0x9e1b0e,
  crysCrimson: 0xd93814,
  crysAmber: 0xff6a1a,
  crysTopaz: 0xffaa33,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Compute distance to nearest hexagonal Voronoi scute cell border (0 = on seam, 1 = cell center)
function hexScuteMetric(px, pz, scale) {
  const sx = px / scale;
  const sz = pz / scale;
  // Axial coordinates for pointy-top hex grid
  const q = (Math.sqrt(3) / 3) * sx - (1 / 3) * sz;
  const r = (2 / 3) * sz;
  const s = -q - r;
  let rq = Math.round(q);
  let rr = Math.round(r);
  let rs = Math.round(s);
  const dq = Math.abs(rq - q);
  const dr = Math.abs(rr - r);
  const ds = Math.abs(rs - s);
  if (dq > dr && dq > ds) rq = -rr - rs;
  else if (dr > ds) rr = -rq - rs;

  // Nearest hex center in scaled space
  const cx0 = Math.sqrt(3) * (rq + rr * 0.5);
  const cz0 = 1.5 * rr;
  const dx = sx - cx0;
  const dz = sz - cz0;
  // Hexagonal distance (0 at center, 1 at flat edge)
  const adx = Math.abs(dx);
  const adz = Math.abs(dz);
  const hexDist = Math.max(adx, adx * 0.5 + adz * (Math.sqrt(3) * 0.5)) / (Math.sqrt(3) * 0.5);
  return {
    edgeDist: Math.max(0, 1 - hexDist),
    cellHash: ((rq * 73 + rr * 137) & 7),
  };
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const targetId = isId && idOrCtx ? idOrCtx : (idOrCtx?.id || id);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lod = Number.isFinite(ctx.lodLevel) ? ctx.lodLevel : (Number.isFinite(ctx.lod) ? ctx.lod : 0);
  const finishOpts = { ...ctx, lodLevel: lod };

  const W = 76;
  const H = 74;
  const D = 76;
  const cx = 38;
  const cz = 38;

  const g = _w7CraftPaint(grid(W, H, D, VS));

  const put = (x, y, z, color, mat = MAT_SOLID) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, color, mat);
  };

  const clearAt = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.clear(ix, iy, iz);
  };

  const fillSphere = (px, py, pz, rx, ry, rz, colFn, mat = MAT_SOLID) => {
    const x0 = Math.max(0, Math.floor(px - rx));
    const x1 = Math.min(W - 1, Math.ceil(px + rx));
    const y0 = Math.max(0, Math.floor(py - ry));
    const y1 = Math.min(H - 1, Math.ceil(py + ry));
    const z0 = Math.max(0, Math.floor(pz - rz));
    const z1 = Math.min(D - 1, Math.ceil(pz + rz));
    for (let y = y0; y <= y1; y += 1) {
      const dy = (y - py) / ry;
      for (let z = z0; z <= z1; z += 1) {
        const dz = (z - pz) / rz;
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - px) / rx;
          if (dx * dx + dy * dy + dz * dz <= 1.0) {
            const col = typeof colFn === 'function' ? colFn(x, y, z, dx, dy, dz) : colFn;
            g.set(x, y, z, col, mat);
          }
        }
      }
    }
  };

  const basaltShade = (x, y, z, boost = 0) => {
    const n = hash3(x, y, z);
    if (boost > 0.72) return n > 0.45 ? PAL.basaltAsh : PAL.basaltRidge;
    if (boost > 0.32) return n > 0.5 ? PAL.basaltRidge : PAL.basaltMid;
    if (boost < -0.3) return n > 0.45 ? PAL.basaltDeep : PAL.basaltVoid;
    return n > 0.55 ? PAL.basaltMid : PAL.basaltDark;
  };

  // =========================================================================
  // 1. DARK PATINATED FORGED-BRONZE CRADLE RING & CLAW BRACKETS (y = 0..14)
  // =========================================================================
  // Stepped circular-hexagonal bronze ring firmly grounded at y = 0..7
  for (let y = 0; y <= 7; y += 1) {
    const rOuter = y <= 2 ? 24.5 : (y <= 5 ? 23.0 : 21.5);
    const rInner = y <= 2 ? 15.5 : 16.5;
    for (let z = cz - 26; z <= cz + 26; z += 1) {
      for (let x = cx - 26; x <= cx + 26; x += 1) {
        const d = Math.hypot((x - cx) * 1.02, (z - cz) * 0.96);
        if (d <= rOuter && d >= rInner) {
          const isOuterRim = d >= rOuter - 1.6;
          const isInnerRim = d <= rInner + 1.5;
          const ang = Math.atan2(z - cz, x - cx);
          const isRivet = y === 4 && isOuterRim && Math.abs(Math.sin(ang * 12)) > 0.94;
          let col = PAL.bronzeDark;
          if (isRivet || (y === 7 && isOuterRim)) col = PAL.bronzeBright;
          else if (y === 6 || isOuterRim || isInnerRim) col = PAL.bronzeMid;
          else if (y <= 1) col = PAL.bronzeDeep;
          put(x, y, z, col, MAT_METAL);
        }
      }
    }
  }

  // Carve recessed under-ring ventilation archways via g.clear() (keeps 6 thick feet firmly on y = 0)
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const ax = cx + Math.cos(ang) * 20.5;
    const az = cz + Math.sin(ang) * 21.2;
    for (let y = 0; y <= 3; y += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          if (Math.hypot(dx, dz) <= 3.6 - y * 0.4) {
            clearAt(ax + dx, y, az + dz);
          }
        }
      }
    }
  }

  // Central dark volcanic hearth pedestal inside ring anchoring the carapace core to y = 0
  for (let y = 0; y <= 14; y += 1) {
    const rPed = y <= 3 ? 11.5 : 9.5;
    for (let dz = -12; dz <= 12; dz += 1) {
      for (let dx = -12; dx <= 12; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rPed) {
          const isVein = d < 6.5 && y >= 5 && ((Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && y % 2 === 0);
          put(cx + dx, y, cz + dz, isVein ? PAL.lavaOrange : basaltShade(cx + dx, y, cz + dz, -0.2), isVein ? MAT_RUNE : MAT_SOLID);
        }
      }
    }
  }

  // 6 heavy riveted bronze claw-brackets curving upward from ring feet to grip the carapace rim
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    for (let s = 0; s <= 15; s += 1) {
      const f = s / 15;
      const rad = 23.2 + Math.sin(f * Math.PI) * 3.8 - f * 2.2;
      const y = 2 + f * 15;
      const bx = cx + cosA * rad * 0.98;
      const bz = cz + sinA * rad * 1.04;
      fillSphere(bx, y, bz, 2.0 - f * 0.4, 1.5, 2.0 - f * 0.4, (x, y2, z) => {
        if (s === 7 || s === 14) return PAL.bronzeBright;
        return s < 4 ? PAL.bronzeDeep : PAL.bronzeMid;
      }, MAT_METAL);
    }
  }

  // =========================================================================
  // 2. DOMED HEXAGONAL-SCUTE BASALT CARAPACE & MOLTEN LAVA FISSURES (y = 8..39)
  // =========================================================================
  const shellRx = 26.5;
  const shellRz = 28.5;
  const shellBaseY = 9;
  const shellPeakY = 38;

  for (let z = cz - 30; z <= cz + 30; z += 1) {
    const dz = z - cz;
    for (let x = cx - 28; x <= cx + 28; x += 1) {
      const dx = x - cx;
      const nx = dx / shellRx;
      const nz = dz / shellRz;
      // Slightly hexagonal-oval tortoise shell footprint
      const ellDist = Math.hypot(nx, nz);
      const ang = Math.atan2(nz, nx);
      const hexRimMod = 1 + Math.cos(ang * 6) * 0.045;
      const rNorm = ellDist / hexRimMod;
      if (rNorm > 1.0) continue;

      // Domed tortoise arch profile with raised crown terrace
      const domeProfile = Math.pow(Math.max(0, 1 - rNorm * rNorm), 0.56);
      const baseSurfY = shellBaseY + domeProfile * (shellPeakY - shellBaseY);

      // Hexagonal scute plate tiling
      const { edgeDist, cellHash } = hexScuteMetric(dx, dz, 11.2);
      const inFissure = edgeDist < 0.16 && rNorm < 0.91;
      const nearFissure = edgeDist < 0.30 && rNorm < 0.93;

      // Each hexagonal scute plate rises in a beveled pyramid/dome relief with growth rings
      const scuteRelief = inFissure
        ? -2.2
        : Math.min(2.6, edgeDist * 4.4) + (cellHash % 2) * 0.4;
      const topY = Math.round(baseSurfY + scuteRelief);
      const botY = Math.max(shellBaseY, Math.round(baseSurfY - 6.5));

      for (let y = botY; y <= topY; y += 1) {
        const depthFromTop = topY - y;
        if (inFissure) {
          // Recessed glowing molten magma seam between basalt scutes
          if (depthFromTop <= 2) {
            const isCoreCrack = edgeDist < 0.07;
            const col = isCoreCrack
              ? (rNorm < 0.52 ? PAL.lavaWhiteHot : PAL.lavaGold)
              : (rNorm < 0.65 ? PAL.lavaBright : PAL.lavaOrange);
            put(x, y, z, col, MAT_RUNE);
          } else {
            put(x, y, z, PAL.lavaCrimson, MAT_RUNE);
          }
        } else if (nearFissure && depthFromTop <= 1) {
          // Scorched heated slag crust rim bordering the molten cracks
          const col = edgeDist < 0.22 ? PAL.slagHot : (edgeDist < 0.26 ? PAL.slagMid : PAL.slagDark);
          put(x, y, z, col, MAT_SOLID);
        } else {
          // Concentric tortoise scute growth-ring bevel shading
          const ringStep = Math.floor(edgeDist * 7);
          const isGrowthRidge = ringStep % 2 === 0 && depthFromTop === 0;
          const boost = isGrowthRidge ? 0.52 : (edgeDist > 0.72 ? 0.36 : -0.1);
          put(x, y, z, basaltShade(x, y, z, boost), MAT_SOLID);
        }
      }
    }
  }

  // Carve hollow interior furnace dome under carapace via g.clear() (preserves central pedestal)
  for (let y = 10; y <= 24; y += 1) {
    const t = (y - 10) / 14;
    const rCav = 18.5 * (1 - t * 0.42);
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -20; dx <= 20; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d < rCav && d > 9.5) {
          clearAt(cx + dx, y, cz + dz);
        }
      }
    }
  }

  // =========================================================================
  // 3. TWELVE JAGGED SERRATED BASALT CARAPACE RIM SPIKES (y = 9..22)
  // =========================================================================
  for (let i = 0; i < 12; i += 1) {
    const ang = (i / 12) * Math.PI * 2 + Math.PI / 12;
    const isMajor = i % 2 === 0;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const startRx = shellRx * 0.90;
    const startRz = shellRz * 0.90;
    const spikeLen = isMajor ? 10.5 : 7.5;
    const baseThick = isMajor ? 3.2 : 2.4;

    for (let s = 0; s <= 16; s += 1) {
      const f = s / 16;
      const px = cx + cosA * (startRx + f * spikeLen);
      const pz = cz + sinA * (startRz + f * spikeLen);
      // Curved upward fang sweep
      const py = 11.5 + f * (isMajor ? 6.5 : 4.2) + Math.sin(f * Math.PI) * 1.4;
      const r = Math.max(0.65, baseThick * (1 - f * 0.82));

      fillSphere(px, py, pz, r, r * 1.1, r, (x, y2, z, _dx, dy) => {
        // Heated ember root where spike erupts from carapace margin
        if (f < 0.22 && dy < 0.1) return PAL.lavaOrange;
        if (f > 0.72) return PAL.basaltAsh;
        return basaltShade(x, y2, z, f * 0.6);
      }, (f < 0.22 && s < 3) ? MAT_RUNE : MAT_SOLID);
    }
  }

  // =========================================================================
  // 4. RAISED VOLCANIC CALDERA CROWN & MAGMACORE CRYSTAL CLUSTER (y = 33..68)
  // =========================================================================
  // Fractured volcanic caldera wall erupting from the center of the carapace
  for (let y = 33; y <= 46; y += 1) {
    const t = (y - 33) / 13;
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // Jagged 6-peaked crater rim height
        const rimHeight = 42.5 + Math.cos(ang * 6) * 3.2 + Math.sin(ang * 3 + 0.7) * 1.4;
        if (y > rimHeight) continue;

        const rOuter = 13.8 - t * 2.2 + Math.cos(ang * 6) * 1.3;
        const rInner = 8.4 - t * 0.8;
        if (dist <= rOuter && dist >= rInner) {
          const isInnerWall = dist <= rInner + 1.4;
          const col = isInnerWall
            ? (y <= 39 ? PAL.lavaBright : PAL.slagHot)
            : basaltShade(cx + dx, y, cz + dz, t > 0.65 ? 0.55 : 0.15);
          put(cx + dx, y, cz + dz, col, (isInnerWall && y <= 39) ? MAT_RUNE : MAT_SOLID);
        }
      }
    }
  }

  // Carve clean caldera crater bowl via g.clear(), then fill lower bowl with incandescent magma pool
  for (let y = 39; y <= 47; y += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        if (Math.hypot(dx, dz) < 7.8) {
          clearAt(cx + dx, y, cz + dz);
        }
      }
    }
  }
  for (let y = 35; y <= 40; y += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= 8.2) {
          const col = d < 4.0 ? PAL.lavaWhiteHot : (d < 6.2 ? PAL.lavaGold : PAL.lavaBright);
          put(cx + dx, y, cz + dz, col, MAT_RUNE);
        }
      }
    }
  }

  // Helper to sculpt a sharp 6-faceted hexagonal crystal spire along an arbitrary 3D axis
  const sculptCrystalSpire = (ox, oy, oz, dirX, dirY, dirZ, length, baseRadius, hasSlagBase) => {
    const mag = Math.hypot(dirX, dirY, dirZ);
    const ux = dirX / mag;
    const uy = dirY / mag;
    const uz = dirZ / mag;
    // Orthonormal basis perpendicular to spire axis
    const refX = Math.abs(uy) < 0.9 ? 0 : 1;
    const refY = Math.abs(uy) < 0.9 ? 1 : 0;
    const refZ = 0;
    const vx0 = uy * refZ - uz * refY;
    const vy0 = uz * refX - ux * refZ;
    const vz0 = ux * refY - uy * refX;
    const vMag = Math.hypot(vx0, vy0, vz0) || 1;
    const vx = vx0 / vMag;
    const vy = vy0 / vMag;
    const vz = vz0 / vMag;
    const wx = uy * vz - uz * vy;
    const wy = uz * vx - ux * vz;
    const wz = ux * vy - uy * vx;

    const steps = Math.ceil(length * 2.2);
    for (let s = 0; s <= steps; s += 1) {
      const f = s / steps; // 0 at root, 1 at pointed apex
      // Sharp prism shaft until f = 0.68, then steep pyramidal crystal tip
      const rad = f < 0.68
        ? baseRadius * (1 - f * 0.22)
        : baseRadius * 0.85 * Math.max(0.08, (1 - f) / 0.32);

      const px = ox + ux * (f * length);
      const py = oy + uy * (f * length);
      const pz = oz + uz * (f * length);

      const rInt = Math.ceil(rad + 0.5);
      for (let b = -rInt; b <= rInt; b += 1) {
        for (let a = -rInt; a <= rInt; a += 1) {
          const ang = Math.atan2(b, a);
          // 6-sided hexagonal prism facet distance
          const sector = ((ang % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6;
          const maxHexR = rad / Math.max(0.866, Math.cos(sector));
          const dist = Math.hypot(a, b);
          if (dist > maxHexR) continue;

          const gx = px + vx * a + wx * b;
          const gy = py + vy * a + wy * b;
          const gz = pz + vz * a + wz * b;

          const isOuterShell = dist >= maxHexR - 1.5;
          const onFacetEdge = Math.abs(sector) > (Math.PI / 6) - 0.14 && isOuterShell;

          if (hasSlagBase && f < 0.24 && isOuterShell && Math.cos(ang * 3) > 0.2) {
            // Cooling dark volcanic basalt crust clinging to crystal root
            put(gx, gy, gz, f < 0.12 ? PAL.basaltDeep : PAL.slagDark, MAT_SOLID);
          } else if (isOuterShell && !onFacetEdge && f > 0.18 && f < 0.82) {
            // Translucent fiery amber-ruby outer crystal planes
            const col = f > 0.58 ? PAL.crysTopaz : (f > 0.36 ? PAL.crysAmber : PAL.crysCrimson);
            put(gx, gy, gz, col, MAT_CRYSTAL);
          } else {
            // Incandescent glowing magmacore heart & luminous facet ridges
            let col = PAL.lavaBright;
            if (f > 0.78 || (dist < maxHexR * 0.45 && f > 0.2)) col = PAL.lavaWhiteHot;
            else if (onFacetEdge || f > 0.48) col = PAL.lavaGold;
            else if (f < 0.16) col = PAL.crysRuby;
            put(gx, gy, gz, col, MAT_RUNE);
          }
        }
      }
    }
  };

  // Towering central hexagonal magmacore spire bursting from caldera heart (y = 37..67)
  sculptCrystalSpire(cx, 37, cz, 0.04, 1.0, -0.03, 30.5, 5.4, true);

  // 6 tilted fiery satellite crystal shards fanning around the central spire
  const satellites = [
    { ang: 0.15, tilt: 0.36, len: 19.5, r: 3.1 },
    { ang: 1.18, tilt: 0.44, len: 16.0, r: 2.6 },
    { ang: 2.22, tilt: 0.32, len: 21.0, r: 3.2 },
    { ang: 3.28, tilt: 0.48, len: 15.0, r: 2.5 },
    { ang: 4.35, tilt: 0.38, len: 18.5, r: 2.9 },
    { ang: 5.38, tilt: 0.42, len: 16.5, r: 2.7 },
  ];
  for (const sat of satellites) {
    const sx = cx + Math.cos(sat.ang) * 4.2;
    const sz = cz + Math.sin(sat.ang) * 4.2;
    sculptCrystalSpire(
      sx,
      38,
      sz,
      Math.cos(sat.ang) * sat.tilt,
      1.0,
      Math.sin(sat.ang) * sat.tilt,
      sat.len,
      sat.r,
      true
    );
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(targetId, g, finishOpts, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
});

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
