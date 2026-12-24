import { grid, paint, lathe, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'sw_conn_highcity_grand_stair_landing';
const SUB_GROUP = 'corner_join';
const VOXEL_SIZE = 0.0625;

// 72 x 58 x 76 voxels -> 4.50m x 3.625m x 4.75m
const W = 72;
const H = 58;
const D = 76;

const MATS = ['stone', 'ashlar', 'brass', 'iron', 'glass', 'emissive_rune', 'foliage'];

const PLINTH_DARK = 0x565e67;
const PLINTH_MID = 0x6a727c;
const PLINTH_MORTAR = 0x424852;
const TRAV_LIGHT = 0xefeae0;
const TRAV_MID = 0xe3dccf;
const TRAV_WARM = 0xd4cbb8;
const TRAV_SHADE = 0xbeb4a0;
const MOSS_DARK = 0x35532a;
const MOSS_MID = 0x4b6e3a;
const MOSS_LIGHT = 0x5d8246;
const BRASS_BRIGHT = 0xc9a04e;
const BRASS_MID = 0xac8338;
const BRASS_DARK = 0x735523;
const IRON_DARK = 0x262b33;
const GLASS_AMBER = 0xe0bb72;
const GLOW_CORE = 0xffd36e;
const GLOW_HOT = 0xffeaab;

const plinthPaint = paint('ashlar', PLINTH_MID, { blockW: 12, courseH: 4, blockD: 12, variance: 0.055, mortar: true });
const wallXY = paint('ashlar', TRAV_MID, { plane: 'xy', blockW: 10, courseH: 5, variance: 0.045, mortar: true });
const wallZY = paint('ashlar', TRAV_MID, { plane: 'zy', blockW: 10, courseH: 5, variance: 0.045, mortar: true });
const deckPaint = paint('ashlar', TRAV_LIGHT, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.045, mortar: true });
const brassPaint = paint('metal', BRASS_MID, { variance: 0.04 });

function setCleanGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
  return g;
}

function drawNewelLantern(g, cx, cz, baseY) {
  // Stepped bronze mounting plate seated directly into newel cap
  for (let dz = -2; dz <= 2; dz++) {
    for (let dx = -2; dx <= 2; dx++) {
      g.set(cx + dx, baseY, cz + dz, BRASS_DARK, 'brass');
    }
  }
  lathe(g, cx, cz, [[baseY + 1, 1.9], [baseY + 2, 1.4]], brassPaint, 'brass');

  // Solid bottom plate of lantern housing
  g.box(cx - 2, baseY + 3, cz - 2, cx + 2, baseY + 3, cz + 2, BRASS_MID, 'brass');

  // Enclosed brass-and-glass lantern body (baseY + 4 .. baseY + 10)
  for (let y = baseY + 4; y <= baseY + 10; y++) {
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax === 2 && az === 2) {
          // Corner brass mullions
          g.set(cx + dx, y, cz + dz, BRASS_DARK, 'brass');
        } else if (ax === 2 || az === 2) {
          // Enclosed glass panes with mid-rail ring
          if (y === baseY + 7) {
            g.set(cx + dx, y, cz + dz, BRASS_MID, 'brass');
          } else {
            g.set(cx + dx, y, cz + dz, GLASS_AMBER, 'glass');
          }
        } else if (ax <= 1 && az <= 1) {
          // Warm flame core centered cleanly on pedestal stem
          if (ax === 0 && az === 0 && y >= baseY + 4 && y <= baseY + 8) {
            g.set(cx, y, cz, y >= baseY + 6 ? GLOW_HOT : GLOW_CORE, 'emissive_rune');
          } else if (y === baseY + 4 && ax === 0 && az === 0) {
            g.set(cx, y, cz, IRON_DARK, 'iron');
          }
        }
      }
    }
  }

  // Flared brass hipped hood & vent spire (baseY + 11 .. baseY + 17)
  g.box(cx - 3, baseY + 11, cz - 3, cx + 3, baseY + 11, cz + 3, BRASS_DARK, 'brass');
  g.box(cx - 2, baseY + 12, cz - 2, cx + 2, baseY + 12, cz + 2, BRASS_MID, 'brass');
  g.box(cx - 1, baseY + 13, cz - 1, cx + 1, baseY + 13, cz + 1, BRASS_BRIGHT, 'brass');
  g.set(cx, baseY + 14, cz, BRASS_MID, 'brass');
  g.set(cx, baseY + 15, cz, BRASS_BRIGHT, 'brass');
  g.set(cx, baseY + 16, cz, BRASS_BRIGHT, 'brass');
}

