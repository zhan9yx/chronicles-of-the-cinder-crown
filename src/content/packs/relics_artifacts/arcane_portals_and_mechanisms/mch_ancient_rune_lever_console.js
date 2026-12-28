/**
 * @file src/content/packs/relics_artifacts/arcane_portals_and_mechanisms/mch_ancient_rune_lever_console.js
 * Ancient Rune Lever Console (`~1.6m x 1.4m x 1.8m`, VS = 0.025m).
 *
 * Interactive dungeon door/bridge crank switch console:
 * - Grounded chamfered dark-basalt floor slab with iron traction tread plate, soil pockets,
 *   and organic moss cushions draped along corners and stone step edges.
 * - Battered carved-basalt floor gear-housing featuring recessed open inspection windows
 *   exposing interlocking brass and forged-iron spur gears, riveted iron corner straps,
 *   and a slotted notched quadrant detent guide plate.
 * - Heavy forged-iron crank pull-lever angled forward-upward with oak-and-brass T-bar grip,
 *   paired with an opposing rear counterweight crank carrying a ribbed cast-bronze drum.
 * - Twin flanking carved basalt rune sockets mounting glowing cyan (left) and amber (right)
 *   status rune stones (`emissive_rune`), linked by recessed brass conduit channels and
 *   matching front fascia indicator pips.
 *
 * Zero Three.js imports, canonical semantic materials only, zero matte fallback,
 * zero static fluids, strictly 6-connected and grounded at y === 0 (rawPruned === 0).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mch_ancient_rune_lever_console';
export const VOXEL_SIZE_METERS = 0.025;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'forged_metal',
  'iron',
  'brass',
  'timber',
  'foliage',
  'soil',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash2(x, z, seed = 19) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 43) {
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

  const drawGearX = (gx, cy, cz, radius, teeth, thickness, col, mat, hubCol, hubMat) => {
    const ir = Math.ceil(radius + 2.5);
    for (let dx = -Math.floor(thickness / 2); dx <= Math.floor(thickness / 2); dx += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dy = -ir; dy <= ir; dy += 1) {
          const d = Math.hypot(dy, dz);
          const ang = Math.atan2(dz, dy);
          const toothWave = Math.cos(ang * teeth) > 0.25 ? 1.8 : 0;
          if (d <= radius + toothWave) {
            const isCutout = d > 3.6 && d < radius - 2.6 && Math.abs(Math.sin(ang * 2)) > 0.45;
            if (!isCutout) {
              const isHub = d <= 3.0;
              set(gx + dx, cy + dy, cz + dz, isHub ? hubCol : col, isHub ? hubMat : mat);
            }
          }
        }
      }
    }
  };

  const drawRuneStone = (px, py0, py1, pz, lowHex, highHex, midHex) => {
    const h = py1 - py0;
    for (let y = py0; y <= py1; y += 1) {
      const t = (y - py0) / Math.max(1, h);
      const rX = t < 0.72 ? lerp(4.0, 3.2, t) : lerp(3.2, 0.8, (t - 0.72) / 0.28);
      const rZ = t < 0.72 ? lerp(4.4, 3.4, t) : lerp(3.4, 0.9, (t - 0.72) / 0.28);
      const irx = Math.ceil(rX + 0.5);
      const irz = Math.ceil(rZ + 0.5);
      for (let dz = -irz; dz <= irz; dz += 1) {
        for (let dx = -irx; dx <= irx; dx += 1) {
          const oct = Math.max(
            Math.abs(dx) / Math.max(0.6, rX),
            Math.abs(dz) / Math.max(0.6, rZ),
            (Math.abs(dx) / Math.max(0.6, rX) + Math.abs(dz) / Math.max(0.6, rZ)) * 0.72
          );
          if (oct <= 1.0) {
            const isFacet = oct > 0.65 && (dx + dz) % 2 === 0;
            const k = clamp(t * 0.55 + (isFacet ? 0.25 : 0) + hash3(dx, y, dz, 71) * 0.2, 0, 1);
            const col = k > 0.62 ? mixHex(midHex, highHex, (k - 0.62) / 0.38) : mixHex(lowHex, midHex, k / 0.62);
            set(px + dx, y, pz + dz, col, 'emissive_rune');
          }
        }
      }
    }
  };

  return { set, clear, box, sphere, beam, drawGearX, drawRuneStone };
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
  const dimX = 68;
  const dimY = 76;
  const dimZ = 60;
  const cx = 34;
  const cz = 28;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const { set, clear, box, sphere, beam, drawGearX, drawRuneStone } = makeHelpers(g);

  // Palettes
  const basaltXZ = paint('ashlar', 0x3b3d44, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 });
  const basaltXY = paint('ashlar', 0x32343b, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.07 });
  const basaltZY = paint('ashlar', 0x2f3138, { plane: 'zy', courseH: 5, blockD: 9, variance: 0.07 });
  const basaltDark = paint('ashlar', 0x24262c, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.06 });
  const carvedTrim = paint('ashlar', 0x525660, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 });
  const ironDark = paint('metal', 0x2a2d34, { variance: 0.06 });
  const forgedIron = paint('metal', 0x454b56, { variance: 0.06 });
  const brass = paint('metal', 0xbc8c38, { variance: 0.06 });
  const bronze = paint('metal', 0x8e6426, { variance: 0.06 });
  const brassBright = paint('metal', 0xd8aa4c, { variance: 0.05 });
  const oakGrip = paint('timber', 0x623d22, { plane: 'zy', plankW: 3, plankLen: 14, variance: 0.07 });
  const soilDark = (x, y, z) => mixHex(0x3a2c20, 0x4d3b29, hash3(x, y, z, 23));
  const mossRich = (x, y, z) => mixHex(0x2d4e24, 0x517833, hash3(x, y, z, 59) * 0.75 + clamp((y - 2) * 0.025, 0, 0.25));
  const mossLight = (x, y, z) => mixHex(0x4a752e, 0x739c44, hash3(x, y, z, 83));
  const cyanGlow = (x, y, z) => mixHex(0x0c88d8, 0x72ebff, hash3(x, y, z, 97) * 0.6 + 0.25);
  const amberGlow = (x, y, z) => mixHex(0xd46d0c, 0xffdc6e, hash3(x, y, z, 107) * 0.6 + 0.25);

  // =========================================================================
  // 1. Grounded Carved Basalt Floor Slab & Tread Plate (y = 0..7)
  // =========================================================================
  // Main chamfered floor slab (~1.60m W x 1.40m D)
  for (let y = 0; y <= 5; y += 1) {
    const hw = y <= 2 ? 31 : 29;
    const hd = y <= 2 ? 27 : 25;
    const cham = y <= 2 ? 6 : 5;
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hw + hd - cham) continue;
        // Weathering notch on rear-left corner
        if (y === 5 && dx < -22 && dz < -16 && hash2(dx, dz, 11) > 0.72) continue;
        const isEdge = Math.abs(dx) >= hw - 1 || Math.abs(dz) >= hd - 1;
        set(
          cx + dx,
          y,
          cz + dz,
          isEdge ? basaltDark : basaltXZ,
          isEdge ? 'stone' : 'ashlar'
        );
      }
    }
  }
  // Upper stepped plinth collar (y = 6..7)
  for (let y = 6; y <= 7; y += 1) {
    box(cx - 26, y, cz - 18, cx + 26, y, cz + 15, (x, yy, z) => (
      Math.abs(x - cx) >= 24 || z === cz + 15 || z === cz - 18 ? carvedTrim(x, yy, z) : basaltXZ(x, yy, z)
    ), 'ashlar');
  }
  // Front (+Z) iron tread-plate strip with raised traction studs
  box(cx - 14, 5, cz + 16, cx + 14, 6, cz + 25, ironDark, 'iron');
  for (let z = cz + 18; z <= cz + 24; z += 3) {
    for (let x = cx - 12; x <= cx + 12; x += 4) {
      set(x, 7, z, forgedIron, 'forged_metal');
      set(x + 1, 7, z, forgedIron, 'forged_metal');
    }
  }

  // =========================================================================
  // 2. Battered Carved Basalt Gear-Housing Console Body (y = 8..34)
  // =========================================================================
  for (let y = 8; y <= 33; y += 1) {
    const t = (y - 8) / 25;
    const hw = Math.round(lerp(18, 15, t));
    const zBack = Math.round(lerp(cz - 15, cz - 11, t));
    const zFront = Math.round(lerp(cz + 12, cz + 8, t));
    for (let z = zBack; z <= zFront; z += 1) {
      for (let x = cx - hw; x <= cx + hw; x += 1) {
        const onSide = Math.abs(x - cx) === hw;
        const onFront = z === zFront;
        const onBack = z === zBack;
        if (onSide && Math.abs(z - (cz - 2)) > 9 && y % 6 === 0) {
          set(x, y, z, carvedTrim, 'ashlar');
        } else if (onFront || onBack) {
          set(x, y, z, basaltXY, 'ashlar');
        } else if (onSide) {
          set(x, y, z, basaltZY, 'ashlar');
        } else {
          set(x, y, z, basaltDark, 'stone');
        }
      }
    }
  }
  // Cornice cap crowning gear housing (y = 33..35)
  box(cx - 17, 33, cz - 12, cx + 17, 35, cz + 9, carvedTrim, 'ashlar');

  // Heavy riveted forged-iron corner straps binding housing corners
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const rx = cx + sx * 16;
      const rz = sz > 0 ? cz + 9 : cz - 12;
      beam([cx + sx * 18, 8, sz > 0 ? cz + 12 : cz - 15], [rx, 33, rz], 1.6, 1.4, ironDark, 'iron');
      for (const ry of [13, 21, 29]) {
        const t = (ry - 8) / 25;
        set(
          cx + sx * lerp(18, 16, t) + sx * 0.6,
          ry,
          sz > 0 ? lerp(cz + 12, cz + 9, t) + 0.6 : lerp(cz - 15, cz - 12, t) - 0.6,
          brassBright,
          'brass'
        );
      }
    }
  }

  // Carve recessed side inspection bays exposing interlocking brass & iron spur gears!
  for (const sx of [-1, 1]) {
    const faceX = cx + sx * 16;
    const xIn = cx + sx * 10;
    const xOut = cx + sx * 19;
    // Clear deep recessed pocket for gears
    for (let y = 13; y <= 29; y += 1) {
      for (let z = cz - 9; z <= cz + 6; z += 1) {
        const ax = Math.min(xIn, xOut);
        const bx = Math.max(xIn, xOut);
        for (let x = ax; x <= bx; x += 1) {
          if (Math.hypot(y - 21, z - (cz - 2)) <= 8.2) {
            clear(x, y, z);
          }
        }
      }
    }
    // Iron recessed frame bezel around inspection arch
    for (let a = 0; a < 36; a += 1) {
      const ang = (a / 36) * Math.PI * 2;
      const fy = 21 + Math.sin(ang) * 8.4;
      const fz = (cz - 2) + Math.cos(ang) * 8.4;
      set(faceX, fy, fz, bronze, 'brass');
      set(faceX - sx, fy, fz, ironDark, 'iron');
    }
    // Interlocking exposed gears inside bay (solidly backed on inner shaft!)
    beam([cx, 21, cz - 2], [cx + sx * 17, 21, cz - 2], 1.6, 1.6, forgedIron, 'forged_metal');
    drawGearX(cx + sx * 14, 21, cz - 2, 6.2, 10, 3, sx < 0 ? brass : forgedIron, sx < 0 ? 'brass' : 'forged_metal', brassBright, 'brass');
    drawGearX(cx + sx * 12, 16, cz + 4, 3.6, 7, 2, sx < 0 ? ironDark : brass, sx < 0 ? 'iron' : 'brass', bronze, 'brass');
  }

  // Front fascia recessed control emblem & twin inlaid cyan-amber status rune pips
  box(cx - 10, 12, cz + 10, cx + 10, 29, cz + 11, ironDark, 'iron');
  box(cx - 9, 13, cz + 11, cx + 9, 28, cz + 11, forgedIron, 'forged_metal');
  // Recessed center vertical brass seam bar + rivet studs
  box(cx - 1, 13, cz + 12, cx + 1, 28, cz + 12, bronze, 'brass');
  for (const ry of [14, 21, 27]) {
    set(cx - 9, ry, cz + 12, brassBright, 'brass');
    set(cx + 9, ry, cz + 12, brassBright, 'brass');
  }
  // Left Cyan & Right Amber inlaid indicator pips on front fascia
  box(cx - 6, 19, cz + 12, cx - 3, 24, cz + 12, cyanGlow, 'emissive_rune');
  box(cx + 3, 19, cz + 12, cx + 6, 24, cz + 12, amberGlow, 'emissive_rune');

  // Rear carved iron inspection hatch & runic conduit collar (great rear-view detail!)
  box(cx - 10, 11, cz - 14, cx + 10, 27, cz - 12, ironDark, 'iron');
  box(cx - 8, 13, cz - 15, cx + 8, 25, cz - 14, carvedTrim, 'ashlar');
  box(cx - 2, 16, cz - 15, cx + 2, 22, cz - 15, brassBright, 'brass');
  // Heavy floor conduit bar exiting back edge into plinth
  beam([cx, 12, cz - 14], [cx, 6, cz - 23], 3.0, 3.2, ironDark, 'iron');
  beam([cx, 12, cz - 14], [cx, 7, cz - 22], 1.2, 1.2, brass, 'brass');

  // =========================================================================
  // 3. Slotted Quadrant Guide Arc & Heavy Forged-Iron Pull-Lever (y = 33..70)
  // =========================================================================
  const pivotY = 36;
  const pivotZ = cz - 1;

  // Heavy horizontal axle drum + bolted brass pillow blocks on housing top
  beam([cx - 14, pivotY, pivotZ], [cx + 14, pivotY, pivotZ], 3.0, 3.0, forgedIron, 'forged_metal');
  for (const sx of [-1, 1]) {
    box(cx + sx * 10 - 2, 34, pivotZ - 4, cx + sx * 10 + 2, 40, pivotZ + 4, bronze, 'brass');
    sphere(cx + sx * 14, pivotY, pivotZ, 2.2, 2.2, 2.2, brassBright, 'brass');
  }

  // Twin curved slotted quadrant detent guide plates flanking the pull-lever travel slot
  for (const sx of [-1, 1]) {
    const qx = cx + sx * 4.5;
    for (let i = 0; i <= 26; i += 1) {
      const t = i / 26;
      const ang = lerp(-0.85, 0.92, t);
      const gy = pivotY + Math.cos(ang) * 11.5;
      const gz = pivotZ + Math.sin(ang) * 11.5;
      // Solid web down into housing roof at base ends
      const ny = pivotY + Math.cos(ang) * 8.2;
      const nz = pivotZ + Math.sin(ang) * 8.2;
      beam([qx, ny, nz], [qx, gy, gz], 1.15, 1.15, i % 4 === 0 ? brassBright : ironDark, i % 4 === 0 ? 'brass' : 'iron');
      if (i % 5 === 0) {
        // Raised notch teeth on outer rim
        set(qx, pivotY + Math.cos(ang) * 12.8, pivotZ + Math.sin(ang) * 12.8, brassBright, 'brass');
      }
    }
    // Anchor front & rear ends of quadrant plates firmly into stone top
    box(qx - 1, 33, pivotZ + 7, qx + 1, 41, pivotZ + 11, ironDark, 'iron');
    box(qx - 1, 33, pivotZ - 11, qx + 1, 41, pivotZ - 7, ironDark, 'iron');
  }

  // Heavy Forged-Iron Crank Pull-Lever Arm angled boldly forward-upward (+Z, +Y up to y=68!)
  const leverTipY = 67;
  const leverTipZ = pivotZ + 16;
  // Wide flared pivot boss clamped around axle
  sphere(cx, pivotY, pivotZ, 3.6, 4.4, 4.4, forgedIron, 'forged_metal');
  beam([cx, pivotY, pivotZ], [cx, leverTipY, leverTipZ], 2.2, 1.6, forgedIron, 'forged_metal');
  // Brass reinforcing rivets and decorative collar bands along lever shaft
  for (const frac of [0.35, 0.62, 0.85]) {
    const ry = lerp(pivotY, leverTipY, frac);
    const rz = lerp(pivotZ, leverTipZ, frac);
    sphere(cx, ry, rz, 2.3, 2.0, 2.2, brass, 'brass');
  }
  // Horizontal oak-and-brass T-bar pull handle grip (~0.60m wide!)
  beam([cx - 11, leverTipY, leverTipZ], [cx + 11, leverTipY, leverTipZ], 2.0, 2.0, oakGrip, 'timber');
  for (const hx of [-11, -5, 5, 11]) {
    sphere(cx + hx, leverTipY, leverTipZ, Math.abs(hx) === 11 ? 2.7 : 2.3, 2.5, 2.5, Math.abs(hx) === 11 ? brassBright : bronze, 'brass');
  }

  // Opposing Rear Counterweight Crank Arm + Cast-Bronze Ribbed Counterweight Drum
  const cwY = 50;
  const cwZ = pivotZ - 16;
  beam([cx + 7, pivotY, pivotZ], [cx + 7, cwY, cwZ], 1.8, 1.5, ironDark, 'iron');
  beam([cx + 1, pivotY, pivotZ], [cx + 7, pivotY, pivotZ], 1.9, 1.9, bronze, 'brass');
  // Chunky bulbous cast-bronze counterweight knob with forged-iron clamping band
  sphere(cx + 7, cwY, cwZ, 5.2, 5.4, 5.4, bronze, 'brass');
  for (let a = 0; a < 28; a += 1) {
    const ang = (a / 28) * Math.PI * 2;
    set(cx + 7 + Math.cos(ang) * 5.2, cwY + Math.sin(ang) * 5.3, cwZ, ironDark, 'iron');
    set(cx + 7, cwY + Math.sin(ang) * 5.3, cwZ + Math.cos(ang) * 5.2, brassBright, 'brass');
  }
  sphere(cx + 7, cwY, cwZ - 5.2, 2.2, 2.2, 1.6, brassBright, 'brass');

  // Side ratchet locking linkage rod tying axle to left gear bay
  beam([cx - 13, pivotY, pivotZ], [cx - 14, 21, cz - 2], 1.15, 1.15, bronze, 'brass');

  // =========================================================================
  // 4. Twin Flanking Cyan-Amber Status Rune Stone Pylons (x = ±22, y = 8..58)
  // =========================================================================
  for (const sx of [-1, 1]) {
    const isCyan = sx < 0;
    const px = cx + sx * 22;
    const pz = cz - 1;
    // Stepped carved basalt socket pedestal
    box(px - 5, 7, pz - 6, px + 5, 14, pz + 6, basaltXY, 'ashlar');
    box(px - 6, 15, pz - 7, px + 6, 17, pz + 7, carvedTrim, 'ashlar');
    // Brass conduit pipe tying plinth to main gear housing
    beam([cx + sx * 16, 13, pz], [px - sx * 3, 13, pz], 1.7, 1.7, bronze, 'brass');
    // Forged-iron claw prongs cradling the standing rune stone
    for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
      beam([px + ox, 16, pz + oz], [px + ox * 0.92, 34, pz + oz * 0.92], 1.15, 1.0, ironDark, 'iron');
    }
    // Iron clamping belt mid-way up rune stone
    for (let a = 0; a < 28; a += 1) {
      const ang = (a / 28) * Math.PI * 2;
      set(px + Math.cos(ang) * 4.4, 28, pz + Math.sin(ang) * 4.6, bronze, 'brass');
      set(px + Math.cos(ang) * 4.4, 29, pz + Math.sin(ang) * 4.6, ironDark, 'iron');
    }
    // Carved basalt upper cap frame crown on rear side so stone reads anchored & ancient
    beam([px, 16, pz - 4.8], [px, 47, pz - 4.6], 2.1, 1.8, basaltZY, 'ashlar');
    // Glowing vertical faceted rune stone (Left = Cyan, Right = Amber)
    if (isCyan) {
      drawRuneStone(px, 17, 52, pz, 0x0b68b8, 0xa8f2ff, 0x1fc4ff);
    } else {
      drawRuneStone(px, 17, 52, pz, 0xb85008, 0xfff09c, 0xffaa1c);
    }
    // Small brass cap tip ringing rune stone base
    box(px - 4, 17, pz - 4, px + 4, 18, pz + 4, brass, 'brass');
  }

  // =========================================================================
  // 5. Organic Moss Draping & Soil Pockets (never random confetti!)
  // =========================================================================
  const mossPads = [
    [cx - 24, 6, cz + 10, 6.2, 2.2, 5.2],
    [cx - 20, 6, cz - 14, 7.2, 2.5, 6.0],
    [cx + 18, 6, cz - 16, 6.5, 2.4, 5.5],
    [cx + 25, 6, cz + 8, 5.2, 2.0, 4.8],
    [cx - 10, 6, cz - 20, 6.4, 2.3, 4.5],
  ];
  for (const [mx, my, mz, rx, ry, rz] of mossPads) {
    sphere(mx, my - 0.5, mz, rx * 0.9, ry * 0.7, rz * 0.9, soilDark, 'soil');
    sphere(mx, my + 0.8, mz, rx, ry, rz, mossRich, 'foliage');
    sphere(mx - 1, my + 1.5, mz + 0.5, rx * 0.65, ry * 0.65, rz * 0.6, mossLight, 'foliage');
  }
  // Draped organic moss tendrils creeping up the left basalt housing flank & cornice lip
  strand(g, [
    [cx - 18, 8, cz - 8],
    [cx - 18, 16, cz - 10],
    [cx - 16, 26, cz - 11],
    [cx - 15, 34, cz - 9],
    [cx - 11, 35, cz - 4],
    [cx - 13, 35, cz + 5],
    [cx - 15, 30, cz + 8],
    [cx - 16, 24, cz + 9],
  ], mossRich, 1.35, 'foliage');
  strand(g, [
    [cx + 14, 35, cz - 10],
    [cx + 10, 35, cz - 12],
    [cx + 12, 28, cz - 13],
    [cx + 15, 20, cz - 12],
    [cx + 17, 11, cz - 13],
  ], mossLight, 1.25, 'foliage');
  // Small moss tuft draped over left rune-stone collar shoulder
  sphere(cx - 24, 17.5, cz - 4.5, 3.2, 1.8, 3.0, mossLight, 'foliage');
  sphere(cx - 26, 15.0, cz - 5.0, 2.2, 2.4, 2.0, mossRich, 'foliage');
  // Lush front-left cascading moss curtain spilling off cornice onto carved fascia lip
  strand(g, [
    [cx - 12, 35, cz + 9],
    [cx - 11, 32, cz + 10],
    [cx - 12, 27, cz + 10],
    [cx - 13, 22, cz + 11],
    [cx - 12, 16, cz + 11],
    [cx - 14, 10, cz + 12],
    [cx - 16, 7, cz + 14],
  ], mossLight, 1.35, 'foliage');
  sphere(cx - 12, 34, cz + 9.5, 3.2, 1.9, 1.8, mossRich, 'foliage');
  sphere(cx + 12, 34.5, cz + 8.5, 2.8, 1.6, 1.8, mossLight, 'foliage');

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
