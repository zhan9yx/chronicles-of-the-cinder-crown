/**
 * @file src/content/packs/relics_artifacts/arcane_portals_and_mechanisms/mch_deepwell_brass_steam_valve_wheel.js
 * Deepwell Brass Steam Valve Wheel (`~2.0m x 1.6m x 2.3m`, VS = 0.025m).
 *
 * Interactive Dwarven Copperanvil pressure-release puzzle mechanism:
 * - Grounded stepped granite/ashlar floor plinth with chamfered Dwarven corner brackets,
 *   dry drainage grate channel, left masonry pipe saddle, and right iron A-frame stanchion.
 * - Monumental riveted copper (`brass` canonical key) 90-degree steam-conduit junction elbow
 *   with T-valve bonnet, lower dry drip-trap stub, hammered seam bands, verdigris crevices,
 *   3 flanged collar rings studded with chunky bronze hex bolts, and amber boiler sight-glass.
 * - Large 6-connected crimson-iron spoked handwheel valve mounted proud on `+Z` via a
 *   threaded bronze valve stem, packing-gland nut, central bronze hub, rotating spinner knob,
 *   and curved brass position indicator plate.
 * - Oversized brass Dwarven pressure dial gauge on a vertical siphon riser featuring a crisp
 *   porcelain dial (`glaze`), crimson danger zone arc, dark-iron needle, side petcock valve,
 *   and rim-edge glass dome sheen.
 *
 * Zero Three.js imports, canonical semantic materials only, zero matte fallback,
 * zero static fluids, strictly 6-connected and grounded at y === 0 (rawPruned === 0).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mch_deepwell_brass_steam_valve_wheel';
export const VOXEL_SIZE_METERS = 0.025;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'brass',
  'iron',
  'forged_metal',
  'glaze',
  'glass',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash3(x, y, z, seed = 29) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  ) >>> 0;
}

function evalCol(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function makeHelpers(g) {
  const set = (x, y, z, col, mat, t = 0) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (g.inBounds(ix, iy, iz)) {
      g.set(ix, iy, iz, evalCol(col, ix, iy, iz, t), mat);
    }
  };

  const clear = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (g.inBounds(ix, iy, iz)) {
      g.clear(ix, iy, iz);
    }
  };

  const box = (x0, y0, z0, x1, y1, z1, col, mat) => {
    const ax = Math.max(0, Math.round(Math.min(x0, x1)));
    const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
    const ay = Math.max(0, Math.round(Math.min(y0, y1)));
    const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
    const az = Math.max(0, Math.round(Math.min(z0, z1)));
    const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
    for (let y = ay; y <= by; y += 1) {
      for (let z = az; z <= bz; z += 1) {
        for (let x = ax; x <= bx; x += 1) {
          g.set(x, y, z, evalCol(col, x, y, z), mat);
        }
      }
    }
  };

  const sphere = (cx, cy, cz, rx, ry, rz, col, mat) => {
    const ix = Math.ceil(rx + 0.5);
    const iy = Math.ceil(ry + 0.5);
    const iz = Math.ceil(rz + 0.5);
    for (let dy = -iy; dy <= iy; dy += 1) {
      for (let dz = -iz; dz <= iz; dz += 1) {
        for (let dx = -ix; dx <= ix; dx += 1) {
          if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz) <= 1.02) {
            set(cx + dx, cy + dy, cz + dz, col, mat);
          }
        }
      }
    }
  };

  const beam = (p0, p1, r0, r1, col, mat) => {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 2.0));
    let prev = null;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = p0[0] + dx * t;
      const py = p0[1] + dy * t;
      const pz = p0[2] + dz * t;
      const r = lerp(r0, r1, t);
      const cur = [Math.round(px), Math.round(py), Math.round(pz)];
      if (prev && r < 1.35) {
        let [qx, qy, qz] = prev;
        while (qx !== cur[0] || qy !== cur[1] || qz !== cur[2]) {
          if (qx !== cur[0]) qx += Math.sign(cur[0] - qx);
          else if (qy !== cur[1]) qy += Math.sign(cur[1] - qy);
          else if (qz !== cur[2]) qz += Math.sign(cur[2] - qz);
          set(qx, qy, qz, col, mat, t);
        }
      }
      if (r <= 0.55) {
        set(cur[0], cur[1], cur[2], col, mat, t);
      } else {
        const ir = Math.ceil(r + 0.3);
        for (let oy = -ir; oy <= ir; oy += 1) {
          for (let oz = -ir; oz <= ir; oz += 1) {
            for (let ox = -ir; ox <= ir; ox += 1) {
              if (Math.hypot(ox, oy, oz) <= r + 0.14) {
                set(cur[0] + ox, cur[1] + oy, cur[2] + oz, col, mat, t);
              }
            }
          }
        }
      }
      prev = cur;
    }
  };

  const flangeRingY = (cx, y0, y1, cz, rOuter, rInner, boltCount, flangeCol, boltCol) => {
    for (let y = y0; y <= y1; y += 1) {
      const ir = Math.ceil(rOuter + 0.5);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d <= rOuter + 0.15 && d >= rInner) {
            set(cx + dx, y, cz + dz, flangeCol, 'brass');
          }
        }
      }
    }
    for (let i = 0; i < boltCount; i += 1) {
      const a = (i / boltCount) * Math.PI * 2;
      const bx = cx + Math.cos(a) * (rOuter - 1.6);
      const bz = cz + Math.sin(a) * (rOuter - 1.6);
      sphere(bx, y1 + 0.7, bz, 1.35, 1.25, 1.35, boltCol, 'brass');
      sphere(bx, y0 - 0.6, bz, 1.25, 1.0, 1.25, boltCol, 'brass');
    }
  };

  const flangeRingX = (x0, x1, cy, cz, rOuter, rInner, boltCount, flangeCol, boltCol) => {
    for (let x = x0; x <= x1; x += 1) {
      const ir = Math.ceil(rOuter + 0.5);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dy = -ir; dy <= ir; dy += 1) {
          const d = Math.hypot(dy, dz);
          if (d <= rOuter + 0.15 && d >= rInner) {
            set(x, cy + dy, cz + dz, flangeCol, 'brass');
          }
        }
      }
    }
    for (let i = 0; i < boltCount; i += 1) {
      const a = (i / boltCount) * Math.PI * 2;
      const by = cy + Math.cos(a) * (rOuter - 1.6);
      const bz = cz + Math.sin(a) * (rOuter - 1.6);
      sphere(x1 + 0.7, by, bz, 1.25, 1.35, 1.35, boltCol, 'brass');
      sphere(x0 - 0.7, by, bz, 1.2, 1.3, 1.3, boltCol, 'brass');
    }
  };

  return { set, clear, box, sphere, beam, flangeRingY, flangeRingX };
}

function countOccupiedCells(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

function buildGrid() {
  const dimX = 84;
  const dimY = 96;
  const dimZ = 68;
  const cx = 42;
  const cz = 32;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const { set, clear, box, sphere, beam, flangeRingY, flangeRingX } = makeHelpers(g);

  // Palettes — rich Copperanvil Dwarven contrast (burnished copper + warm brass + crimson iron!)
  const graniteXZ = paint('ashlar', 0x56544f, { plane: 'xz', blockW: 9, blockD: 9, variance: 0.07 });
  const graniteXY = paint('ashlar', 0x4b4944, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.07 });
  const stoneTrim = paint('ashlar', 0x6c6860, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.06 });
  const copper = (x, y, z) => {
    const seam = (Math.floor(x / 8) + Math.floor(y / 8)) % 2 === 0 ? 0.04 : -0.03;
    const base = mixHex(0xb05a2e, 0xd47d46, clamp(0.45 + seam + hash3(x, y, z, 37) * 0.42, 0, 1));
    return base;
  };
  const copperDark = (x, y, z) => mixHex(0x7c3c1e, 0x9c4e28, hash3(x, y, z, 53));
  const verdigris = (x, y, z) => mixHex(0x4a7a6a, 0x669b86, hash3(x, y, z, 67));
  const brass = paint('metal', 0xc99636, { variance: 0.06 });
  const brassBright = paint('metal', 0xe2b850, { variance: 0.05 });
  const ironDark = paint('metal', 0x262930, { variance: 0.06 });
  const forgedIron = paint('metal', 0x3b404b, { variance: 0.06 });
  const crimsonIron = (x, y, z) => {
    const band = Math.sin((x + y) * 0.24) * 0.5 + 0.5;
    return mixHex(0x881d1b, 0xc23b32, band * 0.65 + hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 89) * 0.35);
  };
  const crimsonDark = (x, y, z) => mixHex(0x5a1414, 0x82221e, hash3(x, y, z, 101));
  const dialFace = paint('glaze', 0xdce2e6, { variance: 0.03 });
  const dialDanger = 0xc22820;
  const gaugeGlass = (x, y, z) => mixHex(0x9bc4d8, 0xc8e2ee, hash3(x, y, z, 131));
  const sightGlow = (x, y, z) => mixHex(0xe87b16, 0xffd058, hash3(x, y, z, 149));

  // =========================================================================
  // 1. Grounded Dwarven Granite Anchor Plinth & Dry Grate Apron (y = 0..10)
  // =========================================================================
  // Stepped bevel stone slab (~1.95m W x 1.50m D)
  for (let y = 0; y <= 5; y += 1) {
    const hw = y <= 2 ? 38 : 36;
    const hd = y <= 2 ? 27 : 25;
    const cham = y <= 2 ? 7 : 6;
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hw + hd - cham) continue;
        const isEdge = Math.abs(dx) >= hw - 1 || Math.abs(dz) >= hd - 1;
        set(cx + dx, y, cz + dz, isEdge ? stoneTrim : graniteXZ, isEdge ? 'ashlar' : 'stone');
      }
    }
  }
  // Shallow DRY recessed drainage grate trench on front apron (z = +11..20)
  box(cx - 18, 4, cz + 11, cx + 18, 5, cz + 20, stoneTrim, 'stone');
  for (let x = cx - 16; x <= cx + 16; x += 4) {
    box(x, 5, cz + 11, x + 1, 5, cz + 20, ironDark, 'iron');
  }
  box(cx - 18, 5, cz + 11, cx + 18, 5, cz + 12, ironDark, 'iron');
  box(cx - 18, 5, cz + 19, cx + 18, 5, cz + 20, ironDark, 'iron');
  // Four Dwarven forged-iron corner anchor plates bolted to plinth
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = cx + sx * 29;
      const bz = cz + sz * 18;
      box(bx - 3, 6, bz - 3, bx + 3, 7, bz + 3, ironDark, 'iron');
      sphere(bx, 8, bz, 1.4, 1.2, 1.4, brassBright, 'brass');
    }
  }

  // Heavy left (-X) masonry intake pedestal base (y = 6..15)
  box(cx - 32, 6, cz - 19, cx - 2, 11, cz + 9, graniteXY, 'ashlar');
  box(cx - 33, 12, cz - 20, cx - 1, 13, cz + 10, stoneTrim, 'ashlar');

  // Right (+X) forged-iron A-frame conduit stanchion supporting horizontal discharge pipe
  const stX = cx + 22;
  box(stX - 6, 6, cz - 16, stX + 6, 10, cz + 6, graniteXY, 'ashlar');
  for (const sz of [-1, 1]) {
    beam([stX - 4, 10, cz - 5 + sz * 9], [stX, 41, cz - 5 + sz * 6], 2.0, 1.8, forgedIron, 'forged_metal');
    beam([stX + 4, 10, cz - 5 + sz * 9], [stX, 41, cz - 5 + sz * 6], 2.0, 1.8, forgedIron, 'forged_metal');
  }
  // Curved forged-iron pipe saddle cradle gripping underside of horizontal pipe
  for (let a = -65; a <= 65; a += 10) {
    const rad = a * (Math.PI / 180);
    const py = 51 - Math.cos(rad) * 12.2;
    const pz = (cz - 5) + Math.sin(rad) * 12.2;
    sphere(stX, py, pz, 2.6, 2.0, 2.0, ironDark, 'iron');
  }

  // =========================================================================
  // 2. Riveted Copper 90-Degree Steam-Conduit Junction Elbow & Flanges
  // =========================================================================
  const pipeZ = cz - 5;
  const pipeR = 11.2;
  const pipeInX = cx - 17;
  const elbowBendR = 21; // center of 90-deg turn at (pipeInX + elbowBendR, 30, pipeZ) = (cx + 4, 30, pipeZ)
  const bendCX = pipeInX + elbowBendR;
  const bendCY = 30;
  const horizY = bendCY + elbowBendR; // 51

  // Vertical intake copper pipe barrel (y = 13..31) with hammered seams & verdigris crevices
  for (let y = 13; y <= 31; y += 1) {
    const isSeam = y === 22;
    const r = isSeam ? pipeR + 0.9 : pipeR;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.12 && d >= pipeR - 2.6) {
          const isVerdigris = y <= 17 && hash3(dx, y, dz, 71) > 0.62;
          set(
            pipeInX + dx,
            y,
            pipeZ + dz,
            isSeam ? copperDark : (isVerdigris ? verdigris : copper),
            'brass'
          );
        }
      }
    }
  }
  // Heavy riveted base flange collar bolted onto left masonry pedestal (y = 13..16)
  flangeRingY(pipeInX, 13, 16, pipeZ, 15.6, 8.6, 10, brass, brassBright);

  // Smooth 90-degree bent copper conduit elbow sweeping from vertical up to +X horizontal!
  const elbowSegs = 38;
  for (let i = 0; i <= elbowSegs; i += 1) {
    const t = i / elbowSegs;
    const ang = t * (Math.PI / 2); // 0 = left (-X), PI/2 = top (+Y)
    const cxE = bendCX - Math.cos(ang) * elbowBendR;
    const cyE = bendCY + Math.sin(ang) * elbowBendR;
    const isSeam = i === 12 || i === 25;
    const r = isSeam ? pipeR + 1.0 : pipeR;
    sphere(cxE, cyE, pipeZ, r, r, r, isSeam ? copperDark : copper, 'brass');
    // Chunky proud copper rivet ring dots along seam joints
    if (isSeam) {
      for (let k = 0; k < 12; k += 1) {
        const ka = (k / 12) * Math.PI * 2;
        const nX = -Math.cos(ang) * Math.cos(ka);
        const nY = Math.sin(ang) * Math.cos(ka);
        const nZ = Math.sin(ka);
        sphere(cxE + nX * r, cyE + nY * r, pipeZ + nZ * r, 1.05, 1.05, 1.05, brassBright, 'brass');
      }
    }
  }
  // Mid-elbow angled bronze flange ring band
  for (let a = 0; a < 36; a += 1) {
    const ang = (a / 36) * Math.PI * 2;
    const fx = bendCX - Math.cos(Math.PI / 4) * elbowBendR + (-Math.cos(Math.PI / 4) * Math.cos(ang)) * (pipeR + 1.9);
    const fy = bendCY + Math.sin(Math.PI / 4) * elbowBendR + (Math.sin(Math.PI / 4) * Math.cos(ang)) * (pipeR + 1.9);
    const fz = pipeZ + Math.sin(ang) * (pipeR + 1.9);
    sphere(fx, fy, fz, 1.5, 1.5, 1.5, brass, 'brass');
  }

  // Horizontal copper discharge barrel heading +X (x = bendCX .. cx + 36)
  for (let x = bendCX - 1; x <= cx + 35; x += 1) {
    const isSeam = x === cx + 16;
    const r = isSeam ? pipeR + 0.9 : pipeR;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dy = -ir; dy <= ir; dy += 1) {
        const d = Math.hypot(dy, dz);
        if (d <= r + 0.12) {
          const isHollowCap = x >= cx + 33 && d <= pipeR - 2.6;
          if (!isHollowCap) {
            const isVerd = dy < -7 && hash3(x, dy, dz, 79) > 0.66;
            set(x, horizY + dy, pipeZ + dz, isSeam ? copperDark : (isVerd ? verdigris : copper), 'brass');
          }
        }
      }
    }
  }
  // Heavy right-side horizontal bolted bronze discharge flange (x = cx + 33..37 -> 2.0m full width!)
  flangeRingX(cx + 33, cx + 37, horizY, pipeZ, 15.8, 7.6, 12, brass, brassBright);
  // Hollow recessed dark iron valve throat inside right outlet
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dy = -7; dy <= 7; dy += 1) {
      if (Math.hypot(dy, dz) <= 7.5) {
        set(cx + 32, horizY + dy, pipeZ + dz, ironDark, 'iron');
      }
    }
  }

  // Central T-junction valve body housing & secondary rear flange boss (great rear-view detail!)
  const vx = cx + 4;
  const vy = horizY;
  sphere(vx, vy, pipeZ, 13.8, 13.8, 14.0, copperDark, 'brass');
  // Rear bolted blind inspection flange cap
  for (let z = pipeZ - 16; z <= pipeZ - 11; z += 1) {
    const r = z === pipeZ - 16 ? 12.2 : 13.4;
    const ir = Math.ceil(r + 0.5);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dy) <= r) {
          set(vx + dx, vy + dy, z, z === pipeZ - 16 ? ironDark : brass, z === pipeZ - 16 ? 'iron' : 'brass');
        }
      }
    }
  }
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    sphere(vx + Math.cos(a) * 11.4, vy + Math.sin(a) * 11.4, pipeZ - 16.5, 1.3, 1.3, 1.1, brassBright, 'brass');
  }
  // Rear blind-flange sculpted brass cross-brace & central bronze dome relief (AAA back view!)
  beam([vx - 8.5, vy, pipeZ - 16.5], [vx + 8.5, vy, pipeZ - 16.5], 1.35, 1.35, brass, 'brass');
  beam([vx, vy - 8.5, pipeZ - 16.5], [vx, vy + 8.5, pipeZ - 16.5], 1.35, 1.35, brass, 'brass');
  sphere(vx, vy, pipeZ - 17.0, 3.6, 3.6, 1.8, brassBright, 'brass');

  // Lower vertical drip-trap drain stub beneath valve tee (dry brass plug valve!)
  beam([vx, vy - 11, pipeZ], [vx, 22, pipeZ], 4.8, 4.2, copperDark, 'brass');
  flangeRingY(vx, 23, 25, pipeZ, 6.8, 2.0, 6, brass, brassBright);
  sphere(vx, 20, pipeZ, 3.8, 2.5, 3.8, forgedIron, 'forged_metal');

  // Vertical auxiliary bypass pipe with glowing amber boiler pressure sight-glass!
  const sgX = cx - 22;
  const sgZ = pipeZ + 8;
  beam([pipeInX - 7, 25, pipeZ + 6], [sgX, 25, sgZ], 2.0, 2.0, brass, 'brass');
  beam([sgX, 25, sgZ], [sgX, 55, sgZ], 1.9, 1.9, brass, 'brass');
  beam([sgX, 55, sgZ], [pipeInX + 2, 55, pipeZ + 6], 2.0, 2.0, brass, 'brass');
  // Glowing amber core inside glass sight tube guarded by dark-iron cage bars + glass sleeve corners
  beam([sgX, 31, sgZ], [sgX, 49, sgZ], 2.2, 2.2, sightGlow, 'emissive_rune');
  for (let a = 0; a < 4; a += 1) {
    const ang = (a / 4) * Math.PI * 2 + Math.PI / 4;
    const ox = Math.cos(ang) * 3.0;
    const oz = Math.sin(ang) * 3.0;
    beam([sgX + ox, 30, sgZ + oz], [sgX + ox, 50, sgZ + oz], 0.65, 0.65, ironDark, 'iron');
  }
  beam([sgX + 2.6, 32, sgZ], [sgX + 2.6, 48, sgZ], 1.25, 1.25, gaugeGlass, 'glass');
  beam([sgX - 2.6, 32, sgZ], [sgX - 2.6, 48, sgZ], 1.25, 1.25, gaugeGlass, 'glass');
  sphere(sgX, 30, sgZ, 3.2, 1.6, 3.2, brassBright, 'brass');
  sphere(sgX, 50, sgZ, 3.2, 1.6, 3.2, brassBright, 'brass');
  // Anchor bottom of sight-glass bracket down onto stone pedestal
  beam([sgX, 11, sgZ], [sgX, 25, sgZ], 1.6, 1.6, ironDark, 'iron');

  // =========================================================================
  // 3. Large 6-Connected Crimson-Iron Spoked Handwheel Valve (+Z front face)
  // =========================================================================
  const wheelZ = cz + 18;
  const wheelR = 19.5; // ~0.98m diameter hero handwheel!

  // Forward cast-bronze valve bonnet & threaded stem extending along +Z
  for (let z = pipeZ + 10; z <= pipeZ + 16; z += 1) {
    const r = z <= pipeZ + 12 ? 9.8 : 7.6;
    const ir = Math.ceil(r + 0.5);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dy) <= r) {
          set(vx + dx, vy + dy, z, z === pipeZ + 16 ? brassBright : brass, 'brass');
        }
      }
    }
  }
  // Curved brass open/shut flow indicator sector plate bolted solidly behind the wheel
  for (let a = -50; a <= 50; a += 4) {
    const rad = a * (Math.PI / 180);
    for (let rr = 6.0; rr <= 12.6; rr += 0.8) {
      set(vx + Math.sin(rad) * rr, vy + Math.cos(rad) * rr, pipeZ + 14, a > 15 ? crimsonIron : brassBright, a > 15 ? 'iron' : 'brass');
      if (rr >= 8.5) {
        set(vx + Math.sin(rad) * rr, vy + Math.cos(rad) * rr, pipeZ + 15, a > 15 ? crimsonIron : brassBright, a > 15 ? 'iron' : 'brass');
      }
    }
  }
  // Heavy threaded bronze valve stem
  beam([vx, vy, pipeZ + 16], [vx, vy, wheelZ + 3], 3.0, 2.8, brassBright, 'brass');
  // 6-sided bronze packing-gland nut
  sphere(vx, vy, pipeZ + 18, 4.6, 4.6, 2.2, brass, 'brass');

  // Massive Crimson-Iron Handwheel Rim (brush r = 2.4 vox -> rock-solid 6-connected & survives LOD1!)
  const rimPts = [];
  const rimSegs = 48;
  for (let i = 0; i <= rimSegs; i += 1) {
    const a = (i / rimSegs) * Math.PI * 2;
    rimPts.push([
      Math.round(vx + Math.cos(a) * wheelR),
      Math.round(vy + Math.sin(a) * wheelR),
      wheelZ,
    ]);
  }
  strand(g, rimPts, crimsonIron, 2.4, 'forged_metal');

  // Slight outer grip knurl ridges around crimson rim every 30 deg
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    sphere(
      vx + Math.cos(a) * (wheelR + 0.9),
      vy + Math.sin(a) * (wheelR + 0.9),
      wheelZ,
      1.6,
      1.6,
      2.6,
      crimsonDark,
      'iron'
    );
  }

  // 6 Crisp 6-Connected Slightly-Dished Spokes meeting central hub boss
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    beam(
      [vx, vy, wheelZ + 1.5],
      [vx + Math.cos(a) * (wheelR - 0.5), vy + Math.sin(a) * (wheelR - 0.5), wheelZ],
      2.1,
      1.65,
      crimsonIron,
      'forged_metal'
    );
  }
  // Flared central crimson-and-bronze octagonal hub cap + locking hex nut
  sphere(vx, vy, wheelZ + 1.4, 5.2, 5.2, 3.0, crimsonDark, 'iron');
  sphere(vx, vy, wheelZ + 3.8, 3.0, 3.0, 2.0, brassBright, 'brass');
  set(vx, vy, wheelZ + 5.5, ironDark, 'iron');

  // Projecting knurled bronze spinner crank handle on upper-right rim (~+Z max reach!)
  const knobAng = 0.72;
  const kx = vx + Math.cos(knobAng) * wheelR;
  const ky = vy + Math.sin(knobAng) * wheelR;
  beam([kx, ky, wheelZ + 1], [kx, ky, wheelZ + 9], 1.7, 1.5, ironDark, 'iron');
  sphere(kx, ky, wheelZ + 9.2, 2.6, 2.6, 2.4, brassBright, 'brass');

  // =========================================================================
  // 4. Oversized Dwarven Brass Pressure Dial Gauge (tops out cleanly at ~2.30m!)
  // =========================================================================
  const gX = vx - 8;
  const gY = 79;
  const gZ = pipeZ + 2;
  const gR = 11.2;

  // Vertical bronze siphon riser pipe & coiled pigtail loop rising from junction tee
  beam([vx - 4, vy + 10, pipeZ], [gX, vy + 17, gZ], 2.3, 2.2, brass, 'brass');
  beam([gX, vy + 17, gZ], [gX, gY - 9, gZ], 2.2, 2.2, brass, 'brass');
  // Reinforcing diagonal brass strut tying gauge drum back to horizontal elbow
  beam([vx + 4, vy + 11, pipeZ], [gX + 4, gY - 8, gZ], 1.4, 1.4, bronzeCol(), 'brass');
  function bronzeCol() {
    return copperDark;
  }
  // Small side brass blow-off petcock valve knob
  beam([gX + 10.5, gY, gZ], [gX + 15.5, gY, gZ], 1.4, 1.2, brass, 'brass');
  sphere(gX + 16, gY, gZ, 2.1, 2.4, 1.6, crimsonIron, 'iron');

  // Heavy circular brass gauge drum body (depth = 8 vox)
  for (let z = gZ - 4; z <= gZ + 4; z += 1) {
    const r = z === gZ + 4 ? gR + 0.6 : (z === gZ - 4 ? gR - 0.8 : gR);
    const ir = Math.ceil(r + 0.5);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 0.12) {
          if (z === gZ + 4 && d <= gR - 2.2) {
            // Leave front face recessed for crisp porcelain dial!
            continue;
          }
          const isBackPlate = z === gZ - 4 && d <= gR - 2.2;
          set(gX + dx, gY + dy, z, isBackPlate ? ironDark : (z >= gZ + 2 ? brassBright : brass), isBackPlate ? 'iron' : 'brass');
        }
      }
    }
  }
  // 8 tiny perimeter brass bezel rivets
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    set(gX + Math.cos(a) * (gR - 0.9), gY + Math.sin(a) * (gR - 0.9), gZ + 4.8, ironDark, 'iron');
  }
  // Crisp white porcelain dial face (`glaze`) at z = gZ + 3 with red danger arc & iron needle!
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 8.8) {
        const ang = Math.atan2(dy, dx); // +PI/2 = top, 0 = right
        const isDanger = d >= 6.4 && d <= 8.5 && ang >= -0.45 && ang <= 0.72;
        const isTick = d >= 6.8 && d <= 8.4 && Math.abs(Math.sin(ang * 6)) > 0.94 && !isDanger;
        set(
          gX + dx,
          gY + dy,
          gZ + 3,
          isDanger ? dialDanger : (isTick ? ironDark : dialFace),
          isDanger ? 'iron' : (isTick ? 'iron' : 'glaze')
        );
      }
    }
  }
  // Bold dark-iron pressure needle angled toward high pressure (~2 o'clock, >= 2 vox thick for LOD1)
  beam([gX - 1.8, gY - 1.4, gZ + 4], [gX + 5.8, gY + 4.0, gZ + 4], 1.15, 0.9, ironDark, 'iron');
  sphere(gX, gY, gZ + 4.2, 2.0, 2.0, 1.3, brassBright, 'brass');
  // Subtle translucent glass rim highlights protecting upper-left dial quadrant (2 vox thick for LOD1)
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    if (Math.sin(a) > 0.28 && Math.cos(a) < -0.1) {
      sphere(gX + Math.cos(a) * 6.5, gY + Math.sin(a) * 6.5, gZ + 4.1, 1.1, 1.1, 0.9, gaugeGlass, 'glass');
    }
  }

  // Angular Dwarven brass crown crest fin topping the pressure gauge cleanly at y = 91 (~2.30m)
  for (let y = gY + 10; y <= 91; y += 1) {
    const hw = Math.max(1, Math.round(lerp(5.5, 1.2, (y - (gY + 10)) / 3)));
    box(gX - hw, y, gZ - 2, gX + hw, y, gZ + 2, y === 91 ? brassBright : brass, 'brass');
  }

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  const before = countOccupiedCells(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const after = countOccupiedCells(g);
  const rawPruned = Math.max(0, typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? (before - after)));
  const handle = finish(entryId, g, ctx, {
    rawPruned,
    droppedVoxels: rawPruned,
    pruneStats: { pruned: rawPruned, before, after },
    occupiedVoxels: after,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = after;
  }
  return handle;
}

export const build = buildVisual;
export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
