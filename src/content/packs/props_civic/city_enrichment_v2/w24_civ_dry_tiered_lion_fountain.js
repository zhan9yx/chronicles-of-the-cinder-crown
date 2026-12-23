import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_civ_dry_tiered_lion_fountain';

const VS = 0.03125;

const MATS = [
  'ashlar',
  'stone',
  'brass',
  'iron',
];

const PAL = {
  ashlarLight: 0xd0c6b5,
  ashlarMid: 0xbcb19f,
  ashlarDark: 0x998f7f,
  stoneRim: 0xdad1c1,
  stoneFlute: 0xb4a998,
  stoneShadow: 0x7e766a,
  drySilt: 0xa69882,
  brassBright: 0xdcb158,
  brassMid: 0xb98a38,
  brassDark: 0x7f5c23,
  brassBore: 0x3b2c15,
  ironDark: 0x3a3e44,
  ironMid: 0x525760,
};

const ashlarXY = paint('ashlar', PAL.ashlarMid, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.03 });
const ashlarXZ = paint('ashlar', PAL.ashlarLight, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.025 });
const rimStone = paint('ashlar', PAL.stoneRim, { courseH: 4, blockW: 10, mortar: false, variance: 0.02 });
const dryFloorPaint = paint('ashlar', PAL.drySilt, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.03 });

export const fluidContainers = [
  {
    id: 'lower_basin',
    kind: 'open_stone_basin',
    closedShell: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityLiters: 1250,
    floorYMeters: +(9 * VS).toFixed(4),
    rimYMeters: +(24 * VS).toFixed(4),
    innerRadiusMeters: +(35 * VS).toFixed(4),
    material: 'stone',
    dry: true,
  },
  {
    id: 'upper_bowl',
    kind: 'open_stone_bowl',
    closedShell: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityLiters: 185,
    floorYMeters: +(54 * VS).toFixed(4),
    rimYMeters: +(63 * VS).toFixed(4),
    innerRadiusMeters: +(18 * VS).toFixed(4),
    material: 'stone',
    dry: true,
  },
];

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

