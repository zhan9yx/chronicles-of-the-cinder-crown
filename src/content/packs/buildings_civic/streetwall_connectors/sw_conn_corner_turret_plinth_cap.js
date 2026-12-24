import { grid, paint, finish, dressedBlockColor } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'sw_conn_corner_turret_plinth_cap';
const VOXEL_SIZE = 0.0625;

const PLINTH_PALETTE = [0x63615d, 0x575551, 0x6f6c67, 0x4e4c49];
const ASHLAR_PALETTE = [0xaba293, 0xa09788, 0xb5ac9c, 0x958c7e, 0xa69d8e];
const QUOIN_PALETTE = [0x8c8376, 0x80786c, 0x968e80, 0x766e63];
const TRIM_PALETTE = [0xc5bcac, 0xb9b0a0, 0xcfc6b6, 0xada495];
const SLATE_PALETTE = [0x3b444f, 0x323a44, 0x45505c, 0x2d353e];
const TERRACOTTA_TRIM = [0x944f38, 0x854631, 0xa15941];
const WOOD_MULLION = [0x4c3426, 0x402c20, 0x583c2c];
const MOSS_PALETTE = [0x4a6338, 0x587243, 0x3d522e];

const ashlarXY = paint('ashlar', 0xa49b8c, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.07 });
const ashlarZY = paint('ashlar', 0x9e9586, { plane: 'zy', courseH: 6, blockD: 12, variance: 0.07 });

function hash2(a, b, seed = 61) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && ax + az <= Math.round(r * 1.42);
}

