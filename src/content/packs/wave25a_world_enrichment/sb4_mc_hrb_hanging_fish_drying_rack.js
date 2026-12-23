import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand, lathe } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_hrb_hanging_fish_drying_rack';

const SX = 124;
const SY = 104;
const SZ = 58;
const VS = 0.02;
const MAT_KEYS = ['timber', 'endgrain', 'iron', 'fabric', 'scale', 'glaze', 'sand'];

export const spec = Object.freeze({
  id: entryId,
  name: 'Hanging Fish Drying Rack',
  category: 'prop',
  voxelSizeMeters: VS,
  grid: Object.freeze([SX, SY, SZ]),
  materialKeys: Object.freeze([...MAT_KEYS]),
  bounds: Object.freeze({
    min: Object.freeze({ x: +(SX * -0.5 * VS).toFixed(4), y: 0, z: +(SZ * -0.5 * VS).toFixed(4) }),
    max: Object.freeze({ x: +(SX * 0.5 * VS).toFixed(4), y: +(SY * VS).toFixed(4), z: +(SZ * 0.5 * VS).toFixed(4) }),
  }),
  tags: Object.freeze(['harbor', 'fish', 'drying', 'rack', 'salt', 'tub', 'timber', 'prop']),
});

function resolveOpts(idOrOpts, maybeOpts) {
  if (idOrOpts && typeof idOrOpts === 'object') return idOrOpts;
  return maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {};
}