function sculptBrassLionHead(g, cx, cy, cz, dirX, dirZ, scale = 1.0) {
  // Local orthonormal frame: fwd = (dirX, 0, dirZ), right = (-dirZ, 0, dirX), up = (0, 1, 0)
  const rX = -dirZ;
  const rZ = dirX;

  const put = (u, v, w, color, mat = 'brass') => {
    const x = Math.round(cx + rX * u + dirX * w);
    const y = Math.round(cy + v);
    const z = Math.round(cz + rZ * u + dirZ * w);
    g.set(x, y, z, color, mat);
  };

  const clearLocal = (u, v, w) => {
    const x = Math.round(cx + rX * u + dirX * w);
    const y = Math.round(cy + v);
    const z = Math.round(cz + rZ * u + dirZ * w);
    g.clear(x, y, z);
  };

  const maneR = 6.2 * scale;
  const faceR = 3.9 * scale;

  // Backplate rosette & radial layered mane tufts
  for (let v = -Math.ceil(maneR + 1); v <= Math.ceil(maneR + 1); v++) {
    for (let u = -Math.ceil(maneR + 1); u <= Math.ceil(maneR + 1); u++) {
      const r = Math.hypot(u, v);
      const ang = Math.atan2(v, u);
      const tuft = 0.85 * Math.cos(ang * 10) + 0.35 * Math.sin(ang * 20);
      const maxR = maneR + tuft * scale;
      if (r <= maxR && r >= 1.2 * scale) {
        const depthBase = r > faceR ? 2.4 * scale : 3.2 * scale;
        const wave = Math.sin(r * 1.4 - ang * 0.5) * 0.5;
        const depth = Math.max(1, Math.round(depthBase + (1 - r / maxR) * 1.8 * scale + wave));
        const col = r > maneR - 1.2 * scale
          ? PAL.brassDark
          : (Math.cos(ang * 10) > 0.1 ? PAL.brassBright : PAL.brassMid);
        for (let w = -1; w <= depth; w++) {
          put(u, v, w, w === depth ? col : PAL.brassDark, 'brass');
        }
      }
    }
  }

  // Sculpted cranium, brow, cheekbones & jaw
  for (let v = -4; v <= 4; v++) {
    for (let u = -4; u <= 4; u++) {
      const d = Math.hypot(u / (3.8 * scale), v / (4.1 * scale));
      if (d <= 1.0) {
        const wMax = Math.round((3.4 + (1 - d * d) * 2.2) * scale);
        for (let w = 0; w <= wMax; w++) {
          const col = w >= wMax - 1 ? PAL.brassBright : PAL.brassMid;
          put(u, v, w, col, 'brass');
        }
      }
    }
  }

  // Raised brow ridge
  for (let u = -3; u <= 3; u++) {
    put(u, Math.round(2.1 * scale), Math.round(5.0 * scale), PAL.brassBright, 'brass');
    put(u, Math.round(1.6 * scale), Math.round(5.2 * scale), PAL.brassMid, 'brass');
  }

  // Recessed eyes
  for (const s of [-1, 1]) {
    put(Math.round(s * 1.8 * scale), Math.round(1.0 * scale), Math.round(5.0 * scale), PAL.brassBore, 'brass');
    put(Math.round(s * 1.8 * scale), Math.round(0.9 * scale), Math.round(5.2 * scale), PAL.brassDark, 'brass');
  }

  // Nose bridge & rounded triangular nose
  for (let v = 0; v <= 2; v++) {
    put(0, Math.round(v * scale), Math.round(5.8 * scale), PAL.brassBright, 'brass');
  }
  put(-1, 0, Math.round(5.6 * scale), PAL.brassBright, 'brass');
  put(1, 0, Math.round(5.6 * scale), PAL.brassBright, 'brass');
  put(0, -1, Math.round(6.1 * scale), PAL.brassDark, 'brass');

  // Whisker pads (cheeks)
  for (const s of [-1, 1]) {
    for (let w = 3; w <= Math.round(5.6 * scale); w++) {
      put(Math.round(s * 1.6 * scale), -1, w, w >= 5 ? PAL.brassBright : PAL.brassMid, 'brass');
      put(Math.round(s * 1.3 * scale), -2, w, PAL.brassMid, 'brass');
    }
  }

  // Lower jaw & chin tuft
  for (let u = -2; u <= 2; u++) {
    for (let w = 2; w <= Math.round(5.0 * scale); w++) {
      put(u, -3, w, w === 5 ? PAL.brassMid : PAL.brassDark, 'brass');
    }
  }
  put(0, -4, Math.round(4.6 * scale), PAL.brassDark, 'brass');

  // Protruding tapered brass spout mouth (angled gently downward)
  const spoutLen = Math.round(5.2 * scale);
  for (let w = 4; w <= 4 + spoutLen; w++) {
    const t = (w - 4) / Math.max(1, spoutLen);
    const vDrop = -1.6 - t * 1.4;
    const rad = t > 0.78 ? 1.45 : (t < 0.2 ? 1.55 : 1.15);
    for (let dv = -2; dv <= 2; dv++) {
      for (let du = -2; du <= 2; du++) {
        const d = Math.hypot(du, dv);
        if (d <= rad) {
          const col = t > 0.78 ? PAL.brassBright : (dv > 0 ? PAL.brassBright : PAL.brassMid);
          put(du, Math.round(vDrop + dv), w, col, 'brass');
        }
      }
    }
  }
  // Hollow dark bore inside spout tip
  const tipW = 4 + spoutLen;
  clearLocal(0, Math.round(-1.6 - 1.4), tipW);
  put(0, Math.round(-1.6 - 1.4), tipW - 1, PAL.brassBore, 'brass');
}

