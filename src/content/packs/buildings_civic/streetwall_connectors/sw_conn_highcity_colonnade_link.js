import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'sw_conn_highcity_colonnade_link';
const SUB_GROUP = 'corner_join';
const VOXEL_SIZE = 0.0625;

// 76 x 86 x 52 voxels -> 4.75m x 5.375m x 3.25m
const W = 76;
const H = 86;
const D = 52;

const MATS = ['stone', 'ashlar', 'brass', 'iron', 'glass', 'emissive_rune'];

// OPT4 Classical Colonnade palette: warm travertine, limestone, slate plinth, bronze/brass accents
const PLINTH_BASE = 0x6a727c;
const PLINTH_DARK = 0x565e67;
const PLINTH_MORTAR = 0x434952;
const TRAV_LIGHT = 0xefeae0;
const TRAV_MID = 0xe4ddd0;
const TRAV_WARM = 0xd6cebc;
const TRAV_SHADE = 0xc5bba6;
const TRAV_MORTAR = 0xb1a794;
const FRIEZE_SLATE = 0x354761;
const FRIEZE_SLATE_DARK = 0x263449;
const BRASS_BRIGHT = 0xc89f4e;
const BRASS_MID = 0xb0873c;
const BRASS_DARK = 0x7d5d26;
const IRON_DARK = 0x2b3038;
const GLASS_AMBER = 0xdcb46b;
const GLOW_WARM = 0xffd275;

const plinthPaint = paint('ashlar', PLINTH_BASE, { blockW: 12, courseH: 4, blockD: 12, variance: 0.05, mortar: true });
const deckPaint = paint('ashlar', TRAV_MID, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.05, mortar: true });
const ashlarXY = paint('ashlar', TRAV_MID, { plane: 'xy', blockW: 10, courseH: 5, variance: 0.045, mortar: true });
const ashlarZY = paint('ashlar', TRAV_MID, { plane: 'zy', blockW: 10, courseH: 5, variance: 0.045, mortar: true });
const brassPaint = paint('metal', BRASS_MID, { variance: 0.04 });

function setCleanGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
  return g;
}

function drawFlutedColumn(g, cx, cz) {
  // Square Attic plinth (y = 4..7)
  for (let y = 4; y <= 7; y++) {
    for (let z = cz - 5; z <= cz + 5; z++) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        const edge = x === cx - 5 || x === cx + 5 || z === cz - 5 || z === cz + 5;
        const col = y === 4 ? (edge ? PLINTH_DARK : PLINTH_BASE) : (edge ? TRAV_SHADE : TRAV_WARM);
        g.set(x, y, z, col, y === 4 ? 'stone' : 'ashlar');
      }
    }
  }

  // Molded double-torus Attic base (y = 8..10)
  lathe(g, cx, cz, [[8, 4.9], [9, 4.1], [10, 4.5], [11, 3.9]], (x, y, z) => (
    y === 9 ? TRAV_SHADE : TRAV_LIGHT
  ), 'stone');

  // Tapered fluted shaft (y = 11..43)
  for (let y = 11; y <= 43; y++) {
    const t = (y - 11) / 32;
    const baseR = 4.25 - t * 0.55;
    for (let z = cz - 5; z <= cz + 5; z++) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        if (dist > baseR + 0.35) continue;
        const angle = Math.atan2(dz, dx);
        const fluteWave = Math.cos(angle * 8);
        const fluteCut = fluteWave > 0.65 && dist > baseR - 0.65;
        if (fluteCut && dist > baseR - 0.45) continue;
        let col = TRAV_LIGHT;
        if (fluteWave > 0.65 && dist > baseR - 0.95) col = TRAV_SHADE;
        else if (y % 8 === 0) col = TRAV_MORTAR;
        else if (((x + z + Math.floor(y / 8)) & 3) === 0) col = TRAV_MID;
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // Astragal bronze necking collar (y = 44..45)
  lathe(g, cx, cz, [[44, 4.15], [45, 3.85]], brassPaint, 'brass');

  // Flaring Corinthian-inspired bell capital (y = 46..50)
  for (let y = 46; y <= 50; y++) {
    const t = (y - 46) / 4;
    const r = 3.85 + t * 1.45;
    for (let z = cz - 6; z <= cz + 6; z++) {
      for (let x = cx - 6; x <= cx + 6; x++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const maxD = Math.max(dx, dz);
        const euclid = Math.hypot(dx, dz);
        const voluteCorner = dx >= Math.floor(r - 0.5) && dz >= Math.floor(r - 0.5) && maxD <= Math.ceil(r);
        if (euclid <= r || (y >= 49 && voluteCorner)) {
          let col = y === 50 ? TRAV_LIGHT : (y % 2 === 0 ? TRAV_MID : TRAV_WARM);
          let mat = 'stone';
          if (y === 47 && (dx <= 1 || dz <= 1) && maxD >= Math.floor(r - 0.7)) {
            col = BRASS_MID;
            mat = 'brass';
          } else if (y === 49 && voluteCorner) {
            col = BRASS_BRIGHT;
            mat = 'brass';
          }
          g.set(x, y, z, col, mat);
        }
      }
    }
  }

  // Stepped abacus slab directly carrying architrave (y = 51)
  for (let z = cz - 5; z <= cz + 5; z++) {
    for (let x = cx - 5; x <= cx + 5; x++) {
      const edge = x === cx - 5 || x === cx + 5 || z === cz - 5 || z === cz + 5;
      g.set(x, 51, z, edge ? TRAV_SHADE : TRAV_LIGHT, 'ashlar');
    }
  }
}

