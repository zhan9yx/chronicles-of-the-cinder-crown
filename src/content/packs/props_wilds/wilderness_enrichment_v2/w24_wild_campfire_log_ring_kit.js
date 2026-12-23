/**
 * @file src/content/packs/props_wilds/wilderness_enrichment_v2/w24_wild_campfire_log_ring_kit.js
 * Wave-25C2 rebuild of mc_wild_campfire_log_ring_kit at VS = 0.020 m.
 * Self-contained micro-voxel kit: cylindrical split seating logs with bark & pale endgrain
 * rings on wooden wedge chocks, sculpted irregular river boulders, glowing ember bed with
 * stacked charred firewood, forged iron tripod with top ring & chain, and DRY empty hollow
 * cast-iron hanging cauldron (zero static water/soup).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_wild_campfire_log_ring_kit';
const VS = 0.020;

const MATERIAL_KEYS = Object.freeze([
  'soil',
  'stone',
  'timber',
  'endgrain',
  'iron',
  'forged_metal',
  'emissive_rune',
  'foliage',
  'brass',
]);

function hash3(x, y, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerpHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return ((r << 16) | (g << 8) | bl) >>> 0;
}

function buildGrid() {
  const dimX = 188;
  const dimY = 104;
  const dimZ = 188;
  const cx = 94;
  const cz = 94;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const soilPaint = paint('plaster', 0x5c4a38, { plane: 'xz', variance: 0.04 });
  const timberSeatPaint = paint('timber', 0x9c744c, { plane: 'xz', plankW: 4, plankLen: 24, mortar: false, variance: 0.03 });
  const barkPaint = paint('timber', 0x4f3825, { variance: 0.045 });
  const mossPaint = paint('tile', 0x466b32, { plane: 'xz', courseH: 3, blockW: 3, mortar: false });
  const ironPaint = paint('metal', 0x2c3138, { variance: 0.025 });
  const forgedPaint = paint('metal', 0x23272d, { variance: 0.03 });
  const endgrainPaint = paint('endgrain', 0xd8be94, { variance: 0.03 });

  // 1. Irregular organic campsite earth apron connecting boulders, logs & tripod legs
  const outerR = 84;
  for (let z = 0; z < dimZ; z += 1) {
    for (let x = 0; x < dimX; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const edgeNoise = 6.5 * Math.sin(ang * 5 + 0.4) + 4.2 * Math.cos(ang * 9 - 0.8) + 2.5 * Math.sin(ang * 14);
      if (r > outerR + edgeNoise) continue;

      if (r < 27) {
        // Ash & soot circle directly under fire pit
        const ashT = clamp(1 - r / 27, 0, 1);
        const col = lerpHex(0x3a342e, 0x58534c, Math.floor(ashT * 3) / 3);
        g.set(x, 0, z, col, 'soil');
        if (r < 22) {
          g.set(x, 1, z, r < 14 ? 0x2d2926 : 0x46413b, 'soil');
        }
      } else if (r < 34) {
        // Soot-darkened transition ring under river boulders
        g.set(x, 0, z, 0x3f362d, 'soil');
      } else if (r > outerR + edgeNoise - 9) {
        // Mossy forest edge tuft scatter
        const h = hash3(x >> 1, 0, z >> 1, 41);
        if (h > 0.48) {
          g.set(x, 0, z, h > 0.78 ? 0x4a7034 : 0x3a5a2b, 'foliage');
        } else {
          g.set(x, 0, z, soilPaint(x, 0, z), 'soil');
        }
      } else {
        // Quantized concentric dirt patches for lean greedy meshing
        const band = Math.floor(r / 10);
        const col = (band & 1) === 0 ? 0x614e3b : 0x554433;
        g.set(x, 0, z, col, 'soil');
      }
    }
  }

  // Scattered small moss tufts around the clearing rim
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI * 2 + 0.17;
    const rad = 72 + (i % 3) * 4;
    const mx = Math.round(cx + Math.cos(a) * rad);
    const mz = Math.round(cz + Math.sin(a) * rad);
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (dx * dx + dz * dz <= (dy === 0 ? 5 : 2)) {
            g.set(mx + dx, 1 + dy, mz + dz, mossPaint(mx + dx, 1 + dy, mz + dz), 'foliage');
          }
        }
      }
    }
  }

  // 2. Individually sculpted irregular river boulders forming the fire ring
  const boulderCount = 13;
  const boulderTones = [0x6e7175, 0x7a7d80, 0x5e6267, 0x827c72, 0x666a69, 0x736f67];
  for (let i = 0; i < boulderCount; i += 1) {
    const ang = (i / boulderCount) * Math.PI * 2 + (hash3(i, 3, 7, 11) - 0.5) * 0.14;
    const ringR = 26.5 + (hash3(i, 5, 2, 19) - 0.5) * 3.0;
    const bx = cx + Math.cos(ang) * ringR;
    const bz = cz + Math.sin(ang) * ringR;
    const rx = 5.4 + hash3(i, 1, 9, 23) * 2.4;
    const ry = 3.8 + hash3(i, 4, 6, 29) * 2.6;
    const rz = 5.0 + hash3(i, 8, 2, 31) * 2.2;
    const baseCol = boulderTones[i % boulderTones.length];
    const sootCol = 0x2f2a27;
    const mossCol = 0x4b6b38;
    const phaseA = hash3(i, 11, 13, 37) * Math.PI * 2;
    const phaseB = hash3(i, 17, 19, 43) * Math.PI * 2;
    const by = ry * 0.62;

    const x0 = Math.max(0, Math.floor(bx - rx - 2));
    const x1 = Math.min(dimX - 1, Math.ceil(bx + rx + 2));
    const y0 = 0;
    const y1 = Math.min(dimY - 1, Math.ceil(by + ry + 2));
    const z0 = Math.max(0, Math.floor(bz - rz - 2));
    const z1 = Math.min(dimZ - 1, Math.ceil(bz + rz + 2));

    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const lx = x - bx;
          const ly = y - by;
          const lz = z - bz;
          // Rotate horizontally toward center
          const ca = Math.cos(-ang);
          const sa = Math.sin(-ang);
          const tx = lx * ca - lz * sa;
          const tz = lx * sa + lz * ca;
          const sAng = Math.atan2(tz, tx);
          const bump = 1.0 + 0.14 * Math.sin(sAng * 3 + phaseA) + 0.09 * Math.cos(ly * 0.8 + phaseB);
          const d = (tx / (rx * bump)) ** 2 + (ly / ry) ** 2 + (tz / (rz * bump)) ** 2;
          if (d <= 1.0) {
            // Soot faces inward toward fire center; subtle moss on upper outer crest
            const toCenterX = cx - x;
            const toCenterZ = cz - z;
            const toCenterLen = Math.hypot(toCenterX, toCenterZ) || 1;
            const distFromFire = toCenterLen;
            let col = baseCol;
            if (distFromFire < ringR - 1.5 && y < 7) {
              col = sootCol;
            } else if (distFromFire > ringR + 2.0 && y >= Math.floor(by + ry * 0.45) && (i % 3 === 0)) {
              col = mossCol;
              g.set(x, y, z, col, 'foliage');
              continue;
            } else if (y <= 1) {
              col = lerpHex(baseCol, 0x3f3b35, 0.45);
            }
            g.set(x, y, z, col, 'stone');
          }
        }
      }
    }
  }

  // 3. Ash / charcoal & glowing emissive_rune ember bed
  for (let z = cz - 23; z <= cz + 23; z += 1) {
    for (let x = cx - 23; x <= cx + 23; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > 22.5) continue;
      const moundH = Math.max(1, Math.round(5.4 * (1 - (r / 23.5) ** 1.7)));
      for (let y = 1; y <= moundH; y += 1) {
        if (y === moundH && r < 16) {
          const n = hash3(x >> 1, y, z >> 1, 77);
          const core = r < 9.5;
          if (core && n > 0.28) {
            const emberCol = n > 0.72 ? 0xffc84a : n > 0.50 ? 0xff6a1a : 0xd93814;
            g.set(x, y, z, emberCol, 'emissive_rune');
          } else if (!core && n > 0.58) {
            g.set(x, y, z, n > 0.8 ? 0xff7b22 : 0xb82e10, 'emissive_rune');
          } else {
            g.set(x, y, z, n > 0.35 ? 0x1d1b1a : 0x524e4a, 'soil');
          }
        } else {
          g.set(x, y, z, y < 3 ? 0x45403b : 0x242120, 'soil');
        }
      }
    }
  }

  // Stacked charred firewood logs meeting over the ember bed
  const fireLogs = [
    { a: 0.25, r0: 21, y0: 4, y1: 14, r1: 5, rad: 2.3 },
    { a: 1.50, r0: 20, y0: 3, y1: 15, r1: 4, rad: 2.2 },
    { a: 2.65, r0: 21, y0: 4, y1: 13, r1: 6, rad: 2.1 },
    { a: 3.92, r0: 20, y0: 3, y1: 16, r1: 4, rad: 2.3 },
    { a: 5.18, r0: 21, y0: 4, y1: 12, r1: 5, rad: 2.0 },
  ];
  for (const fl of fireLogs) {
    const p0 = {
      x: cx + Math.cos(fl.a) * fl.r0,
      y: fl.y0,
      z: cz + Math.sin(fl.a) * fl.r0,
    };
    const p1 = {
      x: cx + Math.cos(fl.a + 0.15) * fl.r1,
      y: fl.y1,
      z: cz + Math.sin(fl.a + 0.15) * fl.r1,
    };
    const steps = 28;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = p0.x + (p1.x - p0.x) * t;
      const py = p0.y + (p1.y - p0.y) * t;
      const pz = p0.z + (p1.z - p0.z) * t;
      const isCharred = t > 0.42;
      const isGlowingEdge = t > 0.62 && t < 0.88;
      g.ellipsoid(
        px, py, pz,
        fl.rad, fl.rad * 0.9, fl.rad,
        (x, y) => {
          if (isGlowingEdge && y < py - 0.6 && hash3(x, y, s, 91) > 0.45) return 0xff5a18;
          return isCharred ? 0x1b1918 : 0x513825;
        },
        isGlowingEdge && t > 0.72 ? 'emissive_rune' : 'timber'
      );
    }
    // Bright ember core on inner burned tips
    g.ellipsoid(p1.x, p1.y - 1.2, p1.z, 1.4, 1.2, 1.4, 0xff8c28, 'emissive_rune');
  }

  // 4. Three cylindrical split seating logs with bark, pale endgrain rings & wooden wedge chocks
  const seatConfigs = [
    { angle: Math.PI * 0.22, dist: 64, halfLen: 26, radius: 9.5, splitFrac: 0.56 },
    { angle: Math.PI * 0.96, dist: 66, halfLen: 27, radius: 9.8, splitFrac: 0.58 },
    { angle: -Math.PI * 0.42, dist: 63, halfLen: 24, radius: 9.2, splitFrac: 0.54 },
  ];

  for (let si = 0; si < seatConfigs.length; si += 1) {
    const sc = seatConfigs[si];
    const logCx = cx + Math.cos(sc.angle) * sc.dist;
    const logCz = cz + Math.sin(sc.angle) * sc.dist;
    // Tangent axis along the length of the log
    const tx = -Math.sin(sc.angle);
    const tz = Math.cos(sc.angle);
    // Radial axis pointing outward from campfire
    const rxDir = Math.cos(sc.angle);
    const rzDir = Math.sin(sc.angle);

    const logCy = sc.radius + 1.5; // Raised slightly so wooden wedge chocks clearly cradle it!
    const topCutY = Math.round(logCy + sc.radius * sc.splitFrac);

    // Paint cylindrical split log
    for (let u = -sc.halfLen; u <= sc.halfLen; u += 0.5) {
      const bow = Math.sin((u / sc.halfLen) * Math.PI * 0.5) * 0.8 * (si === 1 ? -1 : 1);
      const isEnd = Math.abs(u) >= sc.halfLen - 1.1;
      for (let v = -sc.radius - 1; v <= sc.radius + 1; v += 0.5) {
        for (let wy = 1; wy <= topCutY; wy += 0.5) {
          const dy = wy - logCy;
          const dist = Math.hypot(v, dy);
          const barkRidge = isEnd ? 0 : 0.45 * Math.sin(Math.atan2(dy, v) * 14 + u * 0.15 + si);
          if (dist > sc.radius + barkRidge) continue;

          const px = Math.round(logCx + tx * u + rxDir * (v + bow));
          const py = Math.round(wy);
          const pz = Math.round(logCz + tz * u + rzDir * (v + bow));
          if (!g.inBounds(px, py, pz)) continue;

          if (isEnd) {
            // Pale concentric annual endgrain rings with darker bark rim
            if (dist >= sc.radius - 1.1) {
              g.set(px, py, pz, 0x453020, 'timber');
            } else {
              const ringWave = Math.sin(dist * 2.15);
              let col = ringWave > 0.35 ? 0xe6d2ad : ringWave < -0.35 ? 0xb59164 : 0xd4b686;
              if (dist < 2.2) col = 0x9b7247; // Heartwood pith
              g.set(px, py, pz, col, 'endgrain');
            }
          } else if (py >= topCutY - 0) {
            // Flat split top seating plank showing warm dressed pale woodgrain
            const edgeBand = dist > sc.radius - 1.3;
            const col = edgeBand ? 0x5c422a : timberSeatPaint(px, py, pz);
            g.set(px, py, pz, col, edgeBand ? 'timber' : 'endgrain');
          } else {
            // Rough cylindrical bark exterior
            const isOuter = dist >= sc.radius - 1.4;
            const mossBack = isOuter && v > 2 && py > logCy && hash3(px >> 1, py, pz >> 1, 55 + si) > 0.72;
            if (mossBack) {
              g.set(px, py, pz, 0x4c6f33, 'foliage');
            } else {
              const furrow = Math.floor(Math.atan2(dy, v) * 4.5 + Math.floor(u / 4) * 0.15);
              g.set(px, py, pz, (furrow & 1) === 0 ? 0x543c28 : 0x3b2819, 'timber');
            }
          }
        }
      }
    }

    // Wooden wedge chocks cradling BOTH ends of the seating log solidly to y = 0
    for (const endSign of [-1, 1]) {
      const cu = endSign * (sc.halfLen - 9);
      for (const sideSign of [-1, 1]) {
        for (let du = -2.5; du <= 2.5; du += 0.5) {
          for (let dv = 2; dv <= sc.radius + 3.0; dv += 0.5) {
            const frac = clamp((dv - 2) / (sc.radius + 1.0), 0, 1);
            const wedgeH = Math.round(1 + frac * 6.5);
            for (let wy = 0; wy <= wedgeH; wy += 1) {
              const px = Math.round(logCx + tx * (cu + du) + rxDir * (sideSign * dv));
              const pz = Math.round(logCz + tz * (cu + du) + rzDir * (sideSign * dv));
              const isCutFace = Math.abs(du) > 2.0;
              g.set(px, wy, pz, isCutFace ? endgrainPaint(px, wy, pz) : 0x6b4b30, isCutFace ? 'endgrain' : 'timber');
            }
          }
        }
      }
    }
  }

  // 5. Forged iron tripod with top ring, apex hooks, hanging chain & DRY empty hollow cauldron
  const apexY = 82;
  const footR = 39.5;
  const tripodBaseAng = 0.72; // Positioned so front view shows pot clearly framed between legs!

  for (let li = 0; li < 3; li += 1) {
    const a = tripodBaseAng + (li / 3) * Math.PI * 2;
    const fx = cx + Math.cos(a) * footR;
    const fz = cz + Math.sin(a) * footR;
    const tx = cx + Math.cos(a) * 3.4;
    const tz = cz + Math.sin(a) * 3.4;

    // Flared spade foot anchored into ground pad (y = 0..3)
    for (let dy = 0; dy <= 3; dy += 1) {
      const rFoot = dy === 0 ? 3.2 : 2.1;
      g.ellipsoid(fx, dy, fz, rFoot, 0.9, rFoot, forgedPaint, 'forged_metal');
    }

    // Tapered iron leg pole from foot to apex collar
    g.sculptCapsule(
      { x: fx, y: 2, z: fz },
      { x: tx, y: apexY + 4, z: tz },
      1.65,
      1.25,
      { matKey: 'forged_metal', color: 0x262b31 }
    );

    // Subtle decorative forged curl at the very tip above the apex ring
    const curlX = cx + Math.cos(a) * 5.2;
    const curlZ = cz + Math.sin(a) * 5.2;
    g.sculptCapsule(
      { x: tx, y: apexY + 4, z: tz },
      { x: curlX, y: apexY + 7, z: curlZ },
      1.1,
      0.85,
      { matKey: 'iron', color: 0x353b44 }
    );
  }

  // Welded forged iron top ring uniting all 3 legs at apexY (solid 6-neighbor collar)
  for (let step = 0; step < 48; step += 1) {
    const ang = (step / 48) * Math.PI * 2;
    const rx = cx + Math.cos(ang) * 4.5;
    const rz = cz + Math.sin(ang) * 4.5;
    g.ellipsoid(rx, apexY, rz, 1.8, 1.8, 1.8, 0x2c3138, 'iron');
  }
  // Solid crossbar & hanging clevis block bridging all 3 legs and the center hook
  g.box(cx - 5, apexY - 1, cz - 1, cx + 5, apexY + 1, cz + 1, 0x343a42, 'iron');
  g.box(cx - 1, apexY - 1, cz - 5, cx + 1, apexY + 1, cz + 5, 0x343a42, 'iron');
  g.box(cx - 2, apexY - 3, cz - 2, cx + 2, apexY, cz + 2, 0xb68f40, 'brass');

  // Vertical hanging iron chain (strictly 6-neighbor face-connected interlocking links)
  const chainTop = apexY - 3;
  const chainBot = 53;
  let linkIdx = 0;
  for (let y = chainTop; y >= chainBot; y -= 5) {
    const perpX = (linkIdx & 1) === 0 ? 1 : 0;
    const perpZ = (linkIdx & 1) === 0 ? 0 : 1;
    const linkBot = Math.max(chainBot, y - 5);
    // Solid top & bottom link caps ensuring 6-neighbor vertical continuity
    g.box(cx - perpX, y - 1, cz - perpZ, cx + perpX, y, cz + perpZ, 0x454c56, 'iron');
    g.box(cx - perpX, linkBot, cz - perpZ, cx + perpX, linkBot + 1, cz + perpZ, 0x454c56, 'iron');
    // Left and right sides of the oval link
    for (let ly = linkBot; ly <= y; ly += 1) {
      g.set(cx + perpX * 2, ly, cz + perpZ * 2, 0x343a42, 'iron');
      g.set(cx - perpX * 2, ly, cz - perpZ * 2, 0x343a42, 'iron');
    }
    linkIdx += 1;
  }
  // Solid iron hook collar uniting bottom of chain with top of bail handle
  const potRimY = 44;
  const potOuterR = 14.5;
  g.box(cx - 1, chainBot - 1, cz - 1, cx + 1, chainBot + 2, cz + 1, 0xb68f40, 'brass');

  // Curved iron bail handle from chain hook down to cauldron side lugs (supercovered for 6-neighbor continuity)
  let prevBx = Math.round(cx + (potOuterR + 1.4));
  let prevBy = potRimY + 1;
  for (let step = 0; step <= 48; step += 1) {
    const t = step / 48;
    const a = t * Math.PI;
    const bx = Math.round(cx + Math.cos(a) * (potOuterR + 1.4));
    const by = Math.round(potRimY + 1 + Math.sin(a) * 10.5);
    g.ellipsoid(bx, by, cz, 1.25, 1.25, 1.25, 0x333942, 'iron');
    // Bridge horizontal/vertical steps directly so zero diagonal-only breaks exist
    if (bx !== prevBx) g.set(bx, prevBy, cz, 0x333942, 'iron');
    if (by !== prevBy) g.set(prevBx, by, cz, 0x333942, 'iron');
    prevBx = bx;
    prevBy = by;
  }
  // Ensure apex of bail handle solidly meets chain hook
  g.box(cx - 2, potRimY + 10, cz - 1, cx + 2, chainBot + 1, cz + 1, 0x333942, 'iron');

  // Side riveted lug ears holding bail handle solidly against cauldron rim
  for (const side of [-1, 1]) {
    const lx0 = side < 0 ? Math.floor(cx - potOuterR - 3) : Math.floor(cx + potOuterR - 2);
    const lx1 = side < 0 ? Math.ceil(cx - potOuterR + 2) : Math.ceil(cx + potOuterR + 3);
    g.box(lx0, potRimY - 2, cz - 2, lx1, potRimY + 3, cz + 2, 0x2f353d, 'forged_metal');
    g.set(side < 0 ? lx0 : lx1, potRimY, cz, 0xb89242, 'brass');
  }

  // DRY EMPTY HOLLOW CAST-IRON HANGING CAULDRON
  // Profile: rounded belly -> slight neck constriction -> flared rolled rim
  // Strictly hollow inside from y = 27 up to potRimY + 1, zero static water/soup!
  const potBotY = 23;
  for (let y = potBotY; y <= potRimY; y += 1) {
    const t = (y - potBotY) / (potRimY - potBotY);
    let rOut;
    if (t < 0.25) {
      rOut = 5.5 + (t / 0.25) * 7.8;
    } else if (t < 0.65) {
      rOut = 13.3 + Math.sin(((t - 0.25) / 0.40) * Math.PI) * 2.2;
    } else if (t < 0.90) {
      rOut = 13.3 - ((t - 0.65) / 0.25) * 1.1;
    } else {
      rOut = 13.2 + ((t - 0.90) / 0.10) * 1.8; // Flared rolled rim lip
    }
    const wallThick = t > 0.88 ? 2.2 : 2.0;
    const rIn = y <= potBotY + 2 ? 0 : Math.max(0, rOut - wallThick);

    const x0 = Math.floor(cx - rOut - 1);
    const x1 = Math.ceil(cx + rOut + 1);
    const z0 = Math.floor(cz - rOut - 1);
    const z1 = Math.ceil(cz + rOut + 1);

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= rOut && d >= rIn) {
          // Bottom of cauldron carries matte soot darkening; interior is dry bare iron
          const isRim = t >= 0.90;
          const isSoot = t < 0.30 && d > rIn + 0.5;
          const col = isRim ? 0x3b424c : isSoot ? 0x1a1c20 : d < rIn + 1.0 ? 0x20242a : 0x282d35;
          g.set(x, y, z, col, isRim ? 'iron' : 'forged_metal');
        }
      }
    }
  }

  // Three stubby cast-iron kettle feet underneath the cauldron (hanging clear over fire)
  for (let fi = 0; fi < 3; fi += 1) {
    const a = (fi / 3) * Math.PI * 2 + 0.4;
    const fx = Math.round(cx + Math.cos(a) * 6.8);
    const fz = Math.round(cz + Math.sin(a) * 6.8);
    g.sculptCapsule(
      { x: fx, y: potBotY + 1, z: fz },
      { x: fx + Math.cos(a) * 1.4, y: potBotY - 3, z: fz + Math.sin(a) * 1.4 },
      1.3,
      0.85,
      { matKey: 'forged_metal', color: 0x1f2328 }
    );
  }

  // Decorative cast-iron belly seam rib
  for (let step = 0; step < 48; step += 1) {
    const a = (step / 48) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 15.6);
    const rz = Math.round(cz + Math.sin(a) * 15.6);
    g.set(rx, 32, rz, 0x3b414a, 'iron');
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export const entry = {
  id: entryId,
  name: 'Wilderness Campfire Log Ring Kit',
  category: 'props_wilds',
  voxelSizeMeters: VS,
  atomicSpec: Object.freeze({
    voxelSizeMeters: VS,
    paletteStyle: 'wilderness_hearth',
    dryVesselDefault: true,
    fluidContainers: Object.freeze([
      Object.freeze({
        id: 'hanging_cauldron',
        closedShell: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: 18,
      }),
    ]),
  }),
  buildVisual: build,
  build,
};

export function build(ctx = {}) {
  const g = buildGrid();
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.fluidContainers = entry.atomicSpec.fluidContainers;
  handle.object3D.userData.fluidContainers = entry.atomicSpec.fluidContainers;
  return handle;
}

export const buildVisual = build;
export const entries = [entry];
export default build;
