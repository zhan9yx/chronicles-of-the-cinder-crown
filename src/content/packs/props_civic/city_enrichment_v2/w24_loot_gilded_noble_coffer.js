import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_loot_gilded_noble_coffer';
const VS = 0.010;
const MAT_KEYS = ['timber', 'endgrain', 'brass', 'metal', 'glaze', 'silk', 'forged_metal'];

const C = Object.freeze({
  walnutBase: 0x3f2619,
  walnutLight: 0x563522,
  walnutDark: 0x2a180f,
  walnutPanel: 0x311d13,
  brassBase: 0xc89b38,
  brassBright: 0xe7c364,
  brassDark: 0x87651d,
  velvet: 0x7d141e,
  velvetDark: 0x4f0b12,
  ruby: 0xcf2938,
  rubyHi: 0xf06572,
  keyhole: 0x121316,
  steel: 0x3d424a,
});

function hash3(x, y, z, s = 19) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * k);
  return (r << 16) | (g << 8) | bl;
}

function buildGrid() {
  const dimX = 104;
  const dimY = 74;
  const dimZ = 68;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MAT_KEYS,
  });

  const paintWalnutXY = paint('timber', C.walnutBase, { plane: 'xy', plankW: 7, plankLen: 40, variance: 0.06, mortar: false });
  const paintWalnutZY = paint('timber', C.walnutBase, { plane: 'zy', plankW: 7, plankLen: 32, variance: 0.06, mortar: false });
  const paintWalnutXZ = paint('timber', C.walnutBase, { plane: 'xz', plankW: 6, plankLen: 40, variance: 0.06, grainAxis: 'x', mortar: false });
  const paintBrass = paint('metal', C.brassBase, { variance: 0.05 });

  const cx = 52;
  const cz = 34;

  function walnut(x, y, z, plane, recessed = false) {
    let col = plane === 'xy' ? paintWalnutXY(x, y, z) : plane === 'zy' ? paintWalnutZY(x, y, z) : paintWalnutXZ(x, y, z);
    if (recessed) col = mixHex(col, C.walnutPanel, 0.55);
    else if (hash3(x >> 1, y >> 1, z >> 1, 29) > 0.85) col = mixHex(col, C.walnutLight, 0.14);
    return col;
  }

  function brass(x, y, z, bright = false, dark = false) {
    let col = paintBrass(x, y, z);
    if (bright) col = mixHex(col, C.brassBright, 0.45);
    else if (dark) col = mixHex(col, C.brassDark, 0.45);
    return col;
  }

  // 1. Turned corner claw/ball feet (y = 0..7)
  const footCenters = [
    [18, 17],
    [86, 17],
    [18, 51],
    [86, 51],
  ];
  for (const [fx, fz] of footCenters) {
    const profile = [
      { y: 0, r: 4.5, mat: 'brass', c: C.brassDark },
      { y: 1, r: 5.2, mat: 'brass', c: C.brassBase },
      { y: 2, r: 5.8, mat: 'timber', c: C.walnutDark },
      { y: 3, r: 6.2, mat: 'timber', c: C.walnutBase },
      { y: 4, r: 5.4, mat: 'timber', c: C.walnutLight },
      { y: 5, r: 4.0, mat: 'brass', c: C.brassBright },
      { y: 6, r: 4.6, mat: 'brass', c: C.brassBase },
      { y: 7, r: 5.6, mat: 'timber', c: C.walnutDark },
    ];
    for (const ring of profile) {
      const rr = ring.r * ring.r;
      const ri = Math.ceil(ring.r);
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dz * dz <= rr) {
            const tx = fx + dx;
            const tz = fz + dz;
            const edge = dx * dx + dz * dz >= (ring.r - 1.0) * (ring.r - 1.0);
            const col = ring.mat === 'brass'
              ? brass(tx, ring.y, tz, edge && ring.y === 5, !edge && ring.y === 0)
              : mixHex(ring.c, C.walnutDark, edge ? 0.15 : 0);
            g.set(tx, ring.y, tz, col, ring.mat);
          }
        }
      }
    }
  }

  // 2. Stepped architectural plinth base molding (y = 7..12)
  const xMin = 13;
  const xMax = 91;
  const zMin = 14;
  const zMax = 54;

  for (let y = 7; y <= 12; y++) {
    const ext = y === 7 ? 1 : y === 8 ? 3 : y === 9 ? 2 : y === 10 ? 2 : y === 11 ? 1 : 0;
    const x0 = xMin - ext;
    const x1 = xMax + ext;
    const z0 = zMin - ext;
    const z1 = zMax + ext;
    const isBrassRow = y === 9 || y === 11;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        if (y > 8 && x > x0 + 3 && x < x1 - 3 && z > z0 + 3 && z < z1 - 3) continue;
        const onPerim = x === x0 || x === x1 || z === z0 || z === z1;
        if (isBrassRow && onPerim) {
          const bead = ((x + z) & 1) === 0 && y === 9;
          g.set(x, y, z, brass(x, y, z, bead, y === 11), 'brass');
        } else {
          const plane = (x === x0 || x === x1) ? 'zy' : (z === z0 || z === z1) ? 'xy' : 'xz';
          g.set(x, y, z, walnut(x, y, z, plane, y === 10), 'timber');
        }
      }
    }
  }

  // 3. Main dark walnut body with recessed panel bays (y = 13..37)
  for (let y = 13; y <= 37; y++) {
    for (let z = zMin; z <= zMax; z++) {
      for (let x = xMin; x <= xMax; x++) {
        if (x > xMin + 3 && x < xMax - 3 && z > zMin + 3 && z < zMax - 3 && y < 35) continue;
        const onFront = z === zMax;
        const onBack = z === zMin;
        const onLeft = x === xMin;
        const onRight = x === xMax;

        // Recessed front panels (2 bays flanking lock escutcheon)
        if (onFront && y >= 16 && y <= 33) {
          const inLeftBay = x >= 21 && x <= 42;
          const inRightBay = x >= 62 && x <= 83;
          if (inLeftBay || inRightBay) {
            const inner = ((x >= 23 && x <= 40) || (x >= 64 && x <= 81)) && y >= 18 && y <= 31;
            if (inner) {
              g.set(x, y, z - 1, walnut(x, y, z - 1, 'xy', true), 'timber');
              // Subtle gilded inner corner diamond accents
              continue;
            }
            // Stepped brass relief frame
            const bead = ((x + y) & 1) === 0;
            g.set(x, y, z, brass(x, y, z, bead, !bead), 'brass');
            continue;
          }
        }
        // Recessed back panels (3 bays)
        if (onBack && y >= 16 && y <= 33) {
          const inBay = (x >= 20 && x <= 38) || (x >= 43 && x <= 61) || (x >= 66 && x <= 84);
          if (inBay) {
            const inner = ((x >= 22 && x <= 36) || (x >= 45 && x <= 59) || (x >= 68 && x <= 82)) && y >= 18 && y <= 31;
            if (inner) {
              g.set(x, y, z + 1, walnut(x, y, z + 1, 'xy', true), 'timber');
              continue;
            }
            const bead = ((x + y) & 1) === 0;
            g.set(x, y, z, brass(x, y, z, bead, !bead), 'brass');
            continue;
          }
        }
        // Recessed side panels (-X and +X)
        if ((onLeft || onRight) && y >= 16 && y <= 33 && z >= 21 && z <= 47) {
          const inner = z >= 23 && z <= 45 && y >= 18 && y <= 31;
          const dir = onLeft ? 1 : -1;
          if (inner) {
            g.set(x + dir, y, z, walnut(x + dir, y, z, 'zy', true), 'timber');
            continue;
          }
          const bead = ((z + y) & 1) === 0;
          g.set(x, y, z, brass(x, y, z, bead, !bead), 'brass');
          continue;
        }

        if (onFront || onBack) {
          g.set(x, y, z, walnut(x, y, z, 'xy', false), 'timber');
        } else if (onLeft || onRight) {
          g.set(x, y, z, walnut(x, y, z, 'zy', false), 'timber');
        } else {
          g.set(x, y, z, walnut(x, y, z, 'xz', false), 'timber');
        }
      }
    }
  }

  // Crimson velvet/silk diamond inlays centered in front & back panel bays
  for (const bx of [31, 73]) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man <= 3) {
          const mat = man === 3 ? 'brass' : man <= 1 ? 'glaze' : 'silk';
          const col = man === 3 ? C.brassBright : man === 0 ? C.rubyHi : man === 1 ? C.ruby : C.velvet;
          g.set(bx + dx, 25 + dy, zMax - 1, col, mat);
        }
      }
    }
  }
  for (const bx of [29, 52, 75]) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man <= 3) {
          const mat = man === 3 ? 'brass' : man <= 1 ? 'glaze' : 'silk';
          const col = man === 3 ? C.brassBright : man === 0 ? C.rubyHi : man === 1 ? C.ruby : C.velvet;
          g.set(bx + dx, 25 + dy, zMin + 1, col, mat);
        }
      }
    }
  }

  // 4. Stepped upper cornice molding between body and lid (y = 37..42)
  for (let y = 37; y <= 42; y++) {
    const ext = y === 37 ? 1 : y === 38 ? 2 : y === 39 ? 3 : y === 40 ? 3 : y === 41 ? 2 : 1;
    const x0 = xMin - ext;
    const x1 = xMax + ext;
    const z0 = zMin - ext;
    const z1 = zMax + ext;
    const isBrass = y === 38 || y === 40;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        if (y < 41 && x > x0 + 4 && x < x1 - 4 && z > z0 + 4 && z < z1 - 4) continue;
        const onPerim = x === x0 || x === x1 || z === z0 || z === z1;
        if (isBrass && onPerim) {
          const bead = y === 40 && ((x + z) & 1) === 0;
          g.set(x, y, z, brass(x, y, z, bead, y === 38), 'brass');
        } else {
          const plane = (x === x0 || x === x1) ? 'zy' : (z === z0 || z === z1) ? 'xy' : 'xz';
          g.set(x, y, z, walnut(x, y, z, plane, y === 39), 'timber');
        }
      }
    }
  }

  // 5. High regal crown-domed / double-chamfered dark walnut lid (y = 42..63)
  const lidBaseZ = 21;
  const lidBaseX = 40;
  for (let y = 42; y <= 62; y++) {
    const t = (y - 42) / 20;
    // Ogee/domed double chamfer curve
    const insetZ = Math.round(Math.pow(t, 1.35) * 14 + (t > 0.72 ? (t - 0.72) * 10 : 0));
    const insetX = Math.round(Math.pow(t, 1.6) * 10);
    const x0 = cx - lidBaseX + insetX;
    const x1 = cx + lidBaseX - insetX;
    const z0 = cz - lidBaseZ + insetZ;
    const z1 = cz + lidBaseZ - insetZ;
    const isTrimStep = y === 49 || y === 56 || y === 62;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        if (y < 61 && x > x0 + 2 && x < x1 - 2 && z > z0 + 2 && z < z1 - 2) continue;
        const onPerim = x === x0 || x === x1 || z === z0 || z === z1;
        if (isTrimStep && onPerim) {
          g.set(x, y, z, brass(x, y, z, y === 62 || ((x + z) & 1) === 0, false), 'brass');
        } else if (y === 62) {
          g.set(x, y, z, brass(x, y, z, Math.abs(z - cz) <= 1, false), 'brass');
        } else {
          const plane = (x === x0 || x === x1) ? 'zy' : 'xz';
          g.set(x, y, z, walnut(x, y, z, plane, false), 'timber');
        }
      }
    }
  }

  // Regal crimson velvet cushion panel inset on top of lid crown (y = 62..63)
  for (let x = cx - 26; x <= cx + 26; x++) {
    for (let z = cz - 3; z <= cz + 3; z++) {
      const border = Math.abs(x - cx) === 26 || Math.abs(z - cz) === 3;
      if (border) {
        g.set(x, 63, z, brass(x, 63, z, ((x + z) & 1) === 0, false), 'brass');
      } else {
        g.set(x, 63, z, (x + z) % 7 === 0 ? C.ruby : C.velvet, 'silk');
      }
    }
  }
  // Central brass crest ridge finial & flanking tiny turned knobs on lid crown
  for (const fx of [cx - 28, cx, cx + 28]) {
    g.set(fx, 63, cz, C.brassBase, 'brass');
    g.set(fx, 64, cz, C.brassBright, 'brass');
    g.set(fx, 64, cz - 1, C.brassBase, 'brass');
    g.set(fx, 64, cz + 1, C.brassBase, 'brass');
    g.set(fx + 1, 64, cz, C.brassBase, 'brass');
    g.set(fx - 1, 64, cz, C.brassBase, 'brass');
    g.set(fx, 65, cz, fx === cx ? C.rubyHi : C.brassBright, fx === cx ? 'glaze' : 'brass');
    if (fx === cx) g.set(fx, 66, cz, C.brassBright, 'brass');
  }

  // 6. Vertical gilded brass corner pilasters & arched lid ribs
  const pilasterXs = [xMin, xMax];
  for (const px of pilasterXs) {
    const outX = px === xMin ? -1 : 1;
    for (const pz of [zMin, zMax]) {
      const outZ = pz === zMin ? -1 : 1;
      for (let y = 12; y <= 38; y++) {
        g.set(px + outX, y, pz, brass(px, y, pz, y % 4 === 0, false), 'brass');
        g.set(px, y, pz + outZ, brass(px, y, pz, y % 4 === 0, false), 'brass');
        g.set(px + outX, y, pz + outZ, brass(px, y, pz, true, false), 'brass');
      }
    }
  }
  // Two ornate arched gilded brass ribs wrapping over the domed lid
  for (const rx of [25, 45, 59, 79]) {
    const wide = rx === 25 || rx === 79 ? 1 : 0;
    for (let dx = -wide; dx <= wide; dx++) {
      const bx = rx + dx;
      const isEdge = Math.abs(dx) === wide;
      // Front/back vertical strap below lid
      for (let y = 12; y <= 42; y++) {
        const ext = y >= 39 && y <= 40 ? 3 : y === 38 || y === 41 ? 2 : 1;
        g.set(bx, y, zMax + ext, brass(bx, y, zMax, isEdge, !isEdge && y % 3 === 0), 'brass');
        g.set(bx, y, zMin - ext, brass(bx, y, zMin, isEdge, !isEdge && y % 3 === 0), 'brass');
      }
      // Follow lid profile over the top
      for (let y = 42; y <= 62; y++) {
        const t = (y - 42) / 20;
        const insetZ = Math.round(Math.pow(t, 1.35) * 14 + (t > 0.72 ? (t - 0.72) * 10 : 0));
        const z0 = cz - lidBaseZ + insetZ - 1;
        const z1 = cz + lidBaseZ - insetZ + 1;
        g.set(bx, y, z0, brass(bx, y, z0, isEdge, y % 4 === 0), 'brass');
        g.set(bx, y, z1, brass(bx, y, z1, isEdge, y % 4 === 0), 'brass');
        if (y === 62) {
          for (let z = z0; z <= z1; z++) {
            g.set(bx, 63, z, brass(bx, 63, z, isEdge, false), 'brass');
          }
        }
      }
    }
  }

  // 7. Inlaid heraldic lock plate with keyhole & crimson velvet/glaze jewel inlay (+Z)
  const frontZ = zMax + 2;
  for (let y = 21; y <= 40; y++) {
    const hw = y >= 35 ? 7 : y >= 27 ? 8 : Math.max(2, 8 - (27 - y));
    for (let x = cx - hw; x <= cx + hw; x++) {
      const border = Math.abs(x - cx) === hw || y === 21 || y === 40;
      if (border) {
        g.set(x, y, frontZ + 1, brass(x, y, frontZ + 1, ((x + y) & 1) === 0, false), 'brass');
        g.set(x, y, frontZ, C.brassDark, 'brass');
      } else {
        g.set(x, y, frontZ, C.velvet, 'silk');
        g.set(x, y, frontZ - 1, C.velvetDark, 'silk');
      }
    }
  }
  // Ornate brass crown crest above lock plate
  for (let dx = -5; dx <= 5; dx++) {
    g.set(cx + dx, 41, frontZ + 1, C.brassBright, 'brass');
    if (Math.abs(dx) === 4 || Math.abs(dx) === 0) {
      g.set(cx + dx, 42, frontZ + 1, C.brassBright, 'brass');
      g.set(cx + dx, 43, frontZ + 1, dx === 0 ? C.rubyHi : C.brassBright, dx === 0 ? 'glaze' : 'brass');
    }
  }
  // Faceted ruby cabochon jewel in upper shield field
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) {
        const hi = dx <= 0 && dy >= 0;
        g.set(cx + dx, 34 + dy, frontZ + 1, hi ? C.rubyHi : C.ruby, 'glaze');
        g.set(cx + dx, 34 + dy, frontZ, C.velvetDark, 'silk');
      }
    }
  }
  // Gilded keyhole bezel & recessed dark keyhole
  for (let y = 24; y <= 29; y++) {
    for (let x = cx - 2; x <= cx + 2; x++) {
      if ((y === 24 || y === 29) && Math.abs(x - cx) === 2) continue;
      g.set(x, y, frontZ + 1, C.brassBright, 'brass');
    }
  }
  g.set(cx, 28, frontZ + 1, C.keyhole, 'forged_metal');
  g.set(cx, 27, frontZ + 1, C.keyhole, 'forged_metal');
  g.set(cx, 26, frontZ + 1, C.keyhole, 'forged_metal');
  g.set(cx - 1, 25, frontZ + 1, C.keyhole, 'forged_metal');
  g.set(cx, 25, frontZ + 1, C.keyhole, 'forged_metal');
  g.set(cx + 1, 25, frontZ + 1, C.keyhole, 'forged_metal');

  // 8. Ornate curved gilded brass side handles (-X and +X)
  for (const [sideX, outDir] of [[xMin, -1], [xMax, 1]]) {
    // Anchor stem through recessed panel (sideX - outDir -> sideX + outDir)
    for (let y = 24; y <= 29; y++) {
      for (let z = cz - 8; z <= cz + 8; z++) {
        const dist = Math.hypot((y - 26.5) * 1.1, (z - cz) * 0.65);
        if (dist <= 5.2) {
          g.set(sideX - outDir, y, z, C.brassDark, 'brass');
          g.set(sideX, y, z, C.brassBase, 'brass');
        }
      }
    }
    // Scrolled rosette backplate flush on side panel face
    for (let y = 22; y <= 31; y++) {
      for (let z = cz - 9; z <= cz + 9; z++) {
        const dist = Math.hypot((y - 26.5) * 1.1, (z - cz) * 0.65);
        if (dist <= 5.5) {
          const edge = dist >= 4.0;
          g.set(sideX + outDir, y, z, brass(sideX + outDir, y, z, edge, !edge), 'brass');
        }
      }
    }
    // Central ruby cabochon boss on side rosette
    g.set(sideX + outDir * 2, 26, cz, C.rubyHi, 'glaze');
    g.set(sideX + outDir * 2, 27, cz, C.ruby, 'glaze');
    g.set(sideX + outDir * 2, 26, cz - 1, C.ruby, 'glaze');
    g.set(sideX + outDir * 2, 26, cz + 1, C.ruby, 'glaze');
    // Curved bail handle mounts anchored solidly into rosette
    for (const lz of [cz - 7, cz + 7]) {
      for (let d = -1; d <= 3; d++) {
        g.set(sideX + outDir * d, 26, lz, C.brassBright, 'brass');
        g.set(sideX + outDir * d, 25, lz, C.brassBase, 'brass');
      }
    }
    // Continuous 6-connected swept brass bail arc
    let prevY = 25;
    let prevPull = 3;
    for (let z = cz - 7; z <= cz + 7; z++) {
      const zn = (z - cz) / 7;
      const dropY = Math.round(25 - 6 * (1 - zn * zn * 0.85));
      const pull = Math.round(3 + 1.5 * (1 - zn * zn * 0.5));
      const yLo = Math.min(prevY, dropY);
      const yHi = Math.max(prevY, dropY);
      for (let y = yLo; y <= yHi; y++) {
        g.set(sideX + outDir * pull, y, z, brass(sideX, y, z, true, false), 'brass');
        g.set(sideX + outDir * prevPull, y, z, C.brassDark, 'brass');
      }
      g.set(sideX + outDir * pull, dropY - 1, z, C.brassDark, 'brass');
      if (Math.abs(z - cz) <= 3) {
        g.set(sideX + outDir * (pull + 1), dropY, z, C.brassBright, 'brass');
        g.set(sideX + outDir * (pull + 1), dropY - 1, z, C.brassBase, 'brass');
      }
      prevY = dropY;
      prevPull = pull;
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(ctx = {}) {
  const g = buildGrid();
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 0.92,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  return handle;
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Gilded Noble Coffer',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec: {
    silhouette: 'tall crown-domed dark walnut coffer on turned claw-ball feet with recessed gilded panels, relief brass beading, crimson velvet & ruby heraldic lock plate, and curved brass bail handles',
    materialKeys: MAT_KEYS,
    voxelSizeMeters: VS,
    palette: C,
  },
};

export const entries = [entry];
export default build;
