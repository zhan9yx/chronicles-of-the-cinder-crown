/**
 * @file src/content/packs/buildings_civic/regional_guild_and_enclaves/reg_enc_silverwoods_star_pavilion.js
 * Elven Silverwoods Star-Astronomer Pavilion (`silverwoods` / `ancient_dense_pinewood`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, ~6.4m x 6.4m x 6.6m tall):
 * fluted pale-limestone circular terrace steps with inlaid brass compass medallion,
 * 6 graceful tapered silver-birch columns with spiraled brass vine bands,
 * arched ribbed open leaf-lattice dome crowned by a needle star-spire finial,
 * central glowing cyan-silver armillary astrolabe plinth (every ring 6-connected),
 * and 6 hanging star-crystal lanterns.
 *
 * Strict contract: zero Three imports, explicit semantic materials only, zero static water,
 * zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_enc_silverwoods_star_pavilion';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'ancient_dense_pinewood';
export const ATLAS_BELT_ID = 'silverwoods';

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'timber',
  'brass',
  'iron',
  'glass',
  'foliage',
  'soil',
  'emissive_rune',
]);

function hash3(x, y, z, seed = 47) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
    const r = Math.ceil(radius);
    const r2 = radius * radius + 0.35;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > r2) continue;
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
    if (ady >= adx && ady >= adz) iy += Math.sign(dy);
    else if (adx >= adz) ix += Math.sign(dx);
    else iz += Math.sign(dz);
    stamp(ix, iy, iz);
  }
}

function drawArc6(g, pts, r0, r1, colorFn, matKey) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const t = pts.length > 2 ? i / (pts.length - 2) : 0;
    const rad = r0 + (r1 - r0) * t;
    drawLine6(g, a[0], a[1], a[2], b[0], b[1], b[2], colorFn, matKey, rad);
  }
}

function drawHangingStarLantern(g, lx, yAnchor, lz, silverFn, brassFn, crystalFn) {
  // 6-connected silver chain anchored straight into dome arch soffit at yAnchor
  const capTopY = yAnchor - 10;
  drawLine6(g, lx, yAnchor, lz, lx, capTopY, lz, silverFn, 'iron', 0);

  // Brass upper filigree dome cap
  g.ellipsoid(lx, capTopY - 1, lz, 2.2, 1.5, 2.2, brassFn, 'brass');
  g.box(lx - 2, capTopY - 2, lz - 2, lx + 2, capTopY - 2, lz + 2, brassFn, 'brass');

  // 4 cardinal thin silver cage struts spanning yTop..yBot
  const botY = capTopY - 11;
  for (const [ox, oz] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
    drawLine6(g, lx + ox, capTopY - 2, lz + oz, lx + ox, botY, lz + oz, brassFn, 'brass', 0);
  }
  // Bottom filigree cup + finial spike
  g.box(lx - 2, botY, lz - 2, lx + 2, botY, lz + 2, brassFn, 'brass');
  g.box(lx - 1, botY - 1, lz - 1, lx + 1, botY - 1, lz + 1, silverFn, 'iron');
  drawLine6(g, lx, botY - 1, lz, lx, botY - 3, lz, brassFn, 'brass', 0);

  // Luminous cyan-silver star crystal seated directly between bottom cup and top cap
  for (let y = botY + 1; y <= capTopY - 3; y += 1) {
    const t = (y - (botY + 1)) / Math.max(1, (capTopY - 3) - (botY + 1));
    const cr = t > 0.25 && t < 0.75 ? 1.45 : 0.9;
    const ir = Math.ceil(cr);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= cr + 0.1) {
          g.set(lx + dx, y, lz + dz, crystalFn(lx + dx, y, lz + dz, t), 'emissive_rune');
        }
      }
    }
  }
  // Diagonal glass crystal shimmer tips kissing corners
  g.set(lx - 1, capTopY - 6, lz - 1, 0x9cecff, 'glass');
  g.set(lx + 1, capTopY - 6, lz - 1, 0x9cecff, 'glass');
  g.set(lx - 1, capTopY - 6, lz + 1, 0x9cecff, 'glass');
  g.set(lx + 1, capTopY - 6, lz + 1, 0x9cecff, 'glass');
}

function buildGrid() {
  const dimX = 140;
  const dimY = 144;
  const dimZ = 140;
  const cx = 70;
  const cz = 70;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Elven Silverwoods material painters
  const paleStoneXZ = paint('ashlar', 0xd6d3c8, { plane: 'xz', blockW: 9, blockD: 9, mortar: true, variance: 0.03 });
  const paleStoneXY = paint('ashlar', 0xcfcbb9, { plane: 'xy', courseH: 5, blockW: 10, mortar: true, variance: 0.03 });
  const coolMarble = paint('ashlar', 0xb6bec4, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.035 });
  const birchBark = (x, y, z) => {
    const base = lerpColorHex(0xd4d2ca, 0xbec2c4, 0.5 + 0.5 * Math.sin(y * 0.14 + x * 0.08));
    // Authentic horizontal silver-birch lenticel markings
    if (y % 7 === 0 && hash3(x >> 1, y, z >> 1, 59) > 0.78) {
      return 0x5c5b59;
    }
    return base;
  };
  const silverMetal = paint('metal', 0xc0cbd6, { variance: 0.035 });
  const moonBrass = paint('metal', 0xd2b372, { variance: 0.04 });
  const glassTint = (x, y, z) => ((x + y + z) & 1) === 0 ? 0xa9e9f8 : 0x7bcde6;
  const starGlow = (x, y, z, t = 0.5) => {
    const pulse = Math.sin(y * 0.35 + x * 0.25 + z * 0.25) * 0.5 + 0.5 + t * 0.25;
    return pulse > 0.75 ? 0xd9fbff : pulse > 0.38 ? 0x7beeff : 0x3ecae8;
  };
  const leafPalette = (x, y, z) => {
    const w = Math.sin(x * 0.17 + y * 0.11) + Math.cos(z * 0.19 - y * 0.13);
    if (w > 0.85) return 0x89ba98;   // sunlit silver-sage leaf
    if (w > 0.05) return 0x528d68;   // emerald pine leaf
    if (w > -0.75) return 0x38694e;  // deep forest evergreen
    return 0x6ea69c;                 // subtle moonlight mint leaf
  };
  const pineSoil = paint('plaster', 0x463d30, { plane: 'xz', variance: 0.045 });

  // ---------------------------------------------------------------------------
  // 1. Fluted Pale-Limestone Circular Terrace Steps (r=64 => 128 vox = 6.40m!)
  // ---------------------------------------------------------------------------
  const stepTiers = [
    { r: 64, y0: 0, y1: 5 },
    { r: 58, y0: 6, y1: 11 },
    { r: 52, y0: 12, y1: 16 },
  ];
  for (const tier of stepTiers) {
    const ir = Math.ceil(tier.r + 1);
    for (let z = cz - ir; z <= cz + ir; z += 1) {
      for (let x = cx - ir; x <= cx + ir; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // Subtle radial fluted scalloping along step risers
        const flute = Math.cos(ang * 24) * 0.85;
        if (dist > tier.r + flute) continue;

        for (let y = tier.y0; y <= tier.y1; y += 1) {
          const isTop = y === tier.y1;
          const isRim = dist > tier.r - 1.8 + flute;
          if (tier.y1 === 16 && isTop) {
            // Inlaid 8-point silver-brass astronomical compass rose medallion on deck
            const rayAng = Math.abs(Math.sin(ang * 4));
            const onCardinal = rayAng < 0.045 && dist > 10 && dist < 49;
            const onRing = Math.abs(dist - 46) < 1.2 || Math.abs(dist - 29) < 1.1 || Math.abs(dist - 15) < 1.1;
            const inCenterDisc = dist < 14;
            if (onCardinal || onRing) {
              g.set(x, y, z, moonBrass(x, y, z), 'brass');
            } else if (inCenterDisc) {
              g.set(x, y, z, coolMarble(x, y, z), 'stone');
            } else {
              g.set(x, y, z, paleStoneXZ(x, y, z), 'ashlar');
            }
          } else if (isTop && isRim) {
            g.set(x, y, z, shadeColorHex(paleStoneXZ(x, y, z), 1.07), 'ashlar');
          } else if (isRim && (y === tier.y0 + 1)) {
            g.set(x, y, z, shadeColorHex(paleStoneXY(x, y, z), 0.86), 'stone');
          } else {
            g.set(x, y, z, paleStoneXY(x, y, z), isTop ? 'ashlar' : 'stone');
          }
        }
      }
    }
  }
  // Subtle mossy forest-duff accents tucked right against the bottom step flutes
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 + 0.19;
    const rx = Math.round(cx + Math.cos(a) * 63);
    const rz = Math.round(cz + Math.sin(a) * 63);
    if (hash3(rx, 0, rz, 71) > 0.35) {
      g.ellipsoid(rx, 0, rz, 2.5, 0.8, 2.5, pineSoil, 'soil');
      g.ellipsoid(rx, 1, rz, 1.8, 0.9, 1.8, leafPalette, 'foliage');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. 6 Graceful Tapered Silver-Birch Columns (hex angles 30,90,150,210,270,330)
  //    Wait: 0,60,120,180,240,300 leaves clear front (+Z) & back (-Z) views!
  // ---------------------------------------------------------------------------
  const colRadius = 45;
  const colTopY = 70;
  const colAngles = [0, 1, 2, 3, 4, 5].map((k) => (k / 6) * Math.PI * 2);
  const colCenters = colAngles.map((a) => ({
    a,
    x: Math.round(cx + Math.cos(a) * colRadius),
    z: Math.round(cz + Math.sin(a) * colRadius),
  }));

  for (const col of colCenters) {
    // Flared carved lotus stone plinth base (y=17..23)
    for (let y = 17; y <= 23; y += 1) {
      const t = (y - 17) / 6;
      const r = 5.4 - t * 1.4;
      const ir = Math.ceil(r);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (Math.hypot(dx, dz) <= r + 0.1) {
            const isBrass = y === 23 || y === 17;
            g.set(col.x + dx, y, col.z + dz, isBrass ? moonBrass(col.x + dx, y, col.z + dz) : paleStoneXY(col.x + dx, y, col.z + dz), isBrass ? 'brass' : 'ashlar');
          }
        }
      }
    }
    // Tapered fluted silver-birch shaft (y=24..63) + helical spiraling brass vine collar
    for (let y = 24; y <= 63; y += 1) {
      const t = (y - 24) / 39;
      const r = 3.9 - Math.sin(t * Math.PI * 0.72) * 0.85;
      const ir = Math.ceil(r + 0.6);
      const vineAng = t * Math.PI * 4.5 + col.a;
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const d = Math.hypot(dx, dz);
          const ang = Math.atan2(dz, dx);
          const flute = Math.cos(ang * 8) * 0.25;
          if (d <= r + flute) {
            g.set(col.x + dx, y, col.z + dz, birchBark(col.x + dx, y, col.z + dz), 'timber');
          }
          // Spiraled raised brass filigree vine wrapping the column
          const angDiff = Math.abs(Math.atan2(Math.sin(ang - vineAng), Math.cos(ang - vineAng)));
          if (d >= r - 0.1 && d <= r + 0.7 && angDiff < 0.32) {
            g.set(col.x + dx, y, col.z + dz, moonBrass(col.x + dx, y, col.z + dz), 'brass');
          }
        }
      }
    }
    // Flared leaf-capital (y=64..70) cradling the ring entablature
    for (let y = 64; y <= 70; y += 1) {
      const t = (y - 64) / 6;
      const r = 3.4 + t * 2.2;
      const ir = Math.ceil(r);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (Math.hypot(dx, dz) <= r + 0.1) {
            const isLeaf = y >= 66 && y <= 68 && Math.hypot(dx, dz) > r - 0.9 && ((dx + dz) & 1) === 0;
            if (isLeaf) {
              g.set(col.x + dx, y, col.z + dz, leafPalette(col.x + dx, y, col.z + dz), 'foliage');
            } else {
              g.set(col.x + dx, y, col.z + dz, y === 69 ? moonBrass(col.x + dx, y, col.z + dz) : paleStoneXY(col.x + dx, y, col.z + dz), y === 69 ? 'brass' : 'ashlar');
            }
          }
        }
      }
    }
  }

  // Low curved stone balustrades on the 4 diagonal bays (leaving front +Z & back -Z open!)
  for (let bi = 0; bi < 6; bi += 1) {
    // Skip bay 1 (60..120 deg = +Z front entrance) and bay 4 (240..300 deg = -Z rear entrance)
    if (bi === 1 || bi === 4) continue;
    const a0 = colAngles[bi];
    const a1 = colAngles[(bi + 1) % 6];
    const steps = 40;
    let prevBx = null;
    let prevBz = null;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const a = a0 + (a1 - a0) * t;
      const bx = Math.round(cx + Math.cos(a) * colRadius);
      const bz = Math.round(cz + Math.sin(a) * colRadius);
      // Base stone curb
      g.box(bx - 1, 17, bz - 1, bx + 1, 19, bz + 1, paleStoneXY, 'ashlar');
      // Brass curved handrail cap welded continuously to adjacent columns!
      if (prevBx !== null) {
        drawLine6(g, prevBx, 26, prevBz, bx, 26, bz, moonBrass, 'brass', 0.9);
      }
      g.box(bx - 1, 26, bz - 1, bx + 1, 27, bz + 1, moonBrass, 'brass');
      // Slender open balusters every 4 steps
      if (s % 4 === 0) {
        drawLine6(g, bx, 19, bz, bx, 26, bz, paleStoneXY, 'ashlar', 0);
      }
      prevBx = bx;
      prevBz = bz;
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Arched Hexagonal Entablature & Open Hanging Star-Crystal Lanterns
  // ---------------------------------------------------------------------------
  for (let bi = 0; bi < 6; bi += 1) {
    const cA = colCenters[bi];
    const cB = colCenters[(bi + 1) % 6];
    const archPts = [];
    const segs = 16;
    for (let s = 0; s <= segs; s += 1) {
      const t = s / segs;
      const a = colAngles[bi] + (Math.PI / 3) * t;
      // Gently curving elven ring beam + soaring pointed ogee arch keystone!
      const px = cx + Math.cos(a) * colRadius;
      const pz = cz + Math.sin(a) * colRadius;
      const archLift = Math.sin(t * Math.PI) * 9.5 + (1 - Math.abs(t - 0.5) * 2) * 3.0;
      const py = 69 + archLift;
      archPts.push([px, py, pz]);
    }
    drawArc6(g, archPts, 1.85, 1.85, silverMetal, 'iron');
    // Outer brass filigree crown molding & inner stone arch ring
    const crownPts = archPts.map(([x, y, z]) => [x, y + 2, z]);
    drawArc6(g, crownPts, 1.0, 1.0, moonBrass, 'brass');
    // Lower tie-arch rail bridging straight between capitals for crisp classical frame
    drawLine6(g, cA.x, 69, cA.z, cB.x, 69, cB.z, paleStoneXY, 'ashlar', 1.15);

    // Hang a glowing star-crystal lantern inside each arch apex!
    const mid = archPts[Math.floor(segs / 2)];
    const lx = Math.round(cx + (mid[0] - cx) * 0.90);
    const lz = Math.round(cz + (mid[2] - cz) * 0.90);
    const yApex = Math.round(mid[1]);
    // 6-connected bracket tying lantern top straight to the arch ring beam
    drawLine6(g, Math.round(mid[0]), yApex, Math.round(mid[2]), lx, yApex, lz, moonBrass, 'brass', 0);
    drawHangingStarLantern(g, lx, yApex, lz, silverMetal, moonBrass, starGlow);
  }

  // ---------------------------------------------------------------------------
  // 4. Arched Ribbed Open Leaf-Lattice Dome (y = 70..118) + Crown Spire (y=131)
  // ---------------------------------------------------------------------------
  const oculusR = 8;
  const oculusY = 115;

  // 2 horizontal purlin tie-rings computed from the EXACT dome curve (100% welded to ribs!)
  const domeRAtY = (y) => {
    const sinT = Math.min(1, Math.max(0, (y - 70) / (oculusY - 70)));
    const t = Math.asin(sinT) / (Math.PI * 0.5);
    return oculusR + (colRadius - oculusR) * Math.pow(Math.cos(t * Math.PI * 0.5), 0.78);
  };
  const purlinSpecs = [
    { y: 86, r: domeRAtY(86), mat: 'iron', fn: silverMetal, thick: 1.0 },
    { y: 102, r: domeRAtY(102), mat: 'brass', fn: moonBrass, thick: 0.95 },
    { y: oculusY, r: oculusR, mat: 'brass', fn: moonBrass, thick: 1.35 },
  ];
  for (const ring of purlinSpecs) {
    const steps = 64;
    for (let s = 0; s < steps; s += 1) {
      const a0 = (s / steps) * Math.PI * 2;
      const a1 = ((s + 1) / steps) * Math.PI * 2;
      drawLine6(
        g,
        cx + Math.cos(a0) * ring.r,
        ring.y,
        cz + Math.sin(a0) * ring.r,
        cx + Math.cos(a1) * ring.r,
        ring.y,
        cz + Math.sin(a1) * ring.r,
        ring.fn,
        ring.mat,
        ring.thick
      );
    }
  }

  // 6 Primary swept dome ribs (capital -> oculus ring)
  const domeHeight = oculusY - 70;
  for (let bi = 0; bi < 6; bi += 1) {
    const aBase = colAngles[bi];
    const pts = [];
    const segs = 22;
    for (let s = 0; s <= segs; s += 1) {
      const t = s / segs;
      // Graceful pointed elven bell-curve dome profile
      const r = oculusR + (colRadius - oculusR) * Math.pow(Math.cos(t * Math.PI * 0.5), 0.78);
      const y = 70 + domeHeight * Math.sin(t * Math.PI * 0.5);
      pts.push([cx + Math.cos(aBase) * r, y, cz + Math.sin(aBase) * r]);
    }
    drawArc6(g, pts, 2.0, 1.35, silverMetal, 'iron');
    // Brass dorsal cresting along outer edge of each rib
    const crestPts = pts.map(([x, y, z]) => {
      const dx = x - cx;
      const dz = z - cz;
      const d = Math.max(1, Math.hypot(dx, dz));
      return [x + (dx / d) * 1.4, y + 1.1, z + (dz / d) * 1.4];
    });
    drawArc6(g, crestPts, 0.7, 0.5, moonBrass, 'brass');
  }

  // 6 Secondary interlaced lattice ribs (from arch peaks -> oculus ring) + airy leaf drapes!
  for (let bi = 0; bi < 6; bi += 1) {
    const aMid = colAngles[bi] + Math.PI / 6;
    const pts = [];
    const segs = 18;
    for (let s = 0; s <= segs; s += 1) {
      const t = s / segs;
      const r = oculusR + (colRadius - 2 - oculusR) * Math.pow(Math.cos(t * Math.PI * 0.5), 0.85);
      const y = 79 + (oculusY - 79) * Math.sin(t * Math.PI * 0.5);
      pts.push([cx + Math.cos(aMid) * r, y, cz + Math.sin(aMid) * r]);
    }
    drawArc6(g, pts, 1.15, 0.85, birchBark, 'timber');

    // Cross-weaving diagonal leaf-lattice ribbons tying ribs together (airy open sky gaps!)
    for (let k = 0; k < 2; k += 1) {
      const t0 = 0.22 + k * 0.34;
      const t1 = t0 + 0.28;
      const r0 = oculusR + (colRadius - oculusR) * Math.pow(Math.cos(t0 * Math.PI * 0.5), 0.82);
      const r1 = oculusR + (colRadius - oculusR) * Math.pow(Math.cos(t1 * Math.PI * 0.5), 0.82);
      const y0 = 70 + domeHeight * Math.sin(t0 * Math.PI * 0.5);
      const y1 = 70 + domeHeight * Math.sin(t1 * Math.PI * 0.5);
      const aLeft = aMid - Math.PI / 6;
      const aRight = aMid + Math.PI / 6;
      drawLine6(
        g,
        cx + Math.cos(aLeft) * r0, y0, cz + Math.sin(aLeft) * r0,
        cx + Math.cos(aRight) * r1, y1, cz + Math.sin(aRight) * r1,
        moonBrass, 'brass', 0.45
      );
      drawLine6(
        g,
        cx + Math.cos(aRight) * r0, y0, cz + Math.sin(aRight) * r0,
        cx + Math.cos(aLeft) * r1, y1, cz + Math.sin(aLeft) * r1,
        moonBrass, 'brass', 0.45
      );
    }

    // Lush airy silver-sage foliage clusters woven directly onto ribs & purlins (6-connected!)
    const domePt = (ang, t) => {
      const r = oculusR + (colRadius - oculusR) * Math.pow(Math.cos(t * Math.PI * 0.5), 0.78);
      const y = 70 + domeHeight * Math.sin(t * Math.PI * 0.5);
      return [Math.round(cx + Math.cos(ang) * r), Math.round(y), Math.round(cz + Math.sin(ang) * r)];
    };
    const foliageSpots = [
      { a: colAngles[bi] + 0.13, t: 0.10, rx: 3.6, ry: 2.1, rz: 3.6 },
      { a: colAngles[bi] - 0.13, t: 0.10, rx: 3.5, ry: 2.0, rz: 3.5 },
      { a: aMid, t: 0.24, rx: 4.5, ry: 2.0, rz: 4.5 },
      { a: aMid + 0.14, t: 0.40, rx: 3.5, ry: 1.8, rz: 3.5 },
      { a: colAngles[bi], t: 0.55, rx: 3.4, ry: 1.8, rz: 3.4 },
      { a: aMid, t: 0.72, rx: 3.2, ry: 1.6, rz: 3.2 },
    ];
    for (const sp of foliageSpots) {
      const [fx, fy, fz] = domePt(sp.a, sp.t);
      const [ax, ay, az] = domePt(colAngles[bi], sp.t);
      // 6-connected leafy vine stem anchoring every cluster straight onto primary dome rib!
      drawLine6(g, ax, ay, az, fx, fy, fz, birchBark, 'timber', 0);
      g.ellipsoid(fx, fy, fz, sp.rx, sp.ry, sp.rz, leafPalette, 'foliage');
      // Subtle translucent cyan-silver dew crystal embedded securely on cluster underside
      if (Math.abs(sp.t - 0.24) < 0.02) {
        g.set(fx, fy - 1, fz, 0x9cecff, 'glass');
        g.set(fx, fy - 2, fz, 0x7fdcf5, 'glass');
      }
    }
  }

  // Crown Oculus Lantern Ring & Needle Star-Spire Finial (y = 115..131 => 132 vox = 6.60m!)
  for (let bi = 0; bi < 6; bi += 1) {
    const a = colAngles[bi];
    drawLine6(
      g,
      cx + Math.cos(a) * oculusR, oculusY, cz + Math.sin(a) * oculusR,
      cx, 123, cz,
      silverMetal, 'iron', 0.85
    );
  }
  // Seated glowing star crystal orb cradled at the spire waist (y = 121..125)
  g.ellipsoid(cx, 123, cz, 2.3, 2.7, 2.3, (x, y, z) => starGlow(x, y, z, 0.7), 'emissive_rune');
  // Brass spire base collar + sharp vertical needle up to y = 131
  g.ellipsoid(cx, 125.5, cz, 1.8, 0.8, 1.8, moonBrass, 'brass');
  drawLine6(g, cx, 125, cz, cx, 131, cz, moonBrass, 'brass', 0);

  // ---------------------------------------------------------------------------
  // 5. Central Glowing Cyan-Silver Armillary Astrolabe Plinth (y = 17..64)
  // ---------------------------------------------------------------------------
  // Stepped hexagonal pale-limestone pedestal with inlaid brass star trim
  for (let y = 17; y <= 36; y += 1) {
    const rad = y < 21 ? 13.5 : y < 24 ? 11.2 : y < 33 ? 9.2 : 12.2;
    const ir = Math.ceil(rad);
    const isTrim = y === 21 || y === 33 || y === 36;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const hexDist = Math.max(ax * 0.866 + az * 0.5, az);
        if (hexDist <= rad) {
          g.set(
            cx + dx,
            y,
            cz + dz,
            isTrim ? moonBrass(cx + dx, y, cz + dz) : paleStoneXY(cx + dx, y, cz + dz),
            isTrim ? 'brass' : 'ashlar'
          );
        }
      }
    }
    // Glowing rune vertical slits etched on the 4 cardinal pedestal faces
    if (y >= 25 && y <= 31) {
      g.set(cx, y, cz + 9, starGlow(cx, y, cz + 9, 0.6), 'emissive_rune');
      g.set(cx, y, cz - 9, starGlow(cx, y, cz - 9, 0.6), 'emissive_rune');
      g.set(cx + 9, y, cz, starGlow(cx + 9, y, cz, 0.6), 'emissive_rune');
      g.set(cx - 9, y, cz, starGlow(cx - 9, y, cz, 0.6), 'emissive_rune');
    }
  }

  // Central bronze meridian cradle dish & stout vertical axis spindle (y=37..65)
  const astroY = 51;
  g.ellipsoid(cx, 38, cz, 7.5, 2.0, 7.5, moonBrass, 'brass');
  drawLine6(g, cx, 36, cz, cx, 64, cz, moonBrass, 'brass', 0.9);
  drawLine6(g, cx, 64, cz, cx, 66, cz, silverMetal, 'iron', 0);

  // 3 concentric tilted armillary rings — ALL welded solidly onto the cradle & central axis!
  const drawTiltedRing = (radius, tiltX, tiltZ, fn, matKey, thick) => {
    const segs = 72;
    for (let s = 0; s < segs; s += 1) {
      const a0 = (s / segs) * Math.PI * 2;
      const a1 = ((s + 1) / segs) * Math.PI * 2;
      const pt = (a) => {
        let x = Math.cos(a) * radius;
        let y = 0;
        let z = Math.sin(a) * radius;
        // Tilt around X
        const y1 = y * Math.cos(tiltX) - z * Math.sin(tiltX);
        const z1 = y * Math.sin(tiltX) + z * Math.cos(tiltX);
        // Tilt around Z
        const x2 = x * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
        const y2 = x * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);
        return [cx + x2, astroY + y2, cz + z1];
      };
      const p0 = pt(a0);
      const p1 = pt(a1);
      drawLine6(g, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], fn, matKey, thick);
    }
  };

  // Outer vertical meridian ring locked directly onto cradle y=38 and axis y=64
  drawTiltedRing(13.0, Math.PI * 0.5, 0, moonBrass, 'brass', 0.85);
  // Tilted ecliptic ring with silver finish (meets vertical meridian at poles!)
  drawTiltedRing(11.6, 0.48, 0.35, silverMetal, 'iron', 0.72);
  // Cross-equatorial ring braced firmly with radial pins to central axis
  drawTiltedRing(9.6, -0.58, -0.45, moonBrass, 'brass', 0.65);
  // Structural brass cross-bars guaranteeing 6-connected tie across every ring to central hub
  drawLine6(g, cx - 13, astroY, cz, cx + 13, astroY, cz, silverMetal, 'iron', 0.5);
  drawLine6(g, cx, astroY, cz - 13, cx, astroY, cz + 13, silverMetal, 'iron', 0.5);
  // Diagonal spoke pins welding the tilted inner equatorial ring directly to the central hub!
  for (const sgn of [-1, 1]) {
    const x = sgn * 9.6;
    const x2 = x * Math.cos(-0.45);
    const y2 = x * Math.sin(-0.45);
    drawLine6(g, cx, astroY, cz, cx + x2, astroY + y2, cz, moonBrass, 'brass', 0.45);
    drawLine6(g, cx, astroY, cz, cx + Math.sin(0.58) * Math.sin(-0.45) * 9.6 * sgn, astroY + Math.sin(0.58) * Math.cos(-0.45) * 9.6 * sgn, cz + Math.cos(0.58) * 9.6 * sgn, moonBrass, 'brass', 0.45);
  }

  // Radiant faceted cyan-silver star core inside the armillary sphere
  g.ellipsoid(cx, astroY, cz, 3.6, 4.0, 3.6, (x, y, z) => starGlow(x, y, z, 0.75), 'emissive_rune');
  // Delicate glass equatorial halo shards kissing the glowing core directly (0 floating!)
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    g.set(Math.round(cx + Math.cos(a) * 3.85), astroY, Math.round(cz + Math.sin(a) * 3.85), glassTint(i, astroY, i), 'glass');
  }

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
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.craftTier = 'v3_mastercraft';
  if (handle.object3D) {
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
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
  name: '银林星穹观星亭',
  nameEn: 'Silverwoods Star Pavilion',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  buildVisual,
  build,
});

export default entry;
