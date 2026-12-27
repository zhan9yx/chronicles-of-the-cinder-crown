/**
 * @file src/content/packs/buildings_civic/regional_abbey_and_cult/reg_clt_cinder_abyss_citadel_altar.js
 * Cinder Abyss Cult Citadel Altar (`cinder_charred_thicket`).
 *
 * Sculpted at VS = 0.0625m (16 voxels per meter) featuring a stepped hexagonal
 * dark-basalt and volcanic-obsidian dais cracked by molten magma fissures, four
 * jagged tilted obsidian monolith obelisks bound with blackened iron chains, a
 * dramatic overhead shattered-crown stone arch glowing with molten ember-orange
 * veins, a central obsidian sacrificial altar table with a brass-caged cinder-core
 * brazier, and charred crimson ritual banners on iron spear standards.
 *
 * Strict contract: zero Three imports, explicit semantic materials only, zero static water,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_clt_cinder_abyss_citadel_altar';
export const VOXEL_SIZE_METERS = 0.0625;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'soil',
  'emissive_rune',
]);

function hash3(x, y, z, seed = 41) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Exact pointy-top / flat-front regular hexagon normalized distance (<= 1.0 inside).
 * Flat front (+Z) and rear (-Z) edges match ceremonial stair orientation.
 */
function hexDistFlatZ(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  const d = Math.max(az, ax * 0.8660254 + az * 0.5);
  return d / Math.max(1, radius);
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    if (radius <= 0) {
      const col = typeof colorOrFn === 'function' ? colorOrFn(px, py, pz) : colorOrFn;
      g.set(px, py, pz, col, matKey);
      return;
    }
    const r = Math.round(radius);
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > radius * radius + 0.35) continue;
          const col = typeof colorOrFn === 'function' ? colorOrFn(px + dx, py + dy, pz + dz) : colorOrFn;
          g.set(px + dx, py + dy, pz + dz, col, matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  let safety = 512;
  while ((ix !== tx || iy !== ty || iz !== tz) && safety > 0) {
    safety -= 1;
    const dx = tx - ix;
    const dy = ty - iy;
    const dz = tz - iz;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);
    const adz = Math.abs(dz);
    if (ady >= adx && ady >= adz) {
      iy += Math.sign(dy);
    } else if (adx >= adz) {
      ix += Math.sign(dx);
    } else {
      iz += Math.sign(dz);
    }
    stamp(ix, iy, iz);
  }
}

/**
 * Heavy sagging catenary iron chain with alternating link nubs, guaranteed 6-connected.
 */
function stampCatenaryChain(g, p0, p1, sagVoxels, matKey = 'iron') {
  const steps = Math.max(24, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 1.4));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const sag = 4 * t * (1 - t) * sagVoxels;
    const cx = p0[0] + (p1[0] - p0[0]) * t;
    const cy = p0[1] + (p1[1] - p0[1]) * t - sag;
    const cz = p0[2] + (p1[2] - p0[2]) * t;
    const isLinkBump = (i % 4 === 0);
    const colFn = (x, y, z) => (isLinkBump ? 0x3b3f47 : 0x202329);
    if (prev) {
      drawLine6(g, prev[0], prev[1], prev[2], cx, cy, cz, colFn, matKey, 0);
    } else {
      g.set(Math.round(cx), Math.round(cy), Math.round(cz), 0x32363d, matKey);
    }
    // Alternating link thickening for unmistakable heavy chain silhouette
    const ix = Math.round(cx);
    const iy = Math.round(cy);
    const iz = Math.round(cz);
    if (i % 3 === 0) {
      g.set(ix, iy + 1, iz, 0x3d424b, matKey);
    } else if (i % 3 === 1) {
      g.set(ix + 1, iy, iz, 0x262930, matKey);
    } else {
      g.set(ix, iy, iz + 1, 0x2d3138, matKey);
    }
    prev = [cx, cy, cz];
  }
}

