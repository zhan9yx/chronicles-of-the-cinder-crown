import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_civ_covered_busk_kiosk';

const VS = 0.03125;

const MATS = [
  'ashlar',
  'stone',
  'timber',
  'endgrain',
  'plaster',
  'tile',
  'brass',
  'iron',
];

const PAL = {
  stoneBase: 0xbcb3a3,
  stoneRim: 0xd4cbb9,
  stoneDark: 0x8f8779,
  timberDark: 0x5c3e26,
  timberMid: 0x7b5434,
  timberLight: 0x996d46,
  plasterWarm: 0xe3d8c4,
  verdigrisLight: 0x62a090,
  verdigrisDark: 0x43786a,
  terracottaLight: 0xb85f3e,
  terracottaDark: 0x8e4228,
  roofSeam: 0x3b4d48,
  brassBright: 0xdfb257,
  brassMid: 0xb68635,
  brassDark: 0x7a5720,
  parchment: 0xefe7d5,
  ink: 0x38322c,
};

const ashlarDeck = paint('ashlar', PAL.stoneBase, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.025 });
const ashlarEdge = paint('ashlar', PAL.stoneRim, { courseH: 4, blockW: 10, variance: 0.025 });
const timberXY = paint('timber', PAL.timberMid, { plane: 'xy', plankW: 5, plankLen: 22, variance: 0.03 });
const timberZY = paint('timber', PAL.timberMid, { plane: 'zy', plankW: 5, plankLen: 22, variance: 0.03 });
const plasterXY = paint('plaster', PAL.plasterWarm, { plane: 'xy', variance: 0.02 });

export const fluidContainers = [];

function drawDiagonalBrace(g, x0, y0, z0, x1, y1, z1, thickness = 2) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)) * 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / Math.max(1, steps);
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    for (let dy = 0; dy < thickness; dy++) {
      for (let dz = 0; dz < thickness; dz++) {
        for (let dx = 0; dx < thickness; dx++) {
          g.set(x + dx, y + dy, z + dz, PAL.timberDark, 'timber');
        }
      }
    }
  }
}

function buildPost(g, px, pz) {
  // Stone plinth base (y=9..12)
  g.box(px - 3, 9, pz - 3, px + 3, 10, pz + 3, PAL.stoneDark, 'stone');
  g.box(px - 2, 11, pz - 2, px + 2, 12, pz + 2, PAL.stoneRim, 'stone');

  // Molded timber collar ring
  g.box(px - 3, 13, pz - 3, px + 3, 14, pz + 3, PAL.timberDark, 'timber');

  // Main post shaft (y=15..62)
  for (let y = 15; y <= 62; y++) {
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        // Chamfer outer corner edges for octagonal molded look
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        g.set(px + dx, y, pz + dz, timberXY(px + dx, y, pz + dz), 'timber');
      }
    }
  }

  // Mid astragal brass collar & upper molded capital
  g.box(px - 3, 44, pz - 3, px + 3, 45, pz + 3, PAL.brassMid, 'brass');
  g.box(px - 3, 60, pz - 3, px + 3, 61, pz + 3, PAL.timberDark, 'timber');
  g.box(px - 4, 62, pz - 4, px + 4, 64, pz + 4, PAL.timberDark, 'timber');
}

function buildTurnedStool(g, cx, cz, yFloor) {
  // Stool seat (y = yFloor + 15..17)
  const seatY = yFloor + 16;
  for (let y = seatY - 1; y <= seatY + 1; y++) {
    const rad = y === seatY ? 6.0 : 5.2;
    for (let dz = -6; dz <= 6; dz++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (Math.hypot(dx, dz) <= rad) {
          g.set(cx + dx, y, cz + dz, y === seatY + 1 ? PAL.timberLight : PAL.timberMid, 'timber');
        }
      }
    }
  }

  // 4 solid 6-connected splayed turned legs grounded firmly on yFloor up into seat
  const legDirs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  for (const [lx, lz] of legDirs) {
    const xBot = cx + lx * 4.2;
    const zBot = cz + lz * 4.2;
    const xTop = cx + lx * 2.8;
    const zTop = cz + lz * 2.8;
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Math.round(xBot + (xTop - xBot) * t);
      const z = Math.round(zBot + (zTop - zBot) * t);
      const y = yFloor + i;
      // 2x2 footprint guarantees face-adjacency across every vertical step
      for (let dz = 0; dz <= 1; dz++) {
        for (let dx = 0; dx <= 1; dx++) {
          const isCollar = i === 6 || i === 12;
          g.set(
            x + dx * (lx > 0 ? -1 : 1),
            y,
            z + dz * (lz > 0 ? -1 : 1),
            isCollar ? PAL.timberDark : PAL.timberMid,
            'timber'
          );
        }
      }
    }
  }

  // Solid stretcher ring near lower legs (y = yFloor + 5..6)
  for (let y = yFloor + 5; y <= yFloor + 6; y++) {
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        const onRing = Math.abs(Math.abs(dx) - 3) <= 0 && Math.abs(dz) <= 3
          || Math.abs(Math.abs(dz) - 3) <= 0 && Math.abs(dx) <= 3;
        if (onRing) {
          g.set(cx + dx, y, cz + dz, PAL.timberDark, 'timber');
        }
      }
    }
  }
}

