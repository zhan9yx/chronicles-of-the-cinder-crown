import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand, lathe } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_hrb_castiron_mooring_bollard_pair';

const SX = 114;
const SY = 52;
const SZ = 48;
const VS = 0.02;
const MAT_KEYS = ['ashlar', 'stone', 'iron', 'forged_metal', 'fabric'];

export const spec = Object.freeze({
  id: entryId,
  name: 'Cast-Iron Mooring Bollard Pair',
  category: 'prop',
  voxelSizeMeters: VS,
  grid: Object.freeze([SX, SY, SZ]),
  materialKeys: Object.freeze([...MAT_KEYS]),
  bounds: Object.freeze({
    min: Object.freeze({ x: +(SX * -0.5 * VS).toFixed(4), y: 0, z: +(SZ * -0.5 * VS).toFixed(4) }),
    max: Object.freeze({ x: +(SX * 0.5 * VS).toFixed(4), y: +(SY * VS).toFixed(4), z: +(SZ * 0.5 * VS).toFixed(4) }),
  }),
  tags: Object.freeze(['harbor', 'mooring', 'bollard', 'cast_iron', 'granite', 'hawser', 'prop']),
});

function resolveOpts(idOrOpts, maybeOpts) {
  if (idOrOpts && typeof idOrOpts === 'object') return idOrOpts;
  return maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {};
}