function sculpt() {
  const g = new VoxelCraftGrid(SX, SY, SZ, { voxelSizeMeters: VS, materialKeys: MAT_KEYS });

  const oakXY = paint('timber', 0x765a3f, { plane: 'xy', plankW: 5, plankLen: 26, mortar: true });
  const oakZY = paint('timber', 0x694e35, { plane: 'zy', plankW: 5, plankLen: 22, mortar: true });
  const oakDark = paint('timber', 0x56402b, { plane: 'xy', plankW: 4, plankLen: 22, mortar: true });
  const endgrain = paint('endgrain', 0x906e4d, { variance: 0.08 });
  const iron = paint('metal', 0x383c41, { variance: 0.08 });
  const twine = paint('silk', 0xaa9265, { variance: 0.08 });

  const zMid = 29;
  const frameXs = [16, 90];

  // --- 1. Weathered pegged timber A-frame legs grounded at y=0 ---
  for (const fx of frameXs) {
    // Front & rear angled legs crossing at apex (y=91, z=29)
    for (const side of [-1, 1]) {
      const zBot = zMid + side * 20;
      const zTop = zMid - side * 3;
      const steps = 98;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const py = Math.round(t * 97);
        const pz = Math.round(zBot + (zTop - zBot) * t);
        g.box(fx - 2, py, pz - 2, fx + 2, py + 1, pz + 2, oakZY, 'timber');
      }
      // Solid grounded timber foot pad at y=0..2
      g.box(fx - 3, 0, zBot - 3, fx + 3, 2, zBot + 3, oakDark, 'timber');
    }

    // Lower horizontal cross-tie beam (y=17..20)
    g.box(fx - 2, 17, 12, fx + 2, 20, 46, oakDark, 'timber');
    g.box(fx - 1, 18, 11, fx + 1, 19, 11, endgrain, 'endgrain');
    g.box(fx - 1, 18, 47, fx + 1, 19, 47, endgrain, 'endgrain');

    // Hemp lashing wrap around A-frame apex crossing
    for (let a = 0; a < 32; a++) {
      const ang = (a / 32) * Math.PI * 2;
      g.ellipsoid(fx + Math.cos(ang) * 3.0, 90 + Math.sin(ang) * 2.2, zMid, 0.8, 0.8, 3.2, twine, 'fabric');
    }
  }

  // Upper notched ridge pole (y=88..92)
  g.box(6, 88, zMid - 2, 100, 92, zMid + 2, oakXY, 'timber');
  g.box(5, 89, zMid - 1, 5, 91, zMid + 1, endgrain, 'endgrain');
  g.box(101, 89, zMid - 1, 101, 91, zMid + 1, endgrain, 'endgrain');

  // Side spreader drying rails at upper (y=68) and lower (y=44) tiers
  for (const [ry, rzOff] of [[68, 8], [44, 13]]) {
    for (const side of [-1, 1]) {
      const rz = zMid + side * rzOff;
      g.box(10, ry, rz - 1, 96, ry + 3, rz + 1, oakXY, 'timber');
      g.box(9, ry + 1, rz - 1, 9, ry + 2, rz + 1, endgrain, 'endgrain');
      g.box(97, ry + 1, rz - 1, 97, ry + 2, rz + 1, endgrain, 'endgrain');
    }
  }

  // --- 2. Individually sculpted hanging split/smoked fish ---
  const fishPalettes = [
    { back: 0x5c7385, belly: 0xc2ccd0, fin: 0x465866 }, // Silver-blue cod/mackerel
    { back: 0x8f6236, belly: 0xcda979, fin: 0x674423 }, // Golden smoked herring
    { back: 0x765044, belly: 0xc59a86, fin: 0x54362d }, // Smoked copper char
  ];

  const drawHangingFish = (cx, railY, railZ, len, width, pal) => {
    const scalePaint = paint('scale', pal.back, { variance: 0.08 });
    const glazeBelly = paint('glaze', pal.belly, { variance: 0.07 });
    const finPaint = paint('scale', pal.fin, { variance: 0.06 });

    // Twine hanging cord solidly wrapped onto the rail down to the forked tail
    const tailTopY = railY - 4;
    strand(g, [[cx, railY + 2, railZ], [cx, railY - 1, railZ], [cx, tailTopY, railZ]], twine, 0.4, 'fabric');

    // Forked tail fin (6-neighbor connected to twine and body)
    for (let dy = 0; dy < 4; dy++) {
      const spread = Math.max(0, 2 - Math.floor(dy * 0.5));
      g.box(cx - spread, tailTopY - dy, railZ, cx + spread, tailTopY - dy, railZ, finPaint, 'scale');
    }
    g.box(cx, tailTopY - 4, railZ, cx, tailTopY, railZ, finPaint, 'scale');

    // Tapered split fish body hanging vertically downward
    const bodyStartY = tailTopY - 3;
    for (let i = 0; i < len; i++) {
      const t = i / Math.max(1, len - 1);
      const y = bodyStartY - i;
      const profile = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const rx = Math.max(1.0, width * profile);
      const rz = Math.max(0.8, 1.8 * profile);

      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const norm = (dx * dx) / (rx * rx + 0.1) + (dz * dz) / (rz * rz + 0.1);
          if (norm > 1.0) continue;
          const isBelly = dz > 0 || (dx > rx * 0.25 && dz >= 0);
          const col = isBelly ? glazeBelly(cx + dx, y, railZ + dz) : scalePaint(cx + dx, y, railZ + dz);
          const mat = isBelly ? 'glaze' : 'scale';
          g.set(cx + dx, y, railZ + dz, col, mat);
        }
      }
      // Subtle dorsal & pectoral fin tabs
      if (t > 0.35 && t < 0.55) {
        g.set(cx - Math.ceil(rx) - 1, y, railZ, finPaint, 'scale');
      }
      if (t > 0.65 && t < 0.78) {
        g.set(cx + Math.ceil(rx) + 1, y, railZ, finPaint, 'scale');
      }
    }
  };

  // Upper front row (7 fish)
  for (let i = 0; i < 7; i++) {
    const fx = 24 + i * 10;
    const len = 15 + (i % 3) * 2;
    drawHangingFish(fx, 68, zMid + 8, len, 2.8, fishPalettes[i % fishPalettes.length]);
  }
  // Upper back row (6 fish staggered)
  for (let i = 0; i < 6; i++) {
    const fx = 29 + i * 10;
    const len = 14 + ((i + 1) % 3) * 2;
    drawHangingFish(fx, 68, zMid - 8, len, 2.6, fishPalettes[(i + 1) % fishPalettes.length]);
  }
  // Lower front row (5 larger split cod)
  for (let i = 0; i < 5; i++) {
    const fx = 28 + i * 13;
    const len = 17 + (i % 2) * 3;
    drawHangingFish(fx, 44, zMid + 13, len, 3.2, fishPalettes[(i + 2) % fishPalettes.length]);
  }

  // --- 3. Dry wooden salt tub grounded at y=0 (ZERO water!) ---
  const tCx = 110;
  const tCz = 29;
  const tubStave = (x, y, z) => {
    const ang = Math.atan2(z - tCz, x - tCx);
    const staveIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16);
    const seam = Math.abs((((ang + Math.PI) / (Math.PI * 2)) * 16) - staveIdx - 0.5) > 0.44;
    if (seam) return 0x4b3622;
    return staveIdx % 2 === 0 ? 0x866341 : 0x775637;
  };
  const tubProfile = [
    [0, 10.2],
    [6, 10.8],
    [14, 11.6],
    [22, 12.2],
  ];
  lathe(g, tCx, tCz, tubProfile, tubStave, 'timber');

  // Hollow upper interior lip of tub
  for (let y = 17; y <= 22; y++) {
    for (let z = tCz - 10; z <= tCz + 10; z++) {
      for (let x = tCx - 10; x <= tCx + 10; x++) {
        if (Math.hypot(x - tCx, z - tCz) <= 9.8) {
          g.clear(x, y, z);
        }
      }
    }
  }

  // 2 forged iron hoops around the salt tub
  for (const hy of [5, 19]) {
    const r = hy === 5 ? 10.9 : 12.1;
    for (let a = 0; a < 56; a++) {
      const ang = (a / 56) * Math.PI * 2;
      g.ellipsoid(tCx + Math.cos(ang) * r, hy, tCz + Math.sin(ang) * r, 0.85, 0.9, 0.85, iron, 'iron');
    }
  }

  // Heaped DRY coarse white sea salt crystals inside tub
  const saltTone = (x, y, z) => {
    const h = Math.sin(x * 3.1 + y * 4.7 + z * 2.9);
    if (h > 0.45) return 0xf2f0ea;
    if (h > -0.25) return 0xe4e2dc;
    return 0xd2d0c9;
  };
  g.ellipsoid(tCx, 18, tCz, 9.8, 5.2, 9.8, saltTone, 'sand');
  g.ellipsoid(tCx + 1, 21, tCz - 1, 5.8, 3.2, 5.6, saltTone, 'sand');

  // Wooden salt scoop resting at an angle in the dry salt mound
  strand(g, [[tCx - 2, 19, tCz], [tCx + 5, 29, tCz + 3]], oakXY, 0.9, 'timber');
  g.ellipsoid(tCx - 2, 20, tCz, 2.2, 1.3, 1.8, endgrain, 'endgrain');

  // Preserve both grounded components (A-frame rack + dry salt tub)
  g.pruneFloatingVoxels({ policy: 'ground' });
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