function drawBrassMedallion(g, cx, cy, zFace, zDir) {
  const zOuter = zFace + zDir;
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 > 5) continue;
      const isCenter = dx === 0 && dy === 0;
      const isRim = d2 >= 3;
      const col = isCenter ? BRASS_BRIGHT : (isRim ? BRASS_DARK : BRASS_MID);
      g.set(cx + dx, cy + dy, zOuter, col, 'brass');
    }
  }
  // Anchor center voxel cleanly into frieze face
  g.set(cx, cy, zFace, BRASS_DARK, 'brass');
}

function drawSideMedallion(g, xFace, xDir, cy, cz) {
  const xOuter = xFace + xDir;
  for (let dy = -2; dy <= 2; dy++) {
    for (let dz = -2; dz <= 2; dz++) {
      const d2 = dy * dy + dz * dz;
      if (d2 > 5) continue;
      const isCenter = dy === 0 && dz === 0;
      const isRim = d2 >= 3;
      const col = isCenter ? BRASS_BRIGHT : (isRim ? BRASS_DARK : BRASS_MID);
      g.set(xOuter, cy + dy, cz + dz, col, 'brass');
    }
  }
  g.set(xFace, cy, cz, BRASS_DARK, 'brass');
}

function drawUrnFinial(g, cx, cz, baseY) {
  // Square acroterion pedestal
  g.box(cx - 3, baseY, cz - 3, cx + 3, baseY + 2, cz + 3, TRAV_WARM, 'ashlar');
  g.box(cx - 2, baseY + 3, cz - 2, cx + 2, baseY + 3, cz + 2, BRASS_DARK, 'brass');
  // Turned travertine & brass urn (explicit material keys, no callback mat)
  lathe(g, cx, cz, [
    [baseY + 4, 1.3],
    [baseY + 5, 2.2],
    [baseY + 6, 2.6],
    [baseY + 7, 2.1],
    [baseY + 8, 1.3],
    [baseY + 9, 1.9],
    [baseY + 10, 0.9],
  ], TRAV_LIGHT, 'stone');
  lathe(g, cx, cz, [[baseY + 6, 2.65], [baseY + 6, 2.65]], BRASS_BRIGHT, 'brass');
  g.box(cx - 1, baseY + 6, cz - 2, cx + 1, baseY + 6, cz + 2, BRASS_BRIGHT, 'brass');
  g.box(cx - 2, baseY + 6, cz - 1, cx + 2, baseY + 6, cz + 1, BRASS_BRIGHT, 'brass');
  g.box(cx - 1, baseY + 10, cz - 1, cx + 1, baseY + 10, cz + 1, BRASS_BRIGHT, 'brass');
  // Guarantee solid vertical core
  g.box(cx, baseY, cz, cx, baseY + 10, cz, BRASS_MID, 'brass');
  g.set(cx, baseY + 11, cz, BRASS_BRIGHT, 'brass');
}

