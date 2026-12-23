import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand, lathe } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_hrb_harbor_bell_signal_post';

const SX = 68;
const SY = 180;
const SZ = 60;
const VS = 0.025;
const MAT_KEYS = ['ashlar', 'stone', 'timber', 'endgrain', 'iron', 'brass', 'fabric', 'glass', 'emissive_rune'];

export const spec = Object.freeze({
  id: entryId,
  name: 'Harbor Bell Signal Post',
  category: 'prop',
  voxelSizeMeters: VS,
  grid: Object.freeze([SX, SY, SZ]),
  materialKeys: Object.freeze([...MAT_KEYS]),
  bounds: Object.freeze({
    min: Object.freeze({ x: +(SX * -0.5 * VS).toFixed(4), y: 0, z: +(SZ * -0.5 * VS).toFixed(4) }),
    max: Object.freeze({ x: +(SX * 0.5 * VS).toFixed(4), y: +(SY * VS).toFixed(4), z: +(SZ * 0.5 * VS).toFixed(4) }),
  }),
  tags: Object.freeze(['harbor', 'bell', 'signal', 'post', 'lantern', 'bronze', 'ashlar', 'prop']),
});

function resolveOpts(idOrOpts, maybeOpts) {
  if (idOrOpts && typeof idOrOpts === 'object') return idOrOpts;
  return maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {};
}