function sculpt() {
  const g = new VoxelCraftGrid(SX, SY, SZ, { voxelSizeMeters: VS, materialKeys: MAT_KEYS });

  const graniteXY = paint('ashlar', 0x7b7e80, { plane: 'xy', courseH: 4, blockW: 12, mortar: true });
  const graniteZY = paint('ashlar', 0x737679, { plane: 'zy', courseH: 4, blockW: 10, mortar: true });
  const graniteXZ = paint('ashlar', 0x868889, { plane: 'xz', blockW: 12, blockD: 10, mortar: true });
  const plinthTrim = paint('ashlar', 0x626569, { plane: 'xy', courseH: 3, blockW: 10, mortar: true });
  const dampStone = (x, y, z) => {
    const base = (z === 4 || z === 43) ? graniteXY(x, y, z) : graniteZY(x, y, z);
    const f = y <= 1 ? 0.68 : y <= 3 ? 0.80 : 0.90;
    const r = Math.min(255, Math.round(((base >> 16) & 255) * f));
    const gr = Math.min(255, Math.round(((base >> 8) & 255) * (f + 0.02)));
    const b = Math.min(255, Math.round((base & 255) * (f + 0.01)));
    return (r << 16) | (gr << 8) | b;
  };

  const castIron = paint('metal', 0x35393e, { variance: 0.08 });
  const castRust = paint('metal', 0x4b3529, { variance: 0.1 });
  const forgedMetal = paint('metal', 0x4d5258, { variance: 0.07 });
  const hempMain = paint('silk', 0x9b8258, { variance: 0.09 });
  const hempDark = paint('silk', 0x755f3d, { variance: 0.08 });

  const ironWithPatina = (x, y, z) => {
    const h = Math.sin(x * 1.7 + y * 2.3 + z * 1.9);
    const nearBase = y <= 18 && h > 0.35;
    const underLip = (y === 36 || y === 37 || y === 42) && h > 0.15;
    if (nearBase || underLip) return castRust(x, y, z);
    return castIron(x, y, z);
  };

  const hempTwist = (x, y, z) => {
    const phase = Math.sin((x * 0.9 + z * 0.9 + y * 1.6));
    return phase > 0.15 ? hempMain(x, y, z) : hempDark(x, y, z);
  };

  // --- 1. Chamfered dressed granite plinth (grounded at y=0) ---
  for (let y = 0; y <= 12; y++) {
    const inset = y >= 11 ? 2 : y >= 4 ? 1 : 0;
    const x0 = 4 + inset * 2;
    const x1 = 109 - inset * 2;
    const z0 = 4 + inset * 2;
    const z1 = 43 - inset * 2;
    const chamf = y >= 11 ? 4 : y >= 4 ? 3 : 2;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const dx = Math.min(x - x0, x1 - x);
        const dz = Math.min(z - z0, z1 - z);
        if (dx + dz < chamf) continue;

        let col;
        let mat = 'ashlar';
        if (y === 12) {
          col = graniteXZ(x, y, z);
        } else if (y === 11 || y === 4) {
          col = plinthTrim(x, y, z);
          mat = 'stone';
        } else if (y <= 3) {
          col = dampStone(x, y, z);
          mat = 'stone';
        } else if (x === x0 || x === x1) {
          col = graniteZY(x, y, z);
        } else {
          col = graniteXY(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Carved drainage channels along front/back apron edges
  for (const dx of [20, 56, 92]) {
    g.clearBox(dx - 1, 1, 4, dx + 1, 2, 6);
    g.clearBox(dx - 1, 1, 41, dx + 1, 2, 43);
  }
  // Subtle recessed panel groove between the two bollards on top cap
  g.clearBox(46, 12, 18, 67, 12, 29);
  for (let z = 18; z <= 29; z++) {
    for (let x = 46; x <= 67; x++) {
      g.set(x, 11, z, plinthTrim(x, 11, z), 'stone');
    }
  }

  // Small iron tie-rings anchored on front face of plinth
  for (const rx of [16, 56, 96]) {
    g.box(rx - 2, 6, 41, rx + 2, 9, 42, castIron, 'iron');
    g.ellipsoid(rx, 6, 43, 2.2, 2.2, 1.0, forgedMetal, 'forged_metal');
    g.clear(rx, 6, 43);
  }

  // --- 2. Twin heavy cast-iron T-head bollards ---
  const bollardProfile = [
    [13, 10.5],
    [14, 10.2],
    [15, 9.0],
    [17, 7.6],
    [20, 6.6],
    [25, 5.8],
    [30, 5.5],
    [34, 5.9],
    [36, 7.2],
    [38, 7.6],
    [40, 8.8],
    [43, 9.2],
    [45, 8.6],
    [47, 7.2],
    [48, 5.0],
  ];

  const centersX = [30, 83];
  const centerZ = 24;

  for (const cx of centersX) {
    // Square chamfered bolted iron flange base plate
    for (let y = 13; y <= 14; y++) {
      for (let z = centerZ - 12; z <= centerZ + 12; z++) {
        for (let x = cx - 12; x <= cx + 12; x++) {
          const ax = Math.abs(x - cx);
          const az = Math.abs(z - centerZ);
          if (ax + az > 19) continue;
          g.set(x, y, z, ironWithPatina(x, y, z), 'iron');
        }
      }
    }

    // 8 raised hex anchor bolts around flange perimeter
    const boltOffsets = [
      [-9, -7], [-9, 0], [-9, 7],
      [9, -7], [9, 0], [9, 7],
      [0, -9], [0, 9],
    ];
    for (const [bx, bz] of boltOffsets) {
      g.box(cx + bx - 1, 15, centerZ + bz - 1, cx + bx + 1, 15, centerZ + bz + 1, forgedMetal, 'forged_metal');
      g.set(cx + bx, 16, centerZ + bz, castRust, 'iron');
    }

    // Lathe-sculpted waisted cast-iron bollard trunk + mushroom head
    lathe(g, cx, centerZ, bollardProfile, ironWithPatina, 'iron');

    // Cast stiffening gusset ribs at base flare (4 orthogonal sides)
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      for (let h = 0; h < 7; h++) {
        const reach = 10 - Math.floor(h * 0.65);
        for (let s = 5; s <= reach; s++) {
          const rx = cx + dx * s;
          const rz = centerZ + dz * s;
          g.set(rx, 15 + h, rz, castRust(rx, 15 + h, rz), 'forged_metal');
          if (dx !== 0) {
            g.set(rx, 15 + h, rz + 1, ironWithPatina(rx, 15 + h, rz + 1), 'iron');
            g.set(rx, 15 + h, rz - 1, ironWithPatina(rx, 15 + h, rz - 1), 'iron');
          } else {
            g.set(rx + 1, 15 + h, rz, ironWithPatina(rx + 1, 15 + h, rz), 'iron');
            g.set(rx - 1, 15 + h, rz, ironWithPatina(rx - 1, 15 + h, rz), 'iron');
          }
        }
      }
    }

    // Horizontal T-head horns along X axis with flared end knobs
    for (let dx = -12; dx <= 12; dx++) {
      const dist = Math.abs(dx);
      const r = dist >= 10 ? 3.4 : dist >= 7 ? 2.8 : 3.2;
      g.ellipsoid(cx + dx, 41, centerZ, 0.9, r, r, forgedMetal, 'forged_metal');
    }
    // Subtle raised cast ridge ring around mushroom crown
    for (let a = 0; a < 48; a++) {
      const ang = (a / 48) * Math.PI * 2;
      const rx = cx + Math.cos(ang) * 9.2;
      const rz = centerZ + Math.sin(ang) * 9.2;
      g.ellipsoid(rx, 43, rz, 0.9, 0.9, 0.9, forgedMetal, 'forged_metal');
    }
    // Slightly domed bolt/foundry boss on top center
    g.ellipsoid(cx, 48, centerZ, 3.0, 1.2, 3.0, forgedMetal, 'forged_metal');
  }

  // --- 3. Thick multi-turn wrapped hemp hawser loops ---
  const drawRopeCoil = (cx, cz, yStart, turns, baseR, stepY, tubeR) => {
    const steps = turns * 48;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = t * turns * Math.PI * 2;
      const rad = baseR + Math.sin(ang * 2.0) * 0.25 + (t * 0.35);
      const px = cx + Math.cos(ang) * rad;
      const pz = cz + Math.sin(ang) * rad;
      const py = yStart + t * turns * stepY;
      pts.push([px, py, pz]);
    }
    strand(g, pts, hempTwist, tubeR, 'fabric');
  };

  // Left bollard: 4 heavy wraps
  drawRopeCoil(centersX[0], centerZ, 18, 4, 7.6, 2.7, 1.45);
  // Right bollard: 3 heavy wraps
  drawRopeCoil(centersX[1], centerZ, 20, 3, 7.5, 2.8, 1.4);

  // Connecting catenary hawser figure-eight across between the two bollards
  const spanPts1 = [];
  const spanPts2 = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const x = centersX[0] + 5 + t * (centersX[1] - centersX[0] - 10);
    const sag = Math.sin(t * Math.PI) * 5.2;
    const zWave = Math.sin(t * Math.PI) * 6.5;
    spanPts1.push([x, 26 - sag, centerZ + 4.5 + zWave * 0.5]);
    spanPts2.push([x, 23 - sag * 0.85, centerZ - 4.5 - zWave * 0.4]);
  }
  strand(g, spanPts1, hempTwist, 1.35, 'fabric');
  strand(g, spanPts2, hempTwist, 1.25, 'fabric');

  // Heavy trailing coiled tail resting solidly on granite plinth at left end
  const tailPts = [];
  for (let i = 0; i <= 44; i++) {
    const t = i / 44;
    if (t < 0.35) {
      const k = t / 0.35;
      tailPts.push([
        centersX[0] - 6 - k * 10,
        18 - k * 4.5,
        centerZ + 4 + k * 7,
      ]);
    } else {
      const k = (t - 0.35) / 0.65;
      const ang = k * Math.PI * 2.1;
      const r = 4.6 - k * 2.4;
      tailPts.push([
        13 + Math.cos(ang) * r,
        14.0,
        32 + Math.sin(ang) * r,
      ]);
    }
  }
  strand(g, tailPts, hempTwist, 1.3, 'fabric');

  // Grounding check: ensure plinth bottom y=0 is solid
  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts, maybeOpts) {
  const opts = resolveOpts(idOrOpts, maybeOpts);
  const id = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const g = sculpt();
  return finish(id, g, opts);
}

export function buildVisual(idOrOpts, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default Object.freeze({
  ...spec,
  build,
  buildVisual,
});