function drawNewelPlinth(g, x0, x1, z0, z1, topY) {
  const cx = Math.round((x0 + x1) / 2);
  const cz = Math.round((z0 + z1) / 2);
  for (let y = 0; y <= topY; y++) {
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const edgeX = x === x0 || x === x1;
        const edgeZ = z === z0 || z === z1;
        const isCap = y >= topY - 2;
        const inPanel = !isCap && y >= 8 && y <= topY - 5;

        // Recessed decorative blind panels on outer vertical faces
        if (inPanel && (edgeX || edgeZ)) {
          const midX = x > x0 + 1 && x < x1 - 1;
          const midZ = z > z0 + 1 && z < z1 - 1;
          if ((edgeX && midZ) || (edgeZ && midX)) continue;
        }

        let col;
        let mat = 'ashlar';
        if (y <= 4) {
          col = y === 0 && (edgeX || edgeZ) ? PLINTH_MORTAR : plinthPaint(x, y, z);
          mat = 'stone';
        } else if (isCap) {
          col = y === topY ? TRAV_LIGHT : (edgeX || edgeZ ? TRAV_SHADE : TRAV_MID);
        } else {
          col = edgeX ? wallZY(x, y, z) : wallXY(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Overhanging molded cap flange around topY - 1..topY
  for (let z = Math.max(0, z0 - 1); z <= Math.min(D - 1, z1 + 1); z++) {
    for (let x = Math.max(0, x0 - 1); x <= Math.min(W - 1, x1 + 1); x++) {
      const outer = x === x0 - 1 || x === x1 + 1 || z === z0 - 1 || z === z1 + 1;
      if (outer) {
        g.set(x, topY - 1, z, TRAV_SHADE, 'ashlar');
        g.set(x, topY, z, TRAV_LIGHT, 'ashlar');
      }
    }
  }

  // Subtle brass corner collar accents below cap
  g.set(x0, topY - 3, z0, BRASS_DARK, 'brass');
  g.set(x1, topY - 3, z0, BRASS_DARK, 'brass');
  g.set(x0, topY - 3, z1, BRASS_DARK, 'brass');
  g.set(x1, topY - 3, z1, BRASS_DARK, 'brass');

  // Anchor enclosed brass-and-glass pedestal lantern directly onto cap
  drawNewelLantern(g, cx, cz, topY + 1);
}

function drawBaluster(g, cx, cz, y0, y1) {
  lathe(g, cx, cz, [
    [y0, 1.4],
    [y0 + 1, 1.1],
    [y0 + 3, 1.45],
    [y0 + 5, 1.2],
    [y0 + 7, 0.85],
    [y1 - 1, 1.05],
    [y1, 1.4],
  ], (x, y, z) => (y === y0 + 3 ? TRAV_LIGHT : TRAV_WARM), 'stone');
}

function addMossCluster(g, x, y, z, seed) {
  const palette = [MOSS_DARK, MOSS_MID, MOSS_LIGHT];
  const col = palette[((x * 7 + y * 13 + z * 19 + seed) & 7) % 3];
  g.set(x, y, z, col, 'foliage');
}

export function build(opts = {}) {
  const g = setCleanGrid();

  // 1. Solid grounded upper terrace landing (z = 0..33, y = 0..18 -> 1.1875m height)
  for (let y = 0; y <= 18; y++) {
    for (let z = 0; z <= 33; z++) {
      for (let x = 0; x < W; x++) {
        let col;
        let mat = 'ashlar';
        if (y <= 5) {
          col = plinthPaint(x, y, z);
          mat = 'stone';
        } else if (y === 18) {
          col = deckPaint(x, y, z);
          // Subtle granite border strip framing the ceremonial landing deck
          if (x === 8 || x === 63 || z === 32 || z === 33) {
            col = PLINTH_MID;
            mat = 'stone';
          } else if (x >= 28 && x <= 43 && z >= 11 && z <= 22) {
            // Inlaid diamond plaza centerpiece
            const manh = Math.abs(x - 35.5) + Math.abs(z - 16.5);
            if (manh >= 4.2 && manh <= 5.6) {
              col = BRASS_MID;
              mat = 'brass';
            } else if (manh < 4.2) {
              col = TRAV_WARM;
            }
          }
        } else if (x === 0 || x === W - 1) {
          col = wallZY(x, y, z);
        } else if (z === 0) {
          col = wallXY(x, y, z);
        } else {
          col = PLINTH_DARK;
          mat = 'stone';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Carved blind recessed stone bays along the side terrace walls (y=6..15)
  for (const zCenter of [12, 24]) {
    for (let y = 6; y <= 15; y++) {
      for (let dz = -4; dz <= 4; dz++) {
        const z = zCenter + dz;
        g.set(0, y, z, TRAV_SHADE, 'stone');
        g.set(W - 1, y, z, TRAV_SHADE, 'stone');
        if (y === 15) {
          g.set(0, y, z, TRAV_LIGHT, 'ashlar');
          g.set(W - 1, y, z, TRAV_LIGHT, 'ashlar');
        }
      }
    }
  }

  // 2. Broad ceremonial grand stair flight (6 steps, z = 34..69)
  // Solid stepped underside grounded all the way down to y = 0
  const steps = [
    { z0: 34, z1: 39, topY: 15 },
    { z0: 40, z1: 45, topY: 12 },
    { z0: 46, z1: 51, topY: 9 },
    { z0: 52, z1: 57, topY: 6 },
    { z0: 58, z1: 63, topY: 3 },
    { z0: 64, z1: 69, topY: 1 },
  ];

  for (const st of steps) {
    for (let y = 0; y <= st.topY; y++) {
      for (let z = st.z0; z <= st.z1; z++) {
        for (let x = 0; x < W; x++) {
          let col;
          let mat = 'ashlar';
          if (y === 0) {
            col = plinthPaint(x, y, z);
            mat = 'stone';
          } else if (y === st.topY) {
            col = deckPaint(x, y, z);
            // Bullnose weathered front edge
            if (z === st.z1) col = TRAV_LIGHT;
          } else if (z === st.z1) {
            // Vertical riser face
            col = y <= 2 ? PLINTH_MID : wallXY(x, y, z);
            mat = y <= 2 ? 'stone' : 'ashlar';
          } else if (x === 0 || x === W - 1) {
            col = wallZY(x, y, z);
          } else {
            col = PLINTH_DARK;
            mat = 'stone';
          }
          g.set(x, y, z, col, mat);
        }
      }
    }

    // Subtle mossy step riser tufts along outer shaded edges and mortar creases
    for (let x = 8; x <= 63; x++) {
      const nearSide = x <= 18 || x >= 53;
      const hash = (x * 31 + st.z0 * 17) % 11;
      if (nearSide && hash < 5) {
        addMossCluster(g, x, Math.max(1, st.topY - 2), st.z1, st.topY);
        if (hash < 2 && st.topY >= 3) {
          addMossCluster(g, x, st.topY - 1, st.z1, st.topY + 3);
        }
      } else if (!nearSide && hash === 0 && st.topY <= 9) {
        addMossCluster(g, x, Math.max(1, st.topY - 1), st.z1, st.topY + 7);
      }
    }
  }

  // Grounded stone street apron strip at foot of stairs (z = 70..75, y = 0)
  for (let z = 70; z <= 75; z++) {
    for (let x = 0; x < W; x++) {
      g.set(x, 0, z, plinthPaint(x, 0, z), 'stone');
    }
  }

  // 3. Dressed ashlar balustrades on upper landing sides (x = 1..6 and x = 65..70, z = 0..29)
  for (const [bx0, bx1, cx] of [[1, 6, 3], [65, 70, 67]]) {
    // Continuous plinth curb (y = 19..21)
    for (let y = 19; y <= 21; y++) {
      for (let z = 0; z <= 29; z++) {
        for (let x = bx0; x <= bx1; x++) {
          const edge = x === bx0 || x === bx1;
          g.set(x, y, z, y === 21 ? TRAV_LIGHT : (edge ? TRAV_SHADE : TRAV_WARM), 'ashlar');
        }
      }
    }
    // Turned carved stone balusters (y = 22..29)
    for (let bz = 4; bz <= 26; bz += 5) {
      drawBaluster(g, cx, bz, 22, 29);
    }
    // Wide molded top handrail coping (y = 30..32)
    for (let y = 30; y <= 32; y++) {
      const flare = y >= 31 ? 1 : 0;
      for (let z = 0; z <= 29; z++) {
        for (let x = Math.max(0, bx0 - flare); x <= Math.min(W - 1, bx1 + flare); x++) {
          g.set(x, y, z, y === 32 ? TRAV_LIGHT : TRAV_SHADE, 'ashlar');
        }
      }
    }
  }

  // 4. Stepped / raked ashlar cheek walls flanking the stair flight (z = 36..66, x = 1..6 and 65..70)
  for (const [bx0, bx1] of [[1, 6], [65, 70]]) {
    for (const st of steps) {
      const wallTop = st.topY + 12;
      for (let y = 0; y <= wallTop; y++) {
        for (let z = st.z0; z <= st.z1; z++) {
          for (let x = bx0; x <= bx1; x++) {
            const isCap = y >= wallTop - 1;
            const edge = x === bx0 || x === bx1;
            let col;
            let mat = 'ashlar';
            if (y <= 4) {
              col = plinthPaint(x, y, z);
              mat = 'stone';
            } else if (isCap) {
              col = y === wallTop ? TRAV_LIGHT : TRAV_SHADE;
            } else {
              col = edge ? wallZY(x, y, z) : PLINTH_DARK;
              if (!edge) mat = 'stone';
            }
            g.set(x, y, z, col, mat);
          }
        }
      }
    }
  }

  // Small moss accent along inner base of cheek walls
  for (let z = 34; z <= 68; z += 4) {
    addMossCluster(g, 7, 1, z, z);
    addMossCluster(g, 64, 1, z, z + 5);
  }

  // 5. Four carved stone newel plinths with enclosed brass-and-glass pedestal lanterns
  // Upper transition newels (z = 29..36, y = 0..35)
  drawNewelPlinth(g, 1, 7, 29, 36, 35);
  drawNewelPlinth(g, 64, 70, 29, 36, 35);
  // Lower foot newels (z = 66..73, y = 0..20)
  drawNewelPlinth(g, 1, 7, 66, 73, 20);
  drawNewelPlinth(g, 64, 70, 66, 73, 20);

  g.pruneFloatingVoxels();
  return finish(entryId, g, opts, {
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = Object.freeze({
  id: entryId,
  name: 'High-City Grand Stair Landing',
  nameZh: '高城台地宽石阶休息平台',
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
