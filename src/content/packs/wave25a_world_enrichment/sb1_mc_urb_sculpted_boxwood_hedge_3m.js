import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_urb_sculpted_boxwood_hedge_3m';

const VS = 0.025;
const SX = 124;
const SY = 58;
const SZ = 42;

const MATERIAL_KEYS = ['ashlar', 'soil', 'timber', 'foliage', 'stone'];

function hash3(x, y, z, seed = 11) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
}

export const spec = {
  id: entryId,
  name: '3米精剪阶冠黄杨绿篱',
  nameEn: 'Sculpted Stepped-Crown Boxwood Hedge 3m',
  category: 'flora',
  voxelSizeMeters: VS,
  bounds: {
    min: { x: -1.5, y: 0, z: -0.475 },
    max: { x: 1.5, y: 1.35, z: 0.475 },
  },
  footprintMeters: { width: 3.0, depth: 0.95, height: 1.35 },
  tags: ['urban', 'hedge', 'boxwood', 'planter', 'topiary', 'flora', 'wave25a'],
};

function buildGrid() {
  const g = new VoxelCraftGrid(SX, SY, SZ, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  const paintStoneXY = paint('ashlar', 0xbcb3a1, { plane: 'xy', blockW: 12, courseH: 5, seed: 41 });
  const paintStoneZY = paint('ashlar', 0xb4aa97, { plane: 'zy', blockW: 10, courseH: 5, seed: 43 });
  const paintStoneXZ = paint('ashlar', 0xcac0ad, { plane: 'xz', blockW: 12, blockD: 8, seed: 47 });
  const paintBaseStoneXY = paint('ashlar', 0x9b9282, { plane: 'xy', blockW: 14, courseH: 4, seed: 53 });
  const paintWood = paint('timber', 0x5f4631, { plane: 'xy', plankW: 3, plankLen: 12 });

  // Dressed stone planter border (centered: x=2..121 => 120 vox = 3.0m, z=2..39 => 38 vox = 0.95m)
  const px0 = 2;
  const px1 = 121;
  const pz0 = 2;
  const pz1 = 39;

  // Solid base foundation plinth seated firmly at y = 0..2
  for (let y = 0; y <= 2; y += 1) {
    for (let z = pz0; z <= pz1; z += 1) {
      for (let x = px0; x <= px1; x += 1) {
        const edgeX = x === px0 || x === px1;
        const edgeZ = z === pz0 || z === pz1;
        if (y === 2 && (edgeX || edgeZ)) continue; // stepped chamfer into main wall
        const col = y === 2
          ? paintStoneXZ(x, y, z)
          : (edgeX ? paintStoneZY(x, y, z) : paintBaseStoneXY(x, y, z));
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // Main planter walls y = 3..12 (hollow interior for soil bed)
  const wx0 = px0 + 1;
  const wx1 = px1 - 1;
  const wz0 = pz0 + 1;
  const wz1 = pz1 - 1;
  const wallThick = 4;

  for (let y = 3; y <= 12; y += 1) {
    for (let z = wz0; z <= wz1; z += 1) {
      for (let x = wx0; x <= wx1; x += 1) {
        const isWall = x < wx0 + wallThick || x > wx1 - wallThick || z < wz0 + wallThick || z > wz1 - wallThick;
        if (!isWall) continue;
        // Subtle recessed decorative panel band on front/back faces (y = 5..10)
        const onFrontBack = z === wz0 || z === wz1;
        const inPanelX = (x >= 14 && x <= 53) || (x >= 70 && x <= 109);
        if (onFrontBack && y >= 5 && y <= 10 && inPanelX) continue;
        const sideWall = x < wx0 + 2 || x > wx1 - 2;
        const col = sideWall ? paintStoneZY(x, y, z) : paintStoneXY(x, y, z);
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // Corner pilasters and center pilasters (proud by 1 voxel for strong architectural relief)
  const pilasterRangesX = [
    [px0 + 1, px0 + 8],
    [57, 66],
    [px1 - 8, px1 - 1],
  ];
  for (const [bx0, bx1] of pilasterRangesX) {
    for (let y = 2; y <= 13; y += 1) {
      for (let x = bx0; x <= bx1; x += 1) {
        g.set(x, y, pz0, paintStoneXY(x, y, pz0), 'ashlar');
        g.set(x, y, pz1, paintStoneXY(x, y, pz1), 'ashlar');
      }
    }
  }
  // End pilasters on -X / +X
  for (let y = 2; y <= 13; y += 1) {
    for (let z = pz0 + 1; z <= pz0 + 7; z += 1) {
      g.set(px0, y, z, paintStoneZY(px0, y, z), 'ashlar');
      g.set(px1, y, z, paintStoneZY(px1, y, z), 'ashlar');
    }
    for (let z = pz1 - 7; z <= pz1 - 1; z += 1) {
      g.set(px0, y, z, paintStoneZY(px0, y, z), 'ashlar');
      g.set(px1, y, z, paintStoneZY(px1, y, z), 'ashlar');
    }
  }

  // Chamfered coping cap lip around the top of the planter (y = 13..15)
  for (let y = 13; y <= 15; y += 1) {
    const inset = y === 15 ? 1 : 0;
    const cx0 = px0 + inset;
    const cx1 = px1 - inset;
    const cz0 = pz0 + inset;
    const cz1 = pz1 - inset;
    for (let z = cz0; z <= cz1; z += 1) {
      for (let x = cx0; x <= cx1; x += 1) {
        const innerCut = x >= wx0 + wallThick + 1 && x <= wx1 - wallThick - 1 && z >= wz0 + wallThick + 1 && z <= wz1 - wallThick - 1;
        if (innerCut) continue;
        // Skip outer corner single voxel at top lip for crisp chamfer
        if (y === 15 && (x === cx0 || x === cx1) && (z === cz0 || z === cz1)) continue;
        const col = y === 15 ? paintStoneXZ(x, y, z) : (x === cx0 || x === cx1 ? paintStoneZY(x, y, z) : paintStoneXY(x, y, z));
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // Subtle weathered moss accents nestled in base stone crevice
  for (let x = px0 + 4; x <= px1 - 4; x += 1) {
    for (const z of [pz0, pz1]) {
      if (hash3(x, 1, z, 97) > 0.88) {
        g.set(x, 0, z, 0x456038, 'foliage');
        if (hash3(x, 2, z, 99) > 0.6) g.set(x, 1, z, 0x4f6d3f, 'foliage');
      }
    }
  }

  // Rich soil bed inside planter (y = 3..13 with slight organic crown)
  const sx0 = wx0 + wallThick - 1;
  const sx1 = wx1 - wallThick + 1;
  const sz0 = wz0 + wallThick - 1;
  const sz1 = wz1 - wallThick + 1;
  for (let z = sz0; z <= sz1; z += 1) {
    for (let x = sx0; x <= sx1; x += 1) {
      const mound = Math.round(Math.sin(((z - sz0) / Math.max(1, sz1 - sz0)) * Math.PI) * 1.4 + hash3(x, 12, z, 31) * 0.8);
      const topY = 12 + mound;
      for (let y = 3; y <= topY; y += 1) {
        const t = hash3(x, y, z, 19);
        const col = t < 0.35 ? 0x3b2c20 : t < 0.75 ? 0x4a3728 : 0x574130;
        g.set(x, y, z, col, 'soil');
      }
    }
  }

  // Small decorative dark stone mulch pebbles along the soil edge
  for (let i = 0; i < 40; i += 1) {
    const rx = sx0 + 2 + Math.floor(hash3(i, 1, 7, 131) * (sx1 - sx0 - 4));
    const rz = sz0 + 2 + Math.floor(hash3(i, 2, 9, 137) * (sz1 - sz0 - 4));
    g.set(rx, 13, rz, hash3(i, 3, 1, 139) > 0.5 ? 0x6f6c64 : 0x5a5751, 'stone');
  }

  // Layered woody boxwood stems rising from the soil bed into the hedge body
  const stemXs = [18, 36, 54, 70, 88, 105];
  for (let i = 0; i < stemXs.length; i += 1) {
    const bx = stemXs[i];
    const bz = 20 + Math.round((hash3(i, 4, 8, 211) - 0.5) * 4);
    g.sculptTaperedSpine([
      { x: bx, y: 12, z: bz, rx: 1.8, ry: 1.5, rz: 1.8 },
      { x: bx + (hash3(i, 1, 1, 223) - 0.5) * 3, y: 18, z: bz + (hash3(i, 2, 1, 227) - 0.5) * 2, rx: 1.4, ry: 1.2, rz: 1.4 },
      { x: bx + (hash3(i, 3, 1, 229) - 0.5) * 4, y: 24, z: bz, rx: 1.1, ry: 1.0, rz: 1.1 },
    ], { matKey: 'timber', colorFn: (x, y, z) => paintWood(x, y, z), stepsPerSeg: 8 });

    // Branching secondary twigs into the hedge lower skirt
    for (const s of [-1, 1]) {
      g.sculptTaperedSpine([
        { x: bx, y: 17, z: bz, rx: 0.9, ry: 0.9, rz: 0.9 },
        { x: bx + s * 4, y: 22, z: bz + s * 5, rx: 0.7, ry: 0.7, rz: 0.7 },
      ], { matKey: 'timber', color: 0x4c3726, stepsPerSeg: 6 });
    }
  }

  // Sculpted stepped-crown geometric boxwood hedge
  // Palette: deep shadow -> mid boxwood -> sunlit olive-lime -> new shoot bronze-green
  const cDeep = 0x1f3d1d;
  const cMid = 0x2f5a27;
  const cLight = 0x4a7c34;
  const cTip = 0x6c9c43;
  const cShoot = 0x7da449;

  function boxwoodColor(x, y, z, edgeFactor, topFactor) {
    const macro = Math.sin(x * 0.21 + z * 0.17) * 0.5 + Math.cos(y * 0.27 - x * 0.11) * 0.5;
    const h = hash3(x, y, z, 307);
    const heightN = Math.max(0, Math.min(1, (y - 18) / 34));
    const lit = Math.max(0, Math.min(1, heightN * 0.58 + edgeFactor * 0.26 + topFactor * 0.24 + macro * 0.10 + (h - 0.5) * 0.14));
    if (lit < 0.28) return mixHex(cDeep, cMid, lit / 0.28);
    if (lit < 0.62) return mixHex(cMid, cLight, (lit - 0.28) / 0.34);
    if (lit < 0.86) return mixHex(cLight, cTip, (lit - 0.62) / 0.24);
    return mixHex(cTip, h > 0.75 ? cShoot : cTip, (lit - 0.86) / 0.14);
  }

  const hzCenter = 20.5;

  // Compute stepped crown height profile along X (central raised plateau + flanking shoulders)
  function crownTopY(x) {
    const dx = Math.abs(x - 61.5);
    if (dx <= 20) return 52; // high central crown
    if (dx <= 23) return 50; // bevel transition
    if (dx <= 40) return 46; // mid flanking shoulders
    if (dx <= 43) return 44; // bevel transition
    if (dx <= 54) return 41; // lower outer piers
    return 39;
  }

  for (let x = 7; x <= 116; x += 1) {
    const topMax = crownTopY(x);
    const bottomY = 18;
    const endDist = Math.min(x - 7, 116 - x);

    for (let y = bottomY; y <= topMax; y += 1) {
      const yFrac = (y - bottomY) / Math.max(1, topMax - bottomY);
      // Slight architectural batter (narrower toward top) + rolled top edge chamfer
      let halfZ = 14.2 - yFrac * 2.2;
      if (y === topMax) halfZ -= 2.8;
      else if (y === topMax - 1) halfZ -= 1.4;
      else if (y === bottomY) halfZ -= 2.2;
      else if (y === bottomY + 1) halfZ -= 1.0;

      // Subtle vertical bevel at the ends and stepped shoulders
      if (endDist === 0) halfZ -= 2.2;
      else if (endDist === 1) halfZ -= 1.0;

      const zLo = Math.round(hzCenter - halfZ);
      const zHi = Math.round(hzCenter + halfZ);

      for (let z = zLo; z <= zHi; z += 1) {
        const zEdge = Math.min(z - zLo, zHi - z);
        const onOuter = zEdge <= 1 || endDist <= 1 || y >= topMax - 1 || y <= bottomY + 1;

        // Carve subtle formal recessed panel niches on front/back faces (y = 25..36)
        const inNicheX = (x >= 16 && x <= 46) || (x >= 77 && x <= 107);
        const inCenterNiche = x >= 52 && x <= 71 && y >= 26 && y <= 41;
        if ((z === zLo || z === zHi) && ((inNicheX && y >= 25 && y <= 36) || inCenterNiche)) {
          // Leave inner recessed layer slightly darker
          if (hash3(x, y, z, 401) > 0.12) continue;
        }

        // Natural leaf-edge micro-variation (deterministic scalloping on shell)
        if (onOuter) {
          const n = hash3(x, y, z, 419);
          const wave = Math.sin(x * 0.55 + y * 0.43) * Math.cos(z * 0.61 - y * 0.37);
          if (zEdge === 0 && n < 0.24 && wave < 0.15) continue;
          if (y === topMax && n < 0.22 && wave < 0.05) continue;
        }

        const edgeFactor = onOuter ? 1.0 : 0.25;
        const topFactor = y >= topMax - 2 ? 1.0 : (y >= topMax - 4 ? 0.55 : 0.0);
        g.set(x, y, z, boxwoodColor(x, y, z, edgeFactor, topFactor), 'foliage');
      }
    }

    // Add sparse natural micro-tufts protruding 1 voxel off top/shoulder edges
    const tHash = hash3(x, topMax + 1, 20, 443);
    if (tHash > 0.86 && x > 10 && x < 113) {
      const tz = Math.round(hzCenter + (hash3(x, 3, 7, 449) - 0.5) * 14);
      if (g.isSolid(x, topMax, tz)) {
        g.set(x, topMax + 1, tz, tHash > 0.94 ? cShoot : cTip, 'foliage');
      }
    }
  }

  // Subtle decorative clipped finial ridges along the center crown plateau
  for (let x = 44; x <= 79; x += 1) {
    if (x % 7 === 0 || x % 7 === 1) {
      for (let z = 14; z <= 27; z += 1) {
        if (g.isSolid(x, 52, z) && hash3(x, 53, z, 457) > 0.25) {
          g.set(x, 53, z, mixHex(cLight, cTip, 0.7), 'foliage');
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const ctx = (idOrOpts && typeof idOrOpts === 'object') ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : entryId;
  const g = buildGrid();
  return finish(id, g, ctx, { category: spec.category, voxelSizeMeters: VS });
}

export function buildVisual(idOrOpts = entryId, maybeOpts = {}) {
  return build(idOrOpts, maybeOpts);
}

export default {
  id: entryId,
  ...spec,
  build,
  buildVisual,
};