function buildMusicStand(g, cx, cz, yFloor) {
  // Weighted octagonal pedestal foot
  for (let y = yFloor; y <= yFloor + 2; y++) {
    const rad = y === yFloor ? 5.0 : (y === yFloor + 1 ? 3.5 : 2.0);
    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx, dz) <= rad) {
          g.set(cx + dx, y, cz + dz, y === yFloor ? PAL.brassDark : PAL.timberDark, y === yFloor ? 'brass' : 'timber');
        }
      }
    }
  }

  // Slender turned vertical shaft with brass adjustment collar
  for (let y = yFloor + 3; y <= yFloor + 29; y++) {
    const isBrass = (y >= yFloor + 14 && y <= yFloor + 16) || y === yFloor + 28;
    const mat = isBrass ? 'brass' : 'timber';
    const col = isBrass ? PAL.brassMid : PAL.timberDark;
    g.set(cx, y, cz, col, mat);
    g.set(cx + 1, y, cz, col, mat);
  }

  // Slanted wooden reading desk facing slightly toward the stool (-X, -Z)
  for (let u = -7; u <= 7; u++) {
    for (let v = -5; v <= 5; v++) {
      const zTilt = Math.round(cz + v * 0.45);
      const yTilt = Math.round(yFloor + 31 + v * 0.72);
      const xPos = cx + u;
      // Back wood board
      g.set(xPos, yTilt, zTilt, PAL.timberMid, 'timber');
      g.set(xPos, yTilt, zTilt + 1, PAL.timberDark, 'timber');
      // Small brass edge lip at bottom of desk
      if (v === -5) {
        g.set(xPos, yTilt - 1, zTilt - 1, PAL.brassBright, 'brass');
        g.set(xPos, yTilt, zTilt - 1, PAL.brassMid, 'brass');
      }
    }
  }

  // Parchment sheet music resting on the desk
  for (let u = -5; u <= 5; u++) {
    for (let v = -3; v <= 4; v++) {
      if (u === 0) continue; // open two-page fold
      const zTilt = Math.round(cz + v * 0.45) - 1;
      const yTilt = Math.round(yFloor + 31 + v * 0.72);
      const isLine = Math.abs(u) <= 4 && (v === -1 || v === 1 || v === 3);
      g.set(cx + u, yTilt, zTilt, isLine ? PAL.ink : PAL.parchment, 'plaster');
    }
  }
}