export function build(ctx = {}) {
  const dimX = 112;
  const dimY = 96;
  const dimZ = 112;
  const cx = 55.5;
  const cz = 55.5;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATS,
  });

  // 1. Stepped octagonal ground plinth (y=0..4)
  for (let y = 0; y <= 4; y++) {
    const rOuter = y <= 1 ? 47.5 : (y <= 3 ? 45.5 : 43.0);
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const d = octDist(x - cx, z - cz);
        if (d <= rOuter) {
          const col = y <= 1 ? PAL.ashlarDark : (y === 4 ? rimStone(x, y, z) : ashlarXZ(x, y, z));
          g.set(x, y, z, col, y <= 1 ? 'stone' : 'ashlar');
        }
      }
    }
  }

  // 2. Lower octagonal basin floor (y=5..8, 100% DRY solid stone floor)
  for (let y = 5; y <= 8; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const d = octDist(x - cx, z - cz);
        if (d <= 41.5) {
          const isTop = y === 8 && d < 35.5;
          const col = isTop ? dryFloorPaint(x, y, z) : ashlarXY(x, y, z);
          g.set(x, y, z, col, isTop ? 'stone' : 'ashlar');
        }
      }
    }
  }

  // Small dark iron floor drain grate recessed on dry lower basin floor
  for (let z = 0; z < dimZ; z++) {
    for (let x = 0; x < dimX; x++) {
      const dx = x - (cx + 22);
      const dz = z - cz;
      const d = Math.hypot(dx, dz);
      if (d <= 4.2) {
        if (d >= 3.2 || Math.abs(dx) < 0.7 || Math.abs(dz) < 0.7) {
          g.set(x, 8, z, PAL.ironDark, 'iron');
        } else {
          g.clear(x, 8, z);
          g.set(x, 7, z, PAL.brassBore, 'iron');
        }
      }
    }
  }

  // 3. Lower octagonal basin walls (y=9..24) - completely HOLLOW & DRY cavity
  for (let y = 9; y <= 24; y++) {
    let rOut = 41.0;
    let rIn = 35.0;
    if (y === 9 || y === 10) {
      rOut = 42.2;
      rIn = 34.4;
    } else if (y === 21) {
      rOut = 42.5;
      rIn = 34.5;
    } else if (y === 22) {
      rOut = 44.0;
      rIn = 33.8;
    } else if (y === 23 || y === 24) {
      rOut = 45.0;
      rIn = 33.5;
    }

    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const d = octDist(dx, dz);
        if (d <= rOut && d >= rIn) {
          const isRim = y >= 21;
          // Carve subtle recessed panel band on exterior straight faces (y=12..19)
          const ax = Math.abs(dx);
          const az = Math.abs(dz);
          const onCorner = Math.abs(ax - az) < 11.0 && Math.max(ax, az) > 22;
          const onFaceRecess = !isRim && y >= 12 && y <= 19 && d > rOut - 1.3 && !onCorner;
          if (onFaceRecess) {
            const onCardFace = (ax > 37 && az < 11) || (az > 37 && ax < 11)
              || (Math.abs((ax + az) * 0.7071 - 40.5) < 1.3 && Math.abs(ax - az) < 10);
            if (onCardFace) continue;
          }

          let col;
          if (isRim) {
            col = rimStone(x, y, z);
          } else if (d < rIn + 1.2 && y <= 11) {
            col = PAL.ashlarDark;
          } else {
            col = ashlarXY(x, y, z);
          }
          g.set(x, y, z, col, isRim ? 'stone' : 'ashlar');
        }
      }
    }
  }

  // Carved corner piers & brass bolt bosses around lower basin vertices
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 + Math.PI / 8;
    const px = cx + Math.cos(ang) * 43.2;
    const pz = cz + Math.sin(ang) * 43.2;
    for (let y = 9; y <= 21; y++) {
      for (let dz = -2; dz <= 2; dz++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dz) <= 2.3) {
            g.set(Math.round(px + dx), y, Math.round(pz + dz), PAL.stoneRim, 'stone');
          }
        }
      }
    }
    g.set(Math.round(px + Math.cos(ang) * 1.8), 16, Math.round(pz + Math.sin(ang) * 1.8), PAL.brassMid, 'brass');
  }

  // 4. Central fluted stone pedestal (y=9..48)
  for (let y = 9; y <= 48; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const oct = octDist(dx, dz);
        const ang = Math.atan2(dz, dx);

        let solid = false;
        let col = PAL.stoneFlute;
        let mat = 'stone';

        if (y <= 14) {
          const rad = y <= 10 ? 17.5 : (y <= 12 ? 15.8 : 13.8);
          if (oct <= rad) {
            solid = true;
            col = y <= 10 ? PAL.ashlarDark : ashlarXY(x, y, z);
            mat = 'ashlar';
          }
        } else if (y <= 17) {
          const rad = y === 15 ? 12.6 : (y === 16 ? 11.4 : 10.6);
          if (r <= rad) {
            solid = true;
            col = PAL.stoneRim;
          }
        } else if (y <= 39) {
          // 12 vertical concave flutes along the pedestal column
          const flute = Math.sin(ang * 12) * 0.72;
          const rad = 10.2 + flute;
          if (r <= rad) {
            solid = true;
            col = flute < -0.15 ? PAL.stoneShadow : PAL.stoneFlute;
          }
        } else if (y <= 42) {
          // Upper astragal & torus molding rings
          const rad = y === 40 ? 11.4 : (y === 41 ? 12.8 : 11.8);
          if (r <= rad) {
            solid = true;
            col = y === 41 ? PAL.stoneRim : PAL.ashlarMid;
          }
        } else {
          // Flared capital / neck supporting the upper scalloped bowl
          const t = (y - 42) / 6;
          const rad = 11.5 + t * t * 6.5;
          if (r <= rad) {
            solid = true;
            col = rimStone(x, y, z);
          }
        }

        if (solid) g.set(x, y, z, col, mat);
      }
    }
  }

  // Brass collar band wrapping pedestal base just above dry basin floor
  for (let z = 0; z < dimZ; z++) {
    for (let x = 0; x < dimX; x++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r >= 10.0 && r <= 11.5) {
        g.set(x, 18, z, PAL.brassMid, 'brass');
      }
    }
  }

  // 5. Four sculpted brass lion-head reliefs mounted around the central pedestal (y=29)
  sculptBrassLionHead(g, cx + 10.0, 29, cz, 1, 0, 1.0);
  sculptBrassLionHead(g, cx - 10.0, 29, cz, -1, 0, 1.0);
  sculptBrassLionHead(g, cx, 29, cz + 10.0, 0, 1, 1.0);
  sculptBrassLionHead(g, cx, 29, cz - 10.0, 0, -1, 1.0);

  // 6. Upper scalloped stone bowl (y=48..63) - 100% DRY empty watertight cavity
  for (let y = 48; y <= 63; y++) {
    const t = (y - 48) / 15;
    const baseOut = 14.5 + Math.pow(t, 0.72) * 10.8 + (y >= 61 ? 1.4 : 0);
    const hasCavity = y >= 55;
    const baseIn = hasCavity ? (11.0 + Math.pow((y - 55) / 8, 0.85) * 9.0) : -1;

    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // 12 scalloped exterior gadrooned lobes
        const scallop = Math.cos(ang * 12) * (y >= 51 && y <= 61 ? 1.25 : 0.7);
        const rOut = baseOut + scallop;
        const rIn = hasCavity ? baseIn : -1;

        if (r <= rOut && r >= rIn) {
          let col;
          if (y >= 61) {
            col = rimStone(x, y, z);
          } else if (hasCavity && y === 55 && r < rIn + 1.5) {
            col = dryFloorPaint(x, y, z);
          } else if (y === 54 && r < 14.5) {
            col = dryFloorPaint(x, y, z);
          } else if (Math.cos(ang * 12) < -0.2) {
            col = PAL.stoneShadow;
          } else {
            col = ashlarXY(x, y, z);
          }
          g.set(x, y, z, col, y >= 61 ? 'stone' : 'ashlar');
        }
      }
    }
  }

  // Dry bowl center floor solid check (y=53..54) & small bronze drain ring
  for (let z = 0; z < dimZ; z++) {
    for (let x = 0; x < dimX; x++) {
      const r = Math.hypot(x - cx, z - cz);
      if (r <= 12.2) {
        g.set(x, 54, z, dryFloorPaint(x, 54, z), 'stone');
      }
      if (r >= 6.8 && r <= 7.8) {
        g.set(x, 55, z, PAL.brassDark, 'brass');
      }
    }
  }

  // 7. Upper spout nozzle hub (y=55..74) + 4 smaller brass rosette spout nozzles
  for (let y = 55; y <= 74; y++) {
    let rad = 5.6;
    if (y <= 57) rad = 7.4 - (y - 55) * 0.6;
    else if (y >= 64 && y <= 66) rad = 6.5;
    else if (y >= 70 && y <= 72) rad = 6.0;
    else if (y >= 73) rad = 5.2 - (y - 73) * 0.6;

    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const flute = (y >= 58 && y <= 63) ? Math.sin(ang * 8) * 0.35 : 0;
        if (r <= rad + flute) {
          g.set(x, y, z, y >= 72 ? PAL.stoneRim : (y >= 64 && y <= 66 ? PAL.brassMid : PAL.stoneFlute),
            (y >= 64 && y <= 66) ? 'brass' : 'stone');
        }
      }
    }
  }

  // 4 smaller brass spout nozzles pointing over the dry upper bowl
  const cardinalDirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dx, dz] of cardinalDirs) {
    for (let t = 5; t <= 10; t++) {
      const drop = t > 7 ? -1 : 0;
      const sx = Math.round(cx + dx * t);
      const sz = Math.round(cz + dz * t);
      const sy = 65 + drop;
      g.set(sx, sy, sz, t === 10 ? PAL.brassBore : PAL.brassBright, 'brass');
      g.set(sx, sy + 1, sz, PAL.brassBright, 'brass');
      g.set(sx + Math.abs(dz), sy, sz + Math.abs(dx), PAL.brassMid, 'brass');
      g.set(sx - Math.abs(dz), sy, sz - Math.abs(dx), PAL.brassMid, 'brass');
    }
  }

  // 8. Carved brass acorn / urn apex finial (y=74..92)
  const urnProfile = [
    [74, 4.4, PAL.brassDark],
    [75, 3.6, PAL.brassMid],
    [76, 2.8, PAL.brassMid],
    [77, 4.2, PAL.brassBright],
    [78, 5.2, PAL.brassBright],
    [79, 5.6, PAL.brassBright],
    [80, 5.4, PAL.brassMid],
    [81, 4.6, PAL.brassMid],
    [82, 3.4, PAL.brassDark],
    [83, 2.8, PAL.brassMid],
    [84, 3.8, PAL.brassBright],
    [85, 4.8, PAL.brassDark],
    [86, 4.6, PAL.brassDark],
    [87, 3.9, PAL.brassMid],
    [88, 3.1, PAL.brassBright],
    [89, 2.2, PAL.brassBright],
    [90, 1.4, PAL.brassBright],
    [91, 0.9, PAL.brassBright],
    [92, 0.6, PAL.brassBright],
  ];

  for (const [y, baseR, baseCol] of urnProfile) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // Subtle gadrooning on urn belly (y=78..81) and cross-hatch on acorn cap (y=85..86)
        const gadroon = (y >= 78 && y <= 81) ? Math.cos(ang * 8) * 0.45 : 0;
        if (r <= baseR + gadroon) {
          let col = baseCol;
          if (y === 85 || y === 86) {
            col = ((x + z) & 1) === 0 ? PAL.brassDark : PAL.brassMid;
          }
          g.set(x, y, z, col, 'brass');
        }
      }
    }
  }

  g.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.fluidContainers = fluidContainers;
  return handle;
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Dry Tiered Lion Fountain',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  fluidContainers,
  atomicSpec: {
    assetClass: 'civic_dry_fountain',
    footprintMeters: [2.95, 2.91, 2.95],
    materialKeys: MATS,
    dryBasins: 2,
    lionHeadReliefs: 4,
    apexFinial: 'brass_acorn_urn',
    waterVoxels: 0,
  },
};

export const entries = [entry];
export default build;