export function build(opts = {}) {
  const W = 80;
  const H = 152;
  const D = 80;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Corner outer face meets at (44, 44), facing (+X, +Z)
  const cx = 44;
  const cz = 44;
  const wallOuter = 44;
  const wallInner = 20;
  const wallTopY = 108;

  // Helper: check if (x, z) is inside L-shaped street-corner masonry walls
  function inLWall(x, z, padOut = 0, padIn = 0) {
    const inWingA = x >= 2 && x <= wallOuter + padOut && z >= wallInner - padIn && z <= wallOuter + padOut;
    const inWingB = z >= 2 && z <= wallOuter + padOut && x >= wallInner - padIn && x <= wallOuter + padOut;
    return inWingA || inWingB;
  }

  // 1. Grounded chamfered L-shaped base plinth (y = 0..22)
  for (let y = 0; y <= 22; y++) {
    const padOut = y <= 10 ? 3 : y <= 18 ? 2 : 1;
    const padIn = y <= 10 ? 1 : 0;
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        if (!inLWall(x, z, padOut, padIn)) continue;
        const h = hash2(x + z, y, 17);
        let col;
        let mat = 'stone';
        if (y >= 20) {
          col = TRIM_PALETTE[(x + z) % TRIM_PALETTE.length];
          mat = 'ashlar';
        } else {
          col = dressedBlockColor(x, y, z, {
            palette: PLINTH_PALETTE,
            courseH: 5,
            blockW: 10,
            blockD: 10,
            mortarHex: 0x3e3d3a,
          });
        }
        if (y <= 3 && (x === wallOuter + padOut || z === wallOuter + padOut) && h > 0.62) {
          col = MOSS_PALETTE[Math.floor(h * MOSS_PALETTE.length)];
          mat = 'foliage';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Main L-shaped ashlar masonry corner walls (y = 23..102)
  for (let y = 23; y <= 102; y++) {
    const course = Math.floor(y / 6);
    const quoinLen = (course & 1) === 0 ? 7 : 4;
    for (let z = 2; z <= wallOuter; z++) {
      for (let x = 2; x <= wallOuter; x++) {
        if (!inLWall(x, z, 0, 0)) continue;
        const onZFace = z === wallOuter || (z === wallInner && x <= wallInner);
        const onXFace = x === wallOuter || (x === wallInner && z <= wallInner) || x === 2;
        const nearCorner = x >= wallOuter - quoinLen && z >= wallOuter - quoinLen;
        const nearEndA = x < 2 + quoinLen && z >= wallInner;
        const nearEndB = z < 2 + quoinLen && x >= wallInner;
        let col;
        if (nearCorner || nearEndA || nearEndB) {
          col = dressedBlockColor(x, y, z, {
            palette: QUOIN_PALETTE,
            plane: onXFace ? 'zy' : 'xy',
            courseH: 6,
            blockW: 8,
            blockD: 8,
            mortarHex: 0x5c554c,
          });
        } else if (onZFace) {
          col = ashlarXY(x, y, z);
        } else if (onXFace) {
          col = ashlarZY(x, y, z);
        } else {
          col = ASHLAR_PALETTE[0];
        }
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // Proud quoin stones on outer wing ends and horizontal belt band at y = 60..63
  for (let y = 23; y <= 102; y++) {
    const course = Math.floor(y / 6);
    const quoinLen = (course & 1) === 0 ? 7 : 4;
    const isJoint = y % 6 === 0;
    const qc = isJoint ? 0x5c554c : QUOIN_PALETTE[course % QUOIN_PALETTE.length];
    // End of Wing A (+Z face)
    for (let x = 2; x < 2 + quoinLen; x++) {
      g.set(x, y, wallOuter + 1, qc, 'ashlar');
    }
    // End of Wing B (+X face)
    for (let z = 2; z < 2 + quoinLen; z++) {
      g.set(wallOuter + 1, y, z, qc, 'ashlar');
    }
  }

  // L-wall horizontal cornice & slate coping cap (y = 103..112)
  for (let z = 1; z <= wallOuter + 4; z++) {
    for (let x = 1; x <= wallOuter + 4; x++) {
      const inLower = inLWall(x, z, 2, 1);
      const inMid = inLWall(x, z, 3, 2);
      const inCap = inLWall(x, z, 1, 0);
      if (inLower) {
        g.set(x, 103, z, TRIM_PALETTE[1], 'ashlar');
        g.set(x, 104, z, TRIM_PALETTE[2], 'ashlar');
      }
      if (inMid) {
        g.set(x, 105, z, TRIM_PALETTE[0], 'ashlar');
        g.set(x, 106, z, TRIM_PALETTE[2], 'ashlar');
        g.set(x, 107, z, SLATE_PALETTE[(x + z) % SLATE_PALETTE.length], 'tile');
      }
      if (inCap) {
        g.set(x, 108, z, SLATE_PALETTE[(x + z + 1) % SLATE_PALETTE.length], 'tile');
        g.set(x, 109, z, SLATE_PALETTE[(x + z + 2) % SLATE_PALETTE.length], 'tile');
      }
    }
  }

  // Mid-wall horizontal limestone stringcourse on L-wings (y = 58..61)
  for (let y = 58; y <= 61; y++) {
    const pad = y === 59 || y === 60 ? 2 : 1;
    for (let z = 2; z <= wallOuter + pad; z++) {
      for (let x = 2; x <= wallOuter + pad; x++) {
        if (!inLWall(x, z, pad, 0)) continue;
        if (x > wallOuter || z > wallOuter) {
          g.set(x, y, z, TRIM_PALETTE[y === 60 ? 2 : 1], 'ashlar');
        }
      }
    }
  }

  // Subtle recessed blind arches / iron ties on both wings
  for (const ax of [14]) {
    g.box(ax - 1, 40, wallOuter + 1, ax + 1, 48, wallOuter + 1, 0x2b3036, 'iron');
    g.set(ax, 44, wallOuter + 2, 0x3b4148, 'forged_metal');
    g.box(ax - 1, 78, wallOuter + 1, ax + 1, 86, wallOuter + 1, 0x2b3036, 'iron');
    g.set(ax, 82, wallOuter + 2, 0x3b4148, 'forged_metal');
  }
  for (const az of [14]) {
    g.box(wallOuter + 1, 40, az - 1, wallOuter + 1, 48, az + 1, 0x2b3036, 'iron');
    g.set(wallOuter + 2, 44, az, 0x3b4148, 'forged_metal');
    g.box(wallOuter + 1, 78, az - 1, wallOuter + 1, 86, az + 1, 0x2b3036, 'iron');
    g.set(wallOuter + 2, 82, az, 0x3b4148, 'forged_metal');
  }

  // 3. Corbeled octagonal stone corbel rings under turret bay (y = 36..62)
  for (let y = 36; y <= 62; y++) {
    const t = (y - 36) / 26;
    const baseR = 9 + t * 9.5;
    const r = Math.round(baseR);
    const isRing = y === 42 || y === 48 || y === 54 || y === 61 || y === 62;
    const ringR = isRing ? r + 1 : r;
    for (let dz = -ringR; dz <= ringR; dz++) {
      for (let dx = -ringR; dx <= ringR; dx++) {
        if (!inOctagon(dx, dz, ringR)) continue;
        // Carved vertical chamfered corbel ribs between rings
        const onOuter = !inOctagon(dx, dz, ringR - 1);
        const col = isRing
          ? TRIM_PALETTE[(dx + dz + 20) % TRIM_PALETTE.length]
          : onOuter
            ? QUOIN_PALETTE[(y + Math.abs(dx) + Math.abs(dz)) % QUOIN_PALETTE.length]
            : ASHLAR_PALETTE[0];
        g.set(cx + dx, y, cz + dz, col, 'ashlar');
      }
    }
  }

  // 4. Corbeled octagonal stone turret / oriel bay (y = 63..105, outer radius 18)
  const turretR = 18;
  const turretInnerR = 13;
  for (let y = 63; y <= 105; y++) {
    for (let dz = -turretR; dz <= turretR; dz++) {
      for (let dx = -turretR; dx <= turretR; dx++) {
        if (!inOctagon(dx, dz, turretR)) continue;
        const isInterior = inOctagon(dx, dz, turretInnerR);
        if (isInterior) {
          // Leave interior hollow with a floor at y=63..65 and ceiling at y=104..105
          if (y <= 65 || y >= 104) {
            g.set(cx + dx, y, cz + dz, 0x5c5349, 'ashlar');
          }
          continue;
        }
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        // Corner pilaster ribs on octagonal vertices
        const isRib = (ax === turretR && az === Math.round(turretR * 0.42)) ||
                      (az === turretR && ax === Math.round(turretR * 0.42)) ||
                      Math.abs(ax - Math.round(turretR * 0.42)) <= 1 && az >= turretR - 1 ||
                      Math.abs(az - Math.round(turretR * 0.42)) <= 1 && ax >= turretR - 1;
        let col;
        if (isRib) {
          col = TRIM_PALETTE[(y >> 2) % TRIM_PALETTE.length];
        } else if (y === 63 || y === 64 || y === 104 || y === 105) {
          col = TRIM_PALETTE[(dx + dz + 40) % TRIM_PALETTE.length];
        } else {
          col = dressedBlockColor(cx + dx, y, cz + dz, {
            palette: ASHLAR_PALETTE,
            courseH: 6,
            blockW: 8,
            blockD: 8,
            mortarHex: 0x6c655b,
          });
        }
        g.set(cx + dx, y, cz + dz, col, 'ashlar');
      }
    }
  }

  // Interior warm rune lantern hanging at center of turret so glass windows catch gentle warmth
  g.box(cx - 1, 76, cz - 1, cx + 1, 86, cz + 1, 0xffcf70, 'emissive_rune');
  g.box(cx - 2, 75, cz - 2, cx + 2, 75, cz + 2, 0x2b3036, 'iron');
  g.box(cx - 1, 87, cz - 1, cx + 1, 104, cz + 1, 0x2b3036, 'iron');

  // 5. Recessed mullioned glass windows on outward octagonal facets (y = 72..94)
  // Facet +Z (south), Facet +X (east), Facet +X/+Z (southeast diagonal)
  function carveOrthoWindow(axis, sign) {
    const winHalfW = 4;
    const winY0 = 73;
    const winY1 = 94;
    for (let y = winY0; y <= winY1; y++) {
      for (let u = -winHalfW; u <= winHalfW; u++) {
        const isMullion = u === 0 || y === 83;
        for (let depth = turretInnerR + 1; depth <= turretR; depth++) {
          const x = axis === 'x' ? cx + sign * depth : cx + u;
          const z = axis === 'z' ? cz + sign * depth : cz + u;
          if (depth === turretInnerR + 2) {
            if (isMullion) {
              g.set(x, y, z, WOOD_MULLION[0], 'timber');
            } else {
              g.set(x, y, z, 0x9fc0cc, 'glass');
            }
          } else {
            g.clearBox(x, y, z, x, y, z);
          }
        }
      }
    }
    // Stone window sill and lintel hood
    for (let u = -winHalfW - 1; u <= winHalfW + 1; u++) {
      for (let depth = turretR - 1; depth <= turretR + 1; depth++) {
        const sx = axis === 'x' ? cx + sign * depth : cx + u;
        const sz = axis === 'z' ? cz + sign * depth : cz + u;
        g.set(sx, winY0 - 1, sz, TRIM_PALETTE[2], 'ashlar');
        g.set(sx, winY1 + 1, sz, TRIM_PALETTE[2], 'ashlar');
        if (depth <= turretR) {
          g.set(sx, winY0 - 2, sz, TRIM_PALETTE[1], 'ashlar');
          g.set(sx, winY1 + 2, sz, TRIM_PALETTE[0], 'ashlar');
        }
      }
    }
  }

  carveOrthoWindow('z', 1);
  carveOrthoWindow('x', 1);
  carveOrthoWindow('z', -1);
  carveOrthoWindow('x', -1);

  // Diagonal (+X, +Z) hero corner facet window
  const diagDist = Math.round(turretR * 1.42);
  for (let y = 73; y <= 94; y++) {
    for (let t = -4; t <= 4; t++) {
      const isMullion = t === 0 || y === 83;
      for (let dOff = -4; dOff <= 0; dOff++) {
        const sum = diagDist + dOff;
        const bx = cx + Math.floor((sum + t) / 2);
        const bz = cz + Math.ceil((sum - t) / 2);
        if (dOff === -3) {
          g.set(bx, y, bz, isMullion ? WOOD_MULLION[0] : 0xa6c6d2, isMullion ? 'timber' : 'glass');
        } else {
          g.clearBox(bx, y, bz, bx, y, bz);
        }
      }
    }
  }
  // Diagonal sill & lintel
  for (let t = -5; t <= 5; t++) {
    for (let dOff = -1; dOff <= 1; dOff++) {
      const sum = diagDist + dOff;
      const bx = cx + Math.floor((sum + t) / 2);
      const bz = cz + Math.ceil((sum - t) / 2);
      g.set(bx, 72, bz, TRIM_PALETTE[2], 'ashlar');
      g.set(bx, 95, bz, TRIM_PALETTE[2], 'ashlar');
    }
  }

  // 6. Upper molded turret cornice & corbel dentils (y = 106..110)
  for (let y = 106; y <= 110; y++) {
    const r = y === 106 ? 19 : y === 107 ? 20 : y === 108 ? 21 : 22;
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (!inOctagon(dx, dz, r)) continue;
        if (y === 106 && ((dx + dz) & 1) === 0 && !inOctagon(dx, dz, r - 1)) continue;
        const isTerracotta = y === 109;
        const col = isTerracotta
          ? TERRACOTTA_TRIM[(dx + dz + 40) % TERRACOTTA_TRIM.length]
          : TRIM_PALETTE[(dx + dz + 40) % TRIM_PALETTE.length];
        g.set(cx + dx, y, cz + dz, col, isTerracotta ? 'tile' : 'ashlar');
      }
    }
  }

  // 7. Steep octagonal conical slate roof cap (y = 111..140)
  for (let y = 111; y <= 140; y++) {
    const t = (y - 111) / 29;
    const r = Math.max(1, Math.round(21.5 * (1 - t)));
    const isEaveTrim = y === 111 || y === 112;
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (!inOctagon(dx, dz, r)) continue;
        const onOuter = y <= 136 ? !inOctagon(dx, dz, Math.max(0, r - 2)) : true;
        if (!onOuter && y < 138) continue;
        let col;
        let mat = 'tile';
        if (isEaveTrim) {
          col = TERRACOTTA_TRIM[(y + dx + dz + 60) % TERRACOTTA_TRIM.length];
        } else {
          // Subtle octagonal ridge seam shading
          const rowBand = Math.floor((y - 111) / 3) & 1;
          const ax = Math.abs(dx);
          const az = Math.abs(dz);
          const onRidge = ax === 0 || az === 0 || Math.abs(ax - az) <= 0;
          col = onRidge ? 0x262d36 : SLATE_PALETTE[(rowBand + ((dx + dz + 60) % 2)) % SLATE_PALETTE.length];
        }
        g.set(cx + dx, y, cz + dz, col, mat);
      }
    }
  }

  // Solid roof peak plug + brass finial (y = 139..150, 100% connected)
  g.box(cx - 1, 139, cz - 1, cx + 1, 141, cz + 1, 0x383f47, 'iron');
  g.box(cx - 1, 142, cz - 1, cx + 1, 142, cz + 1, 0xa8823c, 'brass');
  g.set(cx, 143, cz, 0xc29b4a, 'brass');
  g.box(cx - 1, 144, cz - 1, cx + 1, 145, cz + 1, 0xd4ad57, 'brass');
  g.set(cx, 146, cz, 0xc29b4a, 'brass');
  g.set(cx, 147, cz, 0xc29b4a, 'brass');
  g.set(cx, 148, cz, 0xdfb962, 'brass');
  g.set(cx, 149, cz, 0xe8c775, 'brass');
  g.set(cx, 150, cz, 0xf0d68a, 'brass');

  return finish(ASSET_ID, g, opts, {
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export const entry = Object.freeze({
  id: ASSET_ID,
  name: 'Corner Turret Oriel Plinth Join',
  nameZh: '街角八角石砌挑窗转角墙',
  category: 'building',
  subGroup: 'corner_join',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  build,
});

export default entry;