export function build(ctx = {}) {
  const dimX = 104;
  const dimY = 108;
  const dimZ = 92;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATS,
  });

  // 1. Chamfered stone podium base (y=0..8, x=8..95, z=8..83)
  for (let y = 0; y <= 8; y++) {
    const pad = y <= 1 ? 0 : 1;
    const x0 = 8 + pad;
    const x1 = 95 - pad;
    const z0 = 8 + pad;
    const z1 = 83 - pad;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        // 5-voxel chamfer on all 4 corners
        const dx = Math.min(x - x0, x1 - x);
        const dz = Math.min(z - z0, z1 - z);
        if (dx + dz < 6) continue;
        const isEdge = x <= x0 + 1 || x >= x1 - 1 || z <= z0 + 1 || z >= z1 - 1 || dx + dz < 8;
        const col = y <= 1
          ? PAL.stoneDark
          : (y === 8 && !isEdge ? ashlarDeck(x, y, z) : ashlarEdge(x, y, z));
        g.set(x, y, z, col, y === 8 && !isEdge ? 'ashlar' : 'stone');
      }
    }
  }

  // Front access stone step (y=0..4, x=35..68, z=83..88)
  for (let y = 0; y <= 4; y++) {
    for (let z = 83; z <= (y <= 1 ? 88 : 87); z++) {
      for (let x = 35; x <= 68; x++) {
        g.set(x, y, z, y === 4 ? PAL.stoneRim : PAL.stoneBase, 'stone');
      }
    }
  }

  // 2. Four molded timber corner posts
  const postXs = [17, 86];
  const postZs = [17, 74];
  for (const px of postXs) {
    for (const pz of postZs) {
      buildPost(g, px, pz);
    }
  }

  // 3. Paneled back wall with framed wainscoting (z=15..18, x=17..86, y=9..64)
  for (let y = 9; y <= 64; y++) {
    for (let z = 15; z <= 18; z++) {
      for (let x = 17; x <= 86; x++) {
        const isWainscot = y <= 34;
        const isRail = y === 9 || y === 10 || y === 33 || y === 34 || y === 62 || y === 63 || y === 64;
        const isStile = (x >= 32 && x <= 34) || (x >= 50 && x <= 52) || (x >= 68 && x <= 70);
        if (isWainscot) {
          // Recessed wainscot panel centers on front face (z=18)
          if (z === 18 && !isRail && !isStile && y >= 13 && y <= 30) {
            continue;
          }
          g.set(x, y, z, isRail || isStile ? PAL.timberDark : timberXY(x, y, z), 'timber');
        } else if (isRail || isStile) {
          g.set(x, y, z, PAL.timberDark, 'timber');
        } else {
          // Civic warm plaster upper infill
          g.set(x, y, z, plasterXY(x, y, z), 'plaster');
        }
      }
    }
  }

  // Bracketed brass rail mounted on the paneled back wall (y=36..38, z=19..23, x=23..80)
  for (let x = 23; x <= 80; x++) {
    g.set(x, 37, 22, PAL.brassBright, 'brass');
    g.set(x, 36, 22, PAL.brassMid, 'brass');
    g.set(x, 37, 23, PAL.brassMid, 'brass');
  }
  // Finial end caps
  g.box(22, 36, 21, 22, 38, 23, PAL.brassBright, 'brass');
  g.box(81, 36, 21, 81, 38, 23, PAL.brassBright, 'brass');
  // 4 sculpted brass wall brackets
  for (const bx of [26, 43, 60, 77]) {
    g.box(bx, 35, 19, bx, 38, 19, PAL.brassDark, 'brass');
    g.set(bx, 36, 20, PAL.brassMid, 'brass');
    g.set(bx, 36, 21, PAL.brassMid, 'brass');
    g.set(bx, 35, 20, PAL.brassDark, 'brass');
    g.set(bx, 37, 20, PAL.brassBright, 'brass');
  }

  // 4. Side low wainscoting wing walls (x=15..18 and x=85..88, z=17..52, y=9..33)
  for (const [x0, x1] of [[15, 18], [85, 88]]) {
    for (let y = 9; y <= 33; y++) {
      for (let z = 17; z <= 52; z++) {
        for (let x = x0; x <= x1; x++) {
          const isCap = y >= 31;
          const isStile = (z >= 33 && z <= 35) || z >= 50;
          const isRail = y <= 11 || y === 30;
          if (!isCap && !isStile && !isRail && y >= 14 && y <= 28 && (x === x0 || x === x1)) {
            continue;
          }
          g.set(x, y, z, isCap || isStile || isRail ? PAL.timberDark : timberZY(x, y, z), 'timber');
        }
      }
    }
    // Molded handrail cap overhang
    g.box(x0 - 1, 31, 17, x1 + 1, 33, 53, PAL.timberDark, 'timber');
  }

  // 5. Overhead eave tie beams & diagonal knee braces (y=48..69)
  // Front & back beams
  g.box(13, 65, 15, 90, 69, 19, PAL.timberDark, 'timber');
  g.box(13, 65, 72, 90, 69, 76, PAL.timberDark, 'timber');
  // Left & right beams
  g.box(15, 65, 13, 19, 69, 78, PAL.timberDark, 'timber');
  g.box(84, 65, 13, 88, 69, 78, PAL.timberDark, 'timber');

  // 8 diagonal knee braces connecting the 4 posts to the overhead eave beams
  drawDiagonalBrace(g, 19, 50, 16, 30, 64, 16, 2);
  drawDiagonalBrace(g, 84, 50, 16, 73, 64, 16, 2);
  drawDiagonalBrace(g, 19, 50, 73, 30, 64, 73, 2);
  drawDiagonalBrace(g, 84, 50, 73, 73, 64, 73, 2);
  drawDiagonalBrace(g, 16, 50, 19, 16, 64, 30, 2);
  drawDiagonalBrace(g, 16, 50, 72, 16, 64, 61, 2);
  drawDiagonalBrace(g, 86, 50, 19, 86, 64, 30, 2);
  drawDiagonalBrace(g, 86, 50, 72, 86, 64, 61, 2);

  // 6. Outer overhanging fascia & scalloped dentils under eaves (y=65..71)
  for (let z = 6; z <= 85; z++) {
    for (let x = 6; x <= 97; x++) {
      const onOuter = x <= 10 || x >= 93 || z <= 10 || z >= 81;
      if (onOuter) {
        g.set(x, 68, z, PAL.timberDark, 'timber');
        g.set(x, 69, z, PAL.timberMid, 'timber');
        g.set(x, 70, z, PAL.timberDark, 'timber');
        // Scalloped dentil tooth blocks along outermost rim
        const onRim = x === 6 || x === 97 || z === 6 || z === 85;
        if (onRim) {
          const idx = (x === 6 || x === 97) ? z : x;
          if ((idx % 4) < 2) {
            g.set(x, 66, z, PAL.timberLight, 'timber');
            g.set(x, 67, z, PAL.timberLight, 'timber');
          } else {
            g.set(x, 67, z, PAL.timberDark, 'timber');
          }
        }
      } else {
        // Solid roof ceiling soffit deck
        g.set(x, 69, z, PAL.timberMid, 'timber');
      }
    }
  }

  // 7. Striped verdigris-copper & terracotta hipped roof (y=71..93)
  const roofH = 22;
  const cx = 51.5;
  const cz = 45.5;
  for (let y = 71; y <= 71 + roofH; y++) {
    const t = (y - 71) / roofH;
    const xMin = Math.round(4 + t * 34);
    const xMax = Math.round(99 - t * 34);
    const zMin = Math.round(4 + t * 40);
    const zMax = Math.round(87 - t * 40);
    for (let z = zMin; z <= zMax; z++) {
      for (let x = xMin; x <= xMax; x++) {
        const isShell = x <= xMin + 2 || x >= xMax - 2 || z <= zMin + 2 || z >= zMax - 2 || y >= 71 + roofH - 1;
        if (!isShell) continue;

        const dX = Math.min(x - xMin, xMax - x);
        const dZ = Math.min(z - zMin, zMax - z);
        const onHipRidge = Math.abs(dX - dZ) <= 1.2 && y > 71;
        const onMainRidge = y >= 71 + roofH - 1;

        if (onHipRidge || onMainRidge) {
          g.set(x, y, z, PAL.roofSeam, 'tile');
        } else {
          // Determine dominant slope so stripes run cleanly perpendicular to eaves
          const stripeCoord = dZ <= dX ? x : z;
          const stripeIdx = Math.floor(stripeCoord / 6);
          const isVerdigris = (stripeIdx & 1) === 0;
          const seam = (stripeCoord % 6) === 0;
          let col;
          if (seam) {
            col = isVerdigris ? PAL.verdigrisDark : PAL.terracottaDark;
          } else {
            col = isVerdigris ? PAL.verdigrisLight : PAL.terracottaLight;
          }
          g.set(x, y, z, col, 'tile');
        }
      }
    }
  }

  // Brass ridge cresting bar & finials along the top ridge (y=94..104)
  g.box(38, 94, 45, 65, 95, 46, PAL.brassMid, 'brass');
  for (let x = 40; x <= 63; x += 3) {
    g.set(x, 96, 45, PAL.brassBright, 'brass');
    g.set(x, 96, 46, PAL.brassBright, 'brass');
  }
  // End spire finials
  for (const fx of [38, 65]) {
    g.box(fx - 1, 95, 44, fx + 1, 96, 47, PAL.brassDark, 'brass');
    g.box(fx, 97, 45, fx, 99, 46, PAL.brassBright, 'brass');
    g.set(fx, 100, 45, PAL.brassBright, 'brass');
  }
  // Prominent central urn-and-spire brass ridge finial
  const finialLevels = [
    [95, 2.2, PAL.brassDark],
    [96, 1.5, PAL.brassMid],
    [97, 2.5, PAL.brassBright],
    [98, 2.7, PAL.brassBright],
    [99, 2.0, PAL.brassMid],
    [100, 1.2, PAL.brassDark],
    [101, 1.2, PAL.brassBright],
    [102, 0.8, PAL.brassBright],
    [103, 0.6, PAL.brassBright],
    [104, 0.5, PAL.brassBright],
  ];
  for (const [fy, rad, col] of finialLevels) {
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dz) <= rad) {
          g.set(Math.round(cx + dx), fy, Math.round(cz + dz), col, 'brass');
        }
      }
    }
  }

  // 8. Interior performer furniture grounded solidly on podium deck (y=9)
  buildTurnedStool(g, 38, 46, 9);
  buildMusicStand(g, 62, 54, 9);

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
  name: 'Covered Busk Kiosk',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  fluidContainers,
  atomicSpec: {
    assetClass: 'civic_covered_kiosk',
    footprintMeters: [2.98, 3.28, 2.62],
    materialKeys: MATS,
    roofStyle: 'hipped_striped_verdigris_terracotta',
    brassRidgeFinial: true,
    interiorProps: ['turned_wooden_stool', 'music_stand_with_sheet'],
  },
};

export const entries = [entry];
export default build;