function buildGrid() {
  const dimX = 152;
  const dimY = 132;
  const dimZ = 144;
  const cx = 76;
  const cz = 72;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal cause-driven dark basalt & volcanic obsidian painters
  const basaltWall = paint('ashlar', 0x302f36, { plane: 'xy', courseH: 5, blockW: 10, mortar: true, variance: 0.045 });
  const basaltSide = paint('ashlar', 0x29282f, { plane: 'zy', courseH: 5, blockW: 10, mortar: true, variance: 0.045 });
  const basaltDeck = paint('ashlar', 0x2a2930, { plane: 'xz', blockW: 9, blockD: 9, mortar: true, variance: 0.04 });
  const ashSoil = paint('plaster', 0x231f21, { plane: 'xz', variance: 0.05 });

  // Volcanic obsidian has cool slate-violet glassy highlights along edges
  const obsidianColor = (x, y, z, edgeFactor = 0) => {
    const sheen = Math.sin(x * 0.22 - y * 0.17 + z * 0.19);
    const base = edgeFactor > 0.72 ? 0x3b3347 : sheen > 0.55 ? 0x2c2536 : sheen < -0.5 ? 0x16131c : 0x1e1a26;
    return base;
  };

  // Fiery molten magma palette grading deep crimson crust -> ember orange -> incandescent core
  const magmaColor = (t = 0.65) => {
    if (t > 0.8) return 0xffd15c;
    if (t > 0.45) return 0xff7718;
    return 0xb82e0b;
  };

  // ---------------------------------------------------------------------------
  // 1. Stepped Hexagonal Dark-Basalt & Volcanic-Obsidian Dais (y = 0..20)
  // ---------------------------------------------------------------------------
  // Outer scorched volcanic ash apron with radiating magma fissures
  for (let z = 6; z < dimZ - 6; z += 1) {
    for (let x = 6; x < dimX - 6; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const hd = hexDistFlatZ(dx, dz, 64);
      const ang = Math.atan2(dz, dx);
      const jagged = 0.045 * Math.sin(ang * 12 + 0.3) + 0.03 * Math.cos(ang * 6 - 0.7);
      if (hd > 1.0 + jagged) continue;

      const r = Math.hypot(dx, dz);
      // 6 jagged volcanic fissure cracks radiating outward from altar foundation
      const fissurePhase = Math.abs(Math.sin(ang * 3 + Math.sin(r * 0.12) * 0.32));
      const isFissure = r > 18 && r < 62 && fissurePhase < 0.075 && Math.abs(Math.sin(ang + Math.PI * 0.5)) > 0.18;

      if (isFissure) {
        g.set(x, 0, z, magmaColor(0.85 - r / 90), 'emissive_rune');
        continue;
      }

      const h = hd < 0.82 ? 2 : 1;
      for (let y = 0; y < h; y += 1) {
        g.set(x, y, z, y === 0 ? shadeColorHex(ashSoil(x, y, z), 0.8) : ashSoil(x, y, z), 'soil');
      }
      // Broken basalt column stubs around the jagged apron perimeter
      if (hd > 0.86 && hd < 0.99 && ((x >> 2) + (z >> 2)) % 5 === 0) {
        const sh = 2 + ((x * 7 + z * 13) & 3);
        g.box(x - 1, 1, z - 1, x + 1, sh, z + 1, 0x2f2d35, 'stone');
      }
    }
  }

  // Three stepped hexagonal dais tiers
  const tiers = [
    { y0: 0, y1: 6, r: 54 },
    { y0: 7, y1: 13, r: 44 },
    { y0: 14, y1: 20, r: 34 },
  ];
  for (let ti = 0; ti < tiers.length; ti += 1) {
    const tier = tiers[ti];
    for (let y = tier.y0; y <= tier.y1; y += 1) {
      const isCoping = y === tier.y1;
      for (let z = cz - tier.r - 1; z <= cz + tier.r + 1; z += 1) {
        for (let x = cx - Math.ceil(tier.r * 1.18); x <= cx + Math.ceil(tier.r * 1.18); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const hd = hexDistFlatZ(dx, dz, tier.r);
          if (hd > 1.0) continue;

          if (isCoping && hd > 0.93) {
            // Obsidian chamfered step coping rim
            g.set(x, y, z, obsidianColor(x, y, z, 0.85), 'ashlar');
          } else if (isCoping) {
            // Inlaid glowing molten rune hexagon ring on top dais deck!
            const onRuneHex = ti === 2 && hd > 0.78 && hd < 0.83 && (Math.abs(dx) > 5 || dz < 0);
            const onSpoke = ti === 2 && Math.abs(dx) < 1 && Math.abs(dz) > 10 && Math.abs(dz) < 28 && dz > 0;
            if (onRuneHex || onSpoke) {
              g.set(x, y, z, magmaColor(0.68), 'emissive_rune');
            } else {
              const col = ti === 2 && hd < 0.56 ? obsidianColor(x, y, z, 0.35) : basaltDeck(x, y, z);
              g.set(x, y, z, col, 'ashlar');
            }
          } else {
            const isEdge = hd > 0.96;
            const col = isEdge ? basaltWall(x, y, z) : basaltSide(x, y, z);
            g.set(x, y, z, col, isEdge ? 'ashlar' : 'stone');
          }
        }
      }
    }
  }

  // Ceremonial Front Staircase cut cleanly into +Z face with cheek-walls & ember-bowls
  const stairHalfW = 11;
  for (let step = 0; step < 9; step += 1) {
    const topY = 3 + step * 2;
    const zFront = cz + 57 - step * 3;
    g.box(cx - stairHalfW, 0, zFront - 3, cx + stairHalfW, topY, zFront, (x, y, z) => (
      y === topY ? (Math.abs(x - cx) < 2 ? 0x3b3146 : basaltDeck(x, y, z)) : basaltWall(x, y, z)
    ), 'ashlar');
  }
  // Low stepped flanking obsidian cheek-walls framing stairs
  for (const side of [-1, 1]) {
    const sx0 = cx + side * (stairHalfW + 1);
    const sx1 = cx + side * (stairHalfW + 5);
    g.box(Math.min(sx0, sx1), 0, cz + 44, Math.max(sx0, sx1), 16, cz + 57, (x, y, z) => (
      y === 16 ? obsidianColor(x, y, z, 0.85) : basaltWall(x, y, z)
    ), 'ashlar');
    // Flanking iron ember-bowls on stair cheek-wall piers
    const bx = Math.round((sx0 + sx1) * 0.5);
    const bz = cz + 54;
    g.box(bx - 3, 17, bz - 3, bx + 3, 18, bz + 3, 0x26292f, 'iron');
    g.box(bx - 4, 19, bz - 4, bx + 4, 21, bz + 4, 0x2d3138, 'iron');
    g.clearBox(bx - 2, 20, bz - 2, bx + 2, 21, bz + 2);
    g.ellipsoid(bx, 22, bz, 2.4, 2.6, 2.4, (x, y, z) => magmaColor(0.95 - Math.abs(y - 22) * 0.2), 'emissive_rune');
    g.box(bx - 1, 25, bz - 1, bx + 1, 27, bz + 1, 0xff7718, 'emissive_rune');
  }

  // ---------------------------------------------------------------------------
  // 2. Four Jagged Tilted Obsidian Monolith Obelisks + Iron Chains
  // ---------------------------------------------------------------------------
  const stampObelisk = (baseX, baseZ, height, baseR, leanX, leanZ, facingSignZ) => {
    const baseY = 14;
    const collarYs = [];
    for (let y = baseY; y <= baseY + height; y += 1) {
      const t = (y - baseY) / height;
      const cx0 = baseX + leanX * t * t;
      const cz0 = baseZ + leanZ * t * t;
      // Sharp faceted taper ending in chipped pyramidal spire
      const taper = t < 0.78
        ? (1 - t * 0.34)
        : Math.max(0.12, (1 - (t - 0.78) / 0.22) * 0.73);
      const r = Math.max(1.2, baseR * taper);
      const ri = Math.ceil(r);

      // Jagged diagonal fracture notch bitten out of upper flank
      const hasNotch = (t > 0.56 && t < 0.65);

      for (let dz = -ri; dz <= ri; dz += 1) {
        for (let dx = -ri; dx <= ri; dx += 1) {
          // Chamfered 8-sided/hexagonal volcanic crystal section
          const fd = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
          if (fd > r) continue;
          if (hasNotch && (dx * Math.sign(leanX || 1) > r * 0.35)) continue;
          const vx = Math.round(cx0 + dx);
          const vz = Math.round(cz0 + dz);

          // Glowing vertical ember-orange fissure veining along inner altar-facing face
          const innerFacing = (dx * Math.sign(cx - baseX) > 0 || dz * facingSignZ > 0);
          const veinWave = Math.sin(t * 17 + (dx - dz) * 0.5);
          const isVein = innerFacing && fd >= r - 1.1 && t > 0.14 && t < 0.78 && Math.abs(dx + dz * 0.5) < 1.3 && veinWave > -0.15;

          if (isVein) {
            g.set(vx, y, vz, magmaColor(0.55 + veinWave * 0.45), 'emissive_rune');
          } else {
            const isEdge = fd >= r - 1.0;
            g.set(vx, y, vz, obsidianColor(vx, y, vz, isEdge ? 0.8 : 0.2), 'ashlar');
          }
        }
      }

      // Blackened forged iron shackle collars wrapping shaft
      if (Math.abs(t - 0.36) < 0.022 || Math.abs(t - 0.68) < 0.022) {
        const cr = Math.ceil(r + 1.0);
        for (let dz = -cr; dz <= cr; dz += 1) {
          for (let dx = -cr; dx <= cr; dx += 1) {
            const fd = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
            if (fd <= r + 1.0 && fd >= r - 0.4) {
              g.set(Math.round(cx0 + dx), y, Math.round(cz0 + dz), (dx + dz) % 3 === 0 ? 0x3b4048 : 0x202329, 'iron');
            }
          }
        }
        if (collarYs.length === 0 || Math.abs(collarYs[collarYs.length - 1][1] - y) > 6) {
          collarYs.push([cx0, y, cz0]);
        }
      }
    }
    return collarYs;
  };

  // Front pair splays outward slightly like clutching horns; rear pair rises higher & leans inward
  const obFL = stampObelisk(cx - 38, cz + 22, 68, 5.8, -11, 5, -1);
  const obFR = stampObelisk(cx + 38, cz + 22, 68, 5.8, 11, 5, -1);
  const obBL = stampObelisk(cx - 42, cz - 22, 82, 6.2, 8, -4, 1);
  const obBR = stampObelisk(cx + 42, cz - 22, 82, 6.2, -8, -4, 1);

  // Heavy iron floor pitons driven into the hexagonal basalt dais
  const pitons = [
    [cx - 48, 8, cz + 8],
    [cx + 48, 8, cz + 8],
    [cx - 30, 15, cz + 28],
    [cx + 30, 15, cz + 28],
    [cx - 28, 15, cz - 28],
    [cx + 28, 15, cz - 28],
  ];
  for (const [px, py, pz] of pitons) {
    g.box(px - 2, py - 2, pz - 2, px + 2, py + 2, pz + 2, 0x23262c, 'iron');
    g.box(px - 1, py + 2, pz - 1, px + 1, py + 5, pz + 1, 0x3a3f47, 'forged_metal');
  }

  // Dramatic sagging catenary blackened-iron chains binding obelisks to pitons & cross-links
  if (obFL.length >= 2 && obFR.length >= 2 && obBL.length >= 2 && obBR.length >= 2) {
    stampCatenaryChain(g, obFL[0], pitons[0], 7);
    stampCatenaryChain(g, obFL[1], pitons[2], 12);
    stampCatenaryChain(g, obFR[0], pitons[1], 7);
    stampCatenaryChain(g, obFR[1], pitons[3], 12);
    stampCatenaryChain(g, obBL[0], obFL[0], 9);
    stampCatenaryChain(g, obBR[0], obFR[0], 9);
    stampCatenaryChain(g, obBL[1], obFL[1], 11);
    stampCatenaryChain(g, obBR[1], obFR[1], 11);
    stampCatenaryChain(g, obBL[0], pitons[4], 8);
    stampCatenaryChain(g, obBR[0], pitons[5], 8);
  }

  // ---------------------------------------------------------------------------
  // 3. Overhead Shattered-Crown Stone Arch Glowing with Molten Ember-Orange Veins
  // ---------------------------------------------------------------------------
  const archZ = cz - 14;
  const archHalfSpan = 31;
  const archSpringY = 20;
  const archApexY = 107;

  // Massive stepped basalt arch base buttresses anchoring the crown arch solidly
  for (const side of [-1, 1]) {
    const bx = cx + side * archHalfSpan;
    g.box(bx - 7, 14, archZ - 8, bx + 7, 36, archZ + 8, (x, y, z) => (
      y > 32 ? obsidianColor(x, y, z, 0.7) : basaltWall(x, y, z)
    ), 'stone');
    g.box(bx - 5, 36, archZ - 6, bx + 5, 48, archZ + 6, basaltWall, 'ashlar');
  }

  // Curved twin crown arch ribs rising toward a dramatic shattered keystone gap at top!
  const archPointsL = [];
  const archPointsR = [];
  for (const side of [-1, 1]) {
    const pts = side < 0 ? archPointsL : archPointsR;
    const steps = 44;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps; // 0 = base pier, 1 = fractured apex tooth
      if (t > 0.85) continue; // Wider dramatic shattered crown gap right at apex!
      const px = cx + side * archHalfSpan * Math.pow(1 - t, 0.72);
      const py = archSpringY + (archApexY - archSpringY) * Math.sin(t * Math.PI * 0.52);
      const pz = archZ + Math.sin(t * Math.PI) * 3.0;
      const thick = 5.8 - t * 1.3;
      pts.push([px, py, pz]);

      // Stamp faceted dark basalt & obsidian arch voussoir block
      const tr = Math.ceil(thick);
      for (let dz = -tr; dz <= tr; dz += 1) {
        for (let dy = -tr; dy <= tr; dy += 1) {
          for (let dx = -tr; dx <= tr; dx += 1) {
            const d = Math.hypot(dx, dy, dz * 0.86);
            if (d > thick) continue;
            const vx = Math.round(px + dx);
            const vy = Math.round(py + dy);
            const vz = Math.round(pz + dz);
            // Glowing molten ember-orange veins running along inner intrados underside!
            const isInner = (dy < -thick * 0.36 || (side < 0 ? dx > thick * 0.36 : dx < -thick * 0.36));
            const veinPattern = Math.sin(t * 22 + dz * 0.7) > 0.14;
            if (isInner && veinPattern && t > 0.14) {
              g.set(vx, vy, vz, magmaColor(0.62 + 0.32 * Math.sin(t * 28)), 'emissive_rune');
            } else {
              const isObs = Math.abs(dz) > thick * 0.65 || (Math.floor(t * 18) % 3 === 0);
              g.set(vx, vy, vz, isObs ? obsidianColor(vx, vy, vz, 0.75) : basaltWall(vx, vy, vz), isObs ? 'ashlar' : 'stone');
            }
          }
        }
      }

      // Dramatic tapered obsidian Cinder-Crown horns bristling outward (dark stone + glowing inner crack!)
      if (i === 14 || i === 24 || i === 32 || i === 37) {
        const spLen = i === 37 ? 17 : i === 32 ? 14 : i === 24 ? 12 : 10;
        const outDirX = side * 0.56;
        const outDirY = 0.83;
        g.sculptTaperedSpine([
          { x: px, y: py, z: pz, rx: 3.1, ry: 2.8, rz: 3.2 },
          { x: px + outDirX * spLen * 0.55, y: py + outDirY * spLen * 0.55, z: pz, rx: 2.0, ry: 1.9, rz: 2.1 },
          { x: px + outDirX * spLen, y: py + outDirY * spLen, z: pz, rx: 0.75, ry: 0.75, rz: 0.75 },
        ], {
          matKey: 'ashlar',
          stepsPerSeg: 7,
          colorFn: (sx, sy, sz, st) => obsidianColor(sx, sy, sz, st > 0.5 ? 0.92 : 0.65),
        });
        // Thin blazing molten magma seam cracking along the inner underside of each horn
        drawLine6(
          g,
          px + side * -1, py - 1, pz + 2,
          px + outDirX * (spLen * 0.65), py + outDirY * (spLen * 0.65) - 1, pz + 1,
          magmaColor(0.84),
          'emissive_rune',
          0
        );
      }
    }
  }

  // Suspended Shattered-Crown Keystone Shard locked into forged blackened-iron tie-rods!
  const tipL = archPointsL[archPointsL.length - 1];
  const tipR = archPointsR[archPointsR.length - 1];
  const riftY = Math.round((tipL[1] + tipR[1]) * 0.5 + 4);
  const riftZ = Math.round((tipL[2] + tipR[2]) * 0.5);
  drawLine6(g, tipL[0], tipL[1], tipL[2], cx - 3, riftY, riftZ, 0x2c3037, 'forged_metal', 1.0);
  drawLine6(g, tipR[0], tipR[1], tipR[2], cx + 3, riftY, riftZ, 0x2c3037, 'forged_metal', 1.0);
  drawLine6(g, tipL[0], tipL[1] - 3, tipL[2], cx, riftY - 6, riftZ, 0x25282e, 'iron', 0.8);
  drawLine6(g, tipR[0], tipR[1] - 3, tipR[2], cx, riftY - 6, riftZ, 0x25282e, 'iron', 0.8);
  // Central blazing ember-crown keystone diamond shard (top <= 125 -> ~7.81m!)
  for (let dy = -9; dy <= 11; dy += 1) {
    const t = Math.abs(dy - 1) / 10;
    const hw = Math.max(0, Math.round(5.4 * (1 - t)));
    for (let dz = -hw; dz <= hw; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hw + 1) continue;
        const isCore = Math.abs(dx) + Math.abs(dz) <= Math.max(1, hw - 2);
        if (isCore && dy < 7) {
          g.set(cx + dx, riftY + dy, riftZ + dz, dy < 2 ? 0xffe478 : 0xff7718, 'emissive_rune');
        } else {
          g.set(cx + dx, riftY + dy, riftZ + dz, obsidianColor(cx + dx, riftY + dy, riftZ + dz, 0.9), 'ashlar');
        }
      }
    }
  }
  // Connect top iron arch collar chains binding rear obelisks straight to the crown arch flanks!
  if (obBL.length >= 2 && archPointsL.length > 26) {
    stampCatenaryChain(g, obBL[1], archPointsL[22], 6);
  }
  if (obBR.length >= 2 && archPointsR.length > 26) {
    stampCatenaryChain(g, obBR[1], archPointsR[22], 6);
  }

  // ---------------------------------------------------------------------------
  // 4. Central Obsidian Sacrificial Altar Table & Brass-Caged Cinder-Core Brazier
  // ---------------------------------------------------------------------------
  const altY0 = 21;
  // Heavy clawed dark-basalt pedestal
  g.box(cx - 17, altY0, cz - 7, cx + 17, altY0 + 3, cz + 7, basaltWall, 'stone');
  g.box(cx - 13, altY0 + 4, cz - 5, cx + 13, altY0 + 11, cz + 5, obsidianColor, 'ashlar');
  // Recessed glowing cult sigil carved on front pedestal face
  g.box(cx - 4, altY0 + 6, cz + 5, cx + 4, altY0 + 9, cz + 5, 0xff6e14, 'emissive_rune');
  g.box(cx - 2, altY0 + 7, cz + 5, cx + 2, altY0 + 8, cz + 5, 0x201c28, 'ashlar');
  // Four clawed stone legs projecting from altar corners
  for (const sx of [-15, 15]) {
    for (const sz of [-6, 6]) {
      g.box(cx + sx - 2, altY0, cz + sz - 2, cx + sx + 2, altY0 + 11, cz + sz + 2, obsidianColor, 'ashlar');
    }
  }
  // Broad beveled sacrificial obsidian table slab (~2.4m x 1.3m) with ember runoff grooves
  const slabY = altY0 + 12;
  g.box(cx - 19, slabY, cz - 10, cx + 19, slabY + 3, cz + 10, (x, y, z) => (
    y === slabY + 3 ? obsidianColor(x, y, z, 0.92) : obsidianColor(x, y, z, 0.45)
  ), 'ashlar');
  // Molten crimson-orange sacrificial runoff channels etched cleanly across altar top
  for (let x = cx - 15; x <= cx + 15; x += 1) {
    if (Math.abs(x - cx) < 15 && (x === cx - 10 || x === cx + 10)) {
      g.box(x, slabY + 3, cz - 8, x, slabY + 3, cz + 8, 0xc2380c, 'emissive_rune');
    }
  }
  g.box(cx - 12, slabY + 3, cz + 7, cx + 12, slabY + 3, cz + 7, 0xd84410, 'emissive_rune');
  // Twin iron ritual ember-candelabra flanking rear corners of sacrificial slab
  for (const side of [-1, 1]) {
    const tx = cx + side * 16;
    const tz = cz - 7;
    g.box(tx - 1, slabY + 4, tz - 1, tx + 1, slabY + 4, tz + 1, 0x2c3037, 'iron');
    g.box(tx, slabY + 5, tz, tx, slabY + 10, tz, 0x3b4048, 'forged_metal');
    g.box(tx - 1, slabY + 10, tz - 1, tx + 1, slabY + 10, tz + 1, 0x8f6f36, 'brass');
    g.box(tx, slabY + 11, tz, tx, slabY + 13, tz, 0xff8a24, 'emissive_rune');
  }
  // Overhanging crimson silk altar cloth runner draping down front edge
  g.box(cx - 5, altY0 + 3, cz + 10, cx + 5, slabY + 3, cz + 11, (x, y) => {
    const isTrim = Math.abs(x - cx) === 5 || y === altY0 + 3;
    return isTrim ? 0xa37c34 : y < altY0 + 6 ? 0x261a1a : 0x6b181f;
  }, 'fabric');

  // Brass-Caged Cinder-Core Brazier rising dramatically just behind/above altar center
  const bzZ = cz - 14; // Centered directly beneath the shattered-crown arch!
  const bzY = 21;
  // Tall stepped basalt brazier plinth column
  g.box(cx - 9, bzY, bzZ - 9, cx + 9, bzY + 4, bzZ + 9, basaltWall, 'stone');
  g.box(cx - 6, bzY + 5, bzZ - 6, cx + 6, bzY + 13, bzZ + 6, obsidianColor, 'ashlar');
  // Ornate tarnished-brass tripod claw cradle & lower ring
  const cageBotY = bzY + 14;
  const cageTopY = bzY + 34;
  const cageMidY = Math.round((cageBotY + cageTopY) * 0.5);
  for (let a = 0; a < 36; a += 1) {
    const th = (a / 36) * Math.PI * 2;
    g.set(Math.round(cx + Math.cos(th) * 8), cageBotY + 1, Math.round(bzZ + Math.sin(th) * 8), 0x9b7a3c, 'brass');
    g.set(Math.round(cx + Math.cos(th) * 8.6), cageMidY, Math.round(bzZ + Math.sin(th) * 8.6), 0x876730, 'brass');
    g.set(Math.round(cx + Math.cos(th) * 7), cageTopY - 3, Math.round(bzZ + Math.sin(th) * 7), 0xa88440, 'brass');
  }
  g.box(cx - 7, cageBotY, bzZ - 7, cx + 7, cageBotY + 1, bzZ + 7, 0x735629, 'brass');
  // 8 vertical curved tarnished-brass cage bars enclosing the molten cinder core
  for (let i = 0; i < 8; i += 1) {
    const th = (i / 8) * Math.PI * 2;
    const bx0 = cx + Math.cos(th) * 7.5;
    const bz0 = bzZ + Math.sin(th) * 7.5;
    const bxM = cx + Math.cos(th) * 9.0;
    const bzM = bzZ + Math.sin(th) * 9.0;
    const bxT = cx + Math.cos(th) * 6.0;
    const bzT = bzZ + Math.sin(th) * 6.0;
    drawLine6(g, bx0, cageBotY, bz0, bxM, cageMidY, bzM, 0x9e7d3d, 'brass', 0.4);
    drawLine6(g, bxM, cageMidY, bzM, bxT, cageTopY - 2, bzT, 0x8f6f36, 'brass', 0.4);
    // Pointed crown spike crowning cage top
    drawLine6(g, bxT, cageTopY - 2, bzT, cx + Math.cos(th) * 4.5, cageTopY + 3, bzZ + Math.sin(th) * 4.5, 0xb89248, 'brass', 0);
  }
  // Connect top dome ribs together cleanly
  for (let i = 0; i < 4; i += 1) {
    const th = (i / 4) * Math.PI * 2;
    drawLine6(g, cx + Math.cos(th) * 6, cageTopY - 2, bzZ + Math.sin(th) * 6, cx - Math.cos(th) * 6, cageTopY - 2, bzZ - Math.sin(th) * 6, 0x8f6f36, 'brass', 0);
  }
  drawLine6(g, cx, cageTopY - 2, bzZ, cx, cageTopY + 6, bzZ, 0xa88440, 'brass', 0.4);
  // Blazing Layered Molten Cinder-Core Orb inside brass cage (grounded onto pan!)
  g.ellipsoid(cx, cageMidY - 2, bzZ, 5.8, 6.8, 5.8, (x, y, z) => {
    const d = Math.hypot(x - cx, (y - (cageMidY - 2)) * 0.85, z - bzZ);
    if (y < cageBotY + 3 && d > 3.5) return 0x3b1f1a;
    if (d < 2.9) return 0xffe478; // Incandescent pale-gold cinder heart
    if (d < 4.7) return 0xff7b1c; // Blazing molten ember orange
    return 0xc9350b; // Cooling crusted magma shell
  }, 'emissive_rune');
  // Grounded stem connecting core onto brass base pan
  g.box(cx - 3, cageBotY + 1, bzZ - 3, cx + 3, cageBotY + 4, bzZ + 3, 0xff6a14, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 5. Charred Crimson Ritual Banners on Blackened-Iron Spear Standards
  // ---------------------------------------------------------------------------
  const stampBannerStandard = (bx, bz, baseY, poleH, banW, banH, facingZ = 1) => {
    // Iron floor socket base
    g.box(bx - 2, baseY, bz - 2, bx + 2, baseY + 2, bz + 2, 0x26292f, 'iron');
    // Tall forged iron standard pole with spear tip finial
    drawLine6(g, bx, baseY + 1, bz, bx, baseY + poleH, bz, 0x2e3239, 'iron', 0.4);
    g.box(bx, baseY + poleH + 1, bz, bx, baseY + poleH + 5, bz, 0x454a54, 'forged_metal');
    // Horizontal crossbar mounting banner flush
    const crossY = baseY + poleH - 6;
    const hw = Math.floor(banW * 0.5);
    g.box(bx - hw - 1, crossY, bz + facingZ, bx + hw + 1, crossY, bz + facingZ, 0x2d3138, 'iron');
    g.set(bx - hw - 2, crossY, bz + facingZ, 0x9b7a3c, 'brass');
    g.set(bx + hw + 2, crossY, bz + facingZ, 0x9b7a3c, 'brass');

    // Hanging tattered charred crimson silk banner cloth!
    for (let dx = -hw; dx <= hw; dx += 1) {
      const colFrac = Math.abs(dx) / Math.max(1, hw);
      // Dramatic jagged burnt/swallowtail tattered bottom hem
      const burnCut = Math.round(colFrac * 4 + (Math.sin(dx * 1.4 + bx) + 1) * 3.5);
      const localH = banH - burnCut;
      for (let dy = 0; dy <= localH; dy += 1) {
        const y = crossY - dy;
        const z = bz + facingZ * (1 + (dy > 14 ? Math.round(Math.sin(dy * 0.25) * 0.5) : 0));
        // Burnt hole near lower banner flank
        if (dy > localH - 9 && dy < localH - 4 && Math.abs(dx - 1) < 1 && hash3(dx, dy, bx, 17) > 0.45) {
          continue;
        }
        const isCharEdge = dy >= localH - 3 || (Math.abs(dx) === hw && dy > localH - 8);
        const isGoldChevron = (dy >= 10 && dy <= 12 && Math.abs(Math.abs(dx) - (dy - 9)) <= 1) ||
          (Math.abs(dx) === hw - 1 && !isCharEdge && dy < localH - 5);
        const isCrownEmblem = dy >= 16 && dy <= 21 && Math.abs(dx) <= 3 && (dy === 21 || Math.abs(dx) === 3 || dx === 0);

        if (isGoldChevron || isCrownEmblem) {
          g.set(bx + dx, y, z, 0xa88440, 'brass');
        } else if (isCharEdge) {
          g.set(bx + dx, y, z, dy >= localH - 1 ? 0x1c1515 : 0x381919, 'fabric');
        } else {
          const fold = Math.sin((dx + dy * 0.2) * 0.7) * 0.08;
          g.set(bx + dx, y, z, shadeColorHex(0x7c1d23, 0.94 + fold), 'fabric');
        }
      }
    }
  };

  // Four ritual banners cleared away from the arch intrados so all hero silhouettes breathe!
  stampBannerStandard(cx - 28, cz + 17, 21, 43, 9, 26, 1);
  stampBannerStandard(cx + 28, cz + 17, 21, 43, 9, 26, 1);
  stampBannerStandard(cx - 24, cz - 26, 21, 45, 9, 28, 1);
  stampBannerStandard(cx + 24, cz - 26, 21, 45, 9, 28, 1);

  // Guarantee 0 disconnected floating voxels
  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function buildVisual(ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = buildGrid();
  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.14,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.craftTier = 'v3_mastercraft';
  if (handle.object3D) {
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = 'cinder_charred_thicket';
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
  name: '灰烬深渊邪教祭坛圣所',
  nameEn: 'Cinder Abyss Cult Citadel Altar',
  biomeId: 'cinder_charred_thicket',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  buildVisual,
  build,
});

export default entry;