function drawHangingSconce(g, cx, cz, topY) {
  // Iron rod anchored into architrave underside
  strand(g, [[cx, topY, cz], [cx, topY - 4, cz]], IRON_DARK, 0, 'iron');
  // Brass cap
  g.box(cx - 1, topY - 4, cz - 1, cx + 1, topY - 4, cz + 1, BRASS_MID, 'brass');
  // Amber glass lantern cage + glow core
  for (let y = topY - 6; y <= topY - 5; y++) {
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dz === 0) {
          g.set(cx, y, cz, GLOW_WARM, 'emissive_rune');
        } else if (Math.abs(dx) === 1 && Math.abs(dz) === 1) {
          g.set(cx + dx, y, cz + dz, BRASS_DARK, 'brass');
        } else {
          g.set(cx + dx, y, cz + dz, GLASS_AMBER, 'glass');
        }
      }
    }
  }
  g.box(cx - 1, topY - 7, cz - 1, cx + 1, topY - 7, cz + 1, BRASS_DARK, 'brass');
  g.set(cx, topY - 8, cz, BRASS_BRIGHT, 'brass');
}

export function build(opts = {}) {
  const g = setCleanGrid();

  // 1. Stepped classical stylobate grounded solidly at y = 0 (y = 0..3)
  // Full lower apron (y = 0..1)
  for (let y = 0; y <= 1; y++) {
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const edgeZ = z === 0 || z === D - 1;
        const col = edgeZ && y === 1 ? PLINTH_MORTAR : plinthPaint(x, y, z);
        g.set(x, y, z, col, 'stone');
      }
    }
  }
  // Upper step of stylobate (y = 2..3), stepped back 2 voxels on front/rear (+Z/-Z)
  for (let y = 2; y <= 3; y++) {
    for (let z = 2; z <= D - 3; z++) {
      for (let x = 0; x < W; x++) {
        const edgeZ = z === 2 || z === D - 3;
        const isBorderX = x >= 6 && x <= 20 || x >= 55 && x <= 69;
        let col = y === 3 ? deckPaint(x, y, z) : plinthPaint(x, y, z);
        let mat = y === 3 ? 'ashlar' : 'stone';
        if (y === 3 && edgeZ) col = TRAV_SHADE;
        else if (y === 3 && (z === 16 || z === 35) && x >= 8 && x <= 67) {
          col = BRASS_DARK;
          mat = 'brass';
        } else if (y === 3 && isBorderX && (z === 6 || z === 45)) {
          col = PLINTH_BASE;
          mat = 'stone';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Four fluted travertine columns with clear walkable span:
  // Column centers: x = 13 and x = 62 (plinths x = 8..18 and 57..67 -> clear inner width 38 voxels = 2.375m >= 2.2m)
  // Front/back lines: z = 10 and z = 41 (plinths z = 5..15 and 36..46 -> clear inner depth 20 voxels = 1.25m)
  // Clear height between stylobate top (y=3) and architrave underside (y=52): 48 voxels = 3.00m >= 2.6m
  const colPositions = [
    [13, 10],
    [62, 10],
    [13, 41],
    [62, 41],
  ];
  for (const [cx, cz] of colPositions) {
    drawFlutedColumn(g, cx, cz);
  }

  // Subtle low corner abutment kerb blocks on outer X flanks (y = 4..8, outside column line, keeping X walkway open)
  for (const [ax0, ax1] of [[0, 4], [71, 75]]) {
    for (const [az0, az1] of [[5, 14], [37, 46]]) {
      g.box(ax0, 4, az0, ax1, 8, az1, (x, y, z) => (
        y === 8 ? TRAV_LIGHT : plinthPaint(x, y, z)
      ), 'stone');
      g.box(ax0, 9, az0, ax1, 9, az1, TRAV_SHADE, 'ashlar');
    }
  }

  // 3. Lower Architrave triple fascia (y = 52..56) spanning the entire link
  for (let y = 52; y <= 56; y++) {
    const out = y === 56 ? 1 : 0;
    const z0 = 4 - out;
    const z1 = 47 + out;
    const x0 = 5 - out;
    const x1 = 70 + out;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        // Hollow interior cavity for recessed coffer grid at y = 52..55
        const inInnerX = x >= 12 && x <= 63;
        const inInnerZ = z >= 12 && z <= 39;
        const isBeamX = x >= 35 && x <= 40;
        const isCrossZ = z >= 23 && z <= 28;
        if (y <= 55 && inInnerX && inInnerZ && !(isBeamX || isCrossZ)) {
          continue;
        }
        let col = (z === z0 || z === z1) ? ashlarXY(x, y, z) : ashlarZY(x, y, z);
        if (y === 52 || y === 56) col = TRAV_LIGHT;
        else if (y === 54) col = TRAV_SHADE;
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // 4. Coffered ceiling soffit backing + recessed bronze rosette bosses (y = 56..57)
  const cofferCenters = [
    [23, 17], [52, 17],
    [23, 34], [52, 34],
  ];
  for (let z = 11; z <= 40; z++) {
    for (let x = 11; x <= 64; x++) {
      g.set(x, 56, z, TRAV_WARM, 'ashlar');
      g.set(x, 57, z, TRAV_SHADE, 'ashlar');
    }
  }
  for (const [rx, rz] of cofferCenters) {
    // Stepped coffer inner frame rim at y = 55
    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -9; dx <= 9; dx++) {
        if (Math.abs(dx) === 9 || Math.abs(dz) === 5) {
          g.set(rx + dx, 55, rz + dz, TRAV_SHADE, 'ashlar');
        }
      }
    }
    // Bronze rosette hanging slightly proud inside the coffer at y = 55
    g.box(rx - 1, 55, rz - 1, rx + 1, 55, rz + 1, BRASS_MID, 'brass');
    g.set(rx, 54, rz, BRASS_BRIGHT, 'brass');
    g.set(rx, 56, rz, BRASS_DARK, 'brass');
  }

  // Two small brass hanging lanterns along the central architrave tie beam (connected solidly at y=52)
  drawHangingSconce(g, 37, 17, 52);
  drawHangingSconce(g, 37, 34, 52);

  // 5. Classical Frieze with slate-blue metopes, triglyphs & brass medallions (y = 57..63)
  for (let y = 57; y <= 63; y++) {
    for (let z = 4; z <= 47; z++) {
      for (let x = 5; x <= 70; x++) {
        const isEdgeZ = z === 4 || z === 47;
        const isEdgeX = x === 5 || x === 70;
        let col = isEdgeZ ? ashlarXY(x, y, z) : (isEdgeX ? ashlarZY(x, y, z) : TRAV_WARM);
        let mat = 'ashlar';

        if (y >= 58 && y <= 62) {
          if (isEdgeZ) {
            const rel = (x - 5) % 13;
            if (rel >= 1 && rel <= 3) {
              // Triglyph ribs
              col = rel === 2 ? TRAV_SHADE : TRAV_LIGHT;
            } else if (rel >= 5 && rel <= 11) {
              // Recessed slate metope color block
              col = (y === 58 || y === 62) ? FRIEZE_SLATE_DARK : FRIEZE_SLATE;
              mat = 'stone';
            }
          } else if (isEdgeX) {
            const rel = (z - 4) % 14;
            if (rel >= 1 && rel <= 3) {
              col = rel === 2 ? TRAV_SHADE : TRAV_LIGHT;
            } else if (rel >= 5 && rel <= 12) {
              col = (y === 58 || y === 62) ? FRIEZE_SLATE_DARK : FRIEZE_SLATE;
              mat = 'stone';
            }
          }
        } else if (y === 57 || y === 63) {
          col = TRAV_LIGHT;
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Brass frieze medallions centered in the slate metopes on +Z, -Z, +X, -X
  const frontMedX = [13, 26, 39, 52, 65];
  for (const mx of frontMedX) {
    drawBrassMedallion(g, mx, 60, 47, 1);
    drawBrassMedallion(g, mx, 60, 4, -1);
  }
  const sideMedZ = [13, 27, 40];
  for (const mz of sideMedZ) {
    drawSideMedallion(g, 70, 1, 60, mz);
    drawSideMedallion(g, 5, -1, 60, mz);
  }

  // 6. Dentil molding & wide overhanging classical cornice (y = 64..70)
  // Dentil teeth (y = 64..65)
  for (let y = 64; y <= 65; y++) {
    for (let z = 3; z <= 48; z++) {
      for (let x = 4; x <= 71; x++) {
        const outerZ = z === 3 || z === 48;
        const outerX = x === 4 || x === 71;
        if (outerZ || outerX) {
          if (outerZ && !outerX && (x % 3 === 0)) continue;
          if (outerX && !outerZ && (z % 3 === 0)) continue;
        }
        g.set(x, y, z, (outerZ || outerX) ? TRAV_LIGHT : TRAV_WARM, 'ashlar');
      }
    }
  }
  // Projecting stepped corona cornice (y = 66..70)
  for (let y = 66; y <= 70; y++) {
    const flare = y === 66 ? 2 : (y <= 68 ? 3 : 4);
    const x0 = Math.max(0, 5 - flare);
    const x1 = Math.min(W - 1, 70 + flare);
    const z0 = Math.max(0, 4 - flare);
    const z1 = Math.min(D - 1, 47 + flare);
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const rim = x === x0 || x === x1 || z === z0 || z === z1;
        let col = y === 69 || y === 70 ? deckPaint(x, y, z) : (rim ? TRAV_LIGHT : TRAV_MID);
        if (y === 68 && rim) col = TRAV_SHADE;
        g.set(x, y, z, col, 'ashlar');
      }
    }
  }

  // Subtle brass drip edge accent line inside corona
  for (let x = 3; x <= 72; x++) {
    g.set(x, 67, 2, BRASS_MID, 'brass');
    g.set(x, 67, 49, BRASS_MID, 'brass');
  }

  // 7. Roof Parapet Balustrade & 4 Corner Finial Urns (y = 71..84)
  // Low parapet plinth curb (y = 71..72)
  for (let z = 4; z <= 47; z++) {
    for (let x = 5; x <= 70; x++) {
      const isWall = z <= 6 || z >= 45 || x <= 7 || x >= 68;
      if (!isWall) continue;
      g.box(x, 71, z, x, 72, z, TRAV_WARM, 'ashlar');
    }
  }
  // Balusters (y = 73..76) + solid top coping rail (y = 77..78)
  for (let x = 11; x <= 64; x++) {
    const isBal = (x - 11) % 4 === 0;
    if (isBal) {
      g.box(x, 73, 5, x, 76, 5, TRAV_LIGHT, 'stone');
      g.box(x, 73, 46, x, 76, 46, TRAV_LIGHT, 'stone');
    }
  }
  for (let z = 10; z <= 41; z++) {
    const isBal = (z - 10) % 4 === 0;
    if (isBal) {
      g.box(6, 73, z, 6, 76, z, TRAV_LIGHT, 'stone');
      g.box(69, 73, z, 69, 76, z, TRAV_LIGHT, 'stone');
    }
  }
  // Continuous top coping rail
  g.box(5, 77, 4, 70, 77, 6, TRAV_LIGHT, 'ashlar');
  g.box(5, 77, 45, 70, 77, 47, TRAV_LIGHT, 'ashlar');
  g.box(5, 77, 4, 7, 77, 47, TRAV_LIGHT, 'ashlar');
  g.box(68, 77, 4, 70, 77, 47, TRAV_LIGHT, 'ashlar');

  // Corner acroterion urn finials (grounded solidly at y=71)
  drawUrnFinial(g, 6, 5, 71);
  drawUrnFinial(g, 69, 5, 71);
  drawUrnFinial(g, 6, 46, 71);
  drawUrnFinial(g, 69, 46, 71);

  g.pruneFloatingVoxels();
  return finish(entryId, g, opts, {
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = Object.freeze({
  id: entryId,
  name: 'High-City Classical Colonnade Link',
  nameZh: '高城古典石柱廊过渡连段',
  category: 'building',
  subGroup: SUB_GROUP,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
  buildVisual: (ctx = {}) => build(ctx),
});

export default entry;