function sculpt() {
  const g = new VoxelCraftGrid(SX, SY, SZ, { voxelSizeMeters: VS, materialKeys: MAT_KEYS });

  const ashlarXY = paint('ashlar', 0x808284, { plane: 'xy', courseH: 5, blockW: 10, mortar: true });
  const ashlarZY = paint('ashlar', 0x777a7d, { plane: 'zy', courseH: 5, blockW: 10, mortar: true });
  const ashlarXZ = paint('ashlar', 0x8b8d8e, { plane: 'xz', blockW: 10, blockD: 10, mortar: true });
  const stoneTrim = paint('ashlar', 0x626569, { plane: 'xy', courseH: 4, blockW: 8, mortar: true });

  const oakXY = paint('timber', 0x6f5238, { plane: 'xy', plankW: 5, plankLen: 26, mortar: true });
  const oakZY = paint('timber', 0x624730, { plane: 'zy', plankW: 5, plankLen: 24, mortar: true });
  const endgrain = paint('endgrain', 0x906d4b, { variance: 0.08 });
  const iron = paint('metal', 0x34383d, { variance: 0.08 });
  const bronzeBell = paint('metal', 0xb88f46, { variance: 0.09 });
  const bronzeDark = paint('metal', 0x8a6a32, { variance: 0.08 });
  const rope = (x, y, z) => {
    const t = Math.sin(y * 1.7 + x * 0.9);
    return paint('silk', t > 0.1 ? 0xab9061 : 0x7e6842)(x, y, z);
  };
  const glassPane = 0xc8e0e8;
  const runeFlame = 0xffc45a;

  const cx = 31;
  const cz = 30;

  // --- 1. Dressed ashlar collar footing grounded at y=0 ---
  for (let y = 0; y <= 21; y++) {
    const tier = y >= 18 ? 2 : y >= 6 ? 1 : 0;
    const rx = tier === 0 ? 18 : tier === 1 ? 14 : 15;
    const rz = tier === 0 ? 16 : tier === 1 ? 12 : 13;
    const chamf = tier === 0 ? 4 : 3;
    for (let z = cz - rz; z <= cz + rz; z++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const dx = rx - Math.abs(x - cx);
        const dz = rz - Math.abs(z - cz);
        if (dx + dz < chamf) continue;

        let col;
        let mat = 'ashlar';
        if (y === 21) {
          col = ashlarXZ(x, y, z);
        } else if (y === 18 || y === 6) {
          col = stoneTrim(x, y, z);
          mat = 'stone';
        } else if (Math.abs(x - cx) === rx) {
          col = ashlarZY(x, y, z);
        } else {
          col = ashlarXY(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Iron base shoe brackets anchoring the oak mast to the granite cap
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    g.box(
      cx + dx * 5 - 1, 22, cz + dz * 5 - 1,
      cx + dx * 5 + 1, 29, cz + dz * 5 + 1,
      iron, 'iron',
    );
    g.set(cx + dx * 6, 25, cz + dz * 6, bronzeDark, 'brass');
  }

  // --- 2. Chamfered square oak harbor mast ---
  for (let y = 22; y <= 165; y++) {
    const r = y < 44 ? 5 : 4;
    for (let z = cz - r; z <= cz + r; z++) {
      for (let x = cx - r; x <= cx + r; x++) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax === r && az === r) continue;
        const col = ax >= az ? oakZY(x, y, z) : oakXY(x, y, z);
        g.set(x, y, z, col, 'timber');
      }
    }
  }

  // Iron collar strap bands with brass studs
  for (const by of [44, 78, 118, 154]) {
    const r = by <= 44 ? 6 : 5;
    for (let z = cz - r; z <= cz + r; z++) {
      for (let x = cx - r; x <= cx + r; x++) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax < r && az < r) continue;
        if (ax === r && az === r) continue;
        g.box(x, by, z, x, by + 2, z, iron, 'iron');
      }
    }
    g.set(cx + r, by + 1, cz, bronzeDark, 'brass');
    g.set(cx - r, by + 1, cz, bronzeDark, 'brass');
    g.set(cx, by + 1, cz + r, bronzeDark, 'brass');
    g.set(cx, by + 1, cz - r, bronzeDark, 'brass');
  }

  // Pyramidal weather cap & brass finial at mast peak
  for (let i = 0; i < 6; i++) {
    const r = 6 - i;
    g.box(cx - r, 166 + i, cz - r, cx + r, 166 + i, cz + r, iron, 'iron');
  }
  lathe(g, cx, cz, [
    [172, 1.8],
    [174, 2.8],
    [176, 1.8],
    [178, 0.7],
  ], bronzeBell, 'brass');

  // --- 3. Cross-brace gallows arm (+X side) ---
  g.box(cx + 3, 146, cz - 3, 60, 152, cz + 3, oakXY, 'timber');
  g.box(60, 147, cz - 2, 60, 151, cz + 2, endgrain, 'endgrain');
  // Iron reinforcement cap over end of gallows arm
  g.box(55, 145, cz - 4, 59, 153, cz + 4, iron, 'iron');
  // Diagonal oak knee brace
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const bx = Math.round(cx + 4 + t * 14);
    const by = Math.round(122 + t * 24);
    g.box(bx - 1, by - 1, cz - 2, bx + 1, by + 1, cz + 2, oakXY, 'timber');
  }

  // --- 4. Lathe-sculpted flanged bronze ship bell on iron yoke ---
  const bellX = 50;
  // Iron yoke & clevis hanger
  g.box(bellX - 2, 141, cz - 2, bellX + 2, 145, cz + 2, iron, 'iron');
  g.box(bellX - 5, 139, cz - 2, bellX + 5, 141, cz + 2, iron, 'iron');
  g.box(bellX - 1, 137, cz - 1, bellX + 1, 139, cz + 1, iron, 'iron');

  // Bell outer flared profile (patinated bronze with darker ribs)
  const bellColor = (x, y, z) => {
    if (y === 124 || y === 134) return bronzeDark(x, y, z);
    return bronzeBell(x, y, z);
  };
  const bellProfile = [
    [120, 8.6],
    [122, 8.1],
    [124, 6.8],
    [127, 5.7],
    [131, 5.0],
    [135, 4.7],
    [138, 3.8],
    [139, 2.2],
  ];
  lathe(g, bellX, cz, bellProfile, bellColor, 'brass');

  // Hollow underside cavity of bell
  for (let y = 120; y <= 128; y++) {
    const hr = Math.max(2, 6.4 - (y - 120) * 0.55);
    for (let z = cz - 7; z <= cz + 7; z++) {
      for (let x = bellX - 7; x <= bellX + 7; x++) {
        if (Math.hypot(x - bellX, z - cz) <= hr) {
          g.clear(x, y, z);
        }
      }
    }
  }
  // Iron clapper stem & hanging clapper ball
  strand(g, [[bellX, 136, cz], [bellX, 117, cz]], iron, 0.7, 'iron');
  g.ellipsoid(bellX, 117, cz, 2.1, 2.1, 2.1, iron, 'iron');

  // Hemp bell pull rope sweeping down to mast cleat at y=52
  const pullPts = [
    [bellX, 117, cz],
    [bellX - 3, 108, cz + 1],
    [43, 94, cz + 2],
    [40, 74, cz + 2],
    [38, 56, cz + 2],
    [36, 52, cz + 2],
  ];
  strand(g, pullPts, rope, 0.7, 'fabric');
  // Brass rope cleat on mast
  g.box(35, 50, cz, 37, 54, cz + 4, bronzeDark, 'brass');

  // --- 5. Side signal lantern bracket (-X side) ---
  const lanX = 16;
  // Bracket arm & angled under-scroll
  g.box(lanX - 2, 112, cz - 1, cx - 3, 114, cz + 1, iron, 'iron');
  strand(g, [[cx - 4, 100, cz], [cx - 10, 106, cz], [lanX + 2, 112, cz]], iron, 0.7, 'iron');
  // Hanging chain ring down to lantern cap
  strand(g, [[lanX, 112, cz], [lanX, 108, cz]], iron, 0.6, 'iron');

  // Lantern iron roof hood & vent chimney
  lathe(g, lanX, cz, [
    [104, 5.2],
    [106, 4.0],
    [108, 2.2],
    [110, 1.4],
  ], iron, 'iron');

  // Glass panes + warm emissive flame core inside
  for (let y = 94; y <= 103; y++) {
    for (let z = cz - 4; z <= cz + 4; z++) {
      for (let x = lanX - 4; x <= lanX + 4; x++) {
        const ax = Math.abs(x - lanX);
        const az = Math.abs(z - cz);
        if (ax === 4 && az === 4) {
          g.set(x, y, z, iron, 'iron');
        } else if (ax === 4 || az === 4) {
          g.set(x, y, z, glassPane, 'glass');
        }
      }
    }
  }
  g.box(lanX - 1, 94, cz - 1, lanX + 1, 95, cz + 1, iron, 'iron');
  g.ellipsoid(lanX, 98, cz, 1.8, 3.0, 1.8, runeFlame, 'emissive_rune');
  // Lantern iron base tray
  g.box(lanX - 5, 92, cz - 5, lanX + 5, 93, cz + 5, iron, 'iron');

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
